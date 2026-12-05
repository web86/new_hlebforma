<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{* Staging only. Remove noindex after approval and migration. *}
<meta name="robots" content="noindex, nofollow">
{if $_modx->resource.longtitle}
    {set $pageTitle = $_modx->resource.longtitle}
{else}
    {set $pageTitle = $_modx->resource.pagetitle}
{/if}
<title>{$pageTitle|escape} — Hleb-Forma</title>
<meta name="description" content="{$_modx->resource.description|escape}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="Hleb-Forma">
<meta property="og:title" content="{$pageTitle|escape} — Hleb-Forma">
<meta property="og:description" content="{$_modx->resource.description|escape}">
<meta property="og:image" content="{$_modx->config.site_url}assets/hlebforma/shared/share/hlebforma-preview.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&amp;family=Lora:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/hlebforma/css/site.css?v=0.1.0">
<link rel="stylesheet" href="/assets/hlebforma/shared/mobile-comfort.css?v=0.1.0">
<link rel="stylesheet" href="/assets/hlebforma/shared/connections.css?v=0.1.0">
<link rel="stylesheet" href="/assets/hlebforma/shared/recipes.css?v=0.11.0">
<link rel="stylesheet" href="/assets/hlebforma/css/compare.css?v=0.3.1">
<link rel="stylesheet" href="/assets/hlebforma/css/cart.css?v=0.4.0">
<link rel="stylesheet" href="/assets/hlebforma/css/notifications.css?v=0.7.2">
{if 'hf_favorites_enabled' | option}<link rel="stylesheet" href="/assets/hlebforma/css/favorites.css?v=0.8.0">{/if}
{if 'hf_search_enabled' | option}<link rel="stylesheet" href="/assets/hlebforma/css/search.css?v=0.9.0">{/if}
