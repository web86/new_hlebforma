<?php
declare(strict_types=1);

namespace HlebForma\Yandex;

use MiniShop3\Controllers\Auth\AuthProviderInterface;
use MiniShop3\Model\msCustomer;
use MiniShop3\Services\Customer\CustomerAccess;
use MiniShop3\Services\Customer\AuthManager;
use MiniShop3\Services\Customer\RegisterService;
use MODX\Revolution\Mail\modMail;
use MiniShop3\Utils\CookieHelper;
use MiniShop3\Utils\SessionHelper;
use MODX\Revolution\modX;
use PDO;
use RuntimeException;
use Throwable;

/**
 * Server-side Yandex ID link/login, MiniShop3 1.15.0-beta1.
 * Only the private callback constructs this provider, after validating an OAuth response
 * and resolving the persistent, unique identity binding. Never register it in a public API.
 */
final class LinkedYandexProvider implements AuthProviderInterface
{
    private object $proof;
    public function __construct(private msCustomer $customer)
    {
        $this->proof = new \stdClass();
    }
    public function getName(): string { return 'oauth_hlebforma_yandex'; }
    public function supports(array $credentials): bool
    {
        return ($credentials['hf_yandex_proof'] ?? null) === $this->proof;
    }
    public function authenticate(array $credentials): ?msCustomer
    {
        return $this->supports($credentials) ? $this->customer : null;
    }
    public function credentials(): array { return ['hf_yandex_proof' => $this->proof]; }
}

final class Flow
{
    private const PATH = '/auth/yandex/callback/';
    private const FLOW_KEY = 'hf_yandex_oauth_v1';
    private const FORM_KEY = 'hf_yandex_form_v1';
    private const TTL = 600;
    private const SIGNUP_KEY = 'hf_yandex_signup_v1';
    private const SIGNUP_ATTEMPTS = 5;
    private string $clientId;
    private string $secret;
    private string $redirect;
    private string $table;
    private object $auth;
    private object $tokens;
    private object $limiter;
    private string $stage = 'initialize';

    public function __construct(private modX $modx)
    {
        $this->boot();
    }

    private static function stringValue(mixed $v, int $max = 4096): string
    {
        return is_string($v) && strlen($v) <= $max ? $v : '';
    }

