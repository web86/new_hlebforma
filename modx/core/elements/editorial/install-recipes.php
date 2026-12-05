<?php
/** CLI installer: php core/elements/editorial/install-recipes.php [--apply].
 * Creates drafts only. Existing objects and contents are never overwritten.
 */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$apply = in_array('--apply', $argv, true);
if (in_array('--publish', $argv, true)) { fwrite(STDERR, "Recipes must be reviewed and published manually.\n"); exit(1); }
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
    $seed = json_decode(file_get_contents(__DIR__ . '/recipes-seed.json'), true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($seed) || count($seed) !== 6) throw new RuntimeException('Unexpected seed');
    $snippet = getOrCreate($modx, modSnippet::class, ['name'=>'hfRecipes'], ['snippet'=>"return require MODX_CORE_PATH . 'elements/snippets/recipes.php';", 'description'=>'Hleb-Forma recipe data'], $apply);
    $listingTemplate = getOrCreate($modx, modTemplate::class, ['templatename'=>'Recipes'], ['content'=>"{include 'file:templates/recipes.tpl'}", 'description'=>'Hleb-Forma recipe listing'], $apply);
    $recipeTemplate = getOrCreate($modx, modTemplate::class, ['templatename'=>'Recipe'], ['content'=>"{include 'file:templates/recipe.tpl'}", 'description'=>'Hleb-Forma recipe'], $apply);
    $definitions = [
        'hf_article_cover'=>['Обложка статьи','image',''],
        'hf_article_cover_alt'=>['Описание обложки (alt)','text',''],
        'hf_recipe_type'=>['Брожение','listbox','На закваске==sourdough||На дрожжах==yeast'],
        'hf_recipe_kind'=>['Вид хлеба','listbox','Пшеничный==wheat||Ржано-пшеничный==rye||Багеты и батоны==baguette'],
        'hf_recipe_shape'=>['Форма корзинки','listbox','Круглая==round||Овальная==oval||Багетная==baguette'],
        'hf_recipe_level'=>['Сложность','listbox','Простой==easy||Средний==medium'],
        'hf_recipe_minutes'=>['Общее время (минуты)','number',''],
        'hf_recipe_ingredients'=>['Ингредиенты (название | граммы | роль)','textarea',''],
        'hf_recipe_tip'=>['Совет пекарю','textarea',''],
    ];
    foreach ($definitions as $name=>$def) {
        $values = ['caption'=>$def[0],'type'=>$def[1],'elements'=>$def[2],'default_text'=>''];
        if ($name==='hf_recipe_ingredients') $values['description']='Один ингредиент на строку. Роли: flour, water, starter (100% гидратации), salt, yeast, fat, sugar, other. Пример: Мука | 400 | flour';
        $tv = getOrCreate($modx, modTemplateVar::class, ['name'=>$name], $values, $apply);
        if ($tv && $recipeTemplate) getOrCreate($modx, modTemplateVarTemplate::class, ['tmplvarid'=>(int)$tv->get('id'),'templateid'=>(int)$recipeTemplate->get('id')], ['rank'=>0], $apply);
    }
    $parentResource = $modx->getObject(modResource::class,['context_key'=>'web','parent'=>0,'alias'=>'recipes','deleted'=>0]);
    if (!$parentResource) {
        $collision = $modx->getObject(modResource::class,['context_key'=>'web','uri:IN'=>['recipes','recipes/'],'deleted'=>0]);
        if ($collision) throw new RuntimeException('Existing recipes URI belongs to another resource; configure manually.');
        out(($apply?'CREATE ':'PLAN ') . '/recipes/');
        if ($apply) {
            $parentResource = $modx->newObject(modDocument::class);
            $parentResource->fromArray(['pagetitle'=>'Рецепты хлеба','description'=>'Рецепты на закваске и дрожжах, пересчёт ингредиентов и подбор корзинок для расстойки по весу теста.','alias'=>'recipes','uri'=>'recipes/','uri_override'=>1,'context_key'=>'web','parent'=>0,'template'=>(int)$listingTemplate->get('id'),'published'=>1,'publishedon'=>time(),'isfolder'=>1,'hidemenu'=>1,'searchable'=>0,'cacheable'=>0,'class_key'=>modDocument::class]);
            if (!$parentResource->save()) throw new RuntimeException('Could not create recipes container');
        }
    } else {
        out('EXISTS /recipes/ ID=' . $parentResource->get('id') . ' (preserved)');
        if ($listingTemplate && (int)$parentResource->get('template') !== (int)$listingTemplate->get('id')) out('NOTE: assign Recipes template manually if appropriate.');
    }
    $parent = $parentResource ? (int)$parentResource->get('id') : 0;
    foreach ($seed as $p) {
        $alias = (string)$p['alias'];
        if (!preg_match('/^[a-z0-9-]+$/D',$alias)) throw new RuntimeException('Invalid seed alias');
        $uri = 'recipes/' . $alias . '/';
        $existing = $parent ? $modx->getObject(modResource::class,['context_key'=>'web','parent'=>$parent,'alias'=>$alias,'deleted'=>0]) : null;
        $collision = $modx->getObject(modResource::class,['context_key'=>'web','uri:IN'=>[$uri,rtrim($uri,'/')],'deleted'=>0]);
        if ($existing || $collision) {out('SKIP existing ' . $uri);continue;}
        out(($apply?'CREATE ':'PLAN ') . $uri . ' [draft]');
        if (!$apply) continue;
        $resource = $modx->newObject(modDocument::class);
        $resource->fromArray(['pagetitle'=>$p['title'],'description'=>$p['description'],'introtext'=>$p['description'],'content'=>$p['content'],'alias'=>$alias,'uri'=>$uri,'uri_override'=>1,'context_key'=>'web','parent'=>$parent,'template'=>(int)$recipeTemplate->get('id'),'published'=>0,'isfolder'=>0,'hidemenu'=>1,'searchable'=>1,'cacheable'=>0,'menuindex'=>(int)$p['menuindex'],'class_key'=>modDocument::class]);
        if (!$resource->save()) throw new RuntimeException('Could not create ' . $uri);
        foreach (['cover','cover_alt','type','kind','shape','level','minutes','ingredients','tip'] as $field) {
            $prefix = in_array($field,['cover','cover_alt'],true) ? 'hf_article_' : 'hf_recipe_';
            if (!$resource->setTVValue($prefix . $field,(string)$p[$field])) throw new RuntimeException('Could not set TV ' . $field . ' for ' . $uri . '; draft preserved');
        }
    }
    out($apply?'Finished. Clear MODX cache; review each recipe before publishing.':'Dry run only. Add --apply to create missing objects.');
} catch (\Throwable $e) {
    fwrite(STDERR,'Stopped: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
