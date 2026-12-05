<article class="ar-tile" data-article-category="{$post.category|escape}">
    <a href="{$post.url|escape}">
        <div class="ar-thumb"><img src="{$post.cover|escape}" alt="{$post.cover_alt|escape}" loading="lazy" decoding="async"></div>
        <div class="ar-tile-copy"><span class="ar-kicker">{$post.category_label|escape}</span><h2>{$post.title|escape}</h2>{if $post.description}<p>{$post.description|escape}</p>{/if}<span class="ar-read">Читать статью ↗</span></div>
    </a>
</article>
