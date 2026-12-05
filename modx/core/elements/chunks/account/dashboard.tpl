<div class="hf-ac-layout" data-hf-ac-dashboard hidden>
    <aside class="hf-ac-sidebar">
        <div class="hf-ac-person"><span class="hf-ac-avatar" data-hf-ac-avatar aria-hidden="true"></span><div><strong data-hf-ac-name></strong><small data-hf-ac-email></small></div></div>
        <nav class="hf-ac-nav" aria-label="Разделы личного кабинета">
            <button type="button" data-hf-ac-section="orders" aria-pressed="true">Мои заказы</button>
            <button type="button" data-hf-ac-section="profile" aria-pressed="false">Мои данные</button>
            <button type="button" data-hf-ac-section="addresses" aria-pressed="false">Адреса доставки</button>
        </nav>
        <button class="hf-ac-text-button hf-ac-logout" type="button" data-hf-ac-logout>Выйти из аккаунта</button>
    </aside>
    <div class="hf-ac-main">
        <section class="hf-ac-panel" data-hf-ac-panel="orders" hidden>
            <div class="hf-ac-panel-head"><h2>Мои заказы</h2><button class="hf-ac-text-button" type="button" data-hf-ac-reload-orders>Обновить</button></div>
            <div data-hf-ac-orders></div>
            <button class="button button-outline" type="button" data-hf-ac-more hidden>Показать ещё</button>
        </section>
        <section class="hf-ac-panel" data-hf-ac-panel="profile" hidden>
            <h2>Мои данные</h2>
            <form method="post" data-hf-ac-form="profile">
                <div class="hf-ac-fields"><label class="hf-ac-field"><span>Имя</span><input name="first_name" type="text" autocomplete="given-name" maxlength="255"></label><label class="hf-ac-field"><span>Фамилия</span><input name="last_name" type="text" autocomplete="family-name" maxlength="255"></label></div>
                <label class="hf-ac-field"><span>Телефон</span><input name="phone" type="tel" autocomplete="tel" maxlength="20"></label>
                <label class="hf-ac-field"><span>Email</span><input name="email" type="email" readonly></label>
                <p class="hf-ac-hint" data-hf-ac-email-state></p>
                <button class="hf-ac-text-button" type="button" data-hf-ac-verify hidden>Отправить письмо подтверждения</button>
                <button class="button button-dark" type="submit" disabled>Сохранить изменения</button>
                <button class="hf-ac-text-button" type="button" data-hf-ac-password-link>Получить ссылку для смены пароля</button>
            </form>
        </section>
        <section class="hf-ac-panel" data-hf-ac-panel="addresses" hidden>
            <div class="hf-ac-panel-head"><h2>Адреса доставки</h2><button class="button button-outline" type="button" data-hf-ac-new-address>Добавить адрес</button></div>
            <div data-hf-ac-addresses></div>
            <div class="hf-ac-card hf-ac-address-editor" data-hf-ac-address-editor hidden>
                <h3 data-hf-ac-address-title>Новый адрес</h3>
                <form method="post" data-hf-ac-form="address">
                    <div class="hf-ac-fields">
                        <label class="hf-ac-field"><span>Название (например, Дом) *</span><input name="name" type="text" autocomplete="off" maxlength="255" required></label>
                        <label class="hf-ac-field"><span>Страна</span><input name="country" type="text" autocomplete="country-name" maxlength="100"></label>
                        <label class="hf-ac-field"><span>Индекс</span><input name="index" type="text" autocomplete="postal-code" maxlength="50"></label>
                        <label class="hf-ac-field"><span>Регион</span><input name="region" type="text" autocomplete="address-level1" maxlength="100"></label>
                        <label class="hf-ac-field"><span>Город *</span><input name="city" type="text" autocomplete="address-level2" maxlength="100" required></label>
                        <label class="hf-ac-field"><span>Улица *</span><input name="street" type="text" autocomplete="address-line1" maxlength="255" required></label>
                        <label class="hf-ac-field"><span>Дом / корпус</span><input name="building" type="text" autocomplete="off" maxlength="10"></label>
                        <label class="hf-ac-field"><span>Квартира / офис</span><input name="room" type="text" autocomplete="off" maxlength="10"></label>
                        <label class="hf-ac-field"><span>Подъезд</span><input name="entrance" type="text" autocomplete="off" maxlength="10"></label>
                        <label class="hf-ac-field"><span>Этаж</span><input name="floor" type="text" autocomplete="off" maxlength="10"></label>
                        <label class="hf-ac-field"><span>Метро</span><input name="metro" type="text" autocomplete="off" maxlength="255"></label>
                    </div>
                    <label class="hf-ac-field"><span>Комментарий к адресу</span><textarea name="comment" rows="2" maxlength="1500"></textarea></label>
                    <div class="hf-ac-actions"><button class="button button-dark" type="submit" disabled>Сохранить адрес</button><button class="button button-outline" type="button" data-hf-ac-address-cancel>Отмена</button></div>
                </form>
            </div>
        </section>
    </div>
    <dialog class="hf-modal hf-ac-order-dialog" data-hf-ac-order-dialog aria-labelledby="hf-ac-order-title">
        <div class="hf-modal-head"><h2 id="hf-ac-order-title">Заказ</h2><button type="button" class="hf-modal-close" data-hf-ac-order-close aria-label="Закрыть">×</button></div>
        <div data-hf-ac-order-detail></div>
    </dialog>
</div>
