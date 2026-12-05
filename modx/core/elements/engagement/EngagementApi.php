<?php
declare(strict_types=1);

namespace HlebForma\Engagement;

use MODX\Revolution\modX;
use MODX\Revolution\modResource;
use MODX\Revolution\modDocument;
use MODX\Revolution\modTemplate;
use MODX\Revolution\modResourceGroupResource;
use PDO;
use PDOStatement;
use RuntimeException;
use Throwable;

final class Api
{
    private const COOKIE = '__Host-hf-engagement';
    private const FLAG = 'hf_engagement_enabled';
    private string $table;
    private int $resourceId = 0;
    private int $stamp = 0;
    private string $visitor = '';
    private string $csrf = '';

    public function __construct(private modX $modx)
    {
        if ($modx->context->key !== 'web' ||
            !filter_var($modx->getOption(self::FLAG, null, false), FILTER_VALIDATE_BOOLEAN)) {
            self::error(404, 'Статистика пока недоступна.');
        }
        if (!empty($_SERVER['HTTP_AUTHORIZATION']) || !empty($_SERVER['HTTP_MS3TOKEN'])) {
            self::error(400, 'Недопустимый запрос.');
        }
        $fetchSite = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? '';
        if ($fetchSite !== '' && !in_array($fetchSite, ['same-origin','none'], true)) {
            self::error(403, 'Недопустимый источник запроса.');
        }
        $prefix = (string)$modx->getOption('table_prefix', null, 'modx_');
        if (!preg_match('/\A[a-zA-Z0-9_]*\z/D', $prefix)) throw new RuntimeException('prefix');
        $this->table = chr(96) . $prefix . 'hf_engagement' . chr(96);
    }
    public static function reply(int $code, array $data): never
    {
        http_response_code($code);
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
        exit;
    }
    private static function error(int $code, string $message): never
    {
        self::reply($code, ['success'=>false,'message'=>$message]);
    }
    private function statement(string $sql, array $params = []): PDOStatement
    {
        $s = $this->modx->prepare($sql);
        if (!$s || !$s->execute($params)) throw new RuntimeException('db');
        return $s;
    }
    private function publicResource(modResource $r): bool
    {
        if ($r->get('context_key') !== 'web' || !$r->get('published') || $r->get('deleted')) return false;
        // Conservative visibility, consistent with editorial listing. Do not expose group-protected counters.
        return $r->checkPolicy('view') && $this->modx->getCount(modResourceGroupResource::class, ['document'=>(int)$r->get('id')]) === 0;
    }
    private function resource(mixed $id): void
    {
        if ((!is_int($id) && (!is_string($id) || !preg_match('/\A[1-9][0-9]{0,9}\z/D', $id))) ||
            (int)$id <= 0 || (int)$id > 2147483647) self::error(400,'Некорректный материал.');
        $id = (int)$id;
        $r = $this->modx->getObject(modResource::class, $id);
        if (!$r || !$this->publicResource($r) || $r->get('isfolder') || $r->get('class_key') !== modDocument::class) {
            self::error(404,'Материал недоступен.');
        }
        $parent = $this->modx->getObject(modResource::class, (int)$r->get('parent'));
        if (!$parent || !$this->publicResource($parent) || (int)$parent->get('parent') !== 0) {
            self::error(404,'Материал недоступен.');
        }
        // Parent may be a Collections container. The child must use the actual editorial template.
        $section = (string)$parent->get('alias');
        $templates = ['blog'=>'Article', 'recipes'=>'Recipe'];
        if (!isset($templates[$section]) || !str_starts_with((string)$r->get('uri'), $section . '/')) {
            self::error(404,'Материал недоступен.');
        }
        $template = $this->modx->getObject(modTemplate::class, (int)$r->get('template'));
        if (!$template || $template->get('templatename') !== $templates[$section]) {
            self::error(404,'Материал недоступен.');
        }
        // xPDO timestamp fields are formatted dates by default. U returns the stored Unix timestamp.
        $stamp = (int)$r->get('createdon', 'U');
        if ($stamp <= 0) throw new RuntimeException('resource_stamp');
        $this->resourceId = $id;
        $this->stamp = $stamp;
    }
    private function browser(bool $issue): void
    {
        $token = $_COOKIE[self::COOKIE] ?? '';
        if (!is_string($token) || !preg_match('/\A[a-f0-9]{64}\z/D', $token)) {
            if (!$issue) self::error(409, 'Для статистики разрешите cookies и обновите страницу.');
            $token = bin2hex(random_bytes(32));
            // __Host- cookie: host-only, HTTPS, path=/, not accessible from JS.
            if (!setcookie(self::COOKIE, $token, [
                'expires'=>time()+365*86400, 'path'=>'/', 'secure'=>true,
                'httponly'=>true, 'samesite'=>'Lax',
            ])) throw new RuntimeException('cookie');
        }
        // The DB never receives the cookie or CSRF proof itself.
        $this->visitor = hash('sha256', "hf-engagement-visitor-v1\0" . $token);
        $this->csrf = hash('sha256', "hf-engagement-csrf-v1\0" . $token);
    }
    private function state(): never
    {
        $row = $this->statement(
            "SELECT COALESCE(SUM(view_count),0) AS views, COALESCE(SUM(liked),0) AS likes,
             COALESCE(MAX(CASE WHEN visitor_hash = ? THEN liked ELSE 0 END),0) AS visitor_liked
             FROM {$this->table} WHERE resource_id = ? AND resource_createdon = ?",
            [$this->visitor,$this->resourceId,$this->stamp]
        )->fetch(PDO::FETCH_ASSOC);
        if (!is_array($row)) throw new RuntimeException('aggregate');
        self::reply(200, [
            'success'=>true, 'id'=>$this->resourceId, 'views'=>(int)$row['views'],
            'likes'=>(int)$row['likes'], 'liked'=>(bool)$row['visitor_liked'], 'csrf'=>$this->csrf,
        ]);
    }
    private function body(): array
    {
        $site = parse_url((string)$this->modx->getOption('site_url'));
        $expected = ($site['scheme'] ?? '') . '://' . ($site['host'] ?? '') . (isset($site['port']) ? ':' . $site['port'] : '');
        // A browser same-origin POST includes Origin. Reject missing and opaque origins, no CORS.
        if ($expected === '://' || ($_SERVER['HTTP_ORIGIN'] ?? '') !== $expected) {
            self::error(403,'Недопустимый источник запроса.');
        }
        $type = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''),2)[0]));
        if ($type !== 'application/json') self::error(415,'Недопустимый формат запроса.');
        $raw = file_get_contents('php://input', false, null, 0, 1025);
        if (!is_string($raw) || strlen($raw) > 1024) self::error(400,'Некорректный запрос.');
        try { $data = json_decode($raw, true, 8, JSON_THROW_ON_ERROR); }
        catch (Throwable $e) { self::error(400,'Некорректный запрос.'); }
        if (!is_array($data) || !in_array($data['action'] ?? null, ['view','like'], true)) {
            self::error(400,'Недопустимое действие.');
        }
        if ($data['action'] === 'like' && !is_bool($data['liked'] ?? null)) self::error(400,'Некорректная отметка.');
        return $data;
    }
    private function write(array $data): void
    {
        $proof = $_SERVER['HTTP_X_HF_ENGAGEMENT_CSRF'] ?? '';
        if (!is_string($proof) || !hash_equals($this->csrf, $proof)) {
            self::error(409,'Сессия браузера изменилась. Повторите загрузку.');
        }
        $key = [$this->resourceId,$this->stamp,$this->visitor];
        if ($data['action'] === 'view') {
            // InnoDB unique key serializes concurrent increments for this browser and resource.
            // Assignment order matters: compare the old timestamp before updating it.
            $this->statement(
                "INSERT INTO {$this->table} (resource_id,resource_createdon,visitor_hash,view_count,last_view_at,liked)
                 VALUES (?,?,?,1,UTC_TIMESTAMP(),0)
                 ON DUPLICATE KEY UPDATE
                 view_count = view_count + IF(last_view_at IS NULL OR last_view_at <= UTC_TIMESTAMP() - INTERVAL 1 DAY,1,0),
                 last_view_at = IF(last_view_at IS NULL OR last_view_at <= UTC_TIMESTAMP() - INTERVAL 1 DAY,UTC_TIMESTAMP(),last_view_at)",
                $key
            );
        } elseif ($data['liked']) {
            // Set desired state, not a server toggle. Repeated 'like=true' is idempotent.
            $this->statement(
                "INSERT INTO {$this->table} (resource_id,resource_createdon,visitor_hash,view_count,last_view_at,liked)
                 VALUES (?,?,?,0,NULL,1) ON DUPLICATE KEY UPDATE liked = 1",
                $key
            );
        } else {
            // Unlike doesn't create an empty row and never deletes historical views.
            $this->statement(
                "UPDATE {$this->table} SET liked = 0 WHERE resource_id = ? AND resource_createdon = ? AND visitor_hash = ?",
                $key
            );
        }
    }
    public function run(): never
    {
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        if ($method === 'GET') {
            $this->resource($_GET['id'] ?? null);
            $this->browser(true);
            $this->state();
        }
        if ($method === 'POST') {
            $data = $this->body();
            $this->resource($data['id'] ?? null);
            $this->browser(false);
            $this->write($data);
            $this->state();
        }
        header('Allow: GET, POST');
        self::error(405,'Недопустимый метод.');
    }
}
function handle(modX $modx): never
{
    try { (new Api($modx))->run(); }
    catch (Throwable $e) {
        // Do not log cookies, request bodies, raw SQL, IP addresses, or exception text.
        $modx->log(modX::LOG_LEVEL_ERROR, '[HF Engagement] request failed');
        Api::reply(500,['success'=>false,'message'=>'Статистика временно недоступна.']);
    }
}
