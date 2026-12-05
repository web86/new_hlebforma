{* MiniShop3 1.15.0-beta1: includeOptions returns arrays of values. *}
{set $productUrl = $id | url : ['scheme' => 'full']}
{set $photo = ''}
{set $hasPhoto = 1}
{if $medium?}
    {set $photo = $medium}
{elseif $image?}
    {set $photo = $image}
{elseif $thumb?}
    {set $photo = $thumb}
{else}
    {set $photo = '/assets/components/minishop3/img/web/ms3_small.png'}
    {set $hasPhoto = 0}
{/if}

{* Illustrative bread by explicitly selected shape; never hide the sole product image. *}
{set $bread = ''}
{if $hasPhoto}
    {if $shape[0]?}
        {set $shapeName = $shape[0]}
        {if $shapeName == 'Круглая' || $shapeName == 'round'}
            {set $bread = 'round'}
        {elseif $shapeName == 'Овальная' || $shapeName == 'oval'}
            {set $bread = 'oval'}
        {elseif $shapeName == 'Багетная' || $shapeName == 'baguette'}
            {set $bread = 'baguette'}
        {elseif $shapeName == 'Круглая с отверстием' || $shapeName == 'ring'}
            {set $bread = 'ring'}
        {elseif $shapeName == 'Прямоугольная' || $shapeName == 'rectangle'}
            {set $bread = 'rectangle'}
        {elseif $shapeName == 'Квадратная' || $shapeName == 'square'}
            {set $bread = 'square'}
        {elseif $shapeName == 'Треугольная' || $shapeName == 'triangle'}
            {set $bread = 'triangle'}
        {elseif $shapeName == 'Сердце' || $shapeName == 'heart'}
            {set $bread = 'heart'}
        {elseif $shapeName == 'Ромб' || $shapeName == 'diamond'}
            {set $bread = 'diamond'}
        {/if}
    {/if}
{/if}

{* Optional product-specific TV takes priority over shape illustration. *}
{set $breadPhoto = ''}
{set $breadAlt = 'Пример готового хлеба, иллюстративная фотография'}
{set $breadHint = 'Пример готового хлеба · иллюстрация'}
{if $hasPhoto}
    {if $tv_bread_image?}
        {set $breadPhoto = $tv_bread_image}
        {set $breadAlt = 'Фото готового хлеба'}
        {set $breadHint = 'Готовый хлеб'}
    {elseif $bread}
        {set $breadPhoto = '/assets/hlebforma/home/bread/' ~ $bread ~ '.webp'}
    {/if}
{/if}

{set $min = 0}
{set $max = 0}
{if $dough_min[0]?}
    {if $dough_min[0] > 0}
        {set $min = $dough_min[0]}
    {/if}
{/if}
{if $dough_max[0]?}
    {if $dough_max[0] > 0}
        {set $max = $dough_max[0]}
    {/if}
{/if}

<article class="product-card v3-card" data-id="{$id}">
    <button class="wish" type="button" disabled aria-label="Избранное пока недоступно">♡</button>
    <a class="v3-visual" href="{$productUrl|escape}">
        <img class="{if $breadPhoto}basket-shot{else}product-shot{/if}" src="{$photo|escape}" alt="{$pagetitle|escape}" loading="lazy" decoding="async">
        {if $breadPhoto}
            <img class="bread-shot" src="{$breadPhoto|escape}" alt="{$breadAlt|escape}" loading="lazy" decoding="async">
            <span class="baked-hint">{$breadHint|escape}</span>
        {/if}
    </a>
    <div class="v3-product-body">
        <h3><a href="{$productUrl|escape}">{$pagetitle|escape}</a></h3>
        <p class="spec">{if $min > 0 && $max > $min}Для {$min|escape}–{$max|escape} г теста{elseif $min > 0 && $max == $min}Для {$min|escape} г теста{elseif $min > 0 && $max == 0}От {$min|escape} г теста{elseif $max > 0 && $min == 0}До {$max|escape} г теста{else}Вместимость уточняется{/if}</p>
        <div class="v3-buy">
            <div class="v3-prices{if $old_price > $price} on-sale{/if}">
                {if $old_price > $price}<del class="old-price" aria-label="Прежняя цена">{$old_price_formatted|escape}</del>{/if}
                <strong class="price">{$price_formatted|escape}</strong>
            </div>
            <button class="buy" type="button" disabled title="Корзина пока не подключена">В корзину ↗</button>
        </div>
    </div>
</article>
