<?php
/* ============================================================
   Konfigurasjon, database, migrasjoner og hjelpefunksjoner.
   ============================================================ */
declare(strict_types=1);

final class ConfigError extends RuntimeException {}
final class HttpError extends RuntimeException {}

/* ---------- konfigurasjon ---------------------------------- */

/** Leser KEY=VALUE-linjer. Verdier i anførselstegn beholdes ordrett. */
function parse_env_file(string $file): array
{
    $out = [];
    foreach (file($file, FILE_IGNORE_NEW_LINES) ?: [] as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) continue;
        [$k, $v] = array_map('trim', explode('=', $line, 2));
        if ($v !== '' && ($v[0] === '"' || $v[0] === "'") && str_ends_with($v, $v[0]) && strlen($v) >= 2) {
            $v = substr($v, 1, -1);
        } else {
            $v = trim((string)preg_replace('/\s+#.*$/', '', $v));
        }
        $out[$k] = $v;
    }
    return $out;
}

/**
 * Hemmeligheter ligger utenfor public_html. Rekkefølge:
 *   1. miljøvariabler (getenv)
 *   2. fil angitt i ADMIN_ENV_FILE
 *   3. <hjemmeområde>/domains/royaltech.no/royaltech-admin.env  (to nivåer over admin/)
 *   4. admin/.env (kun lokal utvikling – blokkert av .htaccess)
 */
function cfg_file_values(): array
{
    static $cache = null;
    if ($cache !== null) return $cache;
    $cache = [];
    $candidates = [getenv('ADMIN_ENV_FILE') ?: '', dirname(ADMIN_ROOT, 2) . '/royaltech-admin.env', ADMIN_ROOT . '/.env'];
    foreach ($candidates as $file) {
        if ($file !== '' && is_file($file) && is_readable($file)) {
            $cache = parse_env_file($file);
            break;
        }
    }
    return $cache;
}

function cfg(string $key, ?string $default = null): ?string
{
    $over = $GLOBALS['__cfg_override'] ?? [];
    if (array_key_exists($key, $over)) return $over[$key] === '' ? $default : $over[$key];
    $env = getenv($key);
    if ($env !== false && $env !== '') return $env;
    $file = cfg_file_values();
    return (isset($file[$key]) && $file[$key] !== '') ? $file[$key] : $default;
}

function is_production(): bool { return cfg('APP_ENV', 'production') === 'production'; }
function base_path(): string { return rtrim((string)cfg('APP_BASE', '/admin'), '/'); }

/* ---------- database --------------------------------------- */

function db(?PDO $replace = null): PDO
{
    static $pdo = null;
    if ($replace !== null) { $pdo = $replace; return $pdo; }
    if ($pdo) return $pdo;

    $driver = cfg('DB_DRIVER', 'mysql');
    $opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC];
    if ($driver === 'sqlite') {
        $path = cfg('DB_PATH', ADMIN_ROOT . '/storage/dev.sqlite');
        if ($path !== ':memory:' && !str_starts_with($path, '/')) $path = dirname(ADMIN_ROOT) . '/' . $path; // relativ til repo-roten
        $pdo = new PDO('sqlite:' . $path, null, null, $opts);
        $pdo->exec('PRAGMA foreign_keys = ON');
        $pdo->exec('PRAGMA busy_timeout = 5000');
    } else {
        if (!cfg('DB_NAME') || !cfg('DB_USER')) throw new ConfigError('Databasen er ikke konfigurert (DB_NAME / DB_USER mangler).');
        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', cfg('DB_HOST', 'localhost'), cfg('DB_PORT', '3306'), cfg('DB_NAME'));
        $opts[PDO::MYSQL_ATTR_FOUND_ROWS] = true;
        try {
            $pdo = new PDO($dsn, cfg('DB_USER'), cfg('DB_PASS', ''), $opts);
        } catch (PDOException $e) {
            throw new ConfigError('Kunne ikke koble til databasen. Sjekk DB_HOST, DB_NAME, DB_USER og DB_PASS.');
        }
        $pdo->exec("SET time_zone = '+00:00'");
    }
    return $pdo;
}

