{* Show real published direct child categories, not prototype fixtures. *}
{set $categories = 'pdoResources' | snippet : [
    'parents' => $catalogId,
    'depth' => 0,
    'limit' => 0,
    'where' => ['class_key:LIKE' => '%msCategory'],
    'context' => $_modx->resource.context_key,
    'showHidden' => 1,
    'showUnpublished' => 0,
    'showDeleted' => 0,
    'checkPermissions' => 'view',
    'sortby' => 'menuindex',
    'sortdir' => 'ASC',
    'return' => 'data'
]}
<nav class="cat-categories" aria-label="Категории товаров">
    <div class="cat-category-strip">
        <a class="cat-category" href="{$catalogUrl|escape}"{if $_modx->resource.id == $catalogId} aria-current="page"{/if}>
            <span class="cat-category-image">{include 'file:chunks/catalog/category-icon.tpl' categoryAlias='all'}</span>
            <strong>Все товары</strong>
        </a>
        {foreach $categories as $category}
            {set $categoryUrl = $category.id | url : ['scheme' => 'full']}
            <a class="cat-category" href="{$categoryUrl|escape}"{if $_modx->resource.id == $category.id} aria-current="page"{/if}>
                <span class="cat-category-image">{include 'file:chunks/catalog/category-icon.tpl' categoryAlias=$category.alias}</span>
                <strong>{if $category.menutitle}{$category.menutitle|escape}{else}{$category.pagetitle|escape}{/if}</strong>
            </a>
        {/foreach}
    </div>
</nav>
