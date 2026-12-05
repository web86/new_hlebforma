{set $catalogUrl = $catalogId | url : ['scheme' => 'full']}
{set $catalogProductsJson = '!msProducts' | snippet : [
    'parents' => $_modx->resource.id,
    'depth' => 10,
    'limit' => 0,
    'sortby' => 'menuindex',
    'sortdir' => 'ASC',
    'showZeroPrice' => 0,
    'includeOptions' => 'shape,dough_min,dough_max,diameter,length,width,height',
    'withCurrency' => 1,
    'return' => 'json'
]}
{set $catalogProducts = $catalogProductsJson | fromJSON}

<section class="catalog-shop container" data-hf-catalog>
    <nav class="breadcrumb" aria-label="Хлебные крошки">
        <a href="/">Главная</a> <span aria-hidden="true">/</span>
        {if $_modx->resource.id == $catalogId}
            <span aria-current="page">Каталог</span>
        {else}
            <a href="{$catalogUrl|escape}">Каталог</a> <span aria-hidden="true">/</span>
            <span aria-current="page">{$_modx->resource.pagetitle|escape}</span>
        {/if}
    </nav>
    <div class="cat-heading">
        <div>
            <h1>{if $_modx->resource.longtitle}{$_modx->resource.longtitle|escape}{else}{$_modx->resource.pagetitle|escape}{/if}</h1>
            {if $_modx->resource.introtext}
                <p>{$_modx->resource.introtext|escape}</p>
            {elseif $_modx->resource.id == $catalogId}
                <p>Выберите подходящую форму, затем сравните размеры и рекомендуемую вместимость. Вес теста указан до выпечки.</p>
            {/if}
        </div>
        <a class="cat-guide" href="#contacts">Помочь выбрать корзинку ↗</a>
    </div>

    {include 'file:chunks/catalog/categories.tpl' catalogId=$catalogId catalogUrl=$catalogUrl}

    {if $catalogProducts}
        <div class="cat-layout" data-cat-layout>
            <aside class="cat-sidebar" data-cat-sidebar hidden aria-label="Фильтры каталога">
                {include 'file:chunks/catalog/filters.tpl'}
            </aside>
            <section class="cat-main" aria-label="Товары">
                {include 'file:chunks/catalog/toolbar.tpl'}
                <div class="products-grid product-v3-grid cat-product-grid" data-cat-grid>
                    {* Finish msProducts before msGallery (shared Fetch service). *}
                    {foreach $catalogProducts as $product}
                        {set $gallery = 'msGallery' | snippet : [
                            'product' => $product.id,
                            'filetype' => 'image',
                            'sortby' => 'position',
                            'sortdir' => 'ASC',
                            'limit' => 2,
                            'thumbnails' => 'medium',
                            'return' => 'data'
                        ]}
                        {include 'file:chunks/shop/product-card.tpl' product=$product gallery=$gallery catalogMode=1}
                    {/foreach}
                </div>
                <div class="cat-empty" data-cat-empty hidden>
                    <h2>Нет подходящих товаров</h2>
                    <p>Попробуйте изменить параметры или сбросить фильтры.</p>
                    <button type="button" class="button button-outline" data-cat-reset>Сбросить фильтры</button>
                </div>
            </section>
        </div>
        <dialog class="cat-filter-dialog" id="hf-catalog-filter-dialog" aria-labelledby="hf-cat-dialog-title">
            <div class="cat-dialog-head"><strong id="hf-cat-dialog-title">Подбор корзинки</strong><button type="button" class="cat-dialog-close" data-cat-close aria-label="Закрыть фильтры">×</button></div>
            <div class="cat-dialog-body" data-cat-dialog-body></div>
            <div class="cat-dialog-foot"><button class="button button-dark" type="button" data-cat-close>Показать товары</button></div>
        </dialog>
    {else}
        <div class="cat-empty">
            <h2>Ассортимент раздела пополняется</h2>
            <p>В этой категории пока нет товаров для отображения.</p>
            {if $_modx->resource.id != $catalogId}
                <a class="button button-outline" href="{$catalogUrl|escape}">Весь каталог ↗</a>
            {/if}
        </div>
    {/if}

    <div class="cat-wholesale">
        <div><h2>Нужно больше корзинок?</h2><p>Для домашних пекарей и профессиональных пекарен — поможем подобрать формы и количество.</p></div>
        <a class="button button-outline" href="#contacts">Связаться с нами ↗</a>
    </div>
    {if $_modx->resource.content}
        <div class="cat-editorial">{$_modx->resource.content}</div>
    {/if}
</section>
