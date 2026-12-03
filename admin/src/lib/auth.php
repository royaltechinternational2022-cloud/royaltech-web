<?php
/* ============================================================
   Innlogging, økter, CSRF, roller og revisjonslogg.
   All tilgangskontroll skjer på serveren.
   ============================================================ */
declare(strict_types=1);

const ROLES = ['admin' => 'Administrator', 'koordinator' => 'Koordinator', 'medarbeider' => 'Medarbeider'];
const FINANCE_ACCESS = ['none' => 'Ingen', 'read' => 'Se', 'write' => 'Se og endre'];

const SESSION_IDLE_SECONDS = 12 * 3600;
const LOGIN_MAX_PER_EMAIL = 5;
const LOGIN_MAX_PER_IP = 20;
const LOGIN_WINDOW_MINUTES = 15;

function session_boot(): void
{
    if (session_status() === PHP_SESSION_ACTIVE || PHP_SAPI === 'cli' && !isset($GLOBALS['__force_session'])) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('rt_admin');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => base_path() . '/',
        'secure' => $https || is_production(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', (string)SESSION_IDLE_SECONDS);
    session_start();
}

function current_user(): ?array
{
    if (array_key_exists('__user', $GLOBALS)) return $GLOBALS['__user'];
    $GLOBALS['__user'] = null;
    $uid = $_SESSION['uid'] ?? null;
    if (!$uid) return null;
    if (time() - (int)($_SESSION['seen'] ?? 0) > SESSION_IDLE_SECONDS) { logout(); return null; }
    $u = row('SELECT * FROM users WHERE id = :id AND active = 1', ['id' => (int)$uid]);
    if (!$u) { logout(); return null; }
    $_SESSION['seen'] = time();
    return $GLOBALS['__user'] = $u;
}

function set_current_user(?array $u): void { $GLOBALS['__user'] = $u; }

function require_login(): array
{
    $u = current_user();
    if (!$u) {
        if (str_starts_with(route_path(), '/api/')) json_out(['error' => 'Du er ikke logget inn.'], 401);
        $next = route_path() !== '/' ? route_path() : null;
        redirect('/logg-inn', ['neste' => $next]);
    }
    if ((int)$u['must_change_password'] === 1 && !in_array(route_path(), ['/konto', '/logg-ut'], true)) {
        flash('info', 'Velg et nytt passord før du fortsetter.');
        redirect('/konto');
    }
    return $u;
}

function login_blocked(string $email, string $ip): bool
{
    $since = (new DateTimeImmutable('now', utc()))->modify('-' . LOGIN_WINDOW_MINUTES . ' minutes')->format('Y-m-d H:i:s');
    $byEmail = (int)val('SELECT COUNT(*) FROM login_attempts WHERE email = :e AND success = 0 AND created_at > :s', ['e' => $email, 's' => $since]);
    $byIp = (int)val('SELECT COUNT(*) FROM login_attempts WHERE ip = :i AND success = 0 AND created_at > :s', ['i' => $ip, 's' => $since]);
    return $byEmail >= LOGIN_MAX_PER_EMAIL || $byIp >= LOGIN_MAX_PER_IP;
}

/** Returnerer brukeren ved riktig e-post/passord, ellers null. Samme svar uansett hva som var feil. */
function attempt_login(string $email, string $password): array|string
{
    $email = mb_strtolower(trim($email));
    $ip = client_ip();
    if (login_blocked($email, $ip)) return 'For mange mislykkede forsøk. Vent ' . LOGIN_WINDOW_MINUTES . ' minutter og prøv igjen.';
    $u = row('SELECT * FROM users WHERE email = :e AND active = 1', ['e' => $email]);
    // Kjør password_verify også når brukeren ikke finnes, så responstiden ikke avslører hvilke e-poster som finnes.
    $hash = $u['password_hash'] ?? password_hash(bin2hex(random_bytes(8)), PASSWORD_DEFAULT);
    $ok = password_verify($password, $hash) && $u !== null;
    db_insert('login_attempts', ['email' => $email, 'ip' => $ip, 'success' => $ok ? 1 : 0, 'created_at' => now_utc()]);
    if (!$ok) return 'Feil e-post eller passord.';
    if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
        db_update('users', ['password_hash' => password_hash($password, PASSWORD_DEFAULT)], 'id = :id', ['id' => $u['id']]);
    }
    return $u;
}

