<?php
/**
 * Hleb-Forma confirmation gate for the native msGetOrder snippet.
 * Register hfOrderConfirmation: return require MODX_CORE_PATH . 'elements/snippets/order-confirmation.php';
 * This resource must be non-cacheable. No customer data or payment links are output.
 */
if (!isset($modx) || !$modx instanceof \MODX\Revolution\modX) {
    return '';
}
if (!headers_sent()) {
    header('Cache-Control: private, no-store, max-age=0');
    header('Referrer-Policy: no-referrer');
}
$unavailable = '<div class="hf-order-result-card"><h1>Подтверждение заказа</h1><p>Не удалось подтвердить заказ в этой сессии. Если вы уже отправили заказ, не оформляйте его повторно до проверки магазином.</p><a class="button button-outline" href="/#contacts">Связаться с нами</a><a class="text-link" href="/katalog/">В каталог</a></div>';
$uuid = $_GET['msorder'] ?? null;
if (!is_string($uuid) || !preg_match('/\A[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\z/i', $uuid)) {
    return $unavailable;
}
if (!$modx->services->has('ms3')) {
    return $unavailable;
}
$ms3 = $modx->services->get('ms3');
$ms3->initialize($modx->context->key);
$order = $modx->getObject(\MiniShop3\Model\msOrder::class, ['uuid' => $uuid, 'context' => $modx->context->key]);
$draftStatus = (int) $modx->getOption('ms3_status_draft', null, 1) ?: 1;
if (!$order || (int) $order->get('status_id') === $draftStatus || trim((string) $order->get('num')) === '') {
    return $unavailable;
}
// Do not allow numeric ID lookup or guest user_id=0 matching another guest.
// A confirmation link is valid only in the browser session that submitted this order.
$sessionOrders = $_SESSION['ms3']['orders'] ?? [];
if (!is_array($sessionOrders) || !in_array((int) $order->get('id'), array_map('intval', $sessionOrders), true)) {
    return $unavailable;
}
$result = $modx->runSnippet('msGetOrder', [
    'id' => $uuid,
    'tpl' => '@FILE chunks/checkout/confirmation.tpl',
    'payStatus' => '',
]);
return is_string($result) && str_contains($result, 'data-hf-order-confirmed') ? $result : $unavailable;
