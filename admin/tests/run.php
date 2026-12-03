<?php
/* ============================================================
   Testsuite uten avhengigheter:  php admin/tests/run.php
   Bruker SQLite i minnet og en falsk Trello-API.
   ============================================================ */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') exit;

$GLOBALS['__cfg_override'] = [
    'APP_ENV' => 'test', 'DB_DRIVER' => 'sqlite', 'DB_PATH' => ':memory:', 'TRELLO_FAKE' => '',
    'TRELLO_API_KEY' => 'testkey', 'TRELLO_API_TOKEN' => 'hemmelig-token-123', 'TRELLO_BOARD_ID' => 'pCYI0os4',
];
require __DIR__ . '/../src/bootstrap.php';
require_once __DIR__ . '/fake_trello.php';

$passed = 0; $failed = [];
function check(bool $cond, string $name): void { global $passed, $failed; if ($cond) $passed++; else { $failed[] = $name; echo "  FEIL: $name\n"; } }
function eq(mixed $a, mixed $b, string $name): void { check($a === $b, $name . ($a === $b ? '' : ' (fikk ' . var_export($a, true) . ', ventet ' . var_export($b, true) . ')')); }
function section(string $s): void { echo "· $s\n"; }
function throws(callable $fn, string $class): bool { try { $fn(); } catch (Throwable $e) { return $e instanceof $class; } return false; }

function fresh_db(): void
{
    db(new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]));
    db()->exec('PRAGMA foreign_keys = ON');
    migrate();
    $GLOBALS['__maps_reset'] = true;
    $GLOBALS['__members_reset'] = true;
}
function mkuser(string $name, string $role, string $fin = 'none', ?string $trello = null): array
{
    $now = now_utc();
    $id = db_insert('users', ['name' => $name, 'email' => strtolower($name) . '@t.test', 'password_hash' => password_hash('x', PASSWORD_DEFAULT), 'role' => $role,
        'finance_access' => $fin, 'trello_member_id' => $trello, 'active' => 1, 'must_change_password' => 0, 'created_at' => $now, 'updated_at' => $now]);
    return row('SELECT * FROM users WHERE id = :id', ['id' => $id]);
}
function mkcustomer(string $name, string $status = 'aktiv'): int
{
    $now = now_utc();
    return db_insert('customers', ['name' => $name, 'status' => $status, 'created_at' => $now, 'updated_at' => $now]);
}
function fake(): FakeTrello { $f = new FakeTrello(null); trello_transport($f->transport()); $GLOBALS['__fake'] = $f; return $f; }

/* ------------------------------------------------------------ */
section('Format: beløp og datoer');
eq(parse_money('54 800'), 5480000, 'parse 54 800');
eq(parse_money('12500,50'), 1250050, 'parse komma');
eq(parse_money('1.234,5'), 123450, 'parse tusenskille + komma');
eq(parse_money('abc'), null, 'parse ugyldig');
eq(nok(5480000), "54\u{00A0}800\u{00A0}kr", 'nok heltall');
eq(nok(5045100), "50\u{00A0}451\u{00A0}kr", 'nok resultat');
eq(nok(-1050), "−10,50\u{00A0}kr", 'nok negativ med øre');
eq(dato('2026-12-04'), '04.12.2026', 'norsk datoformat');
eq(oslo_to_utc_iso('2026-12-04', '16:00'), '2026-12-04T15:00:00.000Z', 'frist vinter Oslo→UTC');
eq(oslo_to_utc_iso('2026-07-01', '16:00'), '2026-07-01T14:00:00.000Z', 'frist sommer Oslo→UTC');
check(throws(fn() => oslo_to_utc_iso('2026-02-30'), InvalidArgumentException::class), 'ugyldig dato avvises');

