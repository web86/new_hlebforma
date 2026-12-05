{extends 'file:templates/base.tpl'}
{block 'head'}
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/articles.css?v=0.12.0">
{/block}
{block 'content'}
    {set $editorialJson = '!hfEditorial' | snippet : ['mode' => 'article']}
    {set $ed = $editorialJson | fromJSON}
    {include 'file:chunks/editorial/article.tpl' ed=$ed}
{/block}
{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/articles.js?v=0.12.0" defer></script>
    <script src="/assets/hlebforma/js/engagement.js?v=0.12.0" defer></script>
{/block}
