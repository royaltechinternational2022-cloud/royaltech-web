<?php
/* ============================================================
   Innlogging, førstegangsoppsett, konto og forside.
   ============================================================ */
declare(strict_types=1);

function safe_next(string $next): string
{
    return (str_starts_with($next, '/') && !str_starts_with($next, '//') && !str_contains($next, '\\')) ? $next : '/';
}

function page_login(): void
{
    if (current_user()) redirect('/');
    $error = null;
    $email = '';
    if (is_post()) {
        csrf_check();
        $email = post('email');
        $res = attempt_login($email, (string)($_POST['password'] ?? ''));
        if (is_array($res)) {
            login_user($res);
            redirect(safe_next(post('neste', '/')));
        }
        $error = $res;
    }
    $usersExist = (bool)val('SELECT 1 FROM users LIMIT 1');
    layout('Logg inn', capture(function () use ($error, $email, $usersExist) { ?>
<div class="auth">
  <div class="auth-brand"><span class="brand-mark">R</span><span>RoyalTech Arbeidsrom</span></div>
  <form class="card form" method="post" action="<?= e(url('/logg-inn')) ?>">
    <?= csrf_field() ?>
    <input type="hidden" name="neste" value="<?= e(safe_next(get('neste', post('neste', '/')))) ?>">
    <h1>Logg inn</h1>
    <?php if ($error): ?><div class="alert alert-error" role="alert"><?= e($error) ?></div><?php endif; ?>
    <?php if (!$usersExist): ?><div class="alert alert-info">Ingen brukere er opprettet ennå. <a href="<?= e(url('/oppsett')) ?>">Kjør førstegangsoppsett</a>.</div><?php endif; ?>
    <div class="field"><label for="email">E-post</label><input id="email" name="email" type="email" autocomplete="username" required value="<?= e($email) ?>" autofocus></div>
    <div class="field"><label for="password">Passord</label><input id="password" name="password" type="password" autocomplete="current-password" required></div>
    <button class="btn btn-block" type="submit">Logg inn</button>
    <p class="muted small">Glemt passordet? Be en administrator sette et nytt midlertidig passord.</p>
  </form>
</div>
<?php }), ['narrow' => true]);
}

function page_logout(): void
{
    csrf_check();
    logout();
    redirect('/logg-inn');
}

