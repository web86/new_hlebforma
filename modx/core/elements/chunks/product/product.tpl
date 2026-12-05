{* Load the current product using the verified MiniShop3 row contract. *}
{set $productJson = '!msProducts' | snippet : [
    'parents' => 0,
    'resources' => $_modx->resource.id,
    'limit' => 1,
    'showZeroPrice' => 1,
    'includeOptions' => 'shape,material,pattern,dough_min,dough_max,diameter,length,width,height',
    'withCurrency' => 1,
    'return' => 'json'
]}
{set $productRows = $productJson | fromJSON}
{set $catalogUrl = $catalogId | url : ['scheme' => 'full']}

<section class="pdp container" data-hf-product>
    {if $productRows[0]?}
        {set $product = $productRows[0]}
        {set $productUrl = $product.id | url : ['scheme' => 'full']}
        {set $gallery = 'msGallery' | snippet : [
            'product' => $product.id,
            'filetype' => 'image',
            'sortby' => 'position',
            'sortdir' => 'ASC',
            'limit' => 0,
            'thumbnails' => 'small,medium,large',
            'return' => 'data'
        ]}
        {set $categoryName = ''}
        {set $categoryUrl = ''}
        {if $product.parent > 0}
            {if $product.parent != $catalogId}
                {set $categoryName = $product.parent | resource : 'pagetitle'}
                {set $categoryUrl = $product.parent | url : ['scheme' => 'full']}
            {/if}
        {/if}
        <nav class="breadcrumb" aria-label="Хлебные крошки">
            <a href="/">Главная</a><span aria-hidden="true">/</span>
            <a href="{$catalogUrl|escape}">Каталог</a><span aria-hidden="true">/</span>
            {if $categoryName}
                <a href="{$categoryUrl|escape}">{$categoryName|escape}</a><span aria-hidden="true">/</span>
            {/if}
            <span aria-current="page">{$product.pagetitle|escape}</span>
        </nav>
        <div class="detail-grid">
            {include 'file:chunks/product/gallery.tpl' product=$product gallery=$gallery}
            {include 'file:chunks/product/summary.tpl' product=$product productUrl=$productUrl categoryName=$categoryName}
        </div>
        {include 'file:chunks/product/description.tpl' product=$product gallery=$gallery}
        {include 'file:chunks/product/reviews.tpl'}
        {include 'file:chunks/product/related.tpl' product=$product catalogUrl=$catalogUrl categoryUrl=$categoryUrl}
    {else}
        <div class="pdp-unavailable">
            <h1>{$_modx->resource.pagetitle|escape}</h1>
            <p>Информация о товаре пока недоступна.</p>
            <a class="button button-outline" href="{$catalogUrl|escape}">В каталог ↗</a>
        </div>
    {/if}
</section>
