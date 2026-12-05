{* Gallery convention: first active image = product; second = baked bread. *}
{set $productUrl = $product.id | url : ['scheme' => 'full']}
{set $photo = ''}
{set $breadPhoto = ''}

{if $gallery[0]?}
    {if $gallery[0].medium?}
        {set $photo = $gallery[0].medium}
    {elseif $gallery[0].url?}
        {set $photo = $gallery[0].url}
    {/if}
    {if $photo}
        {if $gallery[1]?}
            {if $gallery[1].medium?}
                {set $breadPhoto = $gallery[1].medium}
            {elseif $gallery[1].url?}
                {set $breadPhoto = $gallery[1].url}
            {/if}
        {/if}
    {/if}
{/if}

{if !$photo}
    {if $product.image?}
        {set $photo = $product.image}
    {elseif $product.thumb?}
        {set $photo = $product.thumb}
    {else}
        {set $photo = '/assets/components/minishop3/img/web/ms3_small.png'}
    {/if}
{/if}

{if $breadPhoto == $photo}
    {set $breadPhoto = ''}
{/if}

{set $min = 0}
{set $max = 0}
{if $product.dough_min[0]?}
    {if $product.dough_min[0] > 0}
        {set $min = $product.dough_min[0]}
    {/if}
{/if}
{if $product.dough_max[0]?}
    {if $product.dough_max[0] > 0}
        {set $max = $product.dough_max[0]}
    {/if}
{/if}

{* Catalogue extras are opt-in; homepage markup and behavior remain unchanged. *}
{if $catalogMode?}
    {set $catShape = ''}
    {if $product.shape[0]?}
        {set $catShape = $product.shape[0]}
    {/if}
    {set $catDiameter = ''}
    {set $catLength = ''}
    {set $catWidth = ''}
    {set $catHeight = ''}
    {if $product.diameter[0]?}{set $catDiameter = $product.diameter[0]}{/if}
    {if $product.length[0]?}{set $catLength = $product.length[0]}{/if}
    {if $product.width[0]?}{set $catWidth = $product.width[0]}{/if}
    {if $product.height[0]?}{set $catHeight = $product.height[0]}{/if}
{/if}
<article class="product-card v3-card" data-id="{$product.id}"{if $catalogMode?} data-cat-card data-cat-name="{$product.pagetitle|escape}" data-cat-sku="{$product.article|escape}" data-cat-shape="{$catShape|escape}" data-cat-min="{$min|escape}" data-cat-max="{$max|escape}" data-cat-price="{$product.price|escape}" data-cat-old-price="{$product.old_price|escape}"{/if}>
    {if 'hf_favorites_enabled' | option}<button class="wish hf-fav-toggle" type="button" data-hf-fav-id="{$product.id|escape}" aria-pressed="false" aria-label="Добавить в избранное" disabled><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.3 4.8a5.4 5.4 0 0 0-7.7 0L12 5.5l-.6-.7a5.4 5.4 0 1 0-7.7 7.6L12 21l8.3-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg></button>{else}<button class="wish" type="button" disabled aria-label="Избранное пока недоступно">♡</button>{/if}
    <a class="v3-visual" href="{$productUrl|escape}">
        <img class="{if $breadPhoto}basket-shot{else}product-shot{/if}" src="{$photo|escape}" alt="{$product.pagetitle|escape}" loading="lazy" decoding="async">
        {if $breadPhoto}
            <img class="bread-shot" src="{$breadPhoto|escape}" alt="Готовый хлеб" loading="lazy" decoding="async">
            <span class="baked-hint">Готовый хлеб</span>
        {/if}
    </a>
    <div class="v3-product-body">
        {if $catalogMode?}
            {if $product.article?}<span class="sku">{$product.article|escape}</span>{/if}
        {/if}
        <h3><a href="{$productUrl|escape}">{$product.pagetitle|escape}</a></h3>
        <p class="spec">{if $min > 0 && $max > $min}Для {$min|escape}–{$max|escape} г теста{elseif $min > 0 && $max == $min}Для {$min|escape} г теста{elseif $min > 0 && $max == 0}От {$min|escape} г теста{elseif $max > 0 && $min == 0}До {$max|escape} г теста{else}Вместимость уточняется{/if}</p>
        {if $catalogMode?}
            {if $catDiameter || $catLength || $catWidth || $catHeight}
                <p class="cat-dimensions">{if $catDiameter}Ø {$catDiameter|escape} см{/if}{if $catLength}{if $catDiameter} · {/if}Д {$catLength|escape} см{/if}{if $catWidth}{if $catDiameter || $catLength} · {/if}Ш {$catWidth|escape} см{/if}{if $catHeight}{if $catDiameter || $catLength || $catWidth} · {/if}В {$catHeight|escape} см{/if}</p>
            {/if}
        {/if}
        <div class="v3-buy">
            <div class="v3-prices{if $product.old_price > $product.price} on-sale{/if}">
                {if $product.old_price > $product.price}<del class="old-price" aria-label="Прежняя цена">{$product.old_price_formatted|escape}</del>{/if}
                <strong class="price">{$product.price_formatted|escape}</strong>
            </div>
            <button class="buy" type="button" data-hf-cart-add="{$product.id|escape}" data-hf-cart-product-url="{$productUrl|escape}" disabled>В корзину ↗</button>
        </div>
    </div>
</article>
