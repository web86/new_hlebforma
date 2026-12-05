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
        {* Basket-only guidance is tied to the agreed proofing-category aliases. *}
        {set $categoryAlias = $product.parent | resource : 'alias'}
        {set $isBasket = 0}
        {if $categoryAlias == 'kruglye-formy' || $categoryAlias == 'ovalnye-usechennye-knizu' || $categoryAlias == 'bagetnye' || $categoryAlias == 'kruglye-formy-bez-serediny' || $categoryAlias == 'prjamougolnye' || $categoryAlias == 'treugolnye-kvadratnye' || $categoryAlias == 'raznye'}
            {set $isBasket = 1}
        {elseif $product.parent == $catalogId}
            {if $product.dough_min[0]?}{set $isBasket = 1}{elseif $product.dough_max[0]?}{set $isBasket = 1}{/if}
        {/if}
        {set $min = 0}
        {set $max = 0}
        {if $product.dough_min[0]?}
            {if $product.dough_min[0] > 0}{set $min = $product.dough_min[0]}{/if}
        {/if}
        {if $product.dough_max[0]?}
            {if $product.dough_max[0] > 0}{set $max = $product.dough_max[0]}{/if}
        {/if}
        {set $capacity = ''}
        {if $min > 0 && $max > $min}
            {set $capacity = $min ~ '–' ~ $max ~ ' г'}
        {elseif $min > 0 && $max == $min}
            {set $capacity = $min ~ ' г'}
        {elseif $min > 0 && $max == 0}
            {set $capacity = 'От ' ~ $min ~ ' г'}
        {elseif $max > 0 && $min == 0}
            {set $capacity = 'До ' ~ $max ~ ' г'}
        {/if}
        {set $diameter = ''}
        {if $product.diameter[0]?}
            {if $product.diameter[0] > 0}{set $diameter = $product.diameter[0]}{/if}
        {/if}
        {set $length = ''}
        {if $product.length[0]?}
            {if $product.length[0] > 0}{set $length = $product.length[0]}{/if}
        {/if}
        {set $width = ''}
        {if $product.width[0]?}
            {if $product.width[0] > 0}{set $width = $product.width[0]}{/if}
        {/if}
        {set $height = ''}
        {if $product.height[0]?}
            {if $product.height[0] > 0}{set $height = $product.height[0]}{/if}
        {/if}
        {set $sizeText = ''}
        {if $diameter}{set $sizeText = 'Ø ' ~ $diameter ~ ' см'}{/if}
        {if $length}
            {if $sizeText}{set $sizeText = $sizeText ~ ' · '}{/if}
            {set $sizeText = $sizeText ~ 'Д ' ~ $length ~ ' см'}
        {/if}
        {if $width}
            {if $sizeText}{set $sizeText = $sizeText ~ ' · '}{/if}
            {set $sizeText = $sizeText ~ 'Ш ' ~ $width ~ ' см'}
        {/if}
        {if $height}
            {if $sizeText}{set $sizeText = $sizeText ~ ' · '}{/if}
            {set $sizeText = $sizeText ~ 'В ' ~ $height ~ ' см'}
        {/if}
        {set $hasDimensions = 0}
        {if $sizeText || $capacity}{set $hasDimensions = 1}{/if}

        <nav class="breadcrumb" aria-label="Хлебные крошки">
            <a href="/">Главная</a><span aria-hidden="true">/</span>
            <a href="{$catalogUrl|escape}">Каталог</a><span aria-hidden="true">/</span>
            {if $categoryName}
                <a href="{$categoryUrl|escape}">{$categoryName|escape}</a><span aria-hidden="true">/</span>
            {/if}
            <span aria-current="page">{$product.pagetitle|escape}</span>
        </nav>
        <div class="detail-grid">
            {include 'file:chunks/product/gallery.tpl' product=$product gallery=$gallery capacity=$capacity sizeText=$sizeText hasDimensions=$hasDimensions diameter=$diameter length=$length width=$width height=$height}
            {include 'file:chunks/product/summary.tpl' product=$product productUrl=$productUrl categoryName=$categoryName capacity=$capacity sizeText=$sizeText}
        </div>
        {include 'file:chunks/product/description.tpl' product=$product gallery=$gallery isBasket=$isBasket capacity=$capacity}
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
