<article class="ar-product">
    <a href="{$item.url|escape}">
        <img src="{$item.photo|escape}" alt="{$item.title|escape}" loading="lazy" decoding="async">
        {if $item.sku}<span class="ar-kicker">{$item.sku|escape}</span>{/if}<strong>{$item.title|escape}</strong>
    </a>
    {if $item.weight}<p>{$item.weight|escape} теста</p>{/if}
    <div class="ar-price">{if $item.old_price > $item.price}<del>{$item.old_price_text|escape}</del>{/if}<b>{$item.price_text|escape}</b></div>
    <a class="button button-outline btn btn-outline" href="{$item.url|escape}">Подробнее ↗</a>
</article>
