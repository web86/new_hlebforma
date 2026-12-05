{set $homeProducts = '!msProducts' | snippet : [
    'parents' => 2,
    'depth' => 10,
    'limit' => 9,
    'where' => ['Data.favorite' => 1],
    'sortby' => 'menuindex',
    'sortdir' => 'ASC',
    'showZeroPrice' => 0,
    'includeThumbs' => 'medium',
    'includeOptions' => 'shape,dough_min,dough_max',
    'includeTVs' => 'bread_image',
    'tvPrefix' => 'tv_',
    'prepareTVs' => 1,
    'withCurrency' => 1,
    'tpl' => '@FILE chunks/shop/product-card.tpl'
]}

<section class="catalog-v3 container" id="catalog">
 <div class="sticky-catalog-layout">
  <div class="catalog-intro">
   <h2>Корзинки для<br class="catalog-desktop-break"> твоего хлеба</h2>
   <div class="handwritten">Форма имеет значение</div>
   <p>От маленькой круглой буханки до большого овального хлеба. Найди корзинку под вес теста и форму, которую хочешь получить.</p>
   <div class="catalog-actions"><a class="button catalog-all" href="/katalog/">Весь каталог ↗</a><a class="button catalog-sale" href="/akcii/">Акции</a></div>
  </div>
  <div class="products-grid product-v3-grid" id="products">
        {if $homeProducts}
            {$homeProducts}
        {else}
            <p class="hf-preview-note">Подборка товаров скоро появится. Пока загляните в каталог.</p>
        {/if}
    </div>
 </div>
</section>