/* ------------------------------------------------------------ */
section('Kunder: status, farger og import');
fresh_db();
eq(customer_status_from_import('I porteføljen'), 'aktiv', '«I porteføljen» → Aktiv');
eq(customer_status_from_import('Til avklaring'), 'avklaring', '«Til avklaring» beholdes');
eq(customer_status_from_import('Avsluttet'), 'avsluttet', 'Avsluttet');
eq(customer_status_from_import('Noe rart'), null, 'ukjent status');
eq(CUSTOMER_STATUS_COLOR, ['aktiv' => 'green', 'avsluttet' => 'red', 'avklaring' => 'yellow'], 'statusfarger');
check(str_contains(status_dot('aktiv'), 'dot-green') && str_contains(status_dot('aktiv'), 'Aktiv'), 'grønn prikk ved Aktiv');
check(str_contains(status_dot('avsluttet'), 'dot-red'), 'rød prikk ved Avsluttet');
check(str_contains(status_dot('avklaring'), 'dot-yellow') && str_contains(status_dot('avklaring'), 'Til avklaring'), 'gul prikk ved Til avklaring');
$admin = mkuser('Admin', 'admin');
set_current_user($admin);
$r = import_customers_csv("navn;status;kontaktperson\nMarajah Catering;I porteføljen;Ali\nPlaza Event;Til avklaring;\nGammel AS;Avsluttet;\nRar AS;hmm;", $admin);
eq([$r['created'], $r['updated'], count($r['warnings'])], [4, 0, 1], 'import: 4 nye, 1 advarsel');
eq(val("SELECT status FROM customers WHERE name = 'Marajah Catering'"), 'aktiv', 'import: porteføljen → aktiv');
eq(val("SELECT status FROM customers WHERE name = 'Plaza Event'"), 'avklaring', 'import: Plaza Event til avklaring');
$r = import_customers_csv("navn,status\nmarajah catering,I porteføljen", $admin);
eq([$r['created'], $r['updated']], [0, 1], 'reimport oppdaterer uten duplikat');
eq((int)val("SELECT COUNT(*) FROM customers WHERE status = 'aktiv'"), 1, 'aktive kunder teller kun Aktiv');