    private static function random(): string { return bin2hex(random_bytes(32)); }
    public static function challenge(string $verifier): string
    {
        return rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
    }
    private static function escape(string $v): string
    {
        return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
    private static function redirectTo(string $url): never
    {
        header('Location: ' . $url, true, 303);
        exit;
    }
    private static function account(string $notice = '', bool $profile = false, bool $checkout = false): never
    {
        $params = [];
        if ($notice !== '') $params['yandex'] = $notice;
        if ($checkout) $params['next'] = 'checkout';
        self::redirectTo('/account/' . ($params ? '?' . http_build_query($params) : '') . ($profile ? '#profile' : ''));
    }
    private function boot(): void
    {
        if ($this->modx->context->key !== 'web' ||
            !filter_var($this->modx->getOption('hf_yandex_auth_enabled', null, false), FILTER_VALIDATE_BOOLEAN)) {
            self::account('disabled');
        }
        if (!empty($_SERVER['HTTP_AUTHORIZATION']) || !empty($_SERVER['HTTP_MS3TOKEN'])) {
            throw new RuntimeException('unexpected_header');
        }
        $configPath = MODX_CORE_PATH . 'config/hf-yandex.php';
        if (!is_readable($configPath) || !extension_loaded('curl')) {
            throw new RuntimeException('configuration_missing');
        }
        $config = require $configPath;
        if (!is_array($config)) throw new RuntimeException('configuration_invalid');
        $this->clientId = self::stringValue($config['client_id'] ?? null, 128);
        $this->secret = self::stringValue($config['client_secret'] ?? null, 512);
        $this->redirect = self::stringValue($config['redirect_uri'] ?? null, 512);
        $uri = parse_url($this->redirect);
        $host = strtolower((string)parse_url((string)$this->modx->getOption('site_url'), PHP_URL_HOST));
        if ($this->clientId === '' || $this->secret === '' ||
            !is_array($uri) || ($uri['scheme'] ?? '') !== 'https' ||
            strtolower($uri['host'] ?? '') !== $host || $host === '' ||
            ($uri['path'] ?? '') !== self::PATH ||
            isset($uri['query']) || isset($uri['fragment']) || isset($uri['user']) ||
            isset($uri['pass']) || isset($uri['port'])) {
            throw new RuntimeException('configuration_invalid');
        }
        unset($config);
        $prefix = (string)$this->modx->getOption('table_prefix', null, 'modx_');
        if (!preg_match('/\A[a-zA-Z0-9_]*\z/D', $prefix)) throw new RuntimeException('table_prefix_invalid');
        $this->table = chr(96) . $prefix . 'hf_yandex_accounts' . chr(96);
        if (!$this->modx->services->has('ms3')) throw new RuntimeException('ms3_missing');
        $this->modx->services->get('ms3')->initialize($this->modx->context->key);
        $this->auth = $this->modx->services->get('ms3_auth_manager');
        $this->tokens = $this->modx->services->get('ms3_token_service');
        $this->limiter = $this->modx->services->get('ms3_rate_limiter');
        SessionHelper::ensureActive();
        if (session_status() !== PHP_SESSION_ACTIVE) throw new RuntimeException('session_missing');
    }

    private function statement(string $sql, array $values = []): \PDOStatement
    {
        $st = $this->modx->prepare($sql);
        if (!$st || !$st->execute($values)) throw new RuntimeException('identity_storage_error');
        return $st;
    }
    private function find(string $column, string|int $value): ?array
    {
        if (!in_array($column, ['subject', 'customer_id'], true)) throw new RuntimeException('invalid_column');
        $row = $this->statement("SELECT subject, customer_id, customer_created_at FROM {$this->table} WHERE {$column} = ?", [$value])->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }
    private function customer(int $id): ?msCustomer
    {
        if ($id <= 0) return null;
        $c = $this->modx->getObject(msCustomer::class, $id);
        return $c instanceof msCustomer && !CustomerAccess::isAccessDenied($c) ? $c : null;
    }
    private function emailAllowed(msCustomer $c): bool
    {
        return !filter_var($this->modx->getOption('ms3_customer_require_email_verification', null, true), FILTER_VALIDATE_BOOLEAN)
            || !empty($c->get('email_verified_at'));
    }
    private static function customerStamp(msCustomer $c): string
    {
        // Prevent a stale binding from authenticating a different row if an ID is reused.
        $stamp = (string)$c->get('created_at');
        if ($stamp === '') throw new RuntimeException('customer_stamp_missing');
        return $stamp;
    }
    private function principal(): array
    {
        // Do not trust session customer_id or a caller-supplied bearer header.
        $cookie = self::stringValue(CookieHelper::getTokenFromCookie(), 512);
        $session = self::stringValue($_SESSION['ms3']['customer_token'] ?? null, 512);
        $token = $cookie !== '' ? $cookie : $session;
        $id = 0;
        if ($token !== '') {
            $r = $this->tokens->resolveApiToken($token);
            if ($r['reason'] === 'ok' && $r['token']) {
                $id = (int)$r['token']->get('customer_id');
            }
        }
        return ['id' => $id, 'binding' => hash('sha256', $token)];
    }
    private static function samePrincipal(array $saved, array $current): bool
    {
        return isset($saved['id'], $saved['binding']) &&
            $saved['id'] === $current['id'] && is_string($saved['binding']) &&
            hash_equals($saved['binding'], $current['binding']);
    }
    private static function timely(array $record): bool
    {
        return isset($record['expires']) && is_int($record['expires']) && $record['expires'] >= time();
    }
    private function limit(string $action, int $max, int $seconds): bool
    {
        return $this->limiter->check($action, (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), $max, $seconds);
    }
    private function signupEnabled(): bool
    {
        return filter_var($this->modx->getOption('hf_yandex_signup_enabled', null, false), FILTER_VALIDATE_BOOLEAN);
    }

    private function start(string $mode, array $principal, bool $checkout): never
    {
        unset($_SESSION[self::SIGNUP_KEY]);
        if (!$this->limit('hf_yandex_start', 15, 600)) self::account('rate', $mode === 'link', $checkout);
        // Fail before sending the browser to Yandex if the separate link table is missing.
        $this->statement("SELECT subject FROM {$this->table} LIMIT 1");
        $state = self::random();
        $verifier = self::random();
        $_SESSION[self::FLOW_KEY] = [
            'state' => $state, 'verifier' => $verifier, 'principal' => $principal,
            'mode' => $mode, 'checkout' => $checkout, 'expires' => time() + self::TTL,
        ];
        $params = [
            'response_type' => 'code', 'client_id' => $this->clientId,
            'redirect_uri' => $this->redirect, 'scope' => 'login:info',
            'state' => $state, 'code_challenge' => self::challenge($verifier),
            'code_challenge_method' => 'S256',
        ];
        // Existing link/login continue to require only the original login:info scope.
        // Email is optional for login; it is necessary only for a new registration.
        if ($mode === 'login' && $this->signupEnabled()) $params['optional_scope'] = 'login:email';
        if ($mode === 'link') $params['force_confirm'] = 'yes';
        self::redirectTo('https://oauth.yandex.ru/authorize?' . http_build_query($params, '', '&', PHP_QUERY_RFC3986));
    }

    private function linkForm(array $principal): never
    {
        $c = $this->customer($principal['id']);
        if (!$c) self::account('login_first');
        if (!$this->emailAllowed($c)) self::account('verify', true);
        $linked = $this->find('customer_id', $principal['id']);
        $action = $linked ? 'unlink' : 'link';
        $csrf = self::random();
        $_SESSION[self::FORM_KEY] = [
            'csrf' => $csrf, 'principal' => $principal, 'action' => $action,
            'expires' => time() + self::TTL,
        ];
        $title = $linked ? 'Отключить Яндекс ID' : 'Привязать Яндекс ID';
        $copy = $linked
            ? 'После отключения вход по email и паролю продолжит работать.'
            : 'Подтвердите пароль своего личного кабинета. Затем выберите аккаунт Яндекса, через который хотите входить. Заказы и адреса останутся прежними.';
        $eTitle = self::escape($title);
        $eCopy = self::escape($copy);
        $eUrl = self::escape($this->redirect);
        $eCsrf = self::escape($csrf);
        $eAction = self::escape($action);
        header('Content-Type: text/html; charset=UTF-8');
        header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
        echo '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . $eTitle . ' — HLEB-FORMA</title><style>'
            . '*{box-sizing:border-box}body{margin:0;background:#f8f2e9;color:#34261d;font:16px/1.55 system-ui,sans-serif}main{max-width:480px;margin:8vh auto;padding:28px;background:#fffdfb;border:1px solid #e1d2c3;border-radius:13px}h1{font:700 29px/1.2 Georgia,serif;margin:14px 0}p{color:#6e5b4a}label{display:block;font-weight:650}input,button{display:block;width:100%;min-height:48px;margin:7px 0 16px;padding:10px 12px;font:inherit;border-radius:7px;border:1px solid #d3c1ae}button{background:#49301e;color:white;font-weight:700;cursor:pointer}a{color:#95521e}small{color:#82613f}@media(max-width:520px){main{margin:20px 12px;padding:21px}}</style></head><body><main><small>HLEB-FORMA · ЛИЧНЫЙ КАБИНЕТ</small><h1>'
            . $eTitle . '</h1><p>' . $eCopy . '</p><form method="post" action="' . $eUrl . '"><input type="hidden" name="hf_action" value="' . $eAction . '"><input type="hidden" name="csrf" value="' . $eCsrf . '"><label>Пароль<input type="password" name="password" autocomplete="current-password" maxlength="128" required></label><button type="submit">Подтвердить</button></form><a href="/account/#profile">← Вернуться в личный кабинет</a></main></body></html>';
        exit;
    }
    private function post(array $principal): never
    {
        $record = $_SESSION[self::FORM_KEY] ?? null;
        unset($_SESSION[self::FORM_KEY]);
        $action = self::stringValue($_POST['hf_action'] ?? null, 20);
        $csrf = self::stringValue($_POST['csrf'] ?? null, 128);
        if (!is_array($record) || !self::timely($record) ||
            !self::samePrincipal($record['principal'] ?? [], $principal) ||
            !is_string($record['csrf'] ?? null) || !hash_equals($record['csrf'], $csrf) ||
            ($record['action'] ?? '') !== $action || !in_array($action, ['link', 'unlink'], true)) {
            self::account('expired', true);
        }
        $customer = $this->customer($principal['id']);
        if (!$customer) self::account('login_first');
        if (!$this->emailAllowed($customer)) self::account('verify', true);
        $password = self::stringValue($_POST['password'] ?? null, 512);
        if ($password === '') self::account('password', true);
        if (!$this->limit('login', 5, 300)) self::account('rate', true);
        $email = (string)$customer->get('email');
        $verified = $this->auth->authenticate(['email' => $email, 'password' => $password]);
        unset($password, $_POST['password']);
        if (!$verified || (int)$verified->get('id') !== $principal['id']) {
            if (!$verified && $this->auth->getLastAuthFailure() === 'invalid_credentials') {
                $this->auth->handleFailedLoginByEmail($email);
            }
            self::account('password', true);
        }
        $this->limiter->reset('login', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
        unset($_SESSION[self::FLOW_KEY]);
        if ($action === 'unlink') {
            $this->statement("DELETE FROM {$this->table} WHERE customer_id = ? AND customer_created_at = ?", [$principal['id'], self::customerStamp($verified)]);
            self::account('disconnected', true);
        }
        if ($this->find('customer_id', $principal['id'])) self::account('conflict', true);
        $this->start('link', $principal, false);
    }

    private static function request(string $url, array $headers, ?array $post = null): array
    {
        // URLs are compile-time constants, not user input. TLS checks are never disabled.
        $ch = curl_init($url);
        if (!$ch) throw new RuntimeException('http_init');
        $body = '';
        try {
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => false, CURLOPT_FOLLOWLOCATION => false,
                CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_SSL_VERIFYPEER => true,
                CURLOPT_SSL_VERIFYHOST => 2, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15,
                CURLOPT_HTTPHEADER => $headers,
                CURLOPT_WRITEFUNCTION => static function ($ch, string $chunk) use (&$body): int {
                    if (strlen($body) + strlen($chunk) > 65536) return 0;
                    $body .= $chunk;
                    return strlen($chunk);
                },
            ]);
            if ($post !== null) {
                curl_setopt($ch, CURLOPT_POST, true);
                curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($post, '', '&', PHP_QUERY_RFC3986));
            }
            $ok = curl_exec($ch);
            $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
            if ($ok === false || $status !== 200) throw new RuntimeException('yandex_http');
            $data = json_decode($body, true, 32, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
            if (!is_array($data)) throw new RuntimeException('yandex_json');
            return $data;
        } finally {
            curl_close($ch);
        }
    }
    private function verifiedIdentity(string $code, string $verifier): array
    {
        $this->stage = 'token_exchange';
        $token = self::request('https://oauth.yandex.ru/token', [
            'Accept: application/json', 'Content-Type: application/x-www-form-urlencoded',
            'Authorization: Basic ' . base64_encode($this->clientId . ':' . $this->secret),
        ], ['grant_type' => 'authorization_code', 'code' => $code, 'code_verifier' => $verifier]);
        $access = self::stringValue($token['access_token'] ?? null);
        if (!preg_match('/\A[!-~]{1,4096}\z/D', $access) || strtolower((string)($token['token_type'] ?? '')) !== 'bearer') {
            throw new RuntimeException('token_invalid');
        }
        $this->stage = 'user_info';
        $info = self::request('https://login.yandex.ru/info?format=json', ['Accept: application/json', 'Authorization: OAuth ' . $access]);
        unset($token, $access);
        $id = is_int($info['id'] ?? null) ? (string)$info['id'] : self::stringValue($info['id'] ?? null, 64);
        $audience = self::stringValue($info['client_id'] ?? null, 128);
        if (!hash_equals($this->clientId, $audience) || !preg_match('/\A[0-9]{1,64}\z/D', $id)) {
            throw new RuntimeException('identity_invalid');
        }
        // Identity is authoritative for Yandex login only. Its contact email is not
        // treated as proof of mailbox ownership; new registrations verify it separately.
        return [
            'subject' => hash('sha256', $this->clientId . ':' . $id),
            'email' => self::stringValue($info['default_email'] ?? null, 191),
            'first_name' => self::stringValue($info['first_name'] ?? null, 191),
            'last_name' => self::stringValue($info['last_name'] ?? null, 191),
        ];
    }

