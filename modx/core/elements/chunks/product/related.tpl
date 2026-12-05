{if $product.parent > 0}
    {set $excludeProduct = '-' ~ $product.id}
    {set $relatedJson = '!msProducts' | snippet : [
        'parents' => $product.parent,
        'depth' => 10,
        'resources' => $excludeProduct,
        'limit' => 4,
        'sortby' => 'menuindex',
        'sortdir' => 'ASC',
        'showZeroPrice' => 0,
        'includeOptions' => 'dough_min,dough_max',
        'withCurrency' => 1,
        'return' => 'json'
    ]}
    {set $relatedProducts = $relatedJson | fromJSON}
    {if $relatedProducts}
        <section class="pdp-related">
            <div class="pdp-section-heading">
                <h2 class="pdp-section-title">Другие модели</h2>
                <a class="text-link" href="{if $categoryUrl}{$categoryUrl|escape}{else}{$catalogUrl|escape}{/if}">Смотреть каталог ↗</a>
            </div>
            <div class="products-grid product-v3-grid">
                {foreach $relatedProducts as $relatedProduct}
                    {set $relatedGallery = 'msGallery' | snippet : [
                        'product' => $relatedProduct.id,
                        'filetype' => 'image',
                        'sortby' => 'position',
                        'sortdir' => 'ASC',
                        'limit' => 2,
                        'thumbnails' => 'medium',
                        'return' => 'data'
                    ]}
                    {include 'file:chunks/shop/product-card.tpl' product=$relatedProduct gallery=$relatedGallery}
                {/foreach}
            </div>
        </section>
    {/if}
{/if}
