<?php
/**
 * Optional CLI installer for the eight approved prototype texts.
 * Run from the MODX web root: php core/elements/editorial/install-articles.php
 * Add --apply to create missing objects. Add --publish only to publish newly created articles.
 * Existing resources, templates, TVs and snippets are never overwritten.
 */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$apply = in_array('--apply', $argv, true);
$publish = in_array('--publish', $argv, true);
if ($publish && !$apply) { fwrite(STDERR, "--publish requires --apply\n"); exit(1); }
$root = getcwd();
if (!is_string($root) || !is_file($root . '/index.php') || !is_file($root . '/config.core.php')) {
    fwrite(STDERR, "Run from the MODX web root (index.php and config.core.php).\n"); exit(1);
}
define('MODX_API_MODE', true);
require $root . '/index.php';
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX || $modx->context->key !== 'web') {
    fwrite(STDERR, "MODX web context unavailable.\n"); exit(1);
}
if (realpath(MODX_CORE_PATH . 'elements/editorial') !== realpath(__DIR__)) {
    fwrite(STDERR, "Installer does not belong to the current MODX installation.\n"); exit(1);
}
use MODX\Revolution\modTemplate;
use MODX\Revolution\modSnippet;
use MODX\Revolution\modTemplateVar;
use MODX\Revolution\modTemplateVarTemplate;
use MODX\Revolution\modResource;
use MODX\Revolution\modDocument;
function out(string $s): void { echo $s . PHP_EOL; }
function getOrCreate($modx, string $class, array $criteria, array $values, bool $apply) {
    $object = $modx->getObject($class, $criteria);
    if ($object) {
        // Refuse to attach editorial TVs to an unrelated same-name template.
        $field = $class === modTemplate::class ? 'content' : ($class === modSnippet::class ? 'snippet' : ($class === modTemplateVar::class ? 'type' : ''));
        if ($field !== '' && trim((string)$object->get($field)) !== trim((string)$values[$field])) {
            throw new RuntimeException('Existing object differs; inspect manually: ' . json_encode($criteria));
        }
        out('EXISTS ' . json_encode($criteria, JSON_UNESCAPED_UNICODE));
        return $object;
    }
    out(($apply ? 'CREATE ' : 'PLAN ') . json_encode($criteria, JSON_UNESCAPED_UNICODE));
    if (!$apply) return null;
    $object = $modx->newObject($class);
    // modTemplateVarTemplate has a non-generated composite primary key.
    $object->fromArray($criteria + $values, '', $class === modTemplateVarTemplate::class);
    if (!$object->save()) throw new RuntimeException('Could not save ' . json_encode($criteria));
    return $object;
}
try {
    $seed = json_decode(file_get_contents(__DIR__ . '/articles-seed.json'), true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($seed) || count($seed) !== 8) throw new RuntimeException('Unexpected seed');
    $snippet = getOrCreate($modx, modSnippet::class, ['name'=>'hfEditorial'], ['snippet'=>"return require MODX_CORE_PATH . 'elements/snippets/editorial.php';", 'description'=>'Hleb-Forma editorial data'], $apply);
    $blogTemplate = getOrCreate($modx, modTemplate::class, ['templatename'=>'Blog'], ['content'=>"{include 'file:templates/blog.tpl'}", 'description'=>'Hleb-Forma article listing'], $apply);
    $articleTemplate = getOrCreate($modx, modTemplate::class, ['templatename'=>'Article'], ['content'=>"{include 'file:templates/article.tpl'}", 'description'=>'Hleb-Forma article'], $apply);
    $definitions = [
        'hf_article_cover'=>['Обложка статьи','image',''],
        'hf_article_cover_alt'=>['Описание обложки (alt)','text',''],
        'hf_article_category'=>['Рубрика статьи','listbox','Выбор корзинок==choice||Уход==care||Хлебопечение==baking||Материалы==material'],
        'hf_article_facts'=>['Что важно знать (каждый факт с новой строки)','textarea',''],
        'hf_article_products'=>['Рекомендуемые артикулы (через запятую)','text',''],
        'hf_article_author'=>['Автор статьи','text',''],
    ];
    foreach ($definitions as $name=>$def) {
        $tv = getOrCreate($modx, modTemplateVar::class, ['name'=>$name], ['caption'=>$def[0], 'type'=>$def[1], 'elements'=>$def[2], 'default_text'=>''], $apply);
        if ($tv && $articleTemplate) getOrCreate($modx, modTemplateVarTemplate::class, ['tmplvarid'=>(int)$tv->get('id'),'templateid'=>(int)$articleTemplate->get('id')], ['rank'=>0], $apply);
    }
    // Check exact alias and URI collisions before creating resources.
    $blog = $modx->getObject(modResource::class, ['context_key'=>'web','parent'=>0,'alias'=>'blog','deleted'=>0]);
    if (!$blog) {
        $collision = $modx->getObject(modResource::class, ['context_key'=>'web','uri:IN'=>['blog','blog/'],'deleted'=>0]);
        if ($collision) throw new RuntimeException('Existing blog URI belongs to another resource; configure manually.');
        out(($apply?'CREATE ':'PLAN ') . '/blog/');
        if ($apply) {
            $blog = $modx->newObject(modDocument::class);
            $blog->fromArray(['pagetitle'=>'Статьи и советы','longtitle'=>'Для тех, кто печёт хлеб','description'=>'Практические советы о выборе корзинок, натуральном ротанге, расстойке теста и уходе за формами.','alias'=>'blog','uri'=>'blog/','uri_override'=>1,'context_key'=>'web','parent'=>0,'template'=>(int)$blogTemplate->get('id'),'published'=>1,'publishedon'=>time(),'isfolder'=>1,'hidemenu'=>1,'searchable'=>0,'cacheable'=>0,'class_key'=>modDocument::class]);
            if (!$blog->save()) throw new RuntimeException('Could not create blog');
        }
    } else {
        out('EXISTS /blog/ ID=' . $blog->get('id') . ' (preserved)');
        if ($blogTemplate && (int)$blog->get('template') !== (int)$blogTemplate->get('id')) out('NOTE: assign Blog template manually if appropriate.');
    }
    $parent = $blog ? (int)$blog->get('id') : 0;
    foreach ($seed as $p) {
        $alias = (string)$p['alias'];
        if (!preg_match('/^[a-z0-9-]+$/D', $alias)) throw new RuntimeException('Invalid seed alias');
        $uri = 'blog/' . $alias . '/';
        $existing = $parent ? $modx->getObject(modResource::class, ['context_key'=>'web','parent'=>$parent,'alias'=>$alias,'deleted'=>0]) : null;
        $collision = $modx->getObject(modResource::class, ['context_key'=>'web','uri:IN'=>[$uri,rtrim($uri,'/')],'deleted'=>0]);
        if ($existing || $collision) { out('SKIP existing ' . $uri); continue; }
        out(($apply?'CREATE ':'PLAN ') . $uri . ($publish?' [published]':' [draft]'));
        if (!$apply) continue;
        $resource = $modx->newObject(modDocument::class);
        $resource->fromArray(['pagetitle'=>$p['title'],'description'=>$p['description'],'introtext'=>$p['description'],'content'=>$p['content'],'alias'=>$alias,'uri'=>$uri,'uri_override'=>1,'context_key'=>'web','parent'=>$parent,'template'=>(int)$articleTemplate->get('id'),'published'=>0,'isfolder'=>0,'hidemenu'=>1,'searchable'=>1,'cacheable'=>0,'menuindex'=>(int)$p['menuindex'],'class_key'=>modDocument::class]);
        if (!$resource->save()) throw new RuntimeException('Could not create ' . $uri);
        foreach (['cover','cover_alt','category','facts','products','author'] as $field) {
            if (!$resource->setTVValue('hf_article_' . $field, $p[$field])) throw new RuntimeException('Could not set TV ' . $field . ' for ' . $uri . '; draft preserved');
        }
        if ($publish) {$resource->set('published',1);$resource->set('publishedon',time());if(!$resource->save())throw new RuntimeException('Could not publish ' . $uri);}
    }
    out($apply ? 'Finished. Clear MODX cache in the manager; inspect and publish drafts.' : 'Dry run only. Add --apply to create missing objects.');
} catch (\Throwable $e) {
    fwrite(STDERR, 'Stopped: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