function db_driver(): string { return (string)db()->getAttribute(PDO::ATTR_DRIVER_NAME); }

function q(string $sql, array $params = []): PDOStatement
{
    $st = db()->prepare($sql);
    foreach ($params as $k => $v) {
        $name = is_int($k) ? $k + 1 : (str_starts_with((string)$k, ':') ? $k : ':' . $k);
        $type = is_int($v) ? PDO::PARAM_INT : (is_null($v) ? PDO::PARAM_NULL : (is_bool($v) ? PDO::PARAM_INT : PDO::PARAM_STR));
        $st->bindValue($name, is_bool($v) ? (int)$v : $v, $type);
    }
    $st->execute();
    return $st;
}
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []): ?array { $r = q($sql, $p)->fetch(); return $r === false ? null : $r; }
function val(string $sql, array $p = []): mixed { $v = q($sql, $p)->fetchColumn(); return $v === false ? null : $v; }

function ident(string $name): string
{
    if (!preg_match('/^[a-z_][a-z0-9_]*$/', $name)) throw new InvalidArgumentException('Ugyldig kolonnenavn');
    return $name;
}

function db_insert(string $table, array $data): int
{
    $cols = array_map('ident', array_keys($data));
    $sql = 'INSERT INTO ' . ident($table) . ' (' . implode(',', $cols) . ') VALUES (' . implode(',', array_map(fn($c) => ':' . $c, $cols)) . ')';
    q($sql, $data);
    return (int)db()->lastInsertId();
}

function db_update(string $table, array $data, string $where, array $whereParams): int
{
    $set = implode(',', array_map(fn($c) => ident($c) . ' = :' . $c, array_keys($data)));
    $params = $data;
    foreach ($whereParams as $k => $v) $params['w_' . $k] = $v;
    $where = preg_replace_callback('/:([a-z_]+)/', fn($m) => ':w_' . $m[1], $where);
    return q('UPDATE ' . ident($table) . ' SET ' . $set . ' WHERE ' . $where, $params)->rowCount();
}

/** Oppdater hvis raden finnes, ellers sett inn. Fungerer likt i MySQL og SQLite. */
function db_upsert(string $table, array $data, array $keyCols): void
{
    $where = implode(' AND ', array_map(fn($c) => ident($c) . ' = :' . $c, $keyCols));
    $keys = array_intersect_key($data, array_flip($keyCols));
    $exists = val('SELECT 1 FROM ' . ident($table) . ' WHERE ' . $where, $keys);
    if ($exists) db_update($table, array_diff_key($data, $keys), $where, $keys);
    else db_insert($table, $data);
}

function tx(callable $fn): mixed
{
    $pdo = db();
    if ($pdo->inTransaction()) return $fn();
    $pdo->beginTransaction();
    try { $r = $fn(); $pdo->commit(); return $r; }
    catch (Throwable $e) { $pdo->rollBack(); throw $e; }
}

/* ---------- migrasjoner ------------------------------------ */

function migration_files(): array
{
    $files = glob(ADMIN_ROOT . '/migrations/*.sql') ?: [];
    sort($files);
    return $files;
}

