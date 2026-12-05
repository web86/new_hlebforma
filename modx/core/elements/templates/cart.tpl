{extends 'file:templates/base.tpl'}

{block 'content'}
    <section class="container hf-cart-page" data-hf-cart-view="page" aria-labelledby="hf-cart-page-title">
        <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Корзина</span></nav>
        <div class="hf-cart-head"><div><h1 id="hf-cart-page-title">Корзина</h1><p class="hf-cart-count" data-hf-cart-count-text></p></div><a class="hf-cart-back" href="/katalog/">← Продолжить покупки</a></div>
        {include 'file:chunks/cart/contents.tpl' drawerMode=0}
    </section>
{/block}
