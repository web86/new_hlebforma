{extends 'file:templates/base.tpl'}
{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/articles.css?v=0.12.0">
{/block}
{block 'content'}
    {set $recipeJson = '!hfRecipes' | snippet : ['mode' => 'recipe']}
    {set $rc = $recipeJson | fromJSON}
    {include 'file:chunks/recipes/detail.tpl' rc=$rc}
{/block}
{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/recipes.js?v=0.11.0" defer></script>
    <script src="/assets/hlebforma/js/articles.js?v=0.12.0" defer></script>
    <script src="/assets/hlebforma/js/engagement.js?v=0.12.0" defer></script>
{/block}
