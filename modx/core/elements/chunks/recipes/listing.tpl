<div class="ar-shop rc-shop" data-hf-recipe-list>
    <header class="ar-journal-hero rc-hero">
        <img class="ar-journal-photo" src="/assets/hlebforma/home/hero-bread.webp" alt="" fetchpriority="high" decoding="async">
        <div class="container ar-journal-inner"><nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Рецепты</span></nav><h1>{$_modx->resource.pagetitle|escape}</h1></div>
    </header>
    <div class="container rc-main">
        <nav class="rc-tabs" aria-label="Статьи и рецепты"><a href="/blog/">Статьи и советы</a><a href="/recipes/" aria-current="page">Рецепты хлеба</a></nav>
        {if $_modx->resource.description}<p class="rc-lead">{$_modx->resource.description|escape}</p>{/if}
        {if $rc.recipes}
            <div class="rc-filters">
                <label>Брожение<select data-rc-filter="type"><option value="all">Все</option><option value="sourdough">На закваске</option><option value="yeast">На дрожжах</option></select></label>
                <label>Вид хлеба<select data-rc-filter="kind"><option value="all">Все</option><option value="wheat">Пшеничный</option><option value="rye">Ржано-пшеничный</option><option value="baguette">Багеты и батоны</option></select></label>
                <label>Сложность<select data-rc-filter="level"><option value="all">Все</option><option value="easy">Простой</option><option value="medium">Средний</option></select></label>
            </div>
            <p class="rc-count" data-rc-count role="status">Рецепты хлеба</p>
            <div class="rc-grid">{foreach $rc.recipes as $item}{include 'file:chunks/recipes/tile.tpl' item=$item}{/foreach}</div>
        {else}
            <p class="hf-ar-empty">Готовим новые рецепты. Пока загляните в <a href="/blog/">статьи и советы</a>.</p>
        {/if}
    </div>
</div>
