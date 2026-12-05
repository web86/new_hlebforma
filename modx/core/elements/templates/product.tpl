{extends 'file:templates/base.tpl'}

{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/product.css?v=0.3.2">
{/block}

{block 'content'}
    {include 'file:chunks/product/product.tpl' catalogId=2}
{/block}

{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/product.js?v=0.3.1" defer></script>
{/block}
