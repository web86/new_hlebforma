{extends 'file:templates/base.tpl'}

{block 'head'}
    {parent}
    <link rel="preload" as="image" href="/assets/hlebforma/home/hero-bread.webp" fetchpriority="high">
    <link rel="stylesheet" href="/assets/hlebforma/shared/home-editorial.css?v=0.1.0">
{/block}

{block 'content'}
    {include 'file:chunks/home/hero.tpl'}
    {include 'file:chunks/home/benefits.tpl'}
    {include 'file:chunks/home/products.tpl'}
    {include 'file:chunks/home/mobile-benefits.tpl'}
    {include 'file:chunks/home/categories.tpl'}
    {include 'file:chunks/home/guides.tpl'}
    {include 'file:chunks/home/reviews.tpl'}
    {include 'file:chunks/home/gallery.tpl'}
    {include 'file:chunks/home/school.tpl'}
    {include 'file:chunks/home/faq.tpl'}
{/block}

{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/home.js?v=0.1.0" defer></script>
{/block}