function login_user(array $u): void
{
    session_regenerate_id(true);
    $_SESSION = ['uid' => (int)$u['id'], 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];
    db_update('users', ['last_login_at' => now_utc()], 'id = :id', ['id' => $u['id']]);
    unset($GLOBALS['__user']);
}

function logout(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']);
        session_destroy();
    }
    $GLOBALS['__user'] = null;
}

function password_problem(string $pw): ?string
{
    if (mb_strlen($pw) < 10) return 'Passordet må ha minst 10 tegn.';
    if (mb_strlen($pw) > 200) return 'Passordet er for langt.';
    return null;
}

/* ---------- CSRF ------------------------------------------- */

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}
function csrf_field(): string { return '<input type="hidden" name="_csrf" value="' . e(csrf_token()) . '">'; }
function csrf_check(): void
{
    $sent = $_POST['_csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if (!is_string($sent) || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $sent)) {
        throw new HttpError('Skjemaet var utløpt. Last siden på nytt og prøv igjen.', 419);
    }
}

/* ---------- roller og tillatelser -------------------------- */

const ROLE_PERMISSIONS = [
    'admin' => ['*'],
    'koordinator' => [
        'customers.view', 'customers.edit', 'projects.view_all', 'projects.edit',
        'tasks.view_all', 'tasks.delegate', 'tasks.link',
        'social.view', 'social.edit', 'leads.view', 'leads.edit',
        'ideas.view', 'ideas.edit_all', 'employees.view',
    ],
    'medarbeider' => ['ideas.view'],
];

/** Tillatelser som ikke følger rollen, men økonomitilgangen. */
function finance_level(array $u): string
{
    if ($u['role'] === 'admin') return 'write';
    return in_array($u['finance_access'], ['read', 'write'], true) ? $u['finance_access'] : 'none';
}

function can(string $perm, ?array $u = null): bool
{
    $u ??= current_user();
    if (!$u) return false;
    if ($perm === 'finance.view') return finance_level($u) !== 'none';
    if ($perm === 'finance.edit') return finance_level($u) === 'write';
    $perms = ROLE_PERMISSIONS[$u['role']] ?? [];
    return in_array('*', $perms, true) || in_array($perm, $perms, true);
}

function require_can(string $perm): void
{
    if (!can($perm)) throw new HttpError('Du har ikke tilgang til denne siden.', 403);
}

/** Kan brukeren se dette Trello-kortet? Koordinator/admin: alle. Medarbeider: kort der vedkommende er medlem. */
function can_view_card(array $card, ?array $u = null): bool
{
    $u ??= current_user();
    if (!$u) return false;
    if (can('tasks.view_all', $u)) return true;
    $mid = (string)($u['trello_member_id'] ?? '');
    return $mid !== '' && str_contains((string)$card['member_ids'], ',' . $mid . ',');
}

/** Kan brukeren se prosjektet? Medarbeider: prosjektleder eller deltaker. */
function can_view_project(int $projectId, ?array $u = null): bool
{
    $u ??= current_user();
    if (!$u) return false;
    if (can('projects.view_all', $u)) return true;
    return (bool)val('SELECT 1 FROM projects p WHERE p.id = :p AND (p.manager_id = :u OR EXISTS (SELECT 1 FROM project_members m WHERE m.project_id = p.id AND m.user_id = :u2))',
        ['p' => $projectId, 'u' => (int)$u['id'], 'u2' => (int)$u['id']]);
}

/* ---------- revisjonslogg ---------------------------------- */

function audit(string $action, ?string $entity = null, int|string|null $entityId = null, array $details = []): void
{
    $u = current_user();
    db_insert('audit_log', [
        'user_id' => $u['id'] ?? null,
        'user_name' => $u['name'] ?? 'system',
        'action' => $action,
        'entity' => $entity,
        'entity_id' => $entityId === null ? null : (string)$entityId,
        'details' => $details ? json_encode($details, JSON_UNESCAPED_UNICODE) : null,
        'ip' => PHP_SAPI === 'cli' ? 'cli' : client_ip(),
        'created_at' => now_utc(),
    ]);
}
