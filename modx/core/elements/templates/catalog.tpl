{extends 'file:templates/base.tpl'}

{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/catalog.css?v=0.2.0">
{/block}

{block 'content'}
    {set $catalogId = 2}
    {include 'file:chunks/catalog/catalog.tpl' catalogId=$catalogId}
{/block}

{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/catalog.js?v=0.2.0" defer></script>
{/block}