    private function beginSignup(array $identity, array $principal, bool $checkout): never
    {
        if (!$this->signupEnabled() || $principal['id'] !== 0) self::account('unlinked', false, $checkout);
        $email = AuthManager::normalizeEmail($identity['email']);
        if ($email === '' || strlen($email) > 191 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            self::account('signup_email_missing', false, $checkout);
        }
        // Never use email to claim a pre-existing customer, even an unverified one.
        if ($this->auth->findCustomerByEmail($identity['email'])) self::account('signup_existing', false, $checkout);
        $_SESSION[self::SIGNUP_KEY] = [
            'subject' => $identity['subject'],
            'email' => $email,
            'first_name' => trim($identity['first_name']),
            'last_name' => trim($identity['last_name']),
            'principal' => $principal,
            'checkout' => $checkout,
            'phase' => 'consent',
            'csrf' => self::random(),
            'expires' => time() + self::TTL,
        ];
        self::redirectTo(self::PATH . '?hf_action=signup');
    }

    private function signupRecord(array $principal): array
    {
        $r = $_SESSION[self::SIGNUP_KEY] ?? null;
        if (!$this->signupEnabled() || $principal['id'] !== 0 || !is_array($r) ||
            !self::timely($r) || !self::samePrincipal($r['principal'] ?? [], $principal)) {
            unset($_SESSION[self::SIGNUP_KEY]);
            self::account('expired', false, is_array($r) && !empty($r['checkout']));
        }
        return $r;
    }

