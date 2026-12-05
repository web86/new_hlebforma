<?php
// Uncached, dedicated MODX resource /search-api (no trailing slash).
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX || headers_sent()) {
    http_response_code(404);
    exit;
}
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: private, no-store, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
try {
    require_once MODX_CORE_PATH . 'elements/search/SearchApi.php';
    \HlebForma\Search\handle($modx);
} catch (\Throwable $e) {
    $modx->log(\MODX\Revolution\modX::LOG_LEVEL_ERROR, '[HF Search] bootstrap failed');
    http_response_code(500);
    echo '{"success":false,"message":"Поиск временно недоступен."}';
    exit;
}
