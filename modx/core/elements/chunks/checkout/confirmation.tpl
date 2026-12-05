<div class="hf-order-result-card" data-hf-order-confirmed>
    <div class="hf-order-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></div>
    <h1>Заказ оформлен!</h1>
    <p>Номер заказа: <strong>{$order.num|escape}</strong></p>
    <p class="hf-co-hint">Заказ зарегистрирован в магазине. Оплата и дальнейшее получение — согласно выбранным условиям.</p>
    <div class="hf-order-confirmed-items">
        {foreach $products as $item}
            <div><span>{if $item.name?}{$item.name|escape}{else}{$item.pagetitle|escape}{/if} · {$item.count|escape} шт.</span><strong>{$item.cost_formatted|escape}</strong></div>
        {/foreach}
    </div>
    <dl class="hf-co-costs">
        {if $delivery.name?}<div><dt>Доставка</dt><dd>{$delivery.name|lexicon|escape}</dd></div>{/if}
        {if $payment.name?}<div><dt>Оплата</dt><dd>{$payment.name|lexicon|escape}</dd></div>{/if}
        <div><dt>Товары</dt><dd>{$total.cart_cost_formatted|escape}</dd></div>
        <div><dt>Стоимость доставки</dt><dd>{$total.delivery_cost_formatted|escape}</dd></div>
        <div class="hf-co-total"><dt>Итого</dt><dd>{$total.cost_formatted|escape}</dd></div>
    </dl>
    <a href="/katalog/" class="button button-dark">Продолжить покупки ↗</a>
    <a href="/#contacts" class="text-link">Связаться с магазином</a>
</div>
