<?php
/* ============================================================
   Layout og gjenbrukbare visningskomponenter.
   All dynamisk tekst går gjennom e().
   ============================================================ */
declare(strict_types=1);

const ICONS = [
    'home' => '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    'check' => '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
    'layers' => '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    'users' => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2a5 5 0 0 1 5.5 5"/>',
    'target' => '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    'megaphone' => '<path d="M3 10v4h3l7 4V6L6 10z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
    'bars' => '<path d="M6 20V12M12 20V5M18 20v-9"/>',
    'wallet' => '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
    'file' => '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    'user' => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'bulb' => '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    'trend' => '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    'settings' => '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    'list' => '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    'calendar' => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    'external' => '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    'refresh' => '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
    'menu' => '<path d="M4 6h16M4 12h16M4 18h16"/>',
    'logout' => '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
    'plus' => '<path d="M12 5v14M5 12h14"/>',
    'shield' => '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
];

function icon(string $name, string $class = 'ic'): string
{
    return '<svg class="' . e($class) . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . (ICONS[$name] ?? '') . '</svg>';
}

function nav_items(): array
{
    $items = [
        ['/', 'Oversikt', 'home', null],
        ['/oppgaver', 'Oppgaver', 'check', null],
        ['/prosjekter', 'Prosjekter', 'layers', null],
        ['/kunder', 'Kunder', 'users', 'customers.view'],
        ['/leads', 'Leads', 'target', 'leads.view'],
        ['/sosiale-medier', 'Sosiale medier', 'megaphone', 'social.view'],
        ['/okonomi/inntekter', 'Inntekter', 'bars', 'finance.view'],
        ['/okonomi/utgifter', 'Utgifter', 'wallet', 'finance.view'],
        ['/okonomi/fakturaer', 'Fakturaer', 'file', 'finance.view'],
        ['/ansatte', 'Ansatte', 'user', 'employees.view'],
        ['/ideer', 'Ideer', 'bulb', 'ideas.view'],
        ['/innstillinger', 'Innstillinger', 'settings', 'settings.manage'],
    ];
    return array_values(array_filter($items, fn($i) => $i[3] === null || can($i[3])));
}

function layout(string $title, string $body, array $opts = []): void
{
    $u = current_user();
    $path = route_path();
    $flashes = take_flashes();
    header('Content-Type: text/html; charset=utf-8');
    ?><!doctype html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0e0b16">
<title><?= e($title) ?> · RoyalTech Arbeidsrom</title>
<link rel="icon" href="<?= e(url('/assets/favicon.svg')) ?>" type="image/svg+xml">
<link rel="stylesheet" href="<?= e(url('/assets/admin.css')) ?>?v=<?= e(asset_version()) ?>">
<script src="<?= e(url('/assets/admin.js')) ?>?v=<?= e(asset_version()) ?>" defer></script>
</head>
<body class="<?= $u ? 'has-nav' : 'no-nav' ?>">
<?php if ($u): ?>
<header class="topbar">
  <button class="menu-btn" type="button" data-toggle-nav aria-label="Meny" aria-expanded="false"><?= icon('menu') ?></button>
  <a class="brand" href="<?= e(url('/')) ?>"><span class="brand-mark">R</span><span>RoyalTech</span></a>
</header>
<nav class="sidebar" id="sidebar" aria-label="Hovedmeny">
  <a class="brand brand-side" href="<?= e(url('/')) ?>"><span class="brand-mark">R</span><span>RoyalTech</span></a>
  <ul>
  <?php foreach (nav_items() as [$href, $label, $ic]):
      $active = $href === '/' ? $path === '/' : ($path === $href || str_starts_with($path, $href . '/')); ?>
    <li><a href="<?= e(url($href)) ?>" class="<?= $active ? 'active' : '' ?>"<?= $active ? ' aria-current="page"' : '' ?>><?= icon($ic) ?><span><?= e($label) ?></span></a></li>
  <?php endforeach; ?>
  </ul>
  <div class="side-foot">
    <a class="me" href="<?= e(url('/konto')) ?>"><span class="avatar"><?= e(initials($u['name'])) ?></span><span><strong><?= e($u['name']) ?></strong><small><?= e(ROLES[$u['role']] ?? $u['role']) ?></small></span></a>
    <form method="post" action="<?= e(url('/logg-ut')) ?>"><?= csrf_field() ?><button class="link-btn" type="submit"><?= icon('logout') ?> Logg ut</button></form>
  </div>
</nav>
<?php endif; ?>
<main class="main<?= !empty($opts['narrow']) ? ' narrow' : '' ?>" id="innhold">
<?php foreach ($flashes as [$type, $msg]): ?>
  <div class="alert alert-<?= e($type) ?>" role="status"><?= e($msg) ?></div>
<?php endforeach; ?>
<?= $body ?>
</main>
</body>
</html>
<?php
}

function asset_version(): string
{
    static $v = null;
    return $v ??= substr(md5((string)@filemtime(ADMIN_ROOT . '/assets/admin.css') . (string)@filemtime(ADMIN_ROOT . '/assets/admin.js')), 0, 8);
}

