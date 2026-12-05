<?php
declare(strict_types=1);

namespace HlebForma\Recipes;

use MODX\Revolution\modX;
use MODX\Revolution\modResource;
use MODX\Revolution\modResourceGroupResource;
use function HlebForma\Editorial\clean;
use function HlebForma\Editorial\cover;
use function HlebForma\Editorial\catalog;

require_once __DIR__ . '/Editorial.php';

const TYPES = ['sourdough'=>'На закваске', 'yeast'=>'На дрожжах'];
const KINDS = ['wheat'=>'Пшеничный', 'rye'=>'Ржано-пшеничный', 'baguette'=>'Багеты и батоны'];
const LEVELS = ['easy'=>'Простой', 'medium'=>'Средний'];
const SHAPES = ['round'=>'Круглая', 'oval'=>'Овальная', 'baguette'=>'Багетная'];
const ROLES = ['flour','water','starter','salt','yeast','fat','sugar','other'];

function fmt(float $n): string { return rtrim(rtrim(number_format($n, 1, ',', ' '), '0'), ','); }
function duration(int $minutes): string
{
    if ($minutes <= 0) return 'Не указано';
    $h = intdiv($minutes, 60); $m = $minutes % 60;
    return trim(($h ? $h . ' ч ' : '') . ($m ? $m . ' мин' : ''));
}
function parseIngredients(string $raw): array
{
    $rows = preg_split('/\R/u', trim($raw)) ?: [];
    $items = [];
    foreach ($rows as $row) {
        if (trim($row) === '') continue;
        $parts = array_map('trim', explode('|', $row));
        if (count($parts) !== 3 || !in_array($parts[2], ROLES, true)) return [];
        $name = clean($parts[0], 180);
        $number = str_replace(',', '.', $parts[1]);
        if ($name === '' || !preg_match('/^\d+(?:\.\d)?$/D', $number)) return [];
        $grams = (float)$number;
        if ($grams <= 0 || $grams > 2000 || count($items) >= 40) return [];
        $items[] = ['name'=>$name, 'grams'=>$grams, 'text'=>fmt($grams), 'role'=>$parts[2]];
    }
    return $items;
}
function recipe(modX $modx, modResource $r): array
{
    $type = clean($r->getTVValue('hf_recipe_type'), 30);
    $kind = clean($r->getTVValue('hf_recipe_kind'), 30);
    $level = clean($r->getTVValue('hf_recipe_level'), 30);
    $shape = clean($r->getTVValue('hf_recipe_shape'), 30);
    $minutes = max(0, min(10080, (int)$r->getTVValue('hf_recipe_minutes')));
    $ingredients = parseIngredients((string)$r->getTVValue('hf_recipe_ingredients'));
    $weight = array_sum(array_column($ingredients, 'grams'));
    $totals = array_fill_keys(ROLES, 0.0);
    foreach ($ingredients as $row) $totals[$row['role']] += $row['grams'];
    // Same 100% hydration starter convention as prototype, not variable hydration.
    $flour = $totals['flour'] + $totals['starter'] / 2;
    $water = $totals['water'] + $totals['starter'] / 2;
    $valid = isset(TYPES[$type], KINDS[$kind], LEVELS[$level], SHAPES[$shape]) && $weight >= 250 && $weight <= 2000 && $flour > 0 && $minutes > 0;
    $percentages = [];
    if ($valid) {
        foreach ($ingredients as $row) {
            if (in_array($row['role'], ['flour','water','starter'], true)) continue;
            $percentages[] = ['name'=>$row['name'], 'text'=>fmt($row['grams'] / $flour * 100) . '%'];
        }
    }
    return [
        'id'=>(int)$r->get('id'), 'url'=>(string)$modx->makeUrl((int)$r->get('id'), 'web', '', 'full'),
        'title'=>clean($r->get('pagetitle'), 200), 'description'=>clean($r->get('introtext') ?: $r->get('description'), 420),
        'cover'=>cover($r->getTVValue('hf_article_cover')), 'cover_alt'=>clean($r->getTVValue('hf_article_cover_alt'), 220),
        'type'=>$type, 'type_label'=>TYPES[$type] ?? 'Не указано',
        'kind'=>$kind, 'kind_label'=>KINDS[$kind] ?? 'Не указано',
        'level'=>$level, 'level_label'=>LEVELS[$level] ?? 'Не указано',
        'shape'=>$shape, 'shape_label'=>SHAPES[$shape] ?? 'Не указано',
        'minutes'=>$minutes, 'duration'=>duration($minutes), 'ingredients'=>$ingredients,
        'weight'=>$weight, 'weight_text'=>fmt((float)$weight),
        'hydration'=>$valid ? fmt($water / $flour * 100) . '%' : '—',
        'percentages'=>$percentages, 'tip'=>clean($r->getTVValue('hf_recipe_tip'), 1200),
        'valid'=>$valid, 'draft'=>!(bool)$r->get('published'),
    ];
}
function publicDocument(modX $modx, modResource $r): bool
{
    return $r->checkPolicy('view') && $modx->getCount(modResourceGroupResource::class, ['document'=>$r->get('id')]) === 0;
}
function listing(modX $modx, int $parent): array
{
    if ($parent <= 0) return [];
    $q = $modx->newQuery(modResource::class);
    $q->where(['parent'=>$parent,'context_key'=>'web','published'=>1,'deleted'=>0,'isfolder'=>0,'class_key'=>'MODX\\Revolution\\modDocument']);
    $q->sortby('menuindex','ASC'); $q->sortby('id','ASC'); $q->limit(200);
    $out = [];
    foreach ($modx->getCollection(modResource::class,$q) as $r) {
        if (!publicDocument($modx,$r)) continue;
        $item = recipe($modx,$r);
        if ($item['valid']) $out[] = $item;
    }
    return $out;
}
function shapeKey(string $shape): string
{
    $s = mb_strtolower(trim($shape), 'UTF-8');
    // Reuse the storefront catalog's known shape aliases; no substring matching.
    foreach ([
        'round'=>['round','круглая','круглый','круглые','круглые формы'],
        'oval'=>['oval','овальная','овальный','овальные','овальные формы'],
        'baguette'=>['baguette','багетная','багетный','багетные'],
    ] as $key=>$aliases) if (in_array($s,$aliases,true)) return $key;
    return '';
}
function pick(array $products, float $weight): array
{
    $ranked = [];
    foreach ($products as $p) {
        $min = (float)$p['min']; $max = (float)$p['max'];
        if ($min <= 0 && $max <= 0) continue;
        $exact = $min > 0 && $max > 0 && $weight >= $min && $weight <= $max;
        $distance = $min > 0 && $max > 0 ? max($min-$weight,$weight-$max,0) : abs(($min ?: $max)-$weight);
        $ranked[] = ['item'=>$p,'exact'=>$exact,'distance'=>$distance];
    }
    usort($ranked,static fn($a,$b)=>(int)$b['exact']<=>(int)$a['exact'] ?: $a['distance']<=>$b['distance'] ?: $a['item']['price']<=>$b['item']['price'] ?: $a['item']['id']<=>$b['item']['id']);
    return $ranked[0] ?? ['item'=>[],'exact'=>false];
}
function build(modX $modx, string $mode): array
{
    $result = ['recipes'=>[], 'current'=>[], 'related'=>[], 'products'=>[], 'picked'=>['item'=>[],'exact'=>false], 'limited'=>false, 'feature'=>[]];
    if ($modx->context->key !== 'web' || !$modx->resource instanceof modResource) return $result;
    if ($mode === 'home') {
        $parent = $modx->getObject(modResource::class,['context_key'=>'web','parent'=>0,'alias'=>'recipes','published'=>1,'deleted'=>0]);
        if ($parent && publicDocument($modx,$parent)) {
            $list = listing($modx,(int)$parent->get('id'));
            $result['feature'] = $list[0] ?? [];
        }
        return $result;
    }
    $r = $modx->resource;
    $r->set('cacheable',0);
    if ($mode === 'listing') {
        $result['recipes'] = listing($modx,(int)$r->get('id'));
        return $result;
    }
    if ($mode !== 'recipe') return $result;
    $current = recipe($modx,$r);
    $result['current'] = $current;
    $siblings = listing($modx,(int)$r->get('parent'));
    $result['related'] = array_slice(array_values(array_filter($siblings,static fn($p)=>$p['id']!==$current['id'])),0,3);
    if (!$current['valid']) return $result;
    try {
        [$products,$limited] = catalog($modx);
        $result['products'] = array_values(array_filter($products,static fn($p)=>$p['price']>0 && ($p['min']>0 || $p['max']>0) && shapeKey($p['shape'])===$current['shape']));
        $result['limited'] = $limited;
        $result['picked'] = pick($result['products'],(float)$current['weight']);
    } catch (\Throwable $e) {
        $modx->log(modX::LOG_LEVEL_ERROR,'[HF Recipes] catalog unavailable');
    }
    return $result;
}