/* ------------------------------------------------------------ */
section('Økonomi');
fresh_db();
$admin = mkuser('Admin', 'admin');
set_current_user($admin);
$GLOBALS['__today'] = '2026-12-03';
$c = mkcustomer('Kunde');
$now = now_utc();
db_insert('income', ['amount_ore' => 5480000, 'date' => '2026-12-01', 'customer_id' => $c, 'category' => 'Nettside', 'created_at' => $now, 'updated_at' => $now]);
db_insert('income', ['amount_ore' => 100000, 'date' => '2026-11-30', 'customer_id' => $c, 'category' => 'Nettside', 'created_at' => $now, 'updated_at' => $now]);
db_insert('expenses', ['amount_ore' => 434900, 'date' => '2026-12-02', 'category' => 'Hosting', 'created_at' => $now, 'updated_at' => $now]);
eq(finance_month_totals('2026-12'), ['income' => 5480000, 'expenses' => 434900, 'result' => 5045100], 'månedens resultat = inntekter − utgifter');
eq(finance_month_totals('2026-11')['income'], 100000, 'forrige måned holdes adskilt');
eq(count(finance_chart(3)), 3, 'graf 3 mnd'); eq(count(finance_chart(6)), 6, 'graf 6 mnd'); eq(count(finance_chart(12)), 12, 'graf 12 mnd');
$ch = finance_chart(6); eq(end($ch)['income'], 5480000, 'graf: siste søyle er inneværende måned');
eq(invoice_status(['amount_ore' => 100, 'paid_date' => null, 'due_date' => '2026-12-01']), 'forfalt', 'forfalt når forfall passert og utestående');
eq(invoice_status(['amount_ore' => 100, 'paid_date' => null, 'due_date' => '2026-12-03']), 'apen', 'åpen på forfallsdagen');
eq(invoice_status(['amount_ore' => 100, 'paid_date' => '2026-11-01', 'due_date' => '2026-10-01']), 'betalt', 'betalt når betalingsdato satt');
$i1 = db_insert('invoices', ['number' => 'RT-1', 'company' => 'royaltech', 'customer_id' => $c, 'amount_ore' => 970000, 'issued_date' => '2026-11-01', 'due_date' => '2026-11-20', 'created_at' => $now, 'updated_at' => $now]);
$i2 = db_insert('invoices', ['number' => 'SS-1', 'company' => 'swiftsync', 'customer_id' => $c, 'amount_ore' => 750000, 'issued_date' => '2026-12-01', 'due_date' => '2026-12-15', 'created_at' => $now, 'updated_at' => $now]);
eq(invoices_outstanding(), ['amount' => 1720000, 'count' => 2], 'utestående 17 200 / 2 åpne');
invoice_set_paid($i1, '2026-12-02', $admin);
invoice_set_paid($i1, '2026-12-02', $admin);
eq((int)val('SELECT COUNT(*) FROM income WHERE invoice_id = :i', ['i' => $i1]), 1, 'betaling gir nøyaktig én inntekt (også ved gjentak)');
eq(finance_month_totals('2026-12')['income'], 5480000 + 970000, 'fakturabetaling telles én gang i månedens inntekter');
eq(invoices_outstanding(), ['amount' => 750000, 'count' => 1], 'utestående etter betaling');
db_update('invoices', ['amount_ore' => 980000], 'id = :id', ['id' => $i1]);
invoice_sync_income(row('SELECT * FROM invoices WHERE id = :id', ['id' => $i1]), $admin);
eq((int)val('SELECT amount_ore FROM income WHERE invoice_id = :i', ['i' => $i1]), 980000, 'endret fakturabeløp følger inntekten');
invoice_set_paid($i1, null, $admin);
eq((int)val('SELECT COUNT(*) FROM income WHERE invoice_id = :i', ['i' => $i1]), 0, 'angret betaling fjerner inntekten');
$def = entity_def('okonomi/inntekter');
[, , $errs] = entity_parse($def, ['amount_ore' => '500', 'date' => '2026-12-02', 'category' => 'Annet', 'invoice_ref' => 'RT-1'], null);
check(count($errs) === 1 && str_contains($errs[0], 'Marker fakturaen som betalt'), 'manuell inntekt mot registrert faktura avvises');
[, , $errs] = entity_parse(entity_def('okonomi/fakturaer'), ['number' => 'RT-1', 'company' => 'royaltech', 'customer_id' => (string)$c, 'amount_ore' => '10', 'issued_date' => '2026-12-01', 'due_date' => '2026-12-10'], null);
check((bool)array_filter($errs, fn($e) => str_contains($e, 'allerede brukt')), 'duplikat fakturanummer per selskap avvises');
[, , $errs] = entity_parse(entity_def('okonomi/fakturaer'), ['number' => 'RT-1', 'company' => 'swiftsync', 'customer_id' => (string)$c, 'amount_ore' => '10', 'issued_date' => '2026-12-01', 'due_date' => '2026-12-10'], null);
check(!array_filter($errs, fn($e) => str_contains($e, 'allerede brukt')), 'samme nummer tillatt i det andre selskapet');
check((int)val("SELECT COUNT(*) FROM audit_log WHERE action IN ('invoice.paid','invoice.unpaid')") >= 2, 'økonomiendringer loggføres');
unset($GLOBALS['__today']);

