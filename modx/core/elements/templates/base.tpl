<!doctype html>
<html lang="ru">
<head>
    {block 'head'}
        {include 'file:chunks/common/head.tpl'}
    {/block}
</head>
<body id="page-top">
    {block 'header'}
        {include 'file:chunks/common/header.tpl'}
    {/block}
    <main>
        {block 'content'}
            {$_modx->resource.content}
        {/block}
        {block 'connections'}
            {include 'file:chunks/common/connections.tpl'}
        {/block}
    </main>
    {block 'footer'}
        {include 'file:chunks/common/footer.tpl'}
    {/block}
    {block 'overlays'}
        {include 'file:chunks/common/mobile-menu.tpl'}
        {include 'file:chunks/cart/drawer.tpl'}
        {if 'hf_search_enabled' | option}{include 'file:chunks/common/search.tpl'}{/if}
        <div class="hf-toast-stack" id="hf-toast-stack" role="region" aria-label="Уведомления магазина" hidden></div>
    {/block}
    {block 'scripts'}
        {include 'file:chunks/common/scripts.tpl'}
    {/block}
</body>
</html>
