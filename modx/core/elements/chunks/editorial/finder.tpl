{if $ed.finder}
    <section class="ar-finder" id="article-finder" data-ar-finder>
        <span class="ar-kicker">Интерактивный подбор</span><h2>Найдите корзинку под ваш рецепт</h2><p>Укажите вес тестовой заготовки до выпечки и желаемую форму.</p>
        <div class="ar-finder-fields"><label>Вес теста, г<input type="number" min="1" max="100000" step="1" inputmode="numeric" value="700" data-ar-weight></label><label>Форма хлеба<select data-ar-shape><option value="">Любая форма</option>{foreach $ed.shapes as $shape}<option value="{$shape|escape}">{$shape|escape}</option>{/foreach}</select></label></div>
        <p class="ar-match" data-ar-match role="status">Подберите модель по таблице ниже.</p>
        <div class="ar-products" data-ar-recommend></div>
        <a class="ar-read" href="/katalog/">Посмотреть весь ассортимент ↗</a>
    </section>
    <details class="ar-table" data-ar-table open>
        <summary>Таблица размеров и вместимости</summary>
        <div class="ar-table-scroll"><table><thead><tr><th>Модель</th><th>Форма</th><th>Вес теста</th><th>Размер</th><th>Цена</th></tr></thead><tbody>
            {foreach $ed.finder as $item}
                <tr data-ar-candidate data-min="{$item.min|escape}" data-max="{$item.max|escape}" data-shape="{$item.shape|escape}" data-title="{$item.title|escape}" data-photo="{$item.photo|escape}" data-price="{$item.price|escape}"><td><a href="{$item.url|escape}">{if $item.sku}{$item.sku|escape}{else}{$item.title|escape}{/if}</a></td><td>{$item.shape|escape}</td><td>{$item.weight|escape}</td><td>{$item.size|escape}</td><td>{$item.price_text|escape}</td></tr>
            {/foreach}
        </tbody></table></div>
        <p>Вместимость — ориентир по данным каталога. Фактический объём зависит от рецепта.{if $ed.catalog_limited} Показана ограниченная выборка товаров.{/if}</p>
    </details>
{/if}
