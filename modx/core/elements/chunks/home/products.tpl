{set $homeProductsJson = '!msProducts' | snippet : [
    'parents' => 2,
    'depth' => 10,
    'limit' => 9,
    'where' => ['Data.favorite' => 1],
    'sortby' => 'menuindex',
    'sortdir' => 'ASC',
    'showZeroPrice' => 0,
    'includeOptions' => 'dough_min,dough_max',
    'withCurrency' => 1,
    'return' => 'json'
]}
{set $homeProducts = $homeProductsJson | fromJSON}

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
            {* Complete msProducts before calling msGallery: both use the shared pdoTools Fetch service. *}
            {foreach $homeProducts as $product}
                {set $gallery = 'msGallery' | snippet : [
                    'product' => $product.id,
                    'filetype' => 'image',
                    'sortby' => 'position',
                    'sortdir' => 'ASC',
                    'limit' => 2,
                    'thumbnails' => 'medium',
                    'return' => 'data'
                ]}
                {include 'file:chunks/shop/product-card.tpl' product=$product gallery=$gallery}
            {/foreach}
        {else}
            <p class="hf-preview-note">Подборка товаров скоро появится. Пока загляните в каталог.</p>
        {/if}
    </div>
 </div>
</section>
