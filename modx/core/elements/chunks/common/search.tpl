<dialog class="hf-search-dialog" id="hf-search-dialog" aria-labelledby="hf-search-title">
    <div class="hf-search-content">
        <div class="hf-search-top">
            <div><span class="eyebrow">Найди нужное</span><h2 id="hf-search-title">Поиск по сайту</h2></div>
            <button type="button" class="hf-search-close" data-hf-search-close aria-label="Закрыть поиск">×</button>
        </div>
        <label class="hf-search-sr" for="hf-search-input">Название, размер, артикул, вопрос</label>
        <input class="hf-search-input" id="hf-search-input" type="search" placeholder="Название, размер, артикул, вопрос…" autocomplete="off" maxlength="120" spellcheck="false">
        <div class="hf-search-sub">Начни печатать — результаты по товарам и статьям появятся сразу<span class="hf-search-keyboard"> · Esc — закрыть</span></div>
        <p class="hf-search-status" data-hf-search-status role="status" aria-live="polite"></p>
        <button type="button" class="button button-outline" data-hf-search-retry hidden>Повторить загрузку</button>
        <div class="hf-search-columns" data-hf-search-columns>
            <section aria-labelledby="hf-search-products-title">
                <h3 id="hf-search-products-title">Товары <span data-hf-search-count="products"></span></h3>
                <div data-hf-search-results="products"></div>
                <button type="button" class="hf-search-more" data-hf-search-more="products" hidden>Показать ещё</button>
            </section>
            <section aria-labelledby="hf-search-articles-title">
                <h3 id="hf-search-articles-title">Статьи и рецепты <span data-hf-search-count="articles"></span></h3>
                <div data-hf-search-results="articles"></div>
                <button type="button" class="hf-search-more" data-hf-search-more="articles" hidden>Показать ещё</button>
            </section>
        </div>
    </div>
</dialog>