    private function signupPage(array $principal): never
    {
        $r = $this->signupRecord($principal);
        $verify = $r['phase'] === 'verify';
        $title = $verify ? 'Подтвердите email' : 'Создайте личный кабинет';
        $email = self::escape($r['email']);
        $csrf = self::escape($r['csrf']);
        $url = self::escape($this->redirect);
        $back = !empty($r['checkout']) ? '/account/?next=checkout' : '/account/';
        $notice = self::escape((string)($r['notice'] ?? ''));
        unset($_SESSION[self::SIGNUP_KEY]['notice']);
        header('Content-Type: text/html; charset=UTF-8');
        header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");
        echo '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' . $title . ' — HLEB-FORMA</title><style>'
            . '*{box-sizing:border-box}body{margin:0;background:linear-gradient(135deg,#f5e9dc,#fffaf4);color:#34261d;font:16px/1.55 system-ui,sans-serif}main{max-width:490px;margin:8vh auto;padding:30px;background:#fffdfb;border:1px solid #e1d2c3;border-radius:14px;box-shadow:0 10px 40px #62452b0d}h1{font:700 30px/1.2 Georgia,serif;margin:14px 0}p{color:#6e5b4a;overflow-wrap:anywhere}label{display:block;font-weight:600}input:not([type=checkbox]),button{display:block;width:100%;min-height:48px;margin:9px 0 16px;padding:10px 12px;font:inherit;border-radius:7px;border:1px solid #d3c1ae}button{background:linear-gradient(#64482e,#352316);color:white;font-weight:700;cursor:pointer}a{color:#95521e}small{color:#82613f}.email{background:#f7efe6;padding:12px;border-radius:7px;font-weight:650;overflow-wrap:anywhere}.consent{display:flex;align-items:flex-start;gap:9px;font-size:14px}.consent input{flex:none;width:19px;height:19px;accent-color:#925529}.notice{background:#fae8df;color:#873b28;padding:11px;border-radius:7px;font-size:14px}.code{letter-spacing:4px;font-size:21px!important} @media(max-width:520px){main{margin:20px 12px;padding:22px}}</style></head><body><main><small>HLEB-FORMA · ЯНДЕКС ID</small><h1>'
            . $title . '</h1>';
        if ($notice !== '') echo '<p class="notice" role="alert">' . $notice . '</p>';
        if ($verify) {
            echo '<p>Введите восьмизначный код из письма, отправленного на адрес:</p><div class="email">' . $email . '</div><p>Это нужно только один раз. В дальнейшем входите через Яндекс без пароля.</p>';
        } else {
            echo '<p>Ваш Яндекс ID ещё не связан с магазином. Создадим новый аккаунт после подтверждения почты.</p><div class="email">' . $email . '</div>';
            $name = trim($r['first_name'] . ' ' . $r['last_name']);
            if ($name !== '') echo '<p>Имя: ' . self::escape($name) . '</p>';
        }
        echo '<form method="post" action="' . $url . '"><input type="hidden" name="hf_action" value="' . ($verify ? 'signup_verify' : 'signup_send') . '"><input type="hidden" name="csrf" value="' . $csrf . '">';
        if ($verify) {
            echo '<label>Код из письма<input class="code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" minlength="8" maxlength="8" pattern="[0-9]{8}" required></label><button type="submit">Подтвердить и войти</button>';
        } else {
            echo '<label class="consent"><input type="checkbox" name="privacy_accepted" value="1" required><span>Согласен на обработку имени и email для создания личного кабинета на тестовом сайте.</span></label><button type="submit">Получить код на email</button>';
        }
        echo '</form><a href="' . self::escape($back) . '">← Вернуться ко входу</a></main></body></html>';
        exit;
    }