function sql_for_driver(string $sql, string $driver): string
{
    if ($driver !== 'sqlite') return $sql;
    $sql = preg_replace('/INT AUTO_INCREMENT PRIMARY KEY/i', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
    $sql = preg_replace('/\)\s*ENGINE=[^;]*;/i', ');', $sql);
    return $sql;
}

function split_sql(string $sql): array
{
    $sql = preg_replace('/^\s*--.*$/m', '', $sql);
    return array_values(array_filter(array_map('trim', preg_split('/;\s*(\r?\n|$)/', $sql)), fn($s) => $s !== ''));
}

function applied_migrations(): array
{
    try { return array_column(rows('SELECT version FROM schema_migrations'), 'version'); }
    catch (PDOException) { return []; }
}

function pending_migrations(): array
{
    $done = applied_migrations();
    return array_values(array_filter(migration_files(), fn($f) => !in_array(basename($f), $done, true)));
}

function migrate(): array
{
    $driver = db_driver();
    db()->exec('CREATE TABLE IF NOT EXISTS schema_migrations (version VARCHAR(100) NOT NULL PRIMARY KEY, applied_at DATETIME NOT NULL)');
    $applied = [];
    foreach (pending_migrations() as $file) {
        foreach (split_sql(sql_for_driver((string)file_get_contents($file), $driver)) as $stmt) db()->exec($stmt);
        db_insert('schema_migrations', ['version' => basename($file), 'applied_at' => now_utc()]);
        $applied[] = basename($file);
    }
    return $applied;
}

function schema_ready(): bool
{
    try { return pending_migrations() === [] && applied_migrations() !== []; }
    catch (Throwable) { return false; }
}

/* ---------- innstillinger ---------------------------------- */

function setting(string $key, ?string $default = null): ?string
{
    $v = val('SELECT svalue FROM settings WHERE skey = :k', ['k' => $key]);
    return $v === null ? $default : (string)$v;
}
function setting_set(string $key, ?string $value): void
{
    db_upsert('settings', ['skey' => $key, 'svalue' => $value, 'updated_at' => now_utc()], ['skey']);
}

/* ---------- tid og format ---------------------------------- */

function tz(): DateTimeZone { static $t; return $t ??= new DateTimeZone('Europe/Oslo'); }
function utc(): DateTimeZone { static $t; return $t ??= new DateTimeZone('UTC'); }
function now_utc(): string { return (new DateTimeImmutable('now', utc()))->format('Y-m-d H:i:s'); }
function today(): string { return $GLOBALS['__today'] ?? (new DateTimeImmutable('now', tz()))->format('Y-m-d'); }

const MANEDER = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
const MANEDER_KORT = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];

/** 2026-12-04 -> 04.12.2026 */
function dato(?string $ymd): string
{
    if (!$ymd) return '–';
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', substr($ymd, 0, 10), tz());
    return $d ? $d->format('d.m.Y') : '–';
}
/** 2026-12-04 -> 4. desember (år tas med hvis det ikke er i år) */
function dato_lang(?string $ymd): string
{
    if (!$ymd) return '–';
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', substr($ymd, 0, 10), tz());
    if (!$d) return '–';
    $s = (int)$d->format('j') . '. ' . MANEDER[(int)$d->format('n') - 1];
    return $d->format('Y') === substr(today(), 0, 4) ? $s : $s . ' ' . $d->format('Y');
}
/** UTC-tidsstempel -> «04.12.2026 kl. 15:30» i norsk tid */
function tidspunkt(?string $utc): string
{
    if (!$utc) return '–';
    try { $d = (new DateTimeImmutable($utc, utc()))->setTimezone(tz()); }
    catch (Exception) { return '–'; }
    return $d->format('d.m.Y') . ' kl. ' . $d->format('H:i');
}
/** UTC-tidsstempel -> lokal dato (Y-m-d) */
function utc_to_local_date(?string $utc): ?string
{
    if (!$utc) return null;
    try { return (new DateTimeImmutable($utc, utc()))->setTimezone(tz())->format('Y-m-d'); }
    catch (Exception) { return null; }
}

/** Frist tastet inn i norsk tid -> ISO 8601 i UTC, slik Trello vil ha det. */
function oslo_to_utc_iso(string $date, string $time = '16:00'): string
{
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || !preg_match('/^\d{2}:\d{2}$/', $time)) throw new InvalidArgumentException('Ugyldig frist');
    $d = DateTimeImmutable::createFromFormat('!Y-m-d H:i', "$date $time", tz());
    if (!$d || $d->format('Y-m-d H:i') !== "$date $time") throw new InvalidArgumentException('Ugyldig frist');
    return $d->setTimezone(utc())->format('Y-m-d\TH:i:s.000\Z');
}

