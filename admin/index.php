<?php
/* ============================================================
   RoyalTech Arbeidsrom — royaltech.no/admin
   Frontkontroller: all trafikk under /admin (unntatt assets/) kommer hit.
   ============================================================ */
declare(strict_types=1);

require __DIR__ . '/src/bootstrap.php';

function routes(): array
{
    $id = '(\d+)';
    $card = '([0-9a-f]{24})';
    $uuid = '([0-9a-f-]{36})';
    $r = [
        ['GET|POST', '/logg-inn', 'page_login'],
        ['POST', '/logg-ut', 'page_logout'],
        ['GET|POST', '/oppsett', 'page_setup'],
        ['GET|POST', '/konto', 'page_account'],
        ['GET', '/', 'page_dashboard'],
        ['GET', '/oppgaver', 'page_tasks'],
        ['POST', '/oppgaver/oppdater', 'page_tasks_refresh'],
        ['GET', '/oppgaver/ny', 'page_task_new'],
        ['POST', '/oppgaver/deleger', 'page_task_delegate'],
        ['GET', "/oppgaver/delegering/$uuid", 'page_delegation_status'],
        ['POST', "/oppgaver/delegering/$uuid/sjekk", 'page_delegation_check'],
        ['POST', "/oppgaver/delegering/$uuid/prov-igjen", 'page_delegation_retry'],
        ['GET', "/oppgaver/$card", 'page_task_detail'],
        ['POST', "/oppgaver/$card/kobling", 'page_task_link'],
        ['GET', "/api/oppgaver/$card/kommentarer", 'api_task_comments'],
        ['GET|POST', '/kunder/import', 'page_customer_import'],
        ['GET', "/kunder/$id", 'page_customer_detail'],
        ['GET', "/prosjekter/$id", 'page_project_detail'],
        ['POST', "/leads/$id/konverter", 'page_lead_convert'],
        ['POST', "/ideer/$id/til-prosjekt", 'page_idea_to_project'],
        ['POST', "/okonomi/fakturaer/$id/betaling", 'page_invoice_payment'],
        ['GET', '/ansatte', 'page_employees'],
        ['GET|POST', '/ansatte/ny', fn() => page_user_form()],
        ['GET|POST', "/ansatte/$id/rediger", fn($m) => page_user_form($m)],
        ['GET', '/innstillinger', 'page_settings'],
        ['POST', '/innstillinger/migrer', 'page_settings_migrate'],
        ['POST', '/innstillinger/trello-test', 'page_settings_trello_test'],
        ['POST', '/innstillinger/kolonner', 'page_settings_lists'],
        ['POST', '/innstillinger/varseltest', 'page_settings_notify'],
        ['POST', '/innstillinger/fjern-testdata', 'page_settings_clear_demo'],
        ['GET', '/logg', 'page_audit'],
    ];
    foreach (array_keys(entity_defs()) as $key) {
        $k = preg_quote($key, '#');
        $r[] = ['GET', "/$k", fn() => page_entity_list($key)];
        $r[] = ['GET|POST', "/$k/ny", fn() => page_entity_form($key)];
        $r[] = ['GET|POST', "/$k/$id/rediger", fn($m) => page_entity_form($key, $m)];
        $r[] = ['POST', "/$k/$id/slett", fn($m) => page_entity_delete($key, $m)];
    }
    return $r;
}

function dispatch(): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $path = route_path();
    $allowed = false;
    foreach (routes() as [$methods, $pattern, $handler]) {
        if (!preg_match('#^' . $pattern . '$#', $path, $m)) continue;
        if (!in_array($method, explode('|', $methods), true) && !($method === 'HEAD' && str_contains($methods, 'GET'))) { $allowed = true; continue; }
        is_string($handler) && (new ReflectionFunction($handler))->getNumberOfParameters() === 0 ? $handler() : $handler($m);
        return;
    }
    throw new HttpError($allowed ? 'Metoden er ikke tillatt.' : 'Fant ikke siden.', $allowed ? 405 : 404);
}

header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store, private');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'");

try {
    session_boot();
    $p = route_path();
    if ($p !== '/oppsett' && !schema_ready()) {
        // Tom database: send til førstegangsoppsett i stedet for å feile.
        redirect('/oppsett');
    }
    dispatch();
} catch (HttpError $e) {
    if (str_starts_with(route_path(), '/api/')) json_out(['error' => $e->getMessage()], $e->getCode() ?: 400);
    render_error_page($e->getCode() ?: 400, $e->getMessage());
} catch (ConfigError $e) {
    http_response_code(503);
    render_config_error($e->getMessage());
} catch (Throwable $e) {
    error_log('[royaltech-admin] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    render_error_page(500, is_production() ? 'En uventet feil oppstod. Prøv igjen, eller kontakt administrator.' : $e->getMessage() . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ')');
}

function render_config_error(string $msg): void
{
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
        . '<title>Konfigurasjon mangler · RoyalTech Arbeidsrom</title><link rel="stylesheet" href="' . e(url('/assets/admin.css')) . '"></head><body class="no-nav"><main class="main narrow"><div class="card">'
        . '<h1>Arbeidsrommet er ikke konfigurert ennå</h1><p>' . e($msg) . '</p>'
        . '<p>Administrator: opprett filen <code>royaltech-admin.env</code> i mappen over <code>public_html</code> (se <code>.env.example</code> i repoet) med databasetilgang og <code>SETUP_TOKEN</code>, og åpne deretter <code>/admin/oppsett</code>.</p>'
        . '</div></main></body></html>';
}
