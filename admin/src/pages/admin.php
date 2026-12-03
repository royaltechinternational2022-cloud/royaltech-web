<?php
/* ============================================================
   Ansatte/brukeradministrasjon, innstillinger og revisjonslogg.
   ============================================================ */
declare(strict_types=1);

function page_employees(): void
{
    $u = require_login();
    require_can('employees.view');
    $users = rows('SELECT * FROM users ORDER BY active DESC, name');
    $members = array_column(rows('SELECT member_id, full_name FROM trello_members'), 'full_name', 'member_id');
    $open = [];
    foreach (rows("SELECT c.member_ids FROM trello_cards c LEFT JOIN trello_lists l ON l.list_id = c.list_id WHERE c.closed = 0 AND (l.status_key IS NULL OR l.status_key <> 'fullfort')") as $c) {
        foreach (array_filter(explode(',', $c['member_ids'])) as $mid) $open[$mid] = ($open[$mid] ?? 0) + 1;
    }
    $actions = can('users.manage') ? '<a class="btn" href="' . e(url('/ansatte/ny')) . '">' . icon('plus') . ' Ny bruker</a>' : '';
    $body = page_header('Ansatte', 'Brukere i arbeidsrommet og koblingen til Trello', $actions) . capture(function () use ($users, $members, $open) { ?>
<div class="table-wrap"><table class="table"><thead><tr><th scope="col">Navn</th><th scope="col">E-post</th><th scope="col">Rolle</th><th scope="col">Økonomi</th><th scope="col">Trello-medlem</th><th scope="col">Åpne oppgaver</th><th scope="col"><span class="sr-only">Handlinger</span></th></tr></thead><tbody>
<?php foreach ($users as $x): ?>
  <tr class="<?= (int)$x['active'] ? '' : 'is-done' ?>">
    <th scope="row" data-label="Navn"><?= e($x['name']) ?><?= $x['title'] ? '<small class="muted block">' . e($x['title']) . '</small>' : '' ?><?= (int)$x['active'] ? '' : ' ' . badge('Deaktivert', 'grey') ?></th>
    <td data-label="E-post"><a href="mailto:<?= e($x['email']) ?>"><?= e($x['email']) ?></a></td>
    <td data-label="Rolle"><?= e(ROLES[$x['role']] ?? $x['role']) ?></td>
    <td data-label="Økonomi"><?= e(FINANCE_ACCESS[finance_level($x)]) ?></td>
    <td data-label="Trello-medlem"><?= $x['trello_member_id'] ? e($members[$x['trello_member_id']] ?? 'Ukjent medlem') : '<span class="muted">Ikke koblet</span>' ?></td>
    <td data-label="Åpne oppgaver"><?php if ($x['trello_member_id']): ?><a href="<?= e(url('/oppgaver', ['ansvarlig' => $x['trello_member_id'], 'status' => 'aktive'])) ?>"><?= (int)($open[$x['trello_member_id']] ?? 0) ?></a><?php else: ?>–<?php endif; ?></td>
    <td class="actions"><?php if (can('users.manage')): ?><a class="btn btn-sm btn-ghost" href="<?= e(url('/ansatte/' . $x['id'] . '/rediger')) ?>">Rediger</a><?php endif; ?></td>
  </tr>
<?php endforeach; ?>
</tbody></table></div>
<?php });
    layout('Ansatte', $body);
}

function admin_count(): int { return (int)val("SELECT COUNT(*) FROM users WHERE role = 'admin' AND active = 1"); }