/* ------------------------------------------------------------ */
section('Roller og tilgang');
fresh_db();
$a = mkuser('A', 'admin'); $k = mkuser('K', 'koordinator'); $m = mkuser('M', 'medarbeider', 'none', FakeTrello::id('mzaheer')); $f = mkuser('F', 'medarbeider', 'read');
check(can('users.manage', $a) && can('finance.edit', $a), 'admin har alt');
check(can('tasks.delegate', $k) && can('customers.edit', $k) && can('social.edit', $k), 'koordinator kan delegere og følge opp');
check(!can('users.manage', $k) && !can('finance.view', $k), 'koordinator uten brukeradmin/økonomi');
check(!can('customers.view', $m) && !can('tasks.delegate', $m) && !can('tasks.view_all', $m), 'medarbeider begrenset');
check(can('finance.view', $f) && !can('finance.edit', $f), 'økonomi «se» er lesetilgang');
$card = ['member_ids' => ',' . FakeTrello::id('mzaheer') . ','];
check(can_view_card($card, $m) && !can_view_card(['member_ids' => ',abc,'], $m), 'medarbeider ser bare egne kort');
$now = now_utc();
$p1 = db_insert('projects', ['name' => 'P1', 'status' => 'pagar', 'created_at' => $now, 'updated_at' => $now]);
$p2 = db_insert('projects', ['name' => 'P2', 'status' => 'pagar', 'created_at' => $now, 'updated_at' => $now]);
db_insert('project_members', ['project_id' => $p1, 'user_id' => $m['id']]);
check(can_view_project($p1, $m) && !can_view_project($p2, $m), 'medarbeider ser prosjekter vedkommende deltar i');
eq(count(entity_rows(entity_def('prosjekter'), $m, [])), 1, 'prosjektlisten er filtrert for medarbeider');

/* ------------------------------------------------------------ */
section('Trello: synk, status og sikkerhet');
fresh_db();
$fk = fake();
$k = mkuser('Warzan', 'koordinator', 'none', FakeTrello::id('mwarzan'));
$z = mkuser('Zaheer', 'medarbeider', 'none', FakeTrello::id('mzaheer'));
set_current_user($k);
$r = trello_sync(true);
check($r['ok'], 'synk OK');
eq((int)val('SELECT COUNT(*) FROM trello_lists'), 4, 'lister lagret');
eq(val('SELECT status_key FROM trello_lists WHERE name = :n', ['n' => 'Til kontroll']), 'kontroll', 'kolonne «Til kontroll» mappes');
eq(val('SELECT status_key FROM trello_lists WHERE name = :n', ['n' => 'Innboks']), 'apen', 'kolonne «Innboks» → Åpen');
eq(setting('trello_board_name'), 'RoyalTech - WorkFlow', 'riktig tavle bekreftet');
foreach ($fk->log as [$mth, $url, $headers]) {
    check(!str_contains($url, 'hemmelig-token-123'), 'token aldri i URL: ' . $url);
    check(str_contains(implode("\n", $headers), 'oauth_token="hemmelig-token-123"'), 'token sendes i Authorization-header');
}
$GLOBALS['__members_reset'] = true;
$up = upcoming_tasks($k, 10);
check(!in_array('Lever logo-varianter', array_column($up, 'name'), true), 'fullførte oppgaver vises ikke i Kommende oppgaver');
eq($up[0]['name'], 'Test nettbestillingen', 'forfalt oppgave sorteres først');
check($up[0]['overdue'], 'forfalt oppgave er markert');
eq(array_column($up, 'name'), ['Test nettbestillingen', 'Oppdater menyprisene', 'Godkjenn ukens innlegg', 'Sett opp Google Business-profil'], 'øvrige sortert etter nærmeste frist, uten frist sist');
check(in_array('Lever logo-varianter', array_column(tasks_query(['status' => 'fullfort'], $k), 'name'), true), 'fullførte kan finnes i oppgavelisten');
eq(array_column(tasks_query([], $z), 'name'), ['Oppdater menyprisene', 'Sett opp Google Business-profil'], 'medarbeider ser bare egne oppgaver');
eq(tasks_query(['frist' => 'forfalt'], $k)[0]['name'] ?? null, 'Test nettbestillingen', 'filter: forfalt');
eq(count(tasks_query(['kunde' => 'uten'], $k)), 5, 'kort uten kobling vises som «Uten kunde»');
$fk->moveCard(FakeTrello::id('card2'), 1);
trello_sync(true);
eq(task_find(FakeTrello::id('card2'))['status_key'], 'pagar', 'flyttet kort får ny status etter oppdatering');

