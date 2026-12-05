<?php
declare(strict_types=1);

namespace HlebForma\Favorites;

use MiniShop3\Model\msCustomer;
use MiniShop3\Services\Product\ProductCatalogFilterSpec;
use MiniShop3\Utils\CookieHelper;
use MiniShop3\Utils\SessionHelper;
use MODX\Revolution\modX;
use PDO;
use RuntimeException;
use Throwable;

final class Api
{
    private const MAX = 100;
    private const PAGE = 12;
    private string $table;
    private string $customers;
    private object $catalog;
    private object $tokens;
    private int $customer = 0;
    private string $stamp = '';
    private string $csrf = '';

    public static function reply(int $status, array $data): never
    {
        http_response_code($status);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
        exit;
    }
    private static function error(int $status, string $message): never
    {
        self::reply($status, ['success' => false, 'message' => $message]);
    }
    private function statement(string $sql, array $params = []): \PDOStatement
    {
        $s = $this->modx->prepare($sql);
        if (!$s || !$s->execute($params)) throw new RuntimeException('db');
        return $s;
    }
    public function __construct(private modX $modx)
    {
        if ($modx->context->key !== 'web' ||
            !filter_var($modx->getOption('hf_favorites_enabled', null, false), FILTER_VALIDATE_BOOLEAN)) {
            self::error(404, 'Избранное пока недоступно.');
        }
        // Same-origin cookie only. Never take customer_id, context or bearer token from the caller.
        if (!empty($_SERVER['HTTP_AUTHORIZATION']) || !empty($_SERVER['HTTP_MS3TOKEN'])) self::error(400, 'Недопустимый запрос.');
        $prefix = (string)$modx->getOption('table_prefix', null, 'modx_');
        if (!preg_match('/\A[a-zA-Z0-9_]*\z/D', $prefix)) throw new RuntimeException('prefix');
        $this->table = chr(96) . $prefix . 'hf_favorites' . chr(96);
        $this->customers = chr(96) . $prefix . 'ms3_customers' . chr(96);
        if (!$modx->services->has('ms3')) throw new RuntimeException('ms3');
        $modx->services->get('ms3')->initialize('web');
        $this->catalog = $modx->services->get('ms3_product_catalog');
        $this->tokens = $modx->services->get('ms3_token_service');
    }
    private function principal(): void
    {
        SessionHelper::ensureActive();
        if (session_status() !== PHP_SESSION_ACTIVE) throw new RuntimeException('session');
        $token = $_COOKIE['ms3_token'] ?? '';
        if (!is_string($token) || strlen($token) > 512) self::error(400, 'Недопустимая сессия.');
        if ($token === '') return;
        $result = $this->tokens->resolveApiToken($token);
        if (($result['reason'] ?? '') !== 'ok' || !$result['token']) return;
        $id = (int)$result['token']->get('customer_id');
        if ($id <= 0) return;
        $c = $this->modx->getObject(msCustomer::class, $id);
        if (!$c) return;
        $stamp = (string)$c->get('created_at');
        if ($stamp === '') throw new RuntimeException('customer_stamp');
        $this->customer = $id;
        $this->stamp = $stamp;
        if (!is_string($_SESSION['hf_fav_csrf'] ?? null) || strlen($_SESSION['hf_fav_csrf']) !== 64) {
            $_SESSION['hf_fav_csrf'] = bin2hex(random_bytes(32));
        }
        $this->csrf = hash_hmac('sha256', $id . ':' . $stamp . ':' . $token, $_SESSION['hf_fav_csrf']);
    }
    private static function ids(mixed $raw, int $max): array
    {
        if (!is_array($raw) || !array_is_list($raw) || count($raw) > $max) self::error(400, 'Некорректный список товаров.');
        $out = [];
        foreach ($raw as $id) {
            if (!is_int($id) && (!is_string($id) || !preg_match('/\A[1-9][0-9]{0,9}\z/D', $id))) self::error(400, 'Некорректный товар.');
            $n = (int)$id;
            if ($n <= 0 || $n > 2147483647) self::error(400, 'Некорректный товар.');
            $out[$n] = $n;
        }
        return array_values($out);
    }
    private function visible(array $ids): array
    {
        if (!$ids) return [];
        // Same visibility, resource-group and context rules as native public catalog.
        $q = $this->catalog->buildScopedListQuery(['context' => 'web'], new ProductCatalogFilterSpec(), false);
        $q->where(['msProduct.id:IN' => $ids]);
        $q->select('DISTINCT msProduct.id');
        if (!$q->prepare() || !$q->stmt->execute()) throw new RuntimeException('catalog_visibility');
        return array_map('intval', $q->stmt->fetchAll(PDO::FETCH_COLUMN));
    }
    private function list(): array
    {
        if (!$this->customer) return [];
        $rows = $this->statement("SELECT product_id FROM {$this->table} WHERE customer_id = ? AND customer_created_at = ? ORDER BY created_at DESC, product_id DESC LIMIT " . self::MAX, [$this->customer, $this->stamp])->fetchAll(PDO::FETCH_COLUMN);
        return array_map('intval', $rows);
    }
    private function state(array $extra = []): never
    {
        self::reply(200, ['success' => true, 'authenticated' => $this->customer > 0, 'ids' => $this->list(), 'csrf' => $this->csrf, 'limit' => self::MAX] + $extra);
    }
    private static function numericOption(array $p, string $key): float
    {
        $value = $p['options'][$key] ?? null;
        // MS3 options can be a scalar, array of values, or an option DTO.
        if (is_array($value)) $value = $value['value'] ?? $value[0] ?? null;
        if (is_array($value)) $value = $value[0] ?? null;
        return is_numeric($value) && (float)$value > 0 ? (float)$value : 0;
    }
    private function cards(): never
    {
        $raw = $_GET['ids'] ?? '';
        if (!is_string($raw) || strlen($raw) > 140) self::error(400, 'Некорректный список товаров.');
        $ids = self::ids($raw === '' ? [] : explode(',', $raw), self::PAGE);
        $items = [];
        foreach ($ids as $id) {
            $p = $this->catalog->getById($id, ['context' => 'web', 'include_images' => 1, 'include_seo' => 0]);
            if ($p === null) {
                $items[] = ['id' => $id, 'available' => false];
                continue;
            }
            $images = is_array($p['images'] ?? null) ? $p['images'] : [];
            $img = static function (array $a): string {
                return (string)($a['thumbs']['medium'] ?? $a['thumb'] ?? $a['url'] ?? '');
            };
            $photo = isset($images[0]) && is_array($images[0]) ? $img($images[0]) : '';
            $bread = isset($images[1]) && is_array($images[1]) ? $img($images[1]) : '';
            $items[] = [
                'id' => $id, 'available' => true, 'title' => (string)$p['pagetitle'],
                'url' => $this->modx->makeUrl($id, 'web', '', 'full'),
                'photo' => $photo ?: (string)($p['thumb'] ?: $p['image']),
                'bread' => $bread !== $photo ? $bread : '',
                'article' => (string)($p['article'] ?? ''),
                'price' => (float)($p['price'] ?? 0), 'old_price' => (float)($p['old_price'] ?? 0),
                'dough_min' => self::numericOption($p, 'dough_min'), 'dough_max' => self::numericOption($p, 'dough_max'),
            ];
        }
        self::reply(200, ['success' => true, 'items' => $items]);
    }
    private function mutate(): never
    {
        if (!$this->customer) self::error(401, 'Войдите в личный кабинет заново.');
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $site = parse_url((string)$this->modx->getOption('site_url'));
        $expected = ($site['scheme'] ?? '') . '://' . ($site['host'] ?? '') . (isset($site['port']) ? ':' . $site['port'] : '');
        if ($origin !== '' && $origin !== $expected) self::error(403, 'Недопустимый источник запроса.');
        $type = (string)($_SERVER['CONTENT_TYPE'] ?? '');
        $csrf = $_SERVER['HTTP_X_HF_FAVORITES_CSRF'] ?? '';
        if (!str_starts_with(strtolower($type), 'application/json') || !is_string($csrf) ||
            $this->csrf === '' || !hash_equals($this->csrf, $csrf)) self::error(409, 'Сессия изменилась. Обновите избранное.');
        $raw = file_get_contents('php://input', false, null, 0, 4097);
        if (!is_string($raw) || strlen($raw) > 4096) self::error(400, 'Слишком большой запрос.');
        try { $data = json_decode($raw, true, 8, JSON_THROW_ON_ERROR); }
        catch (Throwable $e) { self::error(400, 'Некорректный запрос.'); }
        if (!is_array($data)) self::error(400, 'Некорректный запрос.');
        $action = $data['action'] ?? '';
        if (!in_array($action, ['add', 'remove', 'merge'], true)) self::error(400, 'Недопустимое действие.');
        $ids = self::ids($action === 'merge' ? ($data['ids'] ?? null) : [$data['id'] ?? null], $action === 'merge' ? self::MAX : 1);
        $valid = $action === 'remove' ? $ids : $this->visible($ids);
        $skipped = array_values(array_diff($ids, $valid));
        if ($action === 'add' && $skipped) self::error(404, 'Товар больше недоступен.');
        // One transaction + customer row lock prevents concurrent writes from exceeding the limit.
        if (!$this->modx->beginTransaction()) throw new RuntimeException('transaction');
        try {
            $stamp = $this->statement("SELECT created_at FROM {$this->customers} WHERE id = ? FOR UPDATE", [$this->customer])->fetchColumn();
            if (!is_string($stamp) || !hash_equals($this->stamp, $stamp)) {
                $this->modx->rollBack();
                self::error(409, 'Сессия изменилась. Обновите избранное.');
            }
            $current = $this->list();
            if ($action === 'remove') {
                $this->statement("DELETE FROM {$this->table} WHERE customer_id = ? AND customer_created_at = ? AND product_id = ?", [$this->customer, $this->stamp, $ids[0]]);
            } else {
                $new = array_values(array_diff($valid, $current));
                if (count($current) + count($new) > self::MAX) {
                    $this->modx->rollBack();
                    self::error(409, 'В избранном можно сохранить до 100 товаров. Удалите лишние позиции.');
                }
                foreach ($new as $id) {
                    $this->statement("INSERT INTO {$this->table} (customer_id, customer_created_at, product_id) VALUES (?, ?, ?)", [$this->customer, $this->stamp, $id]);
                }
            }
            if (!$this->modx->commit()) throw new RuntimeException('commit');
        } catch (Throwable $e) {
            try { $this->modx->rollBack(); } catch (Throwable $ignored) {}
            throw $e;
        }
        $this->state(['skipped' => $skipped]);
    }
    public function run(): never
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        if ($method === 'GET' && ($_GET['action'] ?? '') === 'cards') $this->cards();
        $this->principal();
        if ($method === 'GET') $this->state();
        if ($method === 'POST') $this->mutate();
        header('Allow: GET, POST');
        self::error(405, 'Недопустимый метод.');
    }
}

function handle(modX $modx): never
{
    try {
        (new Api($modx))->run();
    } catch (Throwable $e) {
        // No request bodies, cookies, or SQL exception text in application logs.
        $modx->log(modX::LOG_LEVEL_ERROR, '[HF Favorites] request failed');
        Api::reply(500, ['success' => false, 'message' => 'Избранное временно недоступно. Попробуйте позже.']);
    }
}
