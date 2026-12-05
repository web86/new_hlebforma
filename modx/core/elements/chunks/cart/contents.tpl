<div class="hf-cart-feedback" data-hf-cart-feedback role="status" aria-live="polite">Загружаем корзину…</div>
<button class="button button-outline hf-cart-retry" type="button" data-hf-cart-refresh hidden>Обновить корзину</button>
<div class="hf-cart-empty" data-hf-cart-empty hidden>
    <svg viewBox="0 0 48 48" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 10h7l5 25h23l5-19H14"/><circle cx="21" cy="41" r="2.5"/><circle cx="36" cy="41" r="2.5"/></svg>
    <h3>В корзине пока пусто</h3><p>Выберите корзинки и инструменты для своей выпечки.</p><a class="button button-dark" href="/katalog/">Перейти в каталог ↗</a>
</div>
<div class="hf-cart-content" data-hf-cart-content hidden>
    <div class="hf-cart-items" data-hf-cart-items aria-label="Товары в корзине"></div>
    <div class="hf-cart-summary">
        <div class="hf-cart-total"><span>Итого за товары</span><strong data-hf-cart-total>—</strong></div>
        <p>Стоимость доставки будет рассчитана при оформлении заказа.</p>
        {if $drawerMode}
            <a class="button button-dark hf-cart-checkout" href="/checkout/" data-hf-checkout-link>Оформить заказ ↗</a>
            <a class="hf-cart-continue" href="/cart/">Перейти в корзину ↗</a>
            <button class="hf-cart-continue" type="button" data-hf-cart-close>Продолжить покупки</button>
        {else}
            <a class="button button-dark hf-cart-checkout" href="/checkout/" data-hf-checkout-link>Оформить заказ ↗</a>
            <a class="hf-cart-continue" href="/katalog/">Продолжить покупки ↗</a>
        {/if}
    </div>
</div>
<noscript><p>Для работы корзины необходимо включить JavaScript.</p><a href="/katalog/">В каталог ↗</a></noscript>