/** Førstegangsoppsett: kjører migrasjoner og oppretter første administrator. Krever SETUP_TOKEN og at ingen brukere finnes. */
function page_setup(): void
{
    db(); // Kaster ConfigError med forklaring hvis databasen ikke er konfigurert.
    $errors = [];
    $tokenSet = (string)cfg('SETUP_TOKEN', '') !== '';
    $hasUsers = false;
    try { $hasUsers = schema_ready() && (bool)val('SELECT 1 FROM users LIMIT 1'); } catch (Throwable) {}
    if ($hasUsers) { flash('info', 'Oppsettet er allerede fullført.'); redirect('/logg-inn'); }

    if (is_post() && $tokenSet) {
        csrf_check();
        if (!hash_equals((string)cfg('SETUP_TOKEN'), post('setup_token'))) $errors[] = 'Feil oppsettsnøkkel.';
        $name = post('name'); $email = mb_strtolower(post('email')); $pw = (string)($_POST['password'] ?? '');
        if ($name === '') $errors[] = 'Skriv navnet ditt.';
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Ugyldig e-post.';
        if ($p = password_problem($pw)) $errors[] = $p;
        if (!$errors) {
            migrate();
            if (val('SELECT 1 FROM users LIMIT 1')) redirect('/logg-inn');
            $now = now_utc();
            $id = db_insert('users', ['name' => $name, 'email' => $email, 'password_hash' => password_hash($pw, PASSWORD_DEFAULT), 'role' => 'admin',
                'finance_access' => 'write', 'active' => 1, 'must_change_password' => 0, 'created_at' => $now, 'updated_at' => $now]);
            $u = row('SELECT * FROM users WHERE id = :id', ['id' => $id]);
            login_user($u);
            set_current_user($u);
            audit('setup.complete', 'user', $id, ['e-post' => $email]);
            flash('success', 'Oppsettet er fullført. Neste steg: konfigurer Trello under Innstillinger.');
            redirect('/innstillinger');
        }
    }
    layout('Førstegangsoppsett', capture(function () use ($errors, $tokenSet) { ?>
<div class="auth">
  <div class="auth-brand"><span class="brand-mark">R</span><span>RoyalTech Arbeidsrom</span></div>
  <div class="card form">
    <h1>Førstegangsoppsett</h1>
    <?php if (!$tokenSet): ?>
      <div class="alert alert-info">Legg inn <code>SETUP_TOKEN</code> (en lang, tilfeldig tekst) i konfigurasjonsfilen <code>royaltech-admin.env</code> utenfor <code>public_html</code>, og last siden på nytt.</div>
    <?php else: ?>
      <?php if ($errors): ?><div class="alert alert-error" role="alert"><?= e(implode(' ', $errors)) ?></div><?php endif; ?>
      <p class="muted">Oppretter databasetabellene og den første administratoren.</p>
      <form method="post" action="<?= e(url('/oppsett')) ?>">
        <?= csrf_field() ?>
        <div class="field"><label for="setup_token">Oppsettsnøkkel (SETUP_TOKEN)</label><input id="setup_token" name="setup_token" type="password" required autocomplete="off"></div>
        <div class="field"><label for="name">Ditt navn</label><input id="name" name="name" required value="<?= e(post('name')) ?>"></div>
        <div class="field"><label for="email">E-post</label><input id="email" name="email" type="email" required value="<?= e(post('email')) ?>"></div>
        <div class="field"><label for="password">Passord (minst 10 tegn)</label><input id="password" name="password" type="password" required minlength="10" autocomplete="new-password"></div>
        <button class="btn btn-block" type="submit">Fullfør oppsett</button>
      </form>
    <?php endif; ?>
  </div>
</div>
<?php }), ['narrow' => true]);
}

function page_account(): void
{
    $u = require_login();
    $errors = [];
    if (is_post()) {
        csrf_check();
        $current = (string)($_POST['current'] ?? '');
        $new = (string)($_POST['new'] ?? '');
        if (!password_verify($current, $u['password_hash'])) $errors[] = 'Nåværende passord er feil.';
        if ($p = password_problem($new)) $errors[] = $p;
        if ($new !== (string)($_POST['confirm'] ?? '')) $errors[] = 'De nye passordene er ikke like.';
        if ($new === $current) $errors[] = 'Velg et annet passord enn det nåværende.';
        if (!$errors) {
            db_update('users', ['password_hash' => password_hash($new, PASSWORD_DEFAULT), 'must_change_password' => 0, 'updated_at' => now_utc()], 'id = :id', ['id' => $u['id']]);
            session_regenerate_id(true);
            audit('user.password_change', 'user', $u['id']);
            flash('success', 'Passordet er oppdatert.');
            redirect('/');
        }
    }
    $member = $u['trello_member_id'] ? val('SELECT full_name FROM trello_members WHERE member_id = :m', ['m' => $u['trello_member_id']]) : null;
    layout('Min konto', page_header('Min konto') . capture(function () use ($u, $errors, $member) { ?>
<div class="grid-2">
  <div class="card">
    <h2>Profil</h2>
    <dl class="meta">
      <div><dt>Navn</dt><dd><?= e($u['name']) ?></dd></div>
      <div><dt>E-post</dt><dd><?= e($u['email']) ?></dd></div>
      <div><dt>Rolle</dt><dd><?= e(ROLES[$u['role']] ?? $u['role']) ?></dd></div>
      <div><dt>Økonomitilgang</dt><dd><?= e(FINANCE_ACCESS[finance_level($u)]) ?></dd></div>
      <div><dt>Trello-medlem</dt><dd><?= $member ? e($member) : '<span class="muted">Ikke koblet – be en administrator koble kontoen din.</span>' ?></dd></div>
    </dl>
  </div>
  <form class="card form" method="post" action="<?= e(url('/konto')) ?>">
    <?= csrf_field() ?>
    <h2>Bytt passord</h2>
    <?php if ($errors): ?><div class="alert alert-error" role="alert"><?= e(implode(' ', $errors)) ?></div><?php endif; ?>
    <div class="field"><label for="current">Nåværende passord</label><input id="current" name="current" type="password" required autocomplete="current-password"></div>
    <div class="field"><label for="new">Nytt passord (minst 10 tegn)</label><input id="new" name="new" type="password" required minlength="10" autocomplete="new-password"></div>
    <div class="field"><label for="confirm">Gjenta nytt passord</label><input id="confirm" name="confirm" type="password" required minlength="10" autocomplete="new-password"></div>
    <button class="btn" type="submit">Lagre passord</button>
  </form>
</div>
<?php }), ['narrow' => true]);
}

