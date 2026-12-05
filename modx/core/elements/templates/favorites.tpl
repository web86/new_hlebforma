{extends 'file:templates/base.tpl'}
{block 'content'}
<section class="container hf-favorites" data-hf-favorites-page aria-labelledby="hf-fav-title">
    <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Избранное</span></nav>
    <div class="hf-fav-heading"><div><h1 id="hf-fav-title">Избранное</h1><p>Соберите свою коллекцию корзинок и инструментов для любимой выпечки.</p></div><a class="text-link" href="/katalog/">← Перейти в каталог</a></div>
    {if 'hf_favorites_enabled' | option}
        <div class="hf-fav-toolbar"><span data-hf-fav-total aria-live="polite"></span><p data-hf-fav-guest hidden>Войдите в <a href="/account/" class="text-link">личный кабинет</a>, чтобы сохранить избранное на всех устройствах.</p></div>
        <div class="hf-fav-state" data-hf-fav-state role="status">Загружаем избранное…</div>
        <button class="button button-outline" type="button" data-hf-fav-retry hidden>Обновить список</button>
        <div class="hf-fav-empty" data-hf-fav-empty hidden><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.3 4.8a5.4 5.4 0 0 0-7.7 0L12 5.5l-.6-.7a5.4 5.4 0 1 0-7.7 7.6L12 21l8.3-8.6a5.4 5.4 0 0 0 0-7.6Z"/></svg><h2>Здесь будут ваши любимые товары</h2><p>Нажимайте на сердечки в каталоге, чтобы не потерять понравившиеся корзинки.</p><a class="button button-dark" href="/katalog/">Выбрать товары ↗</a></div>
        <div class="products-grid product-v3-grid hf-fav-grid" data-hf-fav-grid></div>
        <div class="hf-fav-more"><button class="button button-outline" type="button" data-hf-fav-more hidden>Показать ещё</button></div>
        <noscript><p>Для работы избранного необходимо включить JavaScript.</p></noscript>
    {else}<p>Избранное пока недоступно.</p>{/if}
</section>
{/block}
{block 'connections'}{/block}
