<?php
declare(strict_types=1);

namespace HlebForma\Editorial;

use MODX\Revolution\modX;
use MODX\Revolution\modResource;
use MODX\Revolution\modResourceGroupResource;

const CATEGORIES = [
    'all' => 'Все статьи',
    'choice' => 'Выбор корзинок',
    'care' => 'Уход',
    'baking' => 'Хлебопечение',
    'material' => 'Материалы',
];
const DEFAULT_COVER = '/assets/hlebforma/editorial/choose-basket.webp';
const MAX_CATALOG = 500;

function clean(mixed $value, int $length = 400): string
{
    if (!is_scalar($value)) return '';
    $s = html_entity_decode(strip_tags((string)$value), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    return mb_substr(trim(preg_replace('/\s+/u', ' ', $s) ?? ''), 0, $length, 'UTF-8');
}
function cover(mixed $value): string
{
    $s = ltrim(trim((string)$value), '/');
    if (!preg_match('~^assets/[a-zA-Z0-9_./%-]+\.(?:webp|jpe?g|png|avif)$~iD', $s) ||
        str_contains(rawurldecode($s), '..') || str_contains(rawurldecode($s), '\\')) return DEFAULT_COVER;
    return '/' . $s;
}
function skuKey(mixed $value): string
{
    return preg_replace('/[^a-z0-9]+/', '', strtolower((string)$value)) ?? '';
}
function post(modX $modx, modResource $r): array
{
    $category = clean($r->getTVValue('hf_article_category'), 30);
    if (!isset(CATEGORIES[$category]) || $category === 'all') $category = '';
    $facts = preg_split('/\R/u', (string)$r->getTVValue('hf_article_facts')) ?: [];
    $facts = array_values(array_filter(array_map(static fn($v) => clean($v, 300), array_slice($facts, 0, 8))));
    $author = clean($r->getTVValue('hf_article_author'), 120);
    $initials = '';
    foreach (array_slice(explode(' ', $author), 0, 2) as $part) $initials .= mb_strtoupper(mb_substr($part, 0, 1));
    return [
        'id' => (int)$r->get('id'), 'alias' => (string)$r->get('alias'),
        'url' => (string)$modx->makeUrl((int)$r->get('id'), 'web', '', 'full'),
        'title' => clean($r->get('pagetitle'), 200),
        'description' => clean($r->get('introtext') ?: $r->get('description'), 420),
        'category' => $category, 'category_label' => CATEGORIES[$category] ?? 'Статья',
        'cover' => cover($r->getTVValue('hf_article_cover')), 'cover_alt' => clean($r->getTVValue('hf_article_cover_alt'), 220),
        'facts' => $facts, 'author' => $author, 'initials' => $initials,
        'product_skus' => (string)$r->getTVValue('hf_article_products'),
    ];
}
function posts(modX $modx, int $parent): array
{
    if ($parent <= 0) return [];
    $q = $modx->newQuery(modResource::class);
    $q->where(['parent' => $parent, 'context_key' => 'web', 'published' => 1, 'deleted' => 0, 'isfolder' => 0, 'class_key' => 'MODX\\Revolution\\modDocument']);
    $q->sortby('menuindex', 'ASC');
    $q->sortby('id', 'ASC');
    $q->limit(200);
    $out = [];
    foreach ($modx->getCollection(modResource::class, $q) as $r) {
        // Conservative public editorial listing: no restricted resource-group members.
        if (!$r->checkPolicy('view') || $modx->getCount(modResourceGroupResource::class, ['document' => $r->get('id')]) > 0) continue;
        $out[] = post($modx, $r);
    }
    return $out;
}
function opt(array $options, string $key): string
{
    $v = $options[$key] ?? '';
    if (is_array($v)) $v = $v['value'] ?? $v[0] ?? '';
    if (is_array($v)) $v = $v[0] ?? '';
    return clean($v, 100);
}
function money(float $n): string
{
    if ($n <= 0 || !is_finite($n)) return 'Цена уточняется';
    $s = number_format($n, 2, ',', ' ');
    $s = rtrim(rtrim($s, '0'), ',');
    return $s . ' ₽';
}
function product(modX $modx, array $p): array
{
    $o = is_array($p['options'] ?? null) ? $p['options'] : [];
    $min = max(0, (float)opt($o, 'dough_min'));
    $max = max(0, (float)opt($o, 'dough_max'));
    if ($min > 0 && $max > 0 && $max < $min) [$min,$max] = [$max,$min];
    $weight = $min > 0 && $max > 0 ? ($min === $max ? (string)$min : $min . '–' . $max) . ' г' : ($min > 0 ? 'от ' . $min . ' г' : ($max > 0 ? 'до ' . $max . ' г' : ''));
    $size = [];
    foreach (['diameter'=>'Ø ', 'length'=>'Д ', 'width'=>'Ш ', 'height'=>'В '] as $key=>$label) {
        $v = opt($o, $key); if (is_numeric($v) && (float)$v > 0) $size[] = $label . $v . ' см';
    }
    $price = (float)($p['price'] ?? 0);
    $old = (float)($p['old_price'] ?? 0);
    $photo = (string)(($p['thumb'] ?? '') ?: ($p['image'] ?? ''));
    if ($photo === '') $photo = '/assets/components/minishop3/img/web/ms3_small.png';
    // Native gallery URLs can be site-relative or absolute; disallow non-http schemes.
    if (!preg_match('~^(?:https?://|/?assets/)~i', $photo)) $photo = '/assets/components/minishop3/img/web/ms3_small.png';
    elseif (!preg_match('~^https?://~i', $photo)) $photo = '/' . ltrim($photo, '/');
    return [
        'id' => (int)$p['id'], 'title' => clean($p['pagetitle'] ?? '', 180),
        'url' => (string)$modx->makeUrl((int)$p['id'], 'web', '', 'full'), 'photo' => $photo,
        'sku' => clean($p['article'] ?? '', 80), 'shape' => opt($o, 'shape'),
        'min' => $min, 'max' => $max, 'weight' => $weight, 'size' => implode(' · ', $size),
        'price' => $price, 'old_price' => $old, 'price_text' => money($price), 'old_price_text' => money($old),
    ];
}
function catalog(modX $modx): array
{
    if (!$modx->services->has('ms3')) return [[], false];
    $modx->services->get('ms3')->initialize('web');
    $service = $modx->services->get('ms3_product_catalog');
    $out = []; $seen = []; $total = 0;
    for ($offset = 0; $offset < MAX_CATALOG; $offset += 100) {
        $page = $service->getList(['context'=>'web','limit'=>100,'offset'=>$offset,'sort'=>'id','dir'=>'ASC','include_options'=>1,'include_images'=>0,'include_content'=>0,'include_seo'=>0]);
        $total = (int)($page['total'] ?? 0);
        $items = $page['items'] ?? [];
        foreach ($items as $p) {
            $id = (int)($p['id'] ?? 0);
            if ($id <= 0 || isset($seen[$id])) continue;
            $seen[$id] = true; $out[] = product($modx, $p);
        }
        if (count($items) < 100 || $offset + 100 >= $total) break;
    }
    return [$out, $total > MAX_CATALOG];
}
function build(modX $modx, string $mode): array
{
    $result = ['categories'=>[], 'feature'=>[], 'posts'=>[], 'current'=>[], 'related'=>[], 'recommended'=>[], 'finder'=>[], 'shapes'=>[], 'catalog_limited'=>false];
    if ($modx->context->key !== 'web' || !$modx->resource instanceof modResource) return $result;
    // Catalog price/visibility may depend on the storefront principal.
    $modx->resource->set('cacheable', 0);
    $r = $modx->resource;
    foreach (CATEGORIES as $key=>$label) $result['categories'][] = ['key'=>$key,'label'=>$label];
    if ($mode === 'listing') {
        $list = posts($modx, (int)$r->get('id'));
        $result['feature'] = array_shift($list) ?: [];
        $result['posts'] = $list;
        return $result;
    }
    $current = post($modx, $r);
    $result['current'] = $current;
    $siblings = array_values(array_filter(posts($modx, (int)$r->get('parent')), static fn($p) => $p['id'] !== $current['id']));
    usort($siblings, static fn($a,$b) => (int)($b['category'] === $current['category']) <=> (int)($a['category'] === $current['category']));
    $result['related'] = array_slice($siblings, 0, 3);
    $requested = array_values(array_unique(array_filter(array_map(__NAMESPACE__ . '\\skuKey', preg_split('/[,;\r\n]+/', $current['product_skus']) ?: []))));
    $guide = $current['alias'] === 'kak-vybrat-korzinku';
    if (!$guide && !$requested) return $result;
    try {
        [$products, $limited] = catalog($modx);
        $result['catalog_limited'] = $limited;
        foreach (array_slice($requested, 0, 8) as $key) {
            foreach ($products as $p) {
                if (skuKey($p['sku']) !== $key || $p['price'] <= 0) continue;
                $result['recommended'][] = $p; break;
            }
        }
        if ($guide) {
            $result['finder'] = array_values(array_filter($products, static fn($p) => $p['price'] > 0 && ($p['min'] > 0 || $p['max'] > 0)));
            usort($result['finder'], static fn($a,$b) => ($a['min'] ?: $a['max']) <=> ($b['min'] ?: $b['max']));
            $shapes = array_values(array_unique(array_filter(array_column($result['finder'], 'shape'))));
            natcasesort($shapes); $result['shapes'] = array_values($shapes);
        }
    } catch (\Throwable $e) {
        $modx->log(modX::LOG_LEVEL_ERROR, '[HF Editorial] related catalog unavailable');
    }
    return $result;
}
