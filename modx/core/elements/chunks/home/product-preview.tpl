<article class="product-card v3-card">
    <button class="wish" type="button" disabled aria-label="Избранное пока недоступно">♡</button>
    <a class="v3-visual" href="/katalog/">
        <img class="basket-shot" src="{$image|escape}" alt="{$title|escape}" loading="lazy" decoding="async">
        <img class="bread-shot" src="{$bread|escape}" alt="Пример готового хлеба, иллюстративная фотография" loading="lazy" decoding="async">
        <span class="baked-hint">Пример готового хлеба · иллюстрация</span>
    </a>
    <div class="v3-product-body">
        <h3><a href="/katalog/">{$title|escape}</a></h3>
        <p class="spec">{if $weight == 'Вместимость уточняется'}{$weight|escape}{else}Для {$weight|escape} теста{/if}</p>
        <div class="v3-buy">
            <div class="v3-prices{if $oldPrice} on-sale{/if}">
                {if $oldPrice}<del class="old-price" aria-label="Прежняя демонстрационная цена">{$oldPrice|escape} ₽</del>{/if}
                <strong class="price">{$price|escape} ₽</strong>
            </div>
            <button class="buy" type="button" disabled title="Демо. Заказ недоступен">В корзину ↗</button>
        </div>
    </div>
</article>
