<form class="hf-co-layout" data-hf-co-form hidden>
    <div class="hf-co-main">
        <fieldset class="hf-co-panel" data-hf-co-fields disabled>
            <legend><span>1</span> Контактные данные</legend>
            <p class="hf-co-hint" data-hf-co-account-login hidden>Уже заказывали? <a class="text-link" href="/account/?next=checkout">Войти в личный кабинет ↗</a></p>
            <div class="hf-co-grid">
                    <label class="hf-co-field"><span>Имя<span class="hf-co-required" data-hf-co-star="first_name"> *</span></span><input name="first_name" type="text" autocomplete="given-name" maxlength="255" required><small data-hf-co-error="first_name" hidden></small></label>
                    <label class="hf-co-field"><span>Фамилия<span class="hf-co-required" data-hf-co-star="last_name" hidden> *</span></span><input name="last_name" type="text" autocomplete="family-name" maxlength="255"><small data-hf-co-error="last_name" hidden></small></label>
                    <label class="hf-co-field"><span>Телефон<span class="hf-co-required" data-hf-co-star="phone"> *</span></span><input name="phone" type="tel" autocomplete="tel" maxlength="20" required><small data-hf-co-error="phone" hidden></small></label>
                    <label class="hf-co-field"><span>Email<span class="hf-co-required" data-hf-co-star="email"> *</span></span><input name="email" type="email" autocomplete="email" maxlength="191" required><small data-hf-co-error="email" hidden></small></label>
            </div>
        </fieldset>
        <fieldset class="hf-co-panel" data-hf-co-fields disabled>
            <legend><span>2</span> Доставка</legend>
            <div class="hf-co-methods" data-hf-co-deliveries></div>
            <small class="hf-co-field-error" data-hf-co-error="delivery_id" hidden></small>
            <div class="hf-co-address" data-hf-co-address hidden>
                <h3>Адрес получения</h3>
                <label class="hf-co-field" data-hf-co-saved-wrap hidden style="margin-bottom:12px"><span>Сохранённые адреса</span><select data-hf-co-saved style="width:100%;min-height:44px;border:1px solid #d6cbc0;border-radius:6px;background:#fff;padding:8px;font:inherit"><option value="">Выбрать адрес</option></select></label>
                <div class="hf-co-grid">
                    <label class="hf-co-field"><span>Страна<span class="hf-co-required" data-hf-co-star="country" hidden> *</span></span><input name="country" type="text" autocomplete="country-name" maxlength="100"><small data-hf-co-error="country" hidden></small></label>
                    <label class="hf-co-field"><span>Регион<span class="hf-co-required" data-hf-co-star="region" hidden> *</span></span><input name="region" type="text" autocomplete="address-level1" maxlength="100"><small data-hf-co-error="region" hidden></small></label>
                    <label class="hf-co-field"><span>Город / населённый пункт<span class="hf-co-required" data-hf-co-star="city" hidden> *</span></span><input name="city" type="text" autocomplete="address-level2" maxlength="100"><small data-hf-co-error="city" hidden></small></label>
                    <label class="hf-co-field"><span>Почтовый индекс<span class="hf-co-required" data-hf-co-star="index" hidden> *</span></span><input name="index" type="text" autocomplete="postal-code" maxlength="50"><small data-hf-co-error="index" hidden></small></label>
                    <label class="hf-co-field hf-co-wide"><span>Улица<span class="hf-co-required" data-hf-co-star="street" hidden> *</span></span><input name="street" type="text" autocomplete="address-line1" maxlength="255"><small data-hf-co-error="street" hidden></small></label>
                    <label class="hf-co-field"><span>Дом / корпус<span class="hf-co-required" data-hf-co-star="building" hidden> *</span></span><input name="building" type="text" autocomplete="off" maxlength="10"><small data-hf-co-error="building" hidden></small></label>
                    <label class="hf-co-field"><span>Квартира / офис<span class="hf-co-required" data-hf-co-star="room" hidden> *</span></span><input name="room" type="text" autocomplete="off" maxlength="10"><small data-hf-co-error="room" hidden></small></label>
                    <label class="hf-co-field"><span>Подъезд<span class="hf-co-required" data-hf-co-star="entrance" hidden> *</span></span><input name="entrance" type="text" autocomplete="off" maxlength="10"><small data-hf-co-error="entrance" hidden></small></label>
                    <label class="hf-co-field"><span>Этаж<span class="hf-co-required" data-hf-co-star="floor" hidden> *</span></span><input name="floor" type="text" autocomplete="off" maxlength="10"><small data-hf-co-error="floor" hidden></small></label>
                    <label class="hf-co-field hf-co-wide" data-hf-co-extra hidden><span>Метро<span class="hf-co-required" data-hf-co-star="metro" hidden> *</span></span><input name="metro" type="text" autocomplete="off" maxlength="255" disabled><small data-hf-co-error="metro" hidden></small></label>
                    <label class="hf-co-field hf-co-wide"><span>Адрес пункта выдачи / дополнительные сведения<span class="hf-co-required" data-hf-co-star="text_address" hidden> *</span></span><textarea name="text_address" rows="2" maxlength="1500"></textarea><small data-hf-co-error="text_address" hidden></small></label>
                    <label class="hf-co-field hf-co-wide" data-hf-co-extra hidden><span>Комментарий к доставке<span class="hf-co-required" data-hf-co-star="comment" hidden> *</span></span><textarea name="comment" rows="2" maxlength="1500" disabled></textarea><small data-hf-co-error="comment" hidden></small></label>
                </div>
                <p class="hf-co-hint">Поля, необходимые для выбранного способа доставки, отмечены звёздочкой.</p>
            </div>
        </fieldset>
        <fieldset class="hf-co-panel" data-hf-co-fields disabled>
            <legend><span>3</span> Оплата</legend>
            <div class="hf-co-methods" data-hf-co-payments></div>
            <small class="hf-co-field-error" data-hf-co-error="payment_id" hidden></small>
            <p class="hf-co-hint">На тестовом сайте доступны только разрешённые офлайн-способы оплаты.</p>
        </fieldset>
        <fieldset class="hf-co-panel" data-hf-co-fields disabled>
            <legend>Комментарий к заказу</legend>
            <label class="hf-co-field"><span>Пожелания<span class="hf-co-required" data-hf-co-star="order_comment" hidden> *</span></span><textarea name="order_comment" rows="3" maxlength="2000" placeholder="Например, удобное время для связи"></textarea><small data-hf-co-error="order_comment" hidden></small></label>
        </fieldset>
    </div>
    <aside class="hf-co-summary" aria-labelledby="hf-co-summary-title">
        <div class="hf-co-summary-head"><h2 id="hf-co-summary-title">Ваш заказ</h2><a href="/cart/" class="text-link">Изменить</a></div>
        <div class="hf-co-items" data-hf-co-items></div>
        <dl class="hf-co-costs">
            <div><dt>Товары</dt><dd data-hf-co-cart-cost>—</dd></div>
            <div><dt>Доставка</dt><dd data-hf-co-delivery-cost>—</dd></div>
            <div data-hf-co-payment-row hidden><dt>Доплата за способ оплаты</dt><dd data-hf-co-payment-cost>—</dd></div>
            <div class="hf-co-total"><dt>Итого</dt><dd data-hf-co-total>—</dd></div>
        </dl>
        <p class="hf-co-quote-note" data-hf-co-quote-note aria-live="polite">Выберите доставку и оплату для расчёта.</p>
        <button class="button button-outline hf-co-calculate" type="button" data-hf-co-calculate disabled>Рассчитать стоимость</button>
        <label class="hf-co-consent"><input type="checkbox" name="test_ack" required disabled><span>Подтверждаю данные и понимаю, что это тестовый заказ.</span></label>
        <button class="button button-dark hf-co-submit" type="submit" data-hf-co-submit disabled>Оформить тестовый заказ ↗</button>
        <p class="hf-co-hint">Заказ будет создан только после нажатия кнопки оформления.</p>
    </aside>
</form>
