<?php
// Register as uncached snippet hfFavoritesApi in an isolated technical resource.
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX || headers_sent()) {
    http_response_code(404);
    exit;
}
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: private, no-store, max-age=0');
header('Pragma: no-cache');
header('Referrer-Policy: no-referrer');
header('X-Content-Type-Options: nosniff');
try {
    require_once MODX_CORE_PATH . 'elements/favorites/FavoritesApi.php';
    \HlebForma\Favorites\handle($modx);
} catch (\Throwable $e) {
    $modx->log(\MODX\Revolution\modX::LOG_LEVEL_ERROR, '[HF Favorites] bootstrap failed');
    http_response_code(500);
    echo '{"success":false,"message":"Избранное временно недоступно."}';
    exit;
}
