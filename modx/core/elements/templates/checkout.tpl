{extends 'file:templates/base.tpl'}

{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/checkout.css?v=0.5.0">
{/block}

{block 'content'}
    {set $thanksId = 'ms3_order_redirect_thanks_id' | option}
    {set $thanksUrl = ''}
    {if $thanksId > 0}{set $thanksUrl = $thanksId | url : ['scheme' => 'full']}{/if}
    <section class="container hf-checkout" data-hf-checkout data-hf-thanks-url="{$thanksUrl|escape}" data-hf-offline-payments="{'hf_checkout_offline_payment_ids' | option | escape}" aria-labelledby="hf-checkout-title">
        <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="/cart/">Корзина</a><span aria-hidden="true">/</span><span aria-current="page">Оформление заказа</span></nav>
        <div class="hf-checkout-head"><div><h1 id="hf-checkout-title">Оформление заказа</h1><p>Укажите контакты, выберите доставку и оплату.</p></div><a href="/cart/" class="text-link">← Вернуться в корзину</a></div>
        <p class="hf-checkout-test">Тестовый режим: создаётся настоящий заказ в MiniShop3, без подключения онлайн-оплаты. Используйте тестовые контактные данные.</p>
        <div class="hf-checkout-feedback" data-hf-co-feedback role="status" aria-live="polite">Загружаем данные заказа…</div>
        <a class="button button-outline" href="/checkout/" data-hf-co-reload hidden>Обновить страницу</a>
        <a class="button button-outline" data-hf-co-check-order hidden>Проверить заказ</a>
        <div class="hf-checkout-empty" data-hf-co-empty hidden><h2>Корзина пока пуста</h2><p>Добавьте товары, чтобы оформить заказ.</p><a href="/katalog/" class="button button-dark">Перейти в каталог ↗</a></div>
        {include 'file:chunks/checkout/form.tpl'}
        <noscript><p>Для оформления заказа необходимо включить JavaScript.</p><a href="/cart/">Вернуться в корзину</a></noscript>
    </section>
{/block}

{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/checkout.js?v=0.6.0" defer></script>
{/block}