$fk->failNext('401'); $r = trello_sync(true);
check(!$r['ok'] && $r['kind'] === 'auth' && str_contains($r['error'], 'ugyldig'), '401 gir forståelig feilmelding');
check(str_contains(stale_notice($r), 'kan være utdaterte'), 'viser at data kan være utdaterte');
$fk->failNext('429'); $r = trello_sync(true);
check($r['kind'] === 'rate_limit', '429 → rate limit-melding');
$fk->failNext('500'); $r = trello_sync(true);
check($r['kind'] === 'unavailable', '500 → utilgjengelig');
trello_sync(true);

/* ------------------------------------------------------------ */
section('Trello: kommentarer');
$cid = FakeTrello::id('card1');
$res = trello_comments($cid);
eq($res['comments'][0]['author'], 'Zaheer', 'nyeste kommentar først');
eq($res['comments'][0]['text'], 'Menyprisene er oppdatert på testsiden.', 'kommentartekst');
check($res['has_more'] && count($res['comments']) === 10, 'sideinndeling: 10 per side');
$res2 = trello_comments($cid, $res['oldest_id']);
eq(count($res2['comments']), 5, 'eldre kommentarer hentes med before');
check(!$res2['has_more'], 'ingen flere sider');
$html = capture(function () use ($res) { foreach ($res['comments'] as $c) echo nl2br(e($c['text'])); });
check(!str_contains($html, '<b>') && str_contains($html, '&lt;b&gt;'), 'kommentartekst tolkes ikke som HTML');
$fk->addComment($cid, 'Zaheer', 'Menyprisene er oppdatert på testsiden (ny test)');
eq(trello_comments($cid)['comments'][0]['text'], 'Menyprisene er oppdatert på testsiden (ny test)', 'ny Trello-kommentar vises etter oppdatering');
check(throws(fn() => trello_comments('ikke-en-id'), TrelloError::class), 'ugyldig kort-ID avvises før Trello kalles');

/* ------------------------------------------------------------ */
section('Trello: delegering og duplikatvern');
$GLOBALS['__cfg_override']['TRELLO_START_LIST_ID'] = FakeTrello::id('list0');
$cust = mkcustomer('Marajah Catering');
$in = fn(string $uuid, array $x = []) => $x + ['uuid' => $uuid, 'title' => 'Oppdater åpningstider', 'description' => 'Se e-post', 'customer_id' => (string)$cust,
    'project_id' => '', 'member_id' => FakeTrello::id('mzaheer'), 'due_date' => '2026-12-04', 'due_time' => '16:00'];
$count = fn() => count($fk->s['cards']);
$before = $count();
$u1 = uuid4();
$d = delegate_task($k, $in($u1));
eq($d['status'], 'created', 'delegering opprettet');
eq($count(), $before + 1, 'én delegering = ett kort');
$created = end($fk->s['cards']);
eq($created['idList'], FakeTrello::id('list0'), 'kortet ligger i startlisten');
eq($created['idMembers'], [FakeTrello::id('mzaheer')], 'riktig person tildelt');
eq($created['due'], '2026-12-04T15:00:00.000Z', 'frist tolket i Europe/Oslo og sendt som UTC');
check(str_contains($created['desc'], DELEGATION_MARKER . $u1), 'referanse i beskrivelsen');
check((int)$d['member_confirmed'] === 1, 'tildeling bekreftet i Trellos svar → «Tildelt»');
check(!notification_verified_for($d['card_id']), '«Varsel bekreftet» vises ikke uten faktisk test');
eq((int)val('SELECT customer_id FROM task_links WHERE card_id = :c', ['c' => $d['card_id']]), $cust, 'kort-ID koblet til kunden');
check((bool)val("SELECT 1 FROM audit_log WHERE action = 'task.delegate' AND entity_id = :c", ['c' => $d['card_id']]), 'delegering loggført');
$d2 = delegate_task($k, $in($u1));
eq([$count(), $d2['card_id']], [$before + 1, $d['card_id']], 'samme delegering sendt på nytt (dobbeltklikk) gir ikke duplikat');

