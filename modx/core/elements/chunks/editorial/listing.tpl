<div class="ar-shop ar-journal" data-hf-article-list>
    <header class="ar-journal-hero">
        <img class="ar-journal-photo" src="{if $ed.feature.cover?}{$ed.feature.cover|escape}{else}/assets/hlebforma/editorial/choose-basket.webp{/if}" alt="" fetchpriority="high" decoding="async">
        <div class="container ar-journal-inner"><nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Статьи</span></nav><h1>{if $_modx->resource.longtitle}{$_modx->resource.longtitle|escape}{else}Для тех, кто печёт хлеб{/if}</h1></div>
    </header>
    <div class="container ar-journal-main">
        <nav class="rc-tabs" aria-label="Статьи и рецепты"><a href="/blog/" aria-current="page">Статьи и советы</a><a href="/recipes/">Рецепты хлеба</a></nav>
        {if $ed.feature.id?}
            <a class="ar-journal-feature" href="{$ed.feature.url|escape}" data-ar-feature data-article-category="{$ed.feature.category|escape}"><div><h2>{$ed.feature.title|escape}</h2><p>{$ed.feature.description|escape}</p></div><span class="ar-read">Читать статью ↗</span></a>
        {/if}
        {if $ed.posts || $ed.feature.id?}
            <section class="ar-list" aria-label="Все статьи">
                <div class="ar-filters" role="group" aria-label="Темы статей">
                    {foreach $ed.categories as $category}
                        <button type="button" data-ar-filter="{$category.key|escape}" aria-pressed="{if $category.key == 'all'}true{else}false{/if}">{$category.label|escape}</button>
                    {/foreach}
                </div>
                <p class="ar-count ar-visually-hidden" data-ar-count role="status"></p>
                <div class="ar-grid">{foreach $ed.posts as $post}{include 'file:chunks/editorial/tile.tpl' post=$post}{/foreach}</div>
                <p class="hf-ar-empty" data-ar-empty hidden>В этой рубрике пока нет опубликованных статей.</p>
            </section>
        {else}
            <p class="hf-ar-empty">Статьи скоро появятся.</p>
        {/if}
        <div class="ar-end"><div><h2>От знаний к выпечке</h2><p>Найдите форму под свой рецепт в каталоге.</p></div><a class="button button-dark btn btn-primary" href="/katalog/">Весь каталог ↗</a></div>
    </div>
</div>