    private function codeDigest(array $r, string $code): string
    {
        return hash_hmac('sha256', $r['subject'] . ':' . $r['email'] . ':' . $r['nonce'] . ':' . $code, $this->secret);
    }

    private function sendSignupCode(string $email, string $code): bool
    {
        // Mail transport is the same as the native MiniShop3 verification email.
        // Never log the code or include a sign-in/confirmation URL in this message.
        $this->modx->getService('mail', 'mail.modPHPMailer');
        $mail = $this->modx->mail;
        if (!$mail) return false;
        try {
            $mail->reset();
            $mail->set(modMail::MAIL_SUBJECT, 'HLEB-FORMA — код подтверждения email');
            $mail->set(modMail::MAIL_BODY, "Код для создания личного кабинета HLEB-FORMA: {$code}\n\nВведите его в том же браузере, в котором начали регистрацию через Яндекс ID. Код действителен 10 минут. Если вы не начинали регистрацию, проигнорируйте письмо. Никому не сообщайте код.");
            $mail->set(modMail::MAIL_FROM, $this->modx->getOption('emailsender'));
            $mail->set(modMail::MAIL_FROM_NAME, 'HLEB-FORMA');
            $mail->address('to', $email);
            return (bool)$mail->send();
        } finally {
            $mail->reset();
        }
    }

