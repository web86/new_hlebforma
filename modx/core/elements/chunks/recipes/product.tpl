<article class="rc-product">
    <a href="{$item.url|escape}"><img src="{$item.photo|escape}" alt="{$item.title|escape}" loading="lazy" decoding="async"><span class="rc-kicker">{$item.sku|escape}</span><strong>{$item.title|escape}</strong></a>
    {if $item.weight}<p>{$item.weight|escape} теста</p>{/if}
    <div class="rc-price">{if $item.old_price > $item.price}<del>{$item.old_price_text|escape}</del>{/if}<b>{$item.price_text|escape}</b></div>
    <a class="button button-dark btn btn-primary" href="{$item.url|escape}">Подробнее ↗</a>
</article>