/* ---------- forside ----------------------------------------- */

function config_warnings(): string
{
    if (!can('settings.manage')) return '';
    $items = [];
    $missing = trello_missing_config(true);
    if ($missing) $items[] = 'Trello er ikke konfigurert: ' . implode(', ', $missing) . ' mangler i konfigurasjonsfilen.';
    elseif ($err = setting('trello_last_error')) $items[] = 'Siste Trello-synk feilet: ' . $err;
    elseif (!val('SELECT 1 FROM trello_lists WHERE status_key IS NOT NULL')) $items[] = 'Kolonnene på Trello-tavlen er ikke koblet til status ennå.';
    if (!val("SELECT 1 FROM users WHERE trello_member_id IS NOT NULL AND trello_member_id <> ''")) $items[] = 'Ingen brukere er koblet til Trello-medlemmer ennå (Ansatte → Rediger).';
    if (!$items) return '';
    return '<div class="alert alert-warn"><strong>Dette må konfigureres:</strong><ul>' . implode('', array_map(fn($i) => '<li>' . e($i) . '</li>', $items))
        . '</ul><a class="btn btn-sm" href="' . e(url('/innstillinger')) . '">Gå til innstillinger</a></div>';
}

function stale_notice(array $sync): string
{
    if ($sync['ok'] ?? false) return '';
    if (($sync['kind'] ?? '') === 'config') return '';
    $last = setting('trello_last_sync_at');
    return '<div class="alert alert-warn" role="status">' . e(($sync['error'] ?? 'Trello svarte ikke.') . ' ')
        . e($last ? 'Viser data fra siste vellykkede synk ' . tidspunkt($last) . ' – de kan være utdaterte.' : 'Ingen data er hentet fra Trello ennå.') . '</div>';
}

function tasks_table(array $tasks, bool $compact = false): string
{
    if (!$tasks) return empty_state('Ingen oppgaver å vise.');
    $html = '<div class="table-wrap"><table class="table tasks"><thead><tr><th scope="col">Oppgave</th><th scope="col">Kunde</th><th scope="col">Ansvarlig</th><th scope="col">Frist</th><th scope="col">Status</th></tr></thead><tbody>';
    foreach ($tasks as $t) {
        $html .= '<tr class="' . ($t['overdue'] ? 'is-overdue' : '') . ($t['done'] ? ' is-done' : '') . '">'
            . '<th scope="row" data-label="Oppgave"><a class="row-link" href="' . e(url('/oppgaver/' . $t['card_id'])) . '">' . e($t['name']) . '</a>'
            . ($t['project_name'] && !$compact ? '<small class="muted block">' . e($t['project_name']) . '</small>' : '') . '</th>'
            . '<td data-label="Kunde">' . ($t['customer_name'] ? e($t['customer_name']) : '<span class="muted">Uten kunde</span>') . '</td>'
            . '<td data-label="Ansvarlig">' . ($t['member_names'] ? e(implode(', ', $t['member_names'])) : '<span class="muted">Ingen</span>') . '</td>'
            . '<td data-label="Frist" class="' . ($t['overdue'] ? 'text-red' : '') . '">' . ($t['due_local'] ? e(dato($t['due_local'])) : '<span class="muted">Ingen frist</span>') . '</td>'
            . '<td data-label="Status">' . task_status_badge($t) . '</td></tr>';
    }
    return $html . '</tbody></table></div>';
}