    private function signupPost(array $principal, string $action): never
    {
        $r = $this->signupRecord($principal);
        $csrf = self::stringValue($_POST['csrf'] ?? null, 128);
        if (!is_string($r['csrf'] ?? null) || !hash_equals($r['csrf'], $csrf)) self::account('expired', false, !empty($r['checkout']));
        // Rotate CSRF on each valid POST; a repeated form submission cannot create
        // a second challenge or repeat a successful account creation.
        $r['csrf'] = self::random();
        $_SESSION[self::SIGNUP_KEY] = $r;
        $checkout = !empty($r['checkout']);
        if ($action === 'signup_send' && $r['phase'] === 'consent') {
            if (($_POST['privacy_accepted'] ?? '') !== '1') {
                $_SESSION[self::SIGNUP_KEY]['notice'] = 'Подтвердите согласие на обработку данных.';
                self::redirectTo(self::PATH . '?hf_action=signup');
            }
            if ($this->find('subject', $r['subject']) || $this->auth->findCustomerByEmail($r['email'])) {
                unset($_SESSION[self::SIGNUP_KEY]);
                self::account('signup_existing', false, $checkout);
            }
            $hash = hash('sha256', $r['email']);
            if (!$this->limit('hf_yandex_signup_mail', 5, 3600) ||
                !$this->limiter->check('hf_yandex_signup_email', $hash, 3, 3600) ||
                !$this->limiter->check('hf_yandex_signup_subject', $r['subject'], 3, 3600)) {
                unset($_SESSION[self::SIGNUP_KEY]);
                self::account('rate', false, $checkout);
            }
            $code = (string)random_int(10000000, 99999999);
            $r['nonce'] = self::random();
            $r['digest'] = $this->codeDigest($r, $code);
            $r['attempts'] = 0;
            $r['phase'] = 'verify';
            $r['privacy_accepted'] = true;
            $r['expires'] = time() + self::TTL;
            $this->stage = 'signup_mail';
            if (!$this->sendSignupCode($r['email'], $code)) {
                unset($_SESSION[self::SIGNUP_KEY]);
                self::account('signup_mail_failed', false, $checkout);
            }
            unset($code);
            $_SESSION[self::SIGNUP_KEY] = $r;
            self::redirectTo(self::PATH . '?hf_action=signup');
        }
        if ($action !== 'signup_verify' || $r['phase'] !== 'verify' ||
            empty($r['privacy_accepted']) || !isset($r['digest'], $r['nonce'], $r['attempts'])) {
            self::account('expired', false, $checkout);
        }
        if (!$this->limit('hf_yandex_signup_verify', 25, 600)) {
            unset($_SESSION[self::SIGNUP_KEY]);
            self::account('rate', false, $checkout);
        }
        $code = self::stringValue($_POST['code'] ?? null, 8);
        $r['attempts']++;
        if (!preg_match('/\A[0-9]{8}\z/D', $code) || !hash_equals($r['digest'], $this->codeDigest($r, $code))) {
            if ($r['attempts'] >= self::SIGNUP_ATTEMPTS) {
                unset($_SESSION[self::SIGNUP_KEY]);
                self::account('signup_code_limit', false, $checkout);
            }
            $r['notice'] = 'Неверный код. Осталось попыток: ' . (self::SIGNUP_ATTEMPTS - $r['attempts']) . '.';
            $_SESSION[self::SIGNUP_KEY] = $r;
            self::redirectTo(self::PATH . '?hf_action=signup');
        }
        // Consume the verified challenge before DB mutations; no retry of this POST.
        unset($_SESSION[self::SIGNUP_KEY], $r['digest'], $r['nonce'], $code, $_POST['code']);
        $this->createSignup($r, $checkout);
    }

