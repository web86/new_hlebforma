<div class="cat-filter-panel" data-cat-panel>
    <div class="cat-filter-heading"><h2>Фильтры</h2><button type="button" class="cat-text-button" data-cat-reset>Сбросить</button></div>
    <div class="cat-filter-group" data-cat-shape-group hidden>
        <label for="hf-cat-shape">Форма корзинки</label>
        <select id="hf-cat-shape" data-cat-filter="shape"><option value="">Все формы</option></select>
    </div>
    <div class="cat-filter-group">
        <label for="hf-cat-weight">Вес теста до выпечки</label>
        <select id="hf-cat-weight" data-cat-filter="weight">
            <option value="">Любой вес</option>
            <option value="small">До 400 г</option>
            <option value="mid">401–600 г</option>
            <option value="large">601–850 г</option>
            <option value="xl">Более 850 г</option>
        </select>
        <small>По указанной вместимости корзинки.</small>
    </div>
    <div class="cat-filter-group">
        <label for="hf-cat-price">Цена</label>
        <select id="hf-cat-price" data-cat-filter="price">
            <option value="">Любая цена</option>
            <option value="low">До 700 ₽</option>
            <option value="mid">701–900 ₽</option>
            <option value="high">От 901 ₽</option>
        </select>
    </div>
    <label class="cat-sale-check"><input type="checkbox" data-cat-filter="sale"> Только со скидкой</label>
    <div class="cat-help">
        <strong>Как подобрать размер?</strong>
        <p>Ориентируйтесь на вес тестовой заготовки до выпечки. Сравните вместимость и размеры корзинок.</p>
        <a href="#contacts">Задать вопрос ↗</a>
    </div>
</div>