function page_dashboard(): void
{
    $u = require_login();
    $sync = trello_configured() ? trello_sync(false, 300) : ['ok' => false, 'kind' => 'config'];
    $finance = can('finance.view');
    $months = (int)get('periode', '6');
    $months = in_array($months, [3, 6, 12], true) ? $months : 6;
    $firstName = explode(' ', trim($u['name']))[0];
    $monthName = MANEDER[(int)substr(today(), 5, 2) - 1];

    $body = capture(function () use ($u, $sync, $finance, $months, $firstName, $monthName) {
        $upcoming = upcoming_tasks($u, 8);
        ?>
<section class="hero"><div><h1>Hei, <?= e($firstName) ?></h1><p><?= e(ucfirst(dato_lang(today()))) ?> · <?= e(ROLES[$u['role']] ?? '') ?></p></div><div class="planet" aria-hidden="true"></div></section>
<?= config_warnings() ?>
<?= trello_configured() ? stale_notice($sync) : '' ?>
<section class="kpis" aria-label="Nøkkeltall">
<?php if ($finance):
    $m = finance_month_totals();
    $out = invoices_outstanding(); ?>
  <?= kpi('Inntekter ' . $monthName, nok($m['income']), 'bars') ?>
  <?= kpi('Utgifter ' . $monthName, nok($m['expenses']), 'wallet') ?>
  <?= kpi('Månedens resultat', nok($m['result']), 'trend', 'Inntekter − utgifter', $m['result'] < 0 ? 'neg' : '') ?>
<?php endif; ?>
<?php if (can('customers.view')): ?>
  <?= kpi('Aktive kunder', (string)(int)val("SELECT COUNT(*) FROM customers WHERE status = 'aktiv'"), 'users') ?>
<?php endif; ?>
<?php
    [$scope, $sp] = entity_def('prosjekter')['scope']($u);
    $ongoing = (int)val("SELECT COUNT(*) FROM projects WHERE status = 'pagar' AND " . $scope, $sp); ?>
  <?= kpi(can('projects.view_all') ? 'Pågående prosjekter' : 'Mine pågående prosjekter', (string)$ongoing, 'layers') ?>
<?php if ($finance): ?>
  <?= kpi('Utestående', nok($out['amount']), 'file', $out['count'] . ' ' . ($out['count'] === 1 ? 'åpen faktura' : 'åpne fakturaer')) ?>
<?php else:
    $mine = upcoming_tasks($u, 1000); ?>
  <?= kpi(can('tasks.view_all') ? 'Åpne oppgaver' : 'Mine åpne oppgaver', (string)count($mine), 'check') ?>
  <?= kpi('Forfalte oppgaver', (string)count(array_filter($mine, fn($t) => $t['overdue'])), 'calendar', '', count(array_filter($mine, fn($t) => $t['overdue'])) ? 'neg' : '') ?>
<?php endif; ?>
</section>

<div class="dash-grid<?= $finance ? '' : ' single' ?>">
<?php if ($finance): ?>
  <section class="card">
    <div class="card-head"><h2>Inntekter og utgifter</h2>
      <div class="seg" role="group" aria-label="Periode">
        <?php foreach ([3, 6, 12] as $n): ?><a href="<?= e(url('/', ['periode' => $n])) ?>" class="<?= $n === $months ? 'on' : '' ?>"<?= $n === $months ? ' aria-current="true"' : '' ?>><?= $n ?> mnd</a><?php endforeach; ?>
      </div>
    </div>
    <?php $chart = finance_chart($months); ?>
    <?= bar_chart($chart) ?>
    <div class="legend"><span><i class="sw sw-income"></i>Inntekter <?= e(nok(array_sum(array_column($chart, 'income')))) ?></span><span><i class="sw sw-expenses"></i>Utgifter <?= e(nok(array_sum(array_column($chart, 'expenses')))) ?></span></div>
  </section>
<?php endif; ?>
  <section class="card">
    <div class="card-head"><h2>Kommende oppgaver</h2><a class="btn btn-sm btn-ghost" href="<?= e(url('/oppgaver', ['status' => 'aktive'])) ?>">Alle</a></div>
    <?php if (!trello_configured() && !$upcoming): ?>
      <?= empty_state('Oppgavene hentes fra Trello når tilgangen er konfigurert.') ?>
    <?php elseif (!can('tasks.view_all') && !$u['trello_member_id']): ?>
      <?= empty_state('Kontoen din er ikke koblet til et Trello-medlem ennå. Be en administrator koble den.') ?>
    <?php else: ?>
      <ul class="task-list">
      <?php foreach ($upcoming as $t): ?>
        <li class="<?= $t['overdue'] ? 'is-overdue' : '' ?>">
          <a href="<?= e(url('/oppgaver/' . $t['card_id'])) ?>">
            <span class="tl-title"><?= e($t['name']) ?></span>
            <span class="tl-meta"><span><?= $t['customer_name'] ? e($t['customer_name']) : 'Uten kunde' ?></span><span><?= e($t['member_names'] ? implode(', ', $t['member_names']) : 'Ingen ansvarlig') ?></span>
              <span class="<?= $t['overdue'] ? 'text-red' : '' ?>"><?= $t['due_local'] ? 'Frist ' . e(dato($t['due_local'])) : 'Ingen frist' ?></span></span>
            <span class="tl-status"><?= task_status_badge($t) ?></span>
          </a>
        </li>
      <?php endforeach; ?>
      <?php if (!$upcoming): ?><li class="muted">Ingen åpne oppgaver. 🎉</li><?php endif; ?>
      </ul>
    <?php endif; ?>
  </section>
</div>

<?php if ($finance):
    $due = rows('SELECT i.*, c.name AS customer_name FROM invoices i JOIN customers c ON c.id = i.customer_id WHERE i.paid_date IS NULL ORDER BY i.due_date ASC LIMIT 8'); ?>
<section class="card">
  <div class="card-head"><h2>Fakturaforfall</h2><a class="btn btn-sm btn-ghost" href="<?= e(url('/okonomi/fakturaer', ['status' => 'ubetalt'])) ?>">Alle fakturaer</a></div>
  <?php if (!$due): ?><?= empty_state('Ingen ubetalte fakturaer.') ?><?php else: ?>
  <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Kunde</th><th scope="col">Faktura</th><th scope="col">Beløp</th><th scope="col">Forfall</th><th scope="col">Status</th></tr></thead><tbody>
  <?php foreach ($due as $i): ?>
    <tr><th scope="row" data-label="Kunde"><?= e($i['customer_name']) ?></th><td data-label="Faktura"><?= e($i['number']) ?> <small class="muted"><?= e(COMPANIES[$i['company']] ?? '') ?></small></td>
      <td data-label="Beløp" class="num"><?= e(nok($i['amount_ore'])) ?></td><td data-label="Forfall"><?= e(dato($i['due_date'])) ?></td><td data-label="Status"><?= invoice_badge($i) ?></td></tr>
  <?php endforeach; ?>
  </tbody></table></div>
  <?php endif; ?>
</section>
<?php endif;
    });
    layout('Oversikt', $body);
}