/** Øre -> «54 800 kr» (eller «54 800,50 kr») */
function nok(int|string|null $ore): string
{
    $ore = (int)$ore;
    $neg = $ore < 0; $ore = abs($ore);
    $kr = intdiv($ore, 100); $rest = $ore % 100;
    $s = number_format($kr, 0, ',', "\u{00A0}");
    if ($rest) $s .= ',' . str_pad((string)$rest, 2, '0', STR_PAD_LEFT);
    return ($neg ? '−' : '') . $s . "\u{00A0}kr";
}

/** «54 800,50», «54800.5», «54 800 kr» -> øre. Null ved ugyldig. */
function parse_money(?string $s): ?int
{
    $s = trim(str_replace(["\u{00A0}", ' ', 'kr', 'NOK'], '', (string)$s));
    if ($s === '') return null;
    if (str_contains($s, ',') && str_contains($s, '.')) $s = str_replace('.', '', $s);
    $s = str_replace(',', '.', $s);
    if (!preg_match('/^-?\d+(\.\d{1,2})?$/', $s)) return null;
    [$kr, $dec] = array_pad(explode('.', ltrim($s, '-')), 2, '0');
    $ore = (int)$kr * 100 + (int)str_pad($dec, 2, '0');
    return str_starts_with($s, '-') ? -$ore : $ore;
}

function money_input(int|string|null $ore): string
{
    if ($ore === null || $ore === '') return '';
    $ore = (int)$ore;
    return $ore % 100 ? number_format($ore / 100, 2, ',', '') : (string)intdiv($ore, 100);
}

/* ---------- forespørsel/svar ------------------------------- */

function e(mixed $s): string { return htmlspecialchars((string)($s ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }

/** Sti relativt til /admin, f.eks. «/kunder/12». */
function route_path(): string
{
    if (isset($GLOBALS['__route_path'])) return $GLOBALS['__route_path'];
    $path = (string)parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
    $base = base_path();
    if ($base !== '' && str_starts_with($path, $base)) $path = substr($path, strlen($base));
    $path = '/' . trim(rawurldecode($path), '/');
    return $GLOBALS['__route_path'] = $path === '/index.php' ? '/' : $path;
}

function url(string $path = '/', array $query = []): string
{
    $query = array_filter($query, fn($v) => $v !== null && $v !== '');
    return base_path() . '/' . ltrim($path, '/') . ($query ? '?' . http_build_query($query) : '');
}

function redirect(string $path, array $query = []): never
{
    header('Location: ' . (str_starts_with($path, 'http') ? $path : url($path, $query)), true, 303);
    exit;
}

function post(string $key, string $default = ''): string { $v = $_POST[$key] ?? $default; return is_string($v) ? trim($v) : $default; }
function get(string $key, string $default = ''): string { $v = $_GET[$key] ?? $default; return is_string($v) ? trim($v) : $default; }
function post_int(string $key): ?int { $v = post($key); return ctype_digit($v) ? (int)$v : null; }
function is_post(): bool { return ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST'; }

function flash(string $type, string $msg): void { $_SESSION['flash'][] = [$type, $msg]; }
function take_flashes(): array { $f = $_SESSION['flash'] ?? []; unset($_SESSION['flash']); return $f; }

function uuid4(): string
{
    $b = random_bytes(16);
    $b[6] = chr(ord($b[6]) & 0x0f | 0x40);
    $b[8] = chr(ord($b[8]) & 0x3f | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
}
function is_uuid(string $s): bool { return (bool)preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/', $s); }

function client_ip(): string { return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45); }

function json_out(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function valid_date(string $s): bool
{
    $d = DateTimeImmutable::createFromFormat('!Y-m-d', $s);
    return $d && $d->format('Y-m-d') === $s;
}

function initials(string $name): string
{
    $parts = preg_split('/\s+/', trim($name)) ?: [];
    $i = mb_strtoupper(mb_substr($parts[0] ?? '?', 0, 1));
    if (count($parts) > 1) $i .= mb_strtoupper(mb_substr(end($parts), 0, 1));
    return $i;
}
