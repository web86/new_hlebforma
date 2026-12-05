<article class="rc-tile" data-rc-type="{$item.type|escape}" data-rc-kind="{$item.kind|escape}" data-rc-level="{$item.level|escape}">
    <a href="{$item.url|escape}"><div class="rc-thumb"><img src="{$item.cover|escape}" alt="{$item.cover_alt|escape}" loading="lazy" decoding="async"></div>
        <div class="rc-tile-copy"><span class="rc-kicker">{$item.type_label|escape} · {$item.kind_label|escape}</span><h3>{$item.title|escape}</h3><p>{$item.description|escape}</p>
        <div class="rc-card-meta">{$item.duration|escape} · {$item.level_label|escape} · {$item.weight_text|escape} г теста</div><span class="rc-read">Открыть рецепт ↗</span></div>
    </a>
</article>
