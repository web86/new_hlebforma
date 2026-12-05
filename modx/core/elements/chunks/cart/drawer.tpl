{* Shared drawer. Personalized cart contents are never written into cached MODX HTML. *}
<dialog class="hf-cart-drawer" id="hf-cart-drawer" data-hf-cart-view="drawer" data-hf-cart-max="{'ms3_cart_max_count' | option | escape}" data-hf-cart-id-param="{'request_param_id' | option | escape}" aria-labelledby="hf-cart-drawer-title">
    <div class="hf-cart-head">
        <div><h2 id="hf-cart-drawer-title">Корзина</h2><p class="hf-cart-count" data-hf-cart-count-text></p></div>
        <button class="hf-cart-close" type="button" data-hf-cart-close aria-label="Закрыть корзину">×</button>
    </div>
    {include 'file:chunks/cart/contents.tpl' drawerMode=1}
</dialog>
