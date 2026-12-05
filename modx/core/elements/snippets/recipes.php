<?php
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX) return '{}';
try {
    require_once MODX_CORE_PATH . 'elements/editorial/Recipes.php';
    return json_encode(\HlebForma\Recipes\build($modx, (string)($scriptProperties['mode'] ?? 'listing')), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_THROW_ON_ERROR);
} catch (\Throwable $e) {
    $modx->log(\MODX\Revolution\modX::LOG_LEVEL_ERROR, '[HF Recipes] data unavailable');
    return '{}';
}
