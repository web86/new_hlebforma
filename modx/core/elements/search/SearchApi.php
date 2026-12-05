<?php
declare(strict_types=1);

namespace HlebForma\Search;

use MODX\Revolution\modX;
use MODX\Revolution\modResource;
use MODX\Revolution\modResourceGroupResource;
use RuntimeException;
use Throwable;

const MAX_PRODUCTS = 500;
const MAX_ARTICLES = 500;

function reply(int $code, array $payload): never
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
    exit;
}

function clean(mixed $value, int $max = 240): string
{
    if (!is_scalar($value)) return '';
    $text = html_entity_decode(strip_tags((string)$value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $text = trim(preg_replace('/\s+/u', ' ', $text) ?? '');
    return mb_substr($text, 0, $max, 'UTF-8');
}

function option(array $options, string $key): string
{
    $v = $options[$key] ?? '';
    if (is_array($v)) {
        $v = $v['value'] ?? $v;
        if (is_array($v)) {
            $values = [];
            foreach ($v as $item) {
                if (is_scalar($item)) $values[] = clean($item, 60);
            }
            $v = implode(' ', $values);
        }
    }
    return clean($v, 100);
}

function spec(array $options): array
{
    $min = option($options, 'dough_min');
    $max = option($options, 'dough_max');
    $a = is_numeric($min) && (float)$min > 0 ? (float)$min : 0;
    $b = is_numeric($max) && (float)$max > 0 ? (float)$max : 0;
    $weight = '';
    if ($a > 0 && $b > $a) $weight = $a . '–' . $b . ' г теста';
    elseif ($a > 0) $weight = ($a === $b ? '' : 'от ') . $a . ' г теста';
    elseif ($b > 0) $weight = 'до ' . $b . ' г теста';
    $shape = option($options, 'shape');
    $sizes = [];
    foreach (['diameter' => 'Ø ', 'length' => 'Д ', 'width' => 'Ш ', 'height' => 'В '] as $key => $prefix) {
        $v = option($options, $key);
        if ($v !== '') $sizes[] = $prefix . $v . ' см';
    }
    $details = implode(' · ', array_filter([$weight, $shape, implode(' · ', $sizes)]));
    $terms = implode(' ', array_filter([
        $shape, $weight, implode(' ', $sizes), option($options, 'pattern'),
        option($options, 'material') === 'Да' ? 'натуральный ротанг' : '',
        option($options, 'diameter') !== '' ? 'диаметр' : '',
        option($options, 'length') !== '' ? 'длина' : '',
        option($options, 'width') !== '' ? 'ширина' : '',
        option($options, 'height') !== '' ? 'высота' : '',
    ]));
    return [$details, $terms];
}

function products(modX $modx): array
{
    $catalog = $modx->services->get('ms3_product_catalog');
    $items = [];
    $total = 0;
    $seen = [];
    // Batched native catalog queries: no product-by-product gallery queries.
    for ($offset = 0; $offset < MAX_PRODUCTS; $offset += 100) {
        $page = $catalog->getList([
            'context' => 'web', 'limit' => 100, 'offset' => $offset,
            'sort' => 'id', 'dir' => 'ASC',
            'include_options' => 1, 'include_images' => 0, 'include_content' => 0, 'include_seo' => 0,
        ]);
        if (!is_array($page['items'] ?? null) || !isset($page['total'])) throw new RuntimeException('catalog');
        $total = (int)$page['total'];
        foreach ($page['items'] as $p) {
            $id = (int)($p['id'] ?? 0);
            if ($id <= 0 || isset($seen[$id]) || empty($p['searchable'])) continue;
            $seen[$id] = true;
            $title = clean($p['pagetitle'] ?? '', 200);
            if ($title === '') continue;
            $options = is_array($p['options'] ?? null) ? $p['options'] : [];
            [$details, $terms] = spec($options);
            $price = (float)($p['price'] ?? 0);
            $items[] = [
                'id' => $id, 'title' => $title,
                'url' => (string)$modx->makeUrl($id, 'web', '', 'full'),
                'photo' => (string)(($p['thumb'] ?? '') ?: ($p['image'] ?? '')),
                'article' => clean($p['article'] ?? '', 80),
                'spec' => clean($details, 200),
                'terms' => clean($terms . ' ' . clean($p['introtext'] ?? '', 300) . ' ' . clean($p['description'] ?? '', 220), 650),
                'price' => is_finite($price) && $price > 0 ? $price : 0,
            ];
        }
        if (count($page['items']) < 100 || $offset + 100 >= $total) break;
    }
    return [$items, $total > MAX_PRODUCTS];
}

function articles(modX $modx): array
{
    // Only published searchable document pages below actual editorial routes.
    // A conservative public index excludes all resource-group members (even public ones)
    // instead of assuming their ACLs, and also checks MODX's view policy.
    $query = $modx->newQuery(modResource::class);
    $query->where([
        'context_key' => 'web', 'published' => 1, 'deleted' => 0,
        'searchable' => 1, 'isfolder' => 0,
        'class_key' => 'MODX\\Revolution\\modDocument',
    ]);
    $query->where([
        'uri:LIKE' => 'blog/%',
        'OR:uri:LIKE' => 'recipes/%',
    ]);
    $query->sortby('publishedon', 'DESC');
    $query->sortby('id', 'DESC');
    $query->limit(MAX_ARTICLES + 1);
    $items = [];
    $count = 0;
    $truncated = false;
    foreach ($modx->getCollection(modResource::class, $query) as $resource) {
        if (++$count > MAX_ARTICLES) { $truncated = true; break; }
        $id = (int)$resource->get('id');
        if (!$resource->checkPolicy('view') ||
            $modx->getCount(modResourceGroupResource::class, ['document' => $id]) > 0) continue;
        $title = clean($resource->get('pagetitle'), 200);
        if ($title === '') continue;
        $uri = (string)$resource->get('uri');
        $kind = str_starts_with($uri, 'recipes/') ? 'Рецепт' : 'Статья';
        $desc = clean($resource->get('description') ?: $resource->get('introtext'), 260);
        $items[] = [
            'id' => $id, 'title' => $title,
            'url' => (string)$modx->makeUrl($id, 'web', '', 'full'),
            'kind' => $kind, 'description' => $desc,
            'terms' => clean($resource->get('longtitle') . ' ' . $resource->get('introtext'), 400),
        ];
    }
    return [$items, $truncated];
}

function handle(modX $modx): never
{
    try {
        if ($modx->context->key !== 'web' ||
            !filter_var($modx->getOption('hf_search_enabled', null, false), FILTER_VALIDATE_BOOLEAN)) {
            reply(404, ['success' => false, 'message' => 'Поиск пока недоступен.']);
        }
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
            header('Allow: GET');
            reply(405, ['success' => false, 'message' => 'Недопустимый метод.']);
        }
        if (!empty($_SERVER['HTTP_AUTHORIZATION']) || !empty($_SERVER['HTTP_MS3TOKEN'])) {
            reply(400, ['success' => false, 'message' => 'Недопустимый запрос.']);
        }
        if (!$modx->services->has('ms3')) throw new RuntimeException('ms3');
        $modx->services->get('ms3')->initialize('web');
        [$products, $productLimit] = products($modx);
        [$articles, $articleLimit] = articles($modx);
        reply(200, [
            'success' => true, 'products' => $products, 'articles' => $articles,
            'limited' => $productLimit || $articleLimit,
        ]);
    } catch (Throwable $e) {
        $modx->log(modX::LOG_LEVEL_ERROR, '[HF Search] index failed');
        reply(500, ['success' => false, 'message' => 'Не удалось загрузить поиск. Попробуйте ещё раз.']);
    }
}