    private function createSignup(array $r, bool $checkout): never
    {
        $this->stage = 'signup_create';
        if (!$this->limit('register', 3, 3600)) self::account('rate', false, $checkout);
        if ($this->find('subject', $r['subject']) || $this->auth->findCustomerByEmail($r['email'])) {
            self::account('signup_existing', false, $checkout);
        }

        // Both the customer and the identity link must be saved or neither.
        // Lock matching emails in InnoDB during our transaction; recheck the
        // native email lookup under the lock. Never attach to a pre-existing row.
        $table = $this->modx->getTableName(msCustomer::class);
        if (!is_string($table) || !preg_match('/\A(?:[a-zA-Z0-9_]+|`[a-zA-Z0-9_]+`)\z/D', $table)) {
            throw new RuntimeException('customer_table_invalid');
        }
        if ($this->modx->exec('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE') === false ||
            !$this->modx->beginTransaction()) throw new RuntimeException('registration_transaction');
        try {
            $existing = $this->statement("SELECT id FROM {$table} WHERE email = ? FOR UPDATE", [$r['email']])->fetchColumn();
            if ($existing !== false || $this->auth->findCustomerByEmail($r['email']) || $this->find('subject', $r['subject'])) {
                $this->modx->rollBack();
                self::account('signup_existing', false, $checkout);
            }
            // Native registration service with an explicit high-entropy password.
            // No welcome email containing a password, and no second verification email:
            // this isolated instance deliberately has no EmailVerificationService injected.
            $register = new RegisterService($this->modx);
            $password = bin2hex(random_bytes(32)) . 'Aa1!';
            if (!$register->validatePassword($password)['valid']) throw new RuntimeException('password_policy');
            $result = $register->register([
                'email' => $r['email'], 'password' => $password,
                'first_name' => $r['first_name'], 'last_name' => $r['last_name'],
                'privacy_accepted' => true,
            ]);
            unset($password);
            $c = $result['customer'] ?? null;
            if (($result['success'] ?? false) !== true || !$c instanceof msCustomer ||
                (int)$c->get('id') <= 0 || AuthManager::normalizeEmail((string)$c->get('email')) !== $r['email']) {
                throw new RuntimeException('native_registration_failed');
            }
            $c->set('email_verified_at', date('Y-m-d H:i:s'));
            if (!$c->save()) throw new RuntimeException('email_verification_save_failed');
            // Read the database timestamp rather than rely on an unsaved default.
            $stamp = $this->statement("SELECT created_at FROM {$table} WHERE id = ?", [(int)$c->get('id')])->fetchColumn();
            if (!is_string($stamp) || $stamp === '') throw new RuntimeException('customer_stamp_missing');
            $this->statement("INSERT INTO {$this->table} (subject, customer_id, customer_created_at) VALUES (?, ?, ?)", [$r['subject'], (int)$c->get('id'), $stamp]);
            if (!$this->modx->commit()) throw new RuntimeException('registration_commit_failed');
        } catch (Throwable $e) {
            try { $this->modx->rollBack(); } catch (Throwable $ignored) {}
            throw $e;
        }
        // Session rotation and cart transfer must happen after commit.
        // A later failure can be recovered by the normal linked Yandex login.
        $this->loginCustomer($c, $checkout);
    }

    private function loginCustomer(msCustomer $c, bool $checkout): never
    {
        $this->stage = 'native_session';
        $provider = new LinkedYandexProvider($c);
        $this->auth->registerProvider($provider);
        $verified = $this->auth->authenticate($provider->credentials());
        if (!$verified || (int)$verified->get('id') !== (int)$c->get('id')) self::account('unavailable', false, $checkout);
        if (!$this->auth->establishApiSession($verified)) throw new RuntimeException('native_session_failed');
        self::redirectTo($checkout ? '/checkout/' : '/account/');
    }

