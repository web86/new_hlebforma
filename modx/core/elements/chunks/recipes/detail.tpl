{set $r = $rc.current}
<div class="ar-shop rc-shop rc-detail" data-hf-recipe data-hf-article>
    <header class="ar-journal-hero rc-hero rc-detail-hero">
        <img class="ar-journal-photo" src="{if $r.cover?}{$r.cover|escape}{else}/assets/hlebforma/home/hero-bread.webp{/if}" alt="{$r.cover_alt|escape}" fetchpriority="high" decoding="async">
        <div class="container ar-journal-inner"><nav class="breadcrumb" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><a href="/recipes/">Рецепты</a><span aria-hidden="true">/</span><span aria-current="page">{$r.type_label|escape}</span></nav><h1>{$_modx->resource.pagetitle|escape}</h1></div>
    </header>
    <div class="container rc-main">
        {if $r.description}<p class="rc-lead">{$r.description|escape}</p>{/if}
        <p class="rc-demo">{if $r.draft}Черновик для редакционной проверки · {/if}Время приблизительное · фото иллюстративное</p>
        {if $r.valid}
            <div class="rc-metrics"><div><span>Общее время</span><b>{$r.duration|escape}</b></div><div><span>Сложность</span><b>{$r.level_label|escape}</b></div><div><span>Вес заготовки</span><b data-rc-weight-display>{$r.weight_text|escape} г</b></div><div><span>Гидратация</span><b>{$r.hydration|escape}</b></div></div>
            <div class="rc-layout">
                <aside class="rc-ingredients">
                    <h2>Ингредиенты</h2><p class="rc-small">На одну заготовку до выпечки</p>
                    <form data-rc-scale data-base-weight="{$r.weight|escape}"><label>Вес теста, г<input type="number" min="250" max="2000" step="0.1" inputmode="decimal" required value="{$r.weight|escape}" data-rc-weight></label><div class="rc-scale-actions"><button class="button button-dark btn btn-primary" type="submit">Пересчитать</button><button type="button" class="rc-reset" data-rc-reset>Сбросить</button></div></form>
                    <p class="rc-small" data-rc-scale-status role="status"></p>
                    <ul class="rc-ingredient-list">{foreach $r.ingredients as $ingredient}<li><label><input type="checkbox"><span>{$ingredient.name|escape}</span><b data-rc-grams="{$ingredient.grams|escape}">{$ingredient.text|escape} г</b></label></li>{/foreach}</ul>
                    <details class="rc-percent"><summary>Пекарские проценты</summary><dl><div><dt>Вся мука</dt><dd>100%</dd></div><div><dt>Вся вода / гидратация</dt><dd>{$r.hydration|escape}</dd></div>{foreach $r.percentages as $percent}<div><dt>{$percent.name|escape}</dt><dd>{$percent.text|escape}</dd></div>{/foreach}</dl><p>{if $r.type == 'sourdough'}Закваска — 100% гидратации; её мука и вода учтены.{else}Проценты рассчитаны от общей массы муки.{/if} Масло не учитывается как вода.</p></details>
                    <button type="button" class="button button-outline btn btn-outline rc-print" data-rc-print>Распечатать рецепт</button>
                </aside>
                <article class="rc-steps">
                    <h2>Приготовление</h2><p class="rc-small">Отмечайте этапы по мере выполнения. Время зависит от температуры и состояния теста.</p>
                    <div class="hf-rc-steps" data-rc-steps>{$_modx->resource.content}</div>
                    {if $r.tip}<div class="rc-tip"><h3>Совет пекарю</h3><p>{$r.tip|escape}</p></div>{/if}
                    <p class="rc-small">Корзинку используйте только для расстойки. Перед выпечкой выньте заготовку.</p>
                    {include 'file:chunks/editorial/engagement.tpl' authorLabel='Автор рецепта'}
                </article>
                <aside class="rc-basket">
                    <h2>Для этого рецепта</h2>
                    <p class="rc-basket-info" data-rc-basket-info data-shape-label="{$r.shape_label|escape}">{$r.shape_label|escape} форма · {$r.weight_text|escape} г теста</p>
                    <p class="rc-basket-note" data-rc-basket-note role="status">{if $rc.picked.exact}Подходит по указанной вместимости.{elseif $rc.picked.item.id?}Точного совпадения нет. Ближайшая модель — проверьте вместимость.{else}Подходящая модель пока не найдена.{/if}</p>
                    <div data-rc-baskets>{if $rc.picked.item.id?}{include 'file:chunks/recipes/product.tpl' item=$rc.picked.item}{/if}</div>
                    <div data-rc-candidates hidden aria-hidden="true">{foreach $rc.products as $item}<span data-rc-candidate data-id="{$item.id|escape}" data-title="{$item.title|escape}" data-url="{$item.url|escape}" data-photo="{$item.photo|escape}" data-sku="{$item.sku|escape}" data-min="{$item.min|escape}" data-max="{$item.max|escape}" data-weight="{$item.weight|escape}" data-price="{$item.price|escape}" data-price-text="{$item.price_text|escape}" data-old-price="{$item.old_price|escape}" data-old-price-text="{$item.old_price_text|escape}"></span>{/foreach}</div>
                    {if $rc.limited}<p class="rc-small">Показана ограниченная выборка товаров.</p>{/if}
                    <a class="rc-read" href="/katalog/">Весь каталог ↗</a><br>
                    <a class="rc-small rc-read" href="/blog/kak-vybrat-korzinku/">Как выбрать корзинку ↗</a>
                </aside>
            </div>
        {else}
            <p class="hf-ar-empty">Данные рецепта пока уточняются.</p>
            <article class="hf-ar-body">{$_modx->resource.content}</article>
        {/if}
        {if $rc.related}
            <section class="rc-preview" aria-label="Попробуйте ещё"><header class="rc-section-head"><div><h2>Попробуйте ещё</h2><p>Другие идеи для домашней выпечки.</p></div><a class="rc-read" href="/recipes/">Все рецепты ↗</a></header><div class="rc-grid">{foreach $rc.related as $item}{include 'file:chunks/recipes/tile.tpl' item=$item}{/foreach}</div></section>
        {/if}
    </div>
</div>
