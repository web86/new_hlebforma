{extends 'file:templates/base.tpl'}
{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/articles.css?v=0.10.1">
{/block}
{block 'content'}
    {set $recipeJson = '!hfRecipes' | snippet : ['mode' => 'listing']}
    {set $rc = $recipeJson | fromJSON}
    {include 'file:chunks/recipes/listing.tpl' rc=$rc}
{/block}
{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/recipes.js?v=0.11.0" defer></script>
{/block}
