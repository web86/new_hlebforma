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

<article class="product-card v3-card" data-id="{$product.id}">
    <button class="wish" type="button" disabled aria-label="Избранное пока недоступно">♡</button>
    <a class="v3-visual" href="{$productUrl|escape}">
        <img class="{if $breadPhoto}basket-shot{else}product-shot{/if}" src="{$photo|escape}" alt="{$product.pagetitle|escape}" loading="lazy" decoding="async">
        {if $breadPhoto}
            <img class="bread-shot" src="{$breadPhoto|escape}" alt="Готовый хлеб" loading="lazy" decoding="async">
            <span class="baked-hint">Готовый хлеб</span>
        {/if}
    </a>
    <div class="v3-product-body">
        <h3><a href="{$productUrl|escape}">{$product.pagetitle|escape}</a></h3>
        <p class="spec">{if $min > 0 && $max > $min}Для {$min|escape}–{$max|escape} г теста{elseif $min > 0 && $max == $min}Для {$min|escape} г теста{elseif $min > 0 && $max == 0}От {$min|escape} г теста{elseif $max > 0 && $min == 0}До {$max|escape} г теста{else}Вместимость уточняется{/if}</p>
        <div class="v3-buy">
            <div class="v3-prices{if $product.old_price > $product.price} on-sale{/if}">
                {if $product.old_price > $product.price}<del class="old-price" aria-label="Прежняя цена">{$product.old_price_formatted|escape}</del>{/if}
                <strong class="price">{$product.price_formatted|escape}</strong>
            </div>
            <button class="buy" type="button" disabled title="Корзина пока не подключена">В корзину ↗</button>
        </div>
    </div>
</article>
