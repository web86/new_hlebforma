<div class="ar-shop ar-detail" data-hf-article>
    <header class="ar-journal-hero ar-detail-hero">
        <img class="ar-journal-photo" src="{if $ed.current.cover?}{$ed.current.cover|escape}{else}/assets/hlebforma/editorial/choose-basket.webp{/if}" alt="{$ed.current.cover_alt|escape}" fetchpriority="high" decoding="async">
        <div class="container ar-journal-inner">
            <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="/blog/">Статьи</a><span aria-hidden="true">/</span><span aria-current="page">{$ed.current.category_label|escape}</span></nav>
            <h1>{$_modx->resource.pagetitle|escape}</h1>
        </div>
    </header>
    <div class="container ar-detail-main">
        <div class="ar-body-grid">
            <aside class="ar-aside" aria-labelledby="ar-toc-title" data-ar-toc hidden><h2 id="ar-toc-title">В этой статье</h2><div data-ar-toc-links></div></aside>
            <article class="ar-content">
                {if $ed.current.description}<p class="ar-article-lead">{$ed.current.description|escape}</p>{/if}
                <div class="hf-ar-body" data-ar-body>{$_modx->resource.content}</div>
                {include 'file:chunks/editorial/finder.tpl' ed=$ed}
                {include 'file:chunks/editorial/engagement.tpl' ed=$ed}
            </article>
            {include 'file:chunks/editorial/sidebar.tpl' ed=$ed}
        </div>
        {if $ed.related}
            <section class="ar-related ar-related-posts" aria-labelledby="ar-related-title"><header class="ar-related-head"><h2 id="ar-related-title">Читайте также</h2><a class="ar-read" href="/blog/">Все статьи ↗</a></header><div class="ar-grid">{foreach $ed.related as $post}{include 'file:chunks/editorial/tile.tpl' post=$post}{/foreach}</div></section>
        {/if}
    </div>
</div>