    private function callback(array $principal): never
    {
        $record = $_SESSION[self::FLOW_KEY] ?? null;
        $state = self::stringValue($_GET['state'] ?? null, 128);
        if (!is_array($record) || !self::timely($record) ||
            !is_string($record['state'] ?? null) || !hash_equals($record['state'], $state) ||
            !self::samePrincipal($record['principal'] ?? [], $principal)) {
            self::account('expired');
        }
        // One-time state, even on denial or failed token exchange.
        unset($_SESSION[self::FLOW_KEY]);
        $mode = $record['mode'] ?? '';
        $checkout = !empty($record['checkout']);
        if (isset($_GET['error'])) self::account('denied', $mode === 'link', $checkout);
        $code = self::stringValue($_GET['code'] ?? null, 2048);
        $verifier = self::stringValue($record['verifier'] ?? null, 128);
        if ($code === '' || $verifier === '' || !in_array($mode, ['login', 'link'], true)) self::account('expired', $mode === 'link', $checkout);
        $identity = $this->verifiedIdentity($code, $verifier);
        $subject = $identity['subject'];
        $this->stage = 'binding_lookup';
        $row = $this->find('subject', $subject);
        if ($mode === 'link') {
            $c = $this->customer($principal['id']);
            if (!$c) self::account('login_first');
            if (!$this->emailAllowed($c)) self::account('verify', true);
            if ($row || $this->find('customer_id', $principal['id'])) self::account('conflict', true);
            // Unique constraints prevent races and prohibit reassignment or silent merges.
            $this->stage = 'link_insert';
            $this->statement("INSERT INTO {$this->table} (subject, customer_id, customer_created_at) VALUES (?, ?, ?)", [$subject, $principal['id'], self::customerStamp($c)]);
            self::account('linked', true);
        }
        if ($principal['id'] !== 0) self::account('expired');
        if (!$row) $this->beginSignup($identity, $principal, $checkout);
        $c = $this->customer((int)$row['customer_id']);
        if (!$c || !hash_equals((string)$row['customer_created_at'], self::customerStamp($c))) self::account('unavailable', false, $checkout);
        if (!$this->emailAllowed($c)) self::account('verify', false, $checkout);
        $this->loginCustomer($c, $checkout);
    }
    public function run(): never
    {
        $principal = $this->principal();
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        if ($method === 'POST') {
            $action = self::stringValue($_POST['hf_action'] ?? null, 20);
            if (in_array($action, ['signup_send', 'signup_verify'], true)) $this->signupPost($principal, $action);
            $this->post($principal);
        }
        if ($method !== 'GET') {
            header('Allow: GET, POST');
            http_response_code(405);
            exit;
        }
        if (isset($_GET['code']) || isset($_GET['error']) || isset($_GET['state'])) $this->callback($principal);
        $action = self::stringValue($_GET['hf_action'] ?? null, 20);
        if ($action === 'signup') $this->signupPage($principal);
        if ($action === 'link') $this->linkForm($principal);
        if ($action === 'start') {
            if ($principal['id'] > 0) self::account('', true);
            $this->start('login', $principal, ($_GET['next'] ?? '') === 'checkout');
        }
        self::account();
    }
    public function stage(): string { return $this->stage; }
}

function handle(modX $modx): never
{
    if (headers_sent()) {
        // Fail closed, no credentials or session mutations after output.
        exit('Yandex ID endpoint must run before page output.');
    }
    header('Cache-Control: private, no-store, max-age=0');
    header('Pragma: no-cache');
    header('Referrer-Policy: no-referrer');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    $flow = null;
    try {
        // Initialize the MiniShop3 autoloader before loading the provider interface.
        if (!$modx->services->has('ms3')) throw new RuntimeException('ms3_missing');
        $modx->services->get('ms3');
        $flow = new Flow($modx);
        $flow->run();
    } catch (Throwable $e) {
        // Never log the exception message, query parameters, OAuth response, password or secret.
        $modx->log(modX::LOG_LEVEL_ERROR, '[HF Yandex] Failed at ' . ($flow ? $flow->stage() : 'initialize'));
        header('Location: /account/?yandex=error', true, 303);
        exit;
    }
}
