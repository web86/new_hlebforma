{* No fictitious rating, stock or price. Transport weight is not dough weight. *}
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

<div class="detail-summary">
    {if $categoryName || $product.article}
        <p class="pdp-kicker">{if $categoryName}{$categoryName|escape}{/if}{if $product.article}{if $categoryName} · {/if}Артикул {$product.article|escape}{/if}</p>
    {/if}
    <h1>{$product.pagetitle|escape}</h1>
    {if $capacity}
        <div class="detail-badges"><span class="meta-pill">{$capacity|escape} теста</span></div>
    {/if}
    {if $product.introtext}<p class="pdp-intro">{$product.introtext|escape}</p>{/if}
    {if $product.price > 0}
        <div class="detail-price{if $product.old_price > $product.price} on-sale{/if}">
            <span>{$product.price_formatted|escape}</span>
            {if $product.old_price > $product.price}<del class="detail-old-price">{$product.old_price_formatted|escape}</del>{/if}
        </div>
        <div class="pdp-buy">
            <div class="pdp-qty" aria-label="Количество товара">
                <button type="button" disabled aria-label="Уменьшить количество">−</button>
                <input type="number" min="1" value="1" disabled aria-label="Количество">
                <button type="button" disabled aria-label="Увеличить количество">+</button>
            </div>
            <button class="button button-dark pdp-add" type="button" disabled>В корзину</button>
        </div>
        <p class="pdp-purchase-note">Онлайн-заказ будет доступен после подключения корзины.</p>
    {else}
        <div class="detail-price"><span>Цена уточняется</span></div>
    {/if}
    <div class="pdp-actions">
        <button class="button button-outline" type="button" disabled>♡ В избранное</button>
        <button class="button button-outline" type="button" data-pdp-share data-pdp-url="{$productUrl|escape}" data-pdp-title="{$product.pagetitle|escape}" hidden>Поделиться ↗</button>
        <span data-pdp-share-status role="status" aria-live="polite"></span>
    </div>
    <div class="pdp-quick-info">
        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2" fill="white"/><circle cx="18" cy="18" r="2" fill="white"/></svg><span>Доставка и оплата · <a href="#contacts">Уточнить условия</a></span></div>
    </div>
    <h2 class="pdp-spec-title">Характеристики</h2>
    <dl class="detail-features">
        {if $capacity}<div><dt>Вес теста до выпечки</dt><dd>{$capacity|escape}</dd></div>{/if}
        {if $product.shape[0]?}<div><dt>Форма</dt><dd>{$product.shape[0]|escape}</dd></div>{/if}
        {if $product.material[0]?}<div><dt>Материал</dt><dd>{$product.material[0]|escape}</dd></div>{/if}
        {if $product.diameter[0]?}<div><dt>Диаметр</dt><dd>{$product.diameter[0]|escape} см</dd></div>{/if}
        {if $product.length[0]?}<div><dt>Длина</dt><dd>{$product.length[0]|escape} см</dd></div>{/if}
        {if $product.width[0]?}<div><dt>Ширина</dt><dd>{$product.width[0]|escape} см</dd></div>{/if}
        {if $product.height[0]?}<div><dt>Высота</dt><dd>{$product.height[0]|escape} см</dd></div>{/if}
        {if $product.pattern[0]?}<div><dt>Рисунок</dt><dd>{$product.pattern[0]|escape}</dd></div>{/if}
        {if $product.article?}<div><dt>Артикул</dt><dd>{$product.article|escape}</dd></div>{/if}
        {if $product.made_in?}<div><dt>Страна производства</dt><dd>{$product.made_in|escape}</dd></div>{/if}
    </dl>
    <div class="pdp-wholesale"><strong>Покупаете для пекарни?</strong><a href="#contacts">Запросить оптовое предложение ↗</a></div>
</div>
