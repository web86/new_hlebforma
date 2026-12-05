<?php
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX) {
    http_response_code(404);
    exit;
}
if (headers_sent()) {
    return 'Yandex ID endpoint must run before page output.';
}
if (!$modx->services->has('ms3')) {
    header('Cache-Control: private, no-store, max-age=0');
    header('Location: /account/?yandex=error', true, 303);
    exit;
}
try {
    $modx->services->get('ms3');
    require_once MODX_CORE_PATH . 'elements/auth/YandexAuth.php';
    \HlebForma\Yandex\handle($modx);
} catch (\Throwable $e) {
    $modx->log(\MODX\Revolution\modX::LOG_LEVEL_ERROR, '[HF Yandex] bootstrap failed');
    header('Cache-Control: private, no-store, max-age=0');
    header('Referrer-Policy: no-referrer');
    header('Location: /account/?yandex=error', true, 303);
    exit;
}
