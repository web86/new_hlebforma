{extends 'file:templates/base.tpl'}

{block 'head'}
    <meta name="referrer" content="no-referrer">
    {parent}
    <link rel="stylesheet" href="/assets/hlebforma/css/account.css?v=0.7.0">
{/block}

{block 'content'}
    <div class="hf-account-surface">
    <section class="container hf-account" data-hf-account data-hf-account-mode="{if $_modx->resource.alias == 'reset-password'}reset{else}account{/if}" data-hf-password-min="{'ms3_password_min_length' | option | escape}" data-hf-status-sent="{'ms3_status_sent' | option | escape}" data-hf-status-canceled="{'ms3_status_canceled' | option | escape}" aria-labelledby="hf-account-title">
        <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">{if $_modx->resource.alias == 'reset-password'}Восстановление пароля{else}Личный кабинет{/if}</span></nav>
        <h1 id="hf-account-title">{if $_modx->resource.alias == 'reset-password'}Новый пароль{else}Личный кабинет{/if}</h1>
        <div class="hf-account-message" data-hf-account-message role="status" aria-live="polite">Загружаем личный кабинет…</div>
        <a class="button button-outline" href="/account/" data-hf-account-retry hidden>Вернуться в личный кабинет</a>
        {if $_modx->resource.alias == 'reset-password'}
            {include 'file:chunks/account/reset.tpl'}
        {else}
            {include 'file:chunks/account/auth.tpl'}
            {include 'file:chunks/account/dashboard.tpl'}
        {/if}
        <noscript><p>Для работы личного кабинета необходимо включить JavaScript.</p></noscript>
    </section>
    </div>
{/block}

{block 'connections'}{/block}

{block 'scripts'}
    {parent}
    <script src="/assets/hlebforma/js/account.js?v=0.7.1" defer></script>
{/block}
