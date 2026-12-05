<?php
/** CLI installer: php core/elements/engagement/install.php [--apply].
 * Dry run by default; creates only missing objects and the shared table.
 */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$apply = in_array('--apply', $argv, true);
if (count(array_diff(array_slice($argv,1), ['--apply'])) > 0) { fwrite(STDERR, "Usage: install.php [--apply]\n"); exit(1); }
$root = getcwd();
if (!is_string($root) || !is_file($root . '/index.php') || !is_file($root . '/config.core.php')) {
    fwrite(STDERR, "Run from the MODX web root (index.php and config.core.php).\n"); exit(1);
}
define('MODX_API_MODE', true);
require $root . '/index.php';
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX || $modx->context->key !== 'web') {
    fwrite(STDERR, "MODX web context unavailable.\n"); exit(1);
}
if (realpath(MODX_CORE_PATH . 'elements/engagement') !== realpath(__DIR__)) {
    fwrite(STDERR, "Installer does not belong to the current MODX installation.\n"); exit(1);
}
use MODX\Revolution\modTemplate;
use MODX\Revolution\modSnippet;
use MODX\Revolution\modSystemSetting;
use MODX\Revolution\modResource;
use MODX\Revolution\modDocument;
function out(string $s): void { echo $s . PHP_EOL; }
function getOrCreate($modx, string $class, array $criteria, array $values, bool $apply) {
    $object = $modx->getObject($class, $criteria);
    if ($object) {
        // Refuse to attach editorial TVs to an unrelated same-name template.
        $field = $class === modTemplate::class ? 'content' : ($class === modSnippet::class ? 'snippet' : '');
        if ($field !== '' && trim((string)$object->get($field)) !== trim((string)$values[$field])) {
            throw new RuntimeException('Existing object differs; inspect manually: ' . json_encode($criteria));
        }
        out('EXISTS ' . json_encode($criteria, JSON_UNESCAPED_UNICODE));
        return $object;
    }
    out(($apply ? 'CREATE ' : 'PLAN ') . json_encode($criteria, JSON_UNESCAPED_UNICODE));
    if (!$apply) return null;
    $object = $modx->newObject($class);
    // modSystemSetting.key is a non-generated primary key.
    $object->fromArray($criteria + $values, '', $class === modSystemSetting::class);
    if (!$object->save()) throw new RuntimeException('Could not save ' . json_encode($criteria));
    return $object;
}
try {
    $prefix = (string)$modx->getOption('table_prefix',null,'modx_');
    if (!preg_match('/\A[a-zA-Z0-9_]*\z/D',$prefix)) throw new RuntimeException('Invalid table prefix');
    $name = $prefix . 'hf_engagement';
    $table = chr(96) . $name . chr(96);
    $schema = file_get_contents(__DIR__ . '/schema.sql');
    if (!is_string($schema) || !str_contains($schema,'__PREFIX__hf_engagement')) throw new RuntimeException('Schema missing');
    $snippet = getOrCreate($modx,modSnippet::class,['name'=>'hfEngagementApi'],['snippet'=>"return require MODX_CORE_PATH . 'elements/snippets/engagement-api.php';",'description'=>'Hleb-Forma public editorial statistics'],$apply);
    $template = getOrCreate($modx,modTemplate::class,['templatename'=>'EngagementApi'],['content'=>'[[!hfEngagementApi]]','description'=>'Hleb-Forma JSON API'],$apply);
    $r = $modx->getObject(modResource::class,['context_key'=>'web','parent'=>0,'alias'=>'engagement-api','deleted'=>0]);
    $collision = $modx->getObject(modResource::class,['context_key'=>'web','uri:IN'=>['engagement-api','engagement-api/'],'deleted'=>0]);
    if ($collision && (!$r || (int)$collision->get('id') !== (int)$r->get('id'))) throw new RuntimeException('Conflicting API URI');
    if ($r) {
        if (!$template || (int)$r->get('template') !== (int)$template->get('id') || $r->get('uri') !== 'engagement-api' ||
            !$r->get('published') || !$r->get('hidemenu') || $r->get('cacheable') || $r->get('searchable') || $r->get('isfolder')) {
            throw new RuntimeException('Existing API resource differs. Inspect manually; no overwrite.');
        }
        out('EXISTS /engagement-api ID=' . $r->get('id'));
    } else {
        out(($apply?'CREATE ':'PLAN ') . '/engagement-api (slashless, uncached, hidden)');
        if ($apply) {
            $r = $modx->newObject(modDocument::class);
            $r->fromArray(['pagetitle'=>'Engagement API','alias'=>'engagement-api','uri'=>'engagement-api','uri_override'=>1,'context_key'=>'web','parent'=>0,'template'=>(int)$template->get('id'),'published'=>1,'publishedon'=>time(),'isfolder'=>0,'hidemenu'=>1,'searchable'=>0,'cacheable'=>0,'class_key'=>modDocument::class]);
            if (!$r->save()) throw new RuntimeException('Could not create API resource');
        }
    }
    out(($apply?'ENSURE TABLE ':'PLAN TABLE ') . $name);
    if ($apply) {
        if ($modx->exec(str_replace('__PREFIX__',$prefix,$schema)) === false) throw new RuntimeException('Could not create table');
        $s = $modx->prepare("SELECT resource_id,resource_createdon,visitor_hash,view_count,last_view_at,liked FROM {$table} LIMIT 0");
        if (!$s || !$s->execute()) throw new RuntimeException('Unexpected table columns');
        $engine = $modx->prepare("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?");
        if (!$engine || !$engine->execute([$name]) || strcasecmp((string)$engine->fetchColumn(),'InnoDB') !== 0) throw new RuntimeException('Expected InnoDB');
        $pk = $modx->prepare("SHOW INDEX FROM {$table} WHERE Key_name = 'PRIMARY'");
        if (!$pk || !$pk->execute()) throw new RuntimeException('Missing unique key');
        $columns = [];
        foreach ($pk->fetchAll(\PDO::FETCH_ASSOC) as $row) $columns[(int)$row['Seq_in_index']] = $row['Column_name'];
        ksort($columns);
        if (array_values($columns) !== ['resource_id','resource_createdon','visitor_hash']) throw new RuntimeException('Unexpected primary key');
    }
    // Activate only after table/endpoint setup; an existing disabled setting is preserved.
    $flag = getOrCreate($modx,modSystemSetting::class,['key'=>'hf_engagement_enabled'],['value'=>'1','xtype'=>'combo-boolean','namespace'=>'core','area'=>'site'],$apply);
    if ($flag && !filter_var($flag->get('value'),FILTER_VALIDATE_BOOLEAN)) out('NOTE: hf_engagement_enabled is disabled; enable manually after verification.');
    out($apply?'Finished. Clear MODX cache in the manager and open a published article.':'Dry run only. Add --apply to create missing objects and table.');
} catch (\Throwable $e) {
    fwrite(STDERR,'Stopped: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
