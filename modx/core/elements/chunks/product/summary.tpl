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
            {if $product.old_price > $product.price}
                <del class="detail-old-price">{$product.old_price_formatted|escape}</del>
                {if $product.discount > 0}<span class="pdp-discount">−{$product.discount|escape}%</span>{/if}
            {/if}
        </div>
        <div class="pdp-buy">
            <div class="pdp-qty" aria-label="Количество товара">
                <button type="button" data-hf-pdp-step="-1" disabled aria-label="Уменьшить количество">−</button>
                <input id="hf-product-quantity" type="number" min="1" step="1" value="1" inputmode="numeric" data-hf-pdp-qty disabled aria-label="Количество">
                <button type="button" data-hf-pdp-step="1" disabled aria-label="Увеличить количество">+</button>
            </div>
            <button class="button button-dark pdp-add" type="button" data-hf-cart-add="{$product.id|escape}" data-hf-cart-product-url="{$productUrl|escape}" data-hf-cart-use-qty disabled>В корзину</button>
        </div>
        <div class="hf-pdp-sticky-cart" data-hf-pdp-sticky data-hf-unit-price="{$product.price|escape}" hidden>
            <div><strong data-hf-pdp-preview>{$product.price_formatted|escape}</strong><small data-hf-pdp-count>за 1 шт.</small></div>
            <button class="button button-dark" type="button" data-hf-cart-add="{$product.id|escape}" data-hf-cart-product-url="{$productUrl|escape}" data-hf-cart-use-qty disabled>В корзину</button>
        </div>
    {else}
        <div class="detail-price"><span>Цена уточняется</span></div>
    {/if}
    <div class="pdp-actions">
        {if 'hf_favorites_enabled' | option}<button class="button button-outline hf-fav-toggle hf-fav-pdp" type="button" data-hf-fav-id="{$product.id|escape}" aria-pressed="false" disabled><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.3 4.8a5.4 5.4 0 0 0-7.7 0L12 5.5l-.6-.7a5.4 5.4 0 1 0-7.7 7.6L12 21l8.3-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg><span data-hf-fav-label>В избранное</span></button>{else}<button class="button button-outline" type="button" disabled>♡ В избранное</button>{/if}
        <div class="pdp-compare-control" data-hf-compare-control role="group" aria-label="Сравнение товаров" hidden>
            <button class="pdp-compare-main" type="button" data-hf-compare-add data-product-id="{$product.id|escape}" data-product-url="{$productUrl|escape}" data-product-title="{$product.pagetitle|escape}" aria-label="Добавить товар в сравнение"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 3v18M4 7h16M7 7l-4 8h8l-4-8Zm10 0-4 8h8l-4-8ZM2 19h20"/></svg><span data-hf-compare-label>Сравнить</span><span class="pdp-compare-count" data-hf-compare-count hidden>0</span></button>
            <button class="pdp-compare-remove" type="button" data-hf-compare-remove aria-label="Убрать текущий товар из сравнения" title="Убрать из сравнения" hidden><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m6 6 8 8M14 6l-8 8"/></svg></button>
        </div>
        <button class="button button-outline" type="button" data-pdp-share data-pdp-url="{$productUrl|escape}" data-pdp-title="{$product.pagetitle|escape}" hidden>Поделиться ↗</button>
        <span data-hf-compare-status role="status" aria-live="polite"></span>
    </div>
    {include 'file:chunks/product/share.tpl' product=$product productUrl=$productUrl}
    <div class="pdp-quick-info">
        {if $product.material[0]?}
            {if $product.material[0] == 'Да'}
                <div data-hf-rattan="yes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C3 8 12 4 21 3c0 10-6 18-16 16ZM5 19l10-10"/></svg><span>Натуральный ротанг</span></div>
            {elseif $product.material[0] == 'Нет'}
                <span data-hf-rattan="no" hidden></span>
            {/if}
        {/if}
        <div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 5h13v12H2zM15 9h4l3 4v4h-7"/><circle cx="6" cy="18" r="2" fill="white"/><circle cx="18" cy="18" r="2" fill="white"/></svg><span>Доставка и оплата · <a href="#contacts">Уточнить условия</a></span></div>
    </div>
    <h2 class="pdp-spec-title">Характеристики</h2>
    <dl class="detail-features">
        {if $capacity}<div><dt>Вес теста до выпечки</dt><dd>{$capacity|escape}</dd></div>{/if}
        {if $product.shape[0]?}<div><dt>Форма</dt><dd>{$product.shape[0]|escape}</dd></div>{/if}
        {if $sizeText}<div><dt>Размеры</dt><dd>{$sizeText|escape}</dd></div>{/if}
        {if $product.pattern[0]?}<div><dt>Рисунок</dt><dd>{$product.pattern[0]|escape}</dd></div>{/if}
        {if $product.article?}<div><dt>Артикул</dt><dd>{$product.article|escape}</dd></div>{/if}
        {if $product.made_in?}<div><dt>Страна производства</dt><dd>{$product.made_in|escape}</dd></div>{/if}
    </dl>
    <div class="pdp-wholesale"><strong>Покупаете для пекарни?</strong><a href="#contacts">Запросить оптовое предложение ↗</a></div>
</div>