function page_user_form(?array $m = null): void
{
    $me = require_login();
    require_can('users.manage');
    $user = $m ? row('SELECT * FROM users WHERE id = :id', ['id' => (int)$m[1]]) : null;
    if ($m && !$user) throw new HttpError('Fant ikke brukeren.', 404);
    $members = array_column(rows('SELECT member_id, full_name FROM trello_members WHERE on_board = 1 ORDER BY full_name'), 'full_name', 'member_id');
    $vals = $user ?? ['name' => '', 'email' => '', 'title' => '', 'role' => 'medarbeider', 'finance_access' => 'none', 'trello_member_id' => '', 'active' => 1];
    $errors = [];
    $tempPassword = null;

    if (is_post()) {
        csrf_check();
        $in = [
            'name' => post('name'), 'email' => mb_strtolower(post('email')), 'title' => post('title') ?: null,
            'role' => post('role'), 'finance_access' => post('finance_access'), 'trello_member_id' => post('trello_member_id') ?: null,
            'active' => post('active') === '1' ? 1 : 0,
        ];
        if ($in['name'] === '') $errors[] = 'Skriv navn.';
        if (!filter_var($in['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'Ugyldig e-post.';
        elseif (($dup = val('SELECT id FROM users WHERE email = :e', ['e' => $in['email']])) && (!$user || (int)$dup !== (int)$user['id'])) $errors[] = 'E-posten er allerede i bruk.';
        if (!isset(ROLES[$in['role']])) $errors[] = 'Ugyldig rolle.';
        if (!isset(FINANCE_ACCESS[$in['finance_access']])) $errors[] = 'Ugyldig økonomitilgang.';
        if ($in['trello_member_id'] && !is_trello_id($in['trello_member_id'])) $errors[] = 'Ugyldig Trello-medlem.';
        if ($in['trello_member_id'] && ($dup = val('SELECT id FROM users WHERE trello_member_id = :t', ['t' => $in['trello_member_id']])) && (!$user || (int)$dup !== (int)$user['id'])) {
            $errors[] = 'Trello-medlemmet er allerede koblet til en annen bruker.';
        }
        if ($user && (int)$user['id'] === (int)$me['id'] && ($in['role'] !== 'admin' || !$in['active'])) $errors[] = 'Du kan ikke fjerne din egen administratortilgang eller deaktivere deg selv.';
        if ($user && $user['role'] === 'admin' && ($in['role'] !== 'admin' || !$in['active']) && admin_count() <= 1) $errors[] = 'Det må finnes minst én aktiv administrator.';
        $newPw = (string)($_POST['new_password'] ?? '');
        if (!$user || $newPw !== '') { if ($p = password_problem($newPw)) $errors[] = $p; }

        if (!$errors) {
            $now = now_utc();
            tx(function () use ($user, $in, $newPw, $now, &$m) {
                if ($user) {
                    $data = $in + ['updated_at' => $now];
                    if ($newPw !== '') $data += ['password_hash' => password_hash($newPw, PASSWORD_DEFAULT), 'must_change_password' => 1];
                    db_update('users', $data, 'id = :id', ['id' => $user['id']]);
                    $access = [];
                    foreach (['role', 'finance_access', 'active', 'trello_member_id'] as $k) if ((string)$user[$k] !== (string)$in[$k]) $access[$k] = [$user[$k], $in[$k]];
                    if ($access) audit('user.access_change', 'user', $user['id'], ['bruker' => $user['email'], 'endret' => $access]);
                    if ($newPw !== '') audit('user.password_reset', 'user', $user['id'], ['bruker' => $user['email']]);
                } else {
                    $id = db_insert('users', $in + ['password_hash' => password_hash($newPw, PASSWORD_DEFAULT), 'must_change_password' => 1, 'created_at' => $now, 'updated_at' => $now]);
                    audit('user.create', 'user', $id, ['bruker' => $in['email'], 'rolle' => $in['role'], 'økonomi' => $in['finance_access']]);
                }
            });
            flash('success', $user ? 'Brukeren er oppdatert.' . ($newPw !== '' ? ' Gi det midlertidige passordet til brukeren på en trygg måte; det må byttes ved neste innlogging.' : '')
                : 'Brukeren er opprettet. Gi det midlertidige passordet til brukeren på en trygg måte; det må byttes ved første innlogging.');
            redirect('/ansatte');
        }
        $vals = $in + ['id' => $user['id'] ?? null];
    }
    $suggested = substr(strtr(base64_encode(random_bytes(12)), '+/=', 'xyz'), 0, 14);
    $title = $user ? 'Rediger ' . $user['name'] : 'Ny bruker';
    layout($title, page_header($title) . capture(function () use ($vals, $errors, $members, $user, $suggested) { ?>
<?php if ($errors): ?><div class="alert alert-error" role="alert"><ul><?php foreach ($errors as $er): ?><li><?= e($er) ?></li><?php endforeach; ?></ul></div><?php endif; ?>
<form class="card form" method="post" data-once>
  <?= csrf_field() ?>
  <div class="form-grid">
    <div class="field"><label for="u_name">Navn <span class="req">*</span></label><input id="u_name" name="name" required value="<?= e($vals['name']) ?>"></div>
    <div class="field"><label for="u_email">E-post <span class="req">*</span></label><input id="u_email" name="email" type="email" required value="<?= e($vals['email']) ?>" autocomplete="off"></div>
    <div class="field"><label for="u_title">Stilling</label><input id="u_title" name="title" value="<?= e($vals['title'] ?? '') ?>"></div>
    <div class="field"><label for="u_role">Rolle</label><select id="u_role" name="role"><?= select_options(ROLES, $vals['role']) ?></select>
      <small class="help">Administrator: alt. Koordinator: kunder, prosjekter, oppgaver, sosiale medier, leads, delegering. Medarbeider: egne oppgaver og prosjekter.</small></div>
    <div class="field"><label for="u_fin">Økonomitilgang</label><select id="u_fin" name="finance_access"><?= select_options(FINANCE_ACCESS, $vals['finance_access']) ?></select><small class="help">Administratorer har alltid full økonomitilgang.</small></div>
    <div class="field"><label for="u_tm">Trello-medlem</label><select id="u_tm" name="trello_member_id"><?= select_options($members + ($vals['trello_member_id'] && !isset($members[$vals['trello_member_id']]) ? [$vals['trello_member_id'] => 'Ikke lenger på tavlen'] : []), $vals['trello_member_id'] ?? '', '— Ikke koblet —') ?></select>
      <?php if (!$members): ?><small class="help">Ingen medlemmer hentet ennå – konfigurer Trello og trykk «Oppdater» under Oppgaver.</small><?php endif; ?></div>
    <div class="field"><label class="check"><input type="checkbox" name="active" value="1"<?= (int)$vals['active'] ? ' checked' : '' ?>> Aktiv konto</label></div>
    <div class="field wide"><label for="u_pw"><?= $user ? 'Nytt midlertidig passord (valgfritt)' : 'Midlertidig passord *' ?></label>
      <input id="u_pw" name="new_password" type="text" minlength="10" autocomplete="off" <?= $user ? '' : 'required value="' . e($suggested) . '"' ?>>
      <small class="help">Minst 10 tegn. Brukeren må velge eget passord ved neste innlogging.</small></div>
  </div>
  <div class="form-actions"><button class="btn" type="submit">Lagre</button><a class="btn btn-ghost" href="<?= e(url('/ansatte')) ?>">Avbryt</a></div>
</form>
<?php }), ['narrow' => true]);
}

/* ---------- innstillinger ------------------------------------ */

function page_settings(): void
{
    $u = require_login();
    require_can('settings.manage');
    $test = $_SESSION['trello_test'] ?? null;
    unset($_SESSION['trello_test']);
    $keys = ['TRELLO_API_KEY', 'TRELLO_API_TOKEN', 'TRELLO_BOARD_ID', 'TRELLO_START_LIST_ID', 'DB_DRIVER', 'DB_NAME', 'SETUP_TOKEN'];
    $lists = rows('SELECT * FROM trello_lists WHERE closed = 0 ORDER BY pos');
    $state = trello_sync_state();
    $demo = 0;
    foreach (['customers', 'projects', 'income', 'expenses', 'invoices', 'social_posts', 'leads', 'ideas'] as $t) $demo += (int)val('SELECT COUNT(*) FROM ' . $t . ' WHERE is_demo = 1');
    $cards = rows('SELECT card_id, name FROM trello_cards WHERE closed = 0 ORDER BY last_activity DESC LIMIT 100');
    $memberMap = array_column(rows('SELECT member_id, full_name FROM trello_members WHERE on_board = 1 ORDER BY full_name'), 'full_name', 'member_id');

    $body = page_header('Innstillinger', 'Konfigurasjon, Trello-tilkobling og vedlikehold') . capture(function () use ($test, $keys, $lists, $state, $demo, $cards, $memberMap) { ?>
<div class="grid-2">
<section class="card">
  <h2>Konfigurasjon</h2>
  <p class="muted small">Hemmeligheter leses fra <code>royaltech-admin.env</code> utenfor <code>public_html</code> (eller miljøvariabler) og vises aldri her.</p>
  <ul class="checklist">
  <?php foreach ($keys as $k): ?><li class="<?= cfg($k) ? 'ok' : 'miss' ?>"><code><?= e($k) ?></code> <?= cfg($k) ? 'satt' : 'mangler' ?></li><?php endforeach; ?>
  </ul>
  <p class="small">Database: <strong><?= e(db_driver()) ?></strong> · Migrasjoner som venter: <strong><?= count(pending_migrations()) ?></strong></p>
  <?php if (pending_migrations()): ?><form method="post" action="<?= e(url('/innstillinger/migrer')) ?>"><?= csrf_field() ?><button class="btn btn-sm" type="submit">Kjør migrasjoner</button></form><?php endif; ?>
</section>

<section class="card">
  <h2>Trello-tilkobling</h2>
  <?php if (!$state['configured']): ?>
    <ol class="steps small">
      <li>Gå til <a href="https://trello.com/power-ups/admin" target="_blank" rel="noopener noreferrer">trello.com/power-ups/admin</a>, opprett en Power-Up for arbeidsområdet og kopier API-nøkkelen.</li>
      <li>Generer et token med lese- og skrivetilgang (scope <code>read,write</code>) mens du er logget inn som en bruker som er medlem av tavlen «RoyalTech - WorkFlow».</li>
      <li>Legg inn <code>TRELLO_API_KEY</code>, <code>TRELLO_API_TOKEN</code> og <code>TRELLO_BOARD_ID=pCYI0os4</code> i konfigurasjonsfilen.</li>
      <li>Trykk «Test tilkobling», kopier ID-en til startlisten nedenfor inn i <code>TRELLO_START_LIST_ID</code>, og koble kolonnene til status.</li>
    </ol>
  <?php else: ?>
    <p class="small">Tavle: <strong><?= e($state['board_name'] ?: 'ikke hentet ennå') ?></strong><?php if ($state['board_url']): ?> · <a href="<?= e($state['board_url']) ?>" target="_blank" rel="noopener noreferrer">Åpne</a><?php endif; ?><br>
      Sist synkronisert: <?= e(tidspunkt($state['last_sync_at'])) ?><?php if ($state['last_error']): ?><br><span class="text-red">Siste feil (<?= e(tidspunkt($state['last_error_at'])) ?>): <?= e($state['last_error']) ?></span><?php endif; ?></p>
  <?php endif; ?>
  <?php if ($test): ?><div class="alert alert-<?= $test['ok'] ? 'success' : 'error' ?>"><ul><?php foreach ($test['lines'] as $l): ?><li><?= e($l) ?></li><?php endforeach; ?></ul></div><?php endif; ?>
  <div class="btn-row">
    <form method="post" action="<?= e(url('/innstillinger/trello-test')) ?>" data-once><?= csrf_field() ?><button class="btn btn-sm" type="submit"<?= $state['configured'] ? '' : ' disabled' ?> data-busy="Tester …">Test tilkobling</button></form>
  </div>
</section>
</div>

<section class="card">
  <h2>Kolonner → status</h2>
  <?php if (!$lists): ?><p class="muted">Ingen kolonner hentet ennå. Test tilkoblingen først.</p><?php else: ?>
  <form method="post" action="<?= e(url('/innstillinger/kolonner')) ?>">
    <?= csrf_field() ?>
    <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Kolonne i Trello</th><th scope="col">Liste-ID</th><th scope="col">Status i dashboardet</th></tr></thead><tbody>
    <?php foreach ($lists as $l): ?>
      <tr><th scope="row" data-label="Kolonne"><?= e($l['name']) ?><?= $l['list_id'] === cfg('TRELLO_START_LIST_ID') ? ' ' . badge('Startliste', 'purple') : '' ?></th>
        <td data-label="Liste-ID"><code class="small"><?= e($l['list_id']) ?></code></td>
        <td data-label="Status"><select name="status[<?= e($l['list_id']) ?>]" aria-label="Status for <?= e($l['name']) ?>"><?= select_options(TRELLO_STATUS, $l['status_key'] ?? '', '— Ikke koblet —') ?></select></td></tr>
    <?php endforeach; ?>
    </tbody></table></div>
    <button class="btn btn-sm" type="submit">Lagre kobling</button>
  </form>
  <?php endif; ?>
</section>

<section class="card">
  <h2>Varseltest</h2>
  <?php $vc = setting('trello_notify_verified_card'); ?>
  <?php if ($vc): ?>
    <div class="alert alert-success">Varsel bekreftet <?= e(tidspunkt(setting('trello_notify_verified_at'))) ?> for testbruker <strong><?= e(setting('trello_notify_verified_member_name') ?? '') ?></strong> på kortet <a href="<?= e(url('/oppgaver/' . $vc)) ?>"><?= e(val('SELECT name FROM trello_cards WHERE card_id = :c', ['c' => $vc]) ?? $vc) ?></a> (registrert av <?= e(setting('trello_notify_verified_by') ?? '') ?>).</div>
  <?php else: ?>
    <p class="muted small">Ingen bekreftet test ennå. Deleger et testkort til avtalt testbruker, be vedkommende bekrefte at Trello-varselet kom frem (e-post eller i Trello), og registrer det her.</p>
  <?php endif; ?>
  <form class="form inline-grid" method="post" action="<?= e(url('/innstillinger/varseltest')) ?>">
    <?= csrf_field() ?>
    <div class="field"><label for="vt_card">Testkort</label><select id="vt_card" name="card_id" required><?= select_options(array_column($cards, 'name', 'card_id'), '', 'Velg kort') ?></select></div>
    <div class="field"><label for="vt_member">Testbruker</label><select id="vt_member" name="member_id" required><?= select_options($memberMap, '', 'Velg medlem') ?></select></div>
    <div class="field wide"><label class="check"><input type="checkbox" name="confirmed" value="1" required> Testbrukeren har bekreftet at varselet om tildelingen ble mottatt.</label></div>
    <button class="btn btn-sm" type="submit">Registrer bekreftet varsel</button>
  </form>
</section>

<section class="card">
  <h2>Testdata og logg</h2>
  <p class="small">Rader merket som testdata (fra prototypen): <strong><?= $demo ?></strong></p>
  <div class="btn-row">
    <?php if ($demo): ?><form method="post" action="<?= e(url('/innstillinger/fjern-testdata')) ?>" data-confirm="Fjerne alle testdata permanent?"><?= csrf_field() ?><button class="btn btn-sm btn-danger" type="submit">Fjern testdata</button></form><?php endif; ?>
    <a class="btn btn-sm btn-ghost" href="<?= e(url('/logg')) ?>">Revisjonslogg</a>
  </div>
</section>
<?php });
    layout('Innstillinger', $body);
}

function page_settings_migrate(): void
{
    require_login(); csrf_check(); require_can('settings.manage');
    $applied = migrate();
    audit('settings.migrate', null, null, ['kjørt' => $applied]);
    flash('success', $applied ? 'Kjørte: ' . implode(', ', $applied) : 'Ingen migrasjoner ventet.');
    redirect('/innstillinger');
}

/** Tester autentisering (GET /members/me), tavle (GET /boards/{id}), lister og medlemmer, og synkroniserer. */
function page_settings_trello_test(): void
{
    require_login(); csrf_check(); require_can('settings.manage');
    $lines = []; $ok = true;
    try {
        $me = trello_request('GET', '/members/me', ['fields' => 'fullName,username']);
        $lines[] = 'Autentisering OK: token tilhører ' . ($me['fullName'] ?? '?') . ' (@' . ($me['username'] ?? '?') . ').';
        $board = trello_request('GET', '/boards/' . rawurlencode((string)cfg('TRELLO_BOARD_ID')), ['fields' => 'name,url,closed']);
        $lines[] = 'Tavle OK: «' . ($board['name'] ?? '?') . '»' . (!empty($board['closed']) ? ' (ARKIVERT!)' : '') . '.';
        if (($board['name'] ?? '') !== 'RoyalTech - WorkFlow') $lines[] = 'Merk: forventet tavlen «RoyalTech - WorkFlow».';
        $sync = trello_sync(true);
        if (!$sync['ok']) throw new TrelloError($sync['error'], $sync['kind'] ?? 'unavailable');
        $lines[] = 'Synk OK: ' . (int)val('SELECT COUNT(*) FROM trello_lists WHERE closed = 0') . ' kolonner, ' . (int)val('SELECT COUNT(*) FROM trello_members WHERE on_board = 1') . ' medlemmer, '
            . (int)val('SELECT COUNT(*) FROM trello_cards WHERE closed = 0') . ' åpne kort.';
        $start = cfg('TRELLO_START_LIST_ID');
        if (!$start) { $lines[] = 'TRELLO_START_LIST_ID mangler – velg startliste fra tabellen nedenfor.'; $ok = false; }
        elseif (!val('SELECT 1 FROM trello_lists WHERE list_id = :l AND closed = 0', ['l' => $start])) { $lines[] = 'TRELLO_START_LIST_ID peker ikke på en åpen liste på tavlen.'; $ok = false; }
        else $lines[] = 'Startliste OK: «' . val('SELECT name FROM trello_lists WHERE list_id = :l', ['l' => $start]) . '».';
    } catch (TrelloError $e) {
        $ok = false;
        $lines[] = $e->getMessage();
    }
    audit('settings.trello_test', null, null, ['ok' => $ok]);
    $_SESSION['trello_test'] = ['ok' => $ok, 'lines' => $lines];
    redirect('/innstillinger');
}

function page_settings_lists(): void
{
    require_login(); csrf_check(); require_can('settings.manage');
    $changes = [];
    foreach ((array)($_POST['status'] ?? []) as $listId => $status) {
        if (!is_trello_id((string)$listId) || ($status !== '' && !isset(TRELLO_STATUS[$status]))) continue;
        $before = val('SELECT status_key FROM trello_lists WHERE list_id = :l', ['l' => $listId]);
        q('UPDATE trello_lists SET status_key = :s, status_set_manually = 1 WHERE list_id = :l', ['s' => $status === '' ? null : $status, 'l' => $listId]);
        if ((string)$before !== (string)$status) $changes[$listId] = [$before, $status];
    }
    if ($changes) audit('settings.list_mapping', 'trello_list', null, $changes);
    flash('success', 'Statuskoblingen er lagret.');
    redirect('/innstillinger');
}

function page_settings_notify(): void
{
    $u = require_login(); csrf_check(); require_can('settings.manage');
    $card = post('card_id'); $member = post('member_id');
    $c = task_find($card);
    if (!$c || !is_trello_id($member) || post('confirmed') !== '1') { flash('error', 'Velg testkort og testbruker, og bekreft at varselet ble mottatt.'); redirect('/innstillinger'); }
    if (!in_array($member, $c['member_list'], true)) { flash('error', 'Testbrukeren er ikke tildelt det valgte kortet i Trello. Oppdater oppgavene og prøv igjen.'); redirect('/innstillinger'); }
    setting_set('trello_notify_verified_card', $card);
    setting_set('trello_notify_verified_member', $member);
    setting_set('trello_notify_verified_member_name', (string)val('SELECT full_name FROM trello_members WHERE member_id = :m', ['m' => $member]));
    setting_set('trello_notify_verified_at', now_utc());
    setting_set('trello_notify_verified_by', $u['name']);
    audit('settings.notification_verified', 'card', $card, ['testbruker' => $member]);
    flash('success', 'Varseltesten er registrert.');
    redirect('/innstillinger');
}

function page_settings_clear_demo(): void
{
    require_login(); csrf_check(); require_can('settings.manage');
    $counts = tx(function () {
        $c = [];
        // Rekkefølge: avhengige tabeller først.
        foreach (['income', 'invoices', 'expenses', 'social_posts', 'ideas', 'leads', 'projects', 'customers'] as $t) {
            $c[$t] = q('DELETE FROM ' . $t . ' WHERE is_demo = 1')->rowCount();
        }
        return $c;
    });
    audit('settings.clear_demo', null, null, $counts);
    flash('success', 'Testdata er fjernet (' . array_sum($counts) . ' rader).');
    redirect('/innstillinger');
}

function page_audit(): void
{
    require_login();
    require_can('settings.manage');
    $action = get('handling');
    $where = $action !== '' ? 'WHERE action LIKE :a' : '';
    $logs = rows('SELECT * FROM audit_log ' . $where . ' ORDER BY id DESC LIMIT 300', $action !== '' ? ['a' => $action . '%'] : []);
    $groups = ['task' => 'Oppgaver/delegering', 'user' => 'Brukere og tilganger', 'invoice' => 'Fakturaer', 'income' => 'Inntekter', 'expense' => 'Utgifter', 'settings' => 'Innstillinger', 'customers' => 'Kunder'];
    $body = page_header('Revisjonslogg', 'Hvem som delegerer, endrer tilganger og gjør økonomiendringer')
        . '<form class="filters" method="get"><label><span class="sr-only">Type</span><select name="handling">' . select_options($groups, $action, 'Alle hendelser') . '</select></label><button class="btn btn-ghost" type="submit">Filtrer</button></form>'
        . capture(function () use ($logs) { ?>
<div class="table-wrap"><table class="table"><thead><tr><th scope="col">Tid</th><th scope="col">Bruker</th><th scope="col">Hendelse</th><th scope="col">Objekt</th><th scope="col">Detaljer</th></tr></thead><tbody>
<?php foreach ($logs as $l): ?>
  <tr><th scope="row" data-label="Tid"><?= e(tidspunkt($l['created_at'])) ?></th><td data-label="Bruker"><?= e($l['user_name']) ?></td><td data-label="Hendelse"><code><?= e($l['action']) ?></code></td>
    <td data-label="Objekt"><?= e(trim(($l['entity'] ?? '') . ' ' . ($l['entity_id'] ?? ''))) ?></td>
    <td data-label="Detaljer"><?php if ($l['details']): ?><details><summary>Vis</summary><pre class="small"><?= e(json_encode(json_decode($l['details'], true), JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) ?></pre></details><?php endif; ?></td></tr>
<?php endforeach; ?>
</tbody></table></div>
<?php if (!$logs): ?><?= empty_state('Ingen hendelser.') ?><?php endif; ?>
<?php });
    layout('Revisjonslogg', $body);
}
