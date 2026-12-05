<div class="hf-ac-auth" data-hf-ac-auth hidden>
    <div class="hf-ac-auth-intro" role="img" aria-label="Свежий хлеб и ротанговые корзинки в солнечной пекарне"></div>
    <div class="hf-ac-card">
        <div class="hf-ac-auth-nav" aria-label="Вход и регистрация">
            <button type="button" data-hf-ac-auth-tab="login" aria-pressed="true">Войти</button>
            <button type="button" data-hf-ac-auth-tab="register" aria-pressed="false">Регистрация</button>
        </div>
        <form method="post" data-hf-ac-form="login" hidden>
            <label class="hf-ac-field"><span>Email *</span><input name="email" type="email" autocomplete="username" maxlength="191" required></label>
            <label class="hf-ac-field"><span>Пароль *</span><input name="password" type="password" autocomplete="current-password" maxlength="128" required></label>
            <button class="button button-dark" type="submit" disabled>Войти ↗</button>
            <button type="button" class="hf-ac-text-button" data-hf-ac-auth-tab="forgot">Забыли пароль?</button>
        </form>
        <form method="post" data-hf-ac-form="register" hidden>
            <div class="hf-ac-fields"><label class="hf-ac-field"><span>Имя</span><input name="first_name" type="text" autocomplete="given-name" maxlength="255"></label><label class="hf-ac-field"><span>Фамилия</span><input name="last_name" type="text" autocomplete="family-name" maxlength="255"></label></div>
            <label class="hf-ac-field"><span>Email *</span><input name="email" type="email" autocomplete="email" maxlength="191" required></label>
            <label class="hf-ac-field"><span>Телефон</span><input name="phone" type="tel" autocomplete="tel" maxlength="20"></label>
            <label class="hf-ac-field"><span>Пароль *</span><input name="password" type="password" autocomplete="new-password" maxlength="128" required></label>
            <label class="hf-ac-field"><span>Повторите пароль *</span><input name="password_confirm" type="password" autocomplete="new-password" maxlength="128" required></label>
            <p class="hf-ac-hint" data-hf-ac-password-hint></p>
            <label class="hf-ac-consent"><input type="checkbox" name="privacy_accepted" required><span>Согласен на обработку введённых данных для тестирования личного кабинета.</span></label>
            <p class="hf-ac-hint">Тестовый сайт. Используйте собственный email и тестовые данные.</p>
            <button class="button button-dark" type="submit" disabled>Зарегистрироваться ↗</button>
        </form>
        <form method="post" data-hf-ac-form="forgot" hidden>
            <h2>Восстановить пароль</h2>
            <p>Укажите email, с которым оформляли заказ или регистрировались.</p>
            <label class="hf-ac-field"><span>Email *</span><input name="email" type="email" autocomplete="email" maxlength="191" required></label>
            <button class="button button-dark" type="submit" disabled>Отправить письмо</button>
            <button type="button" class="hf-ac-text-button" data-hf-ac-auth-tab="login">← Вернуться ко входу</button>
        </form>
        <div class="hf-ac-yandex" data-hf-ac-yandex>
            <div class="hf-ac-or"><span>или</span></div>
            {if 'hf_yandex_auth_enabled' | option}
                <a class="hf-ac-yandex-button" href="/auth/yandex/callback/?hf_action=start" data-hf-yandex-login aria-describedby="hf-ac-yandex-note"><span class="hf-ac-yandex-mark" aria-hidden="true">Я</span> Войти через Яндекс</a>
                {if 'hf_yandex_signup_enabled' | option}
                    <p id="hf-ac-yandex-note" class="hf-ac-hint">Новый покупатель? Создадим аккаунт без пароля после подтверждения email.</p>
                {else}
                    <p id="hf-ac-yandex-note" class="hf-ac-hint">Для первого входа привяжите Яндекс ID в разделе «Мои данные».</p>
                {/if}
            {else}
                <button class="hf-ac-yandex-button" type="button" disabled aria-describedby="hf-ac-yandex-note"><span class="hf-ac-yandex-mark" aria-hidden="true">Я</span> Войти через Яндекс</button>
                <p id="hf-ac-yandex-note" class="hf-ac-hint">Будет доступно после подключения Яндекс ID.</p>
            {/if}
        </div>
    </div>
</div>