$u2 = uuid4();
$fk->failNext('ok'); // første GET (lister) normal
$fk->s['fail'] = ['', '', 'timeout_after_create'];
$d = delegate_task($k, $in($u2));
eq($d['status'], 'uncertain', 'timeout etter opprettelse → usikkert utfall');
$n = $count();
$d = delegate_task($k, $in($u2));
eq($d['status'], 'created', 'nytt forsøk avklarer først og finner kortet');
eq($count(), $n, 'ingen duplikat etter timeout');

$u3 = uuid4();
$d = delegate_task($k, $in($u3, ['member_id' => FakeTrello::id('ukjent')]));
eq($d['status'], 'failed', 'person utenfor tavlen avvises på serveren');
$u4 = uuid4();
$GLOBALS['__cfg_override']['TRELLO_START_LIST_ID'] = FakeTrello::id('annen-liste');
$d = delegate_task($k, $in($u4));
check($d['status'] === 'failed' && str_contains($d['error'], 'Startlisten'), 'startliste utenfor tavlen avvises');
$GLOBALS['__cfg_override']['TRELLO_START_LIST_ID'] = FakeTrello::id('list0');
$n = $count();
$fk->s['fail'] = ['', '', '500'];
$u5 = uuid4();
$d = delegate_task($k, $in($u5));
eq($d['status'], 'uncertain', '5xx på POST behandles som usikkert');
$d = delegation_reconcile($d);
eq($d['status'], 'not_found', 'avklaring: Trello har ikke kortet');
$d = delegation_retry($d, $k);
eq([$d['status'], $count()], ['created', $n + 1], 'trygt nytt forsøk gir ett kort');
check(throws(fn() => delegation_retry($d, $k), ValidationError::class), 'opprettet delegering kan ikke sendes på nytt');
check(throws(fn() => delegate_task($k, $in('ikke-uuid')), ValidationError::class), 'manglende delegerings-ID avvises');
check(throws(fn() => delegate_task($k, $in(uuid4(), ['customer_id' => ''])), ValidationError::class), 'kunde er påkrevd');

/* ------------------------------------------------------------ */
section('Leads og ideer');
$lid = db_insert('leads', ['company' => 'Havna Sjømat', 'status' => 'tilbud', 'created_at' => now_utc(), 'updated_at' => now_utc()]);
$c1 = lead_convert($lid, $k);
$c2 = lead_convert($lid, $k);
eq($c1, $c2, 'vunnet lead blir samme kunde ved gjentak');
eq((int)val("SELECT COUNT(*) FROM customers WHERE name = 'Havna Sjømat'"), 1, 'ingen duplikatkunde');
eq(val('SELECT status FROM leads WHERE id = :id', ['id' => $lid]), 'vunnet', 'lead markert vunnet');
$lid2 = db_insert('leads', ['company' => 'marajah catering', 'status' => 'ny', 'created_at' => now_utc(), 'updated_at' => now_utc()]);
eq(lead_convert($lid2, $k), $cust, 'lead med eksisterende kundenavn kobles til eksisterende kunde');
$iid = db_insert('ideas', ['title' => 'Månedspakke', 'status' => 'godkjent', 'created_at' => now_utc(), 'updated_at' => now_utc()]);
$pid = idea_to_project($iid, null, $k);
eq(idea_to_project($iid, null, $k), $pid, 'idé → prosjekt uten duplikat');

/* ------------------------------------------------------------ */
echo "\n" . $passed . ' bestått, ' . count($failed) . " feilet\n";
exit($failed ? 1 : 0);