/** Kjører en mal-funksjon med output buffering og returnerer HTML. */
function capture(callable $fn): string { ob_start(); try { $fn(); } catch (Throwable $e) { ob_end_clean(); throw $e; } return (string)ob_get_clean(); }

function page_header(string $title, string $subtitle = '', string $actions = ''): string
{
    return '<div class="page-head"><div><h1>' . e($title) . '</h1>' . ($subtitle !== '' ? '<p class="muted">' . $subtitle . '</p>' : '') . '</div>'
        . ($actions !== '' ? '<div class="page-actions">' . $actions . '</div>' : '') . '</div>';
}

function status_dot(string $status): string
{
    $color = CUSTOMER_STATUS_COLOR[$status] ?? 'grey';
    return '<span class="status"><span class="dot dot-' . e($color) . '" aria-hidden="true"></span>' . e(CUSTOMER_STATUS[$status] ?? $status) . '</span>';
}

function badge(string $text, string $tone = 'neutral'): string { return '<span class="badge badge-' . e($tone) . '">' . e($text) . '</span>'; }

function task_status_badge(array $t): string
{
    $tone = match ($t['status_key']) { 'apen' => 'neutral', 'pagar' => 'blue', 'kontroll' => 'purple', 'fullfort' => 'green', default => 'grey' };
    $html = badge($t['status_label'], $tone);
    if ($t['overdue']) $html .= ' ' . badge('Forfalt', 'red');
    return $html;
}

function invoice_badge(array $inv): string
{
    $s = invoice_status($inv);
    return badge(INVOICE_STATUS[$s], ['betalt' => 'green', 'apen' => 'blue', 'forfalt' => 'red'][$s]);
}

function select_options(array $options, mixed $selected, string $placeholder = ''): string
{
    $html = $placeholder !== '' ? '<option value="">' . e($placeholder) . '</option>' : '';
    foreach ($options as $value => $label) {
        $html .= '<option value="' . e($value) . '"' . ((string)$selected === (string)$value ? ' selected' : '') . '>' . e($label) . '</option>';
    }
    return $html;
}

function kpi(string $label, string $value, string $icon, string $sub = '', string $tone = ''): string
{
    return '<div class="kpi ' . e($tone) . '"><span class="kpi-icon">' . icon($icon) . '</span><div><span class="kpi-label">' . e($label) . '</span>'
        . '<strong class="kpi-value">' . e($value) . '</strong>' . ($sub !== '' ? '<span class="kpi-sub">' . e($sub) . '</span>' : '') . '</div></div>';
}

/** Søylediagram som ren SVG (ingen JavaScript-bibliotek). */
function bar_chart(array $data): string
{
    $max = max(1, ...array_map(fn($d) => max($d['income'], $d['expenses']), $data));
    $n = count($data);
    $w = 640; $h = 240; $padL = 8; $padB = 28; $padT = 12;
    $slot = ($w - $padL * 2) / max(1, $n);
    $bw = min(26, $slot * 0.32);
    $plotH = $h - $padB - $padT;
    $svg = '<svg class="chart" viewBox="0 0 ' . $w . ' ' . $h . '" role="img" aria-label="Inntekter og utgifter per måned" preserveAspectRatio="none">';
    for ($g = 0; $g <= 4; $g++) {
        $y = $padT + $plotH * $g / 4;
        $svg .= '<line x1="0" x2="' . $w . '" y1="' . round($y, 1) . '" y2="' . round($y, 1) . '" class="grid"/>';
    }
    foreach ($data as $i => $d) {
        $cx = $padL + $slot * $i + $slot / 2;
        foreach ([['income', -1], ['expenses', 1]] as [$k, $side]) {
            $bh = $d[$k] > 0 ? max(2, $plotH * $d[$k] / $max) : 0;
            $x = $side < 0 ? $cx - $bw - 2 : $cx + 2;
            $svg .= '<rect class="bar bar-' . $k . '" x="' . round($x, 1) . '" y="' . round($padT + $plotH - $bh, 1) . '" width="' . round($bw, 1) . '" height="' . round($bh, 1) . '" rx="3">'
                . '<title>' . e($d['label'] . ': ' . ($k === 'income' ? 'Inntekter ' : 'Utgifter ') . nok($d[$k])) . '</title></rect>';
        }
        $svg .= '<text x="' . round($cx, 1) . '" y="' . ($h - 8) . '" text-anchor="middle" class="axis">' . e($d['label']) . '</text>';
    }
    return $svg . '</svg>';
}

function empty_state(string $text, string $action = ''): string
{
    return '<div class="empty"><p>' . e($text) . '</p>' . $action . '</div>';
}

function render_error_page(int $code, string $message): void
{
    http_response_code($code);
    $body = '<div class="card error-card"><h1>' . e($code === 403 ? 'Ingen tilgang' : ($code === 404 ? 'Fant ikke siden' : 'Noe gikk galt')) . '</h1><p>' . e($message) . '</p>'
        . '<p><a class="btn" href="' . e(url('/')) . '">Til oversikten</a></p></div>';
    try { layout('Feil', $body, ['narrow' => true]); }
    catch (Throwable) { echo '<!doctype html><meta charset="utf-8"><title>Feil</title><p>' . e($message) . '</p>'; }
}
