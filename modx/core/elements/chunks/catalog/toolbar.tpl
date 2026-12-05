<div class="cat-toolbar" data-cat-toolbar hidden>
    <div class="cat-search">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>
        <input type="search" data-cat-filter="q" maxlength="120" placeholder="Название или артикул" aria-label="Поиск по каталогу">
    </div>
    <div class="cat-sort">
        <select data-cat-filter="sort" aria-label="Сортировка товаров">
            <option value="">По порядку каталога</option>
            <option value="price-up">Сначала дешевле</option>
            <option value="price-down">Сначала дороже</option>
            <option value="weight-up">Вес теста: по возрастанию</option>
            <option value="weight-down">Вес теста: по убыванию</option>
            <option value="discount">По размеру скидки</option>
        </select>
    </div>
    <button type="button" class="cat-filter-trigger" data-cat-open aria-controls="hf-catalog-filter-dialog" aria-expanded="false">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M10 15v6"/></svg>
        Фильтры<span data-cat-filter-count hidden></span>
    </button>
</div>
<div class="cat-results-head" data-cat-results hidden>
    <p class="results" data-cat-count role="status" aria-live="polite"></p>
    <div class="cat-chips" data-cat-chips aria-label="Активные фильтры"></div>
</div>
