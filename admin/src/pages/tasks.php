<?php
/* ============================================================
   Oppgaver fra Trello: liste, detaljer med kommentarer,
   kobling til kunde/prosjekt og delegering.
   ============================================================ */
declare(strict_types=1);

function trello_setup_help(bool $forDelegation = false): string
{
    $missing = trello_missing_config($forDelegation);
    if (!$missing) return '';
    $html = '<div class="card setup"><h2>Trello er ikke konfigurert ennå</h2>';
    if (can('settings.manage')) {
        $html .= '<p>Legg inn disse verdiene i konfigurasjonsfilen <code>royaltech-admin.env</code> (utenfor <code>public_html</code>):</p><ul>';
        foreach ($missing as $k) $html .= '<li><code>' . e($k) . '</code></li>';
        $html .= '</ul><p class="muted">Se «Innstillinger» for fremgangsmåte og tilkoblingstest.</p><a class="btn btn-sm" href="' . e(url('/innstillinger')) . '">Innstillinger</a>';
    } else {
        $html .= '<p>En administrator må koble dashboardet til Trello før oppgavene vises her.</p>';
    }
    return $html . '</div>';
}

function page_tasks(): void
{
    $u = require_login();
    $sync = trello_configured() ? trello_sync() : ['ok' => false, 'kind' => 'config'];
    $f = ['kunde' => get('kunde'), 'prosjekt' => get('prosjekt'), 'ansvarlig' => get('ansvarlig'), 'status' => get('status'), 'frist' => get('frist'), 'q' => get('q')];
    $tasks = tasks_query($f, $u);
    $members = array_column(rows('SELECT member_id, full_name FROM trello_members WHERE on_board = 1 ORDER BY full_name'), 'full_name', 'member_id');
    $actions = '';
    if (trello_configured()) {
        $actions .= '<form method="post" action="' . e(url('/oppgaver/oppdater')) . '">' . csrf_field() . '<input type="hidden" name="tilbake" value="' . e($_SERVER['QUERY_STRING'] ?? '') . '"><button class="btn btn-ghost" type="submit">' . icon('refresh') . ' Oppdater</button></form>';
    }
    if (can('tasks.delegate')) $actions .= '<a class="btn" href="' . e(url('/oppgaver/ny')) . '">' . icon('plus') . ' Ny oppgave</a>';
    $last = setting('trello_last_sync_at');

    $body = page_header('Oppgaver', $last ? 'Fra Trello · sist oppdatert ' . e(tidspunkt($last)) : 'Fra Trello', $actions)
        . trello_setup_help() . (trello_configured() ? stale_notice($sync) : '')
        . capture(function () use ($f, $tasks, $members, $u) {
            if (!can('tasks.view_all') && !$u['trello_member_id']) {
                echo '<div class="alert alert-info">Kontoen din er ikke koblet til et Trello-medlem ennå. Be en administrator koble den under Ansatte.</div>';
            } ?>
<form class="filters" method="get" role="search">
  <label class="f-grow"><span class="sr-only">Søk</span><input type="search" name="q" value="<?= e($f['q']) ?>" placeholder="Søk i oppgaver …"></label>
  <?php if (can('tasks.view_all')): ?>
  <label><span class="sr-only">Kunde</span><select name="kunde"><?= select_options(['uten' => 'Uten kunde'] + customers_map(), $f['kunde'], 'Alle kunder') ?></select></label>
  <label><span class="sr-only">Prosjekt</span><select name="prosjekt"><?= select_options(projects_map(), $f['prosjekt'], 'Alle prosjekter') ?></select></label>
  <label><span class="sr-only">Ansvarlig</span><select name="ansvarlig"><?= select_options($members, $f['ansvarlig'], 'Alle ansvarlige') ?></select></label>
  <?php endif; ?>
  <label><span class="sr-only">Status</span><select name="status"><?= select_options(['aktive' => 'Alle som ikke er fullført'] + TRELLO_STATUS + ['ukjent' => 'Ukjent kolonne'], $f['status'], 'Alle statuser') ?></select></label>
  <label><span class="sr-only">Frist</span><select name="frist"><?= select_options(['forfalt' => 'Forfalt', 'idag' => 'Frist i dag', 'uke' => 'Neste 7 dager', 'ingen' => 'Uten frist'], $f['frist'], 'Alle frister') ?></select></label>
  <button class="btn btn-ghost" type="submit">Filtrer</button>
  <?php if (array_filter($f)): ?><a class="btn btn-ghost" href="<?= e(url('/oppgaver')) ?>">Nullstill</a><?php endif; ?>
</form>
<p class="muted small"><?= count($tasks) ?> oppgave<?= count($tasks) === 1 ? '' : 'r' ?></p>
<?= tasks_table($tasks) ?>
<?php });
    layout('Oppgaver', $body);
}

function page_tasks_refresh(): void
{
    require_login();
    csrf_check();
    $r = trello_sync(true);
    flash($r['ok'] ? 'success' : 'error', $r['ok'] ? 'Oppgavene er oppdatert fra Trello.' : $r['error']);
    $back = post('tilbake');
    parse_str($back, $q);
    redirect('/oppgaver', array_map('strval', array_filter($q, 'is_string')));
}

function load_task_for_user(string $cardId, array $u): array
{
    $t = task_find($cardId);
    if (!$t) throw new HttpError('Fant ikke oppgaven. Den kan være slettet, eller tavlen er ikke synkronisert ennå.', 404);
    if (!can_view_card($t, $u)) throw new HttpError('Du har ikke tilgang til denne oppgaven.', 403);
    return $t;
}

function page_task_detail(array $m): void
{
    $u = require_login();
    $cardId = $m[1];
    $t = load_task_for_user($cardId, $u);
    $refreshError = null;
    $comments = ['comments' => [], 'has_more' => false, 'oldest_id' => null];
    if (trello_configured()) {
        try {
            trello_refresh_card($cardId);
            $t = task_find($cardId);
            if (!can_view_card($t, $u)) throw new HttpError('Du har ikke lenger tilgang til denne oppgaven.', 403);
            $comments = trello_comments($cardId, get('eldre') ?: null);
        } catch (TrelloError $e) {
            $refreshError = $e->getMessage() . ' Viser sist lagrede data (oppdatert ' . tidspunkt($t['synced_at']) . ') – de kan være utdaterte.';
        }
    } else {
        $refreshError = 'Trello er ikke konfigurert, så status og kommentarer kan ikke hentes.';
    }
    $desc = trim(preg_replace('/\n*---\n' . preg_quote(DELEGATION_MARKER, '/') . '[0-9a-f-]{36}\s*$/u', '', (string)$t['description']));
    $delegation = row('SELECT d.*, u.name AS by_name FROM delegations d LEFT JOIN users u ON u.id = d.created_by WHERE d.card_id = :c', ['c' => $cardId]);

    $body = capture(function () use ($t, $comments, $refreshError, $desc, $delegation, $u) { ?>
<p class="crumbs"><a href="<?= e(url('/oppgaver')) ?>">← Oppgaver</a></p>
<div class="task-detail">
  <article class="card task-main">
    <h1><?= e($t['name']) ?></h1>
    <p class="subtitle"><?= $t['customer_name'] ? e($t['customer_name']) : '<span class="muted">Uten kunde</span>' ?><?= $t['project_name'] ? ' · ' . e($t['project_name']) : '' ?></p>
    <ul class="facts">
      <li><?= icon('user') ?> <span>Ansvarlig: <strong><?= e($t['member_names'] ? implode(', ', $t['member_names']) : 'Ingen') ?></strong></span></li>
      <li><?= icon('calendar') ?> <span>Frist: <strong class="<?= $t['overdue'] ? 'text-red' : '' ?>"><?= $t['due_local'] ? e(dato_lang($t['due_local'])) : 'Ingen frist' ?></strong></span></li>
      <li><?= icon('list') ?> <span>Kolonne i Trello: <strong><?= e($t['list_name'] ?? 'Ukjent') ?></strong></span></li>
    </ul>
    <div class="status-row"><?= task_status_badge($t) ?><?= (int)$t['closed'] ? ' ' . badge('Arkivert i Trello', 'grey') : '' ?></div>
    <?php if ($refreshError): ?><div class="alert alert-warn" role="status"><?= e($refreshError) ?></div><?php endif; ?>
    <div class="btn-row">
      <a class="btn" href="<?= e(url('/oppgaver/' . $t['card_id'])) ?>"><?= icon('refresh') ?> Oppdater</a>
      <?php if ($t['url']): ?><a class="btn btn-outline" href="<?= e($t['url']) ?>" target="_blank" rel="noopener noreferrer">Åpne i Trello <?= icon('external') ?></a><?php endif; ?>
    </div>
    <?php if ($desc !== ''): ?><h2>Beskrivelse</h2><div class="prose"><?= nl2br(e($desc)) ?></div><?php endif; ?>
    <?php if ($delegation): ?>
      <p class="muted small">Delegert av <?= e($delegation['by_name'] ?? 'ukjent') ?> <?= e(tidspunkt($delegation['created_at'])) ?> ·
        <?= (int)$delegation['member_confirmed'] ? 'Tildelt' : 'Tildeling ikke bekreftet' ?><?= notification_verified_for($t['card_id']) ? ' · Varsel bekreftet' : '' ?></p>
    <?php endif; ?>

    <?php if (can('tasks.link')): ?>
    <details class="link-box"<?= $t['customer_id'] ? '' : ' open' ?>>
      <summary><?= $t['customer_id'] ? 'Endre kobling til kunde/prosjekt' : 'Koble til kunde' ?></summary>
      <form class="form inline-grid" method="post" action="<?= e(url('/oppgaver/' . $t['card_id'] . '/kobling')) ?>">
        <?= csrf_field() ?>
        <div class="field"><label for="lk_c">Kunde</label><select id="lk_c" name="customer_id" data-project-filter="lk_p"><?= select_options(customers_map(), $t['customer_id'] ?? '', '— Uten kunde —') ?></select></div>
        <div class="field"><label for="lk_p">Prosjekt</label><select id="lk_p" name="project_id"><?= project_options($t['project_id'] ?? '') ?></select></div>
        <button class="btn btn-sm" type="submit">Lagre kobling</button>
      </form>
    </details>
    <?php endif; ?>
  </article>

  <section class="card comments" aria-labelledby="kommentarer" data-comments="<?= e(url('/api/oppgaver/' . $t['card_id'] . '/kommentarer')) ?>">
    <h2 id="kommentarer">Kommentarer fra Trello</h2>
    <p class="muted small">Skriv og svar i Trello. Nyeste kommentar vises først.</p>
    <ol class="comment-list" data-comment-list>
    <?php foreach ($comments['comments'] as $c): ?>
      <li class="comment"><span class="avatar" aria-hidden="true"><?= e($c['initials']) ?></span><div><p class="c-head"><strong><?= e($c['author']) ?></strong> <time datetime="<?= e($c['date_utc']) ?>Z"><?= e($c['date_label']) ?></time></p><div class="c-body"><?= nl2br(e($c['text'])) ?></div></div></li>
    <?php endforeach; ?>
    </ol>
    <?php if (!$comments['comments'] && !$refreshError): ?><p class="muted" data-comments-empty>Ingen kommentarer på kortet ennå.</p><?php endif; ?>
    <?php if ($comments['has_more']): ?>
      <a class="btn btn-ghost btn-block" data-older href="<?= e(url('/oppgaver/' . $t['card_id'], ['eldre' => $comments['oldest_id']])) ?>" data-before="<?= e($comments['oldest_id']) ?>">Vis eldre kommentarer</a>
    <?php endif; ?>
    <?php if (get('eldre')): ?><a class="btn btn-ghost btn-block" href="<?= e(url('/oppgaver/' . $t['card_id'])) ?>">Tilbake til nyeste</a><?php endif; ?>
  </section>
</div>
<?php });
    layout($t['name'], $body);
}

function project_options(mixed $selected, ?int $customerId = null): string
{
    $html = '<option value="">— Ingen —</option>';
    foreach (rows('SELECT id, name, customer_id FROM projects ORDER BY name') as $p) {
        $html .= '<option value="' . (int)$p['id'] . '" data-customer="' . (int)$p['customer_id'] . '"' . ((string)$selected === (string)$p['id'] ? ' selected' : '') . '>' . e($p['name']) . '</option>';
    }
    return $html;
}

/** JSON for «Vis eldre kommentarer». Tilgang sjekkes før Trello kontaktes. */
function api_task_comments(array $m): void
{
    $u = require_login();
    $t = task_find($m[1]);
    if (!$t) json_out(['error' => 'Fant ikke oppgaven.'], 404);
    if (!can_view_card($t, $u)) json_out(['error' => 'Du har ikke tilgang til denne oppgaven.'], 403);
    try {
        $res = trello_comments($t['card_id'], get('before') ?: null);
    } catch (TrelloError $e) {
        json_out(['error' => $e->getMessage()], $e->kind === 'rate_limit' ? 429 : 502);
    }
    json_out($res);
}

function page_task_link(array $m): void
{
    $u = require_login();
    csrf_check();
    require_can('tasks.link');
    $t = load_task_for_user($m[1], $u);
    try {
        task_link_set($t['card_id'], post_int('customer_id'), post_int('project_id'), $u);
        flash('success', 'Koblingen er lagret.');
    } catch (ValidationError $e) {
        flash('error', $e->getMessage());
    }
    redirect('/oppgaver/' . $t['card_id']);
}

/* ---------- delegering --------------------------------------- */

function page_task_new(): void
{
    $u = require_login();
    require_can('tasks.delegate');
    if (trello_configured() && !val('SELECT 1 FROM trello_members WHERE on_board = 1')) trello_sync(true);
    $idea = ctype_digit(get('ide')) ? row('SELECT * FROM ideas WHERE id = :id', ['id' => (int)get('ide')]) : null;
    $vals = $_SESSION['delegation_form'] ?? [];
    unset($_SESSION['delegation_form']);
    $vals += ['title' => $idea['title'] ?? '', 'description' => $idea['description'] ?? '', 'customer_id' => get('kunde'), 'project_id' => get('prosjekt'),
        'member_id' => '', 'due_date' => '', 'due_time' => '16:00', 'idea_id' => $idea['id'] ?? ''];
    $members = array_column(rows('SELECT member_id, full_name FROM trello_members WHERE on_board = 1 ORDER BY full_name'), 'full_name', 'member_id');
    $startList = cfg('TRELLO_START_LIST_ID') ? val('SELECT name FROM trello_lists WHERE list_id = :id', ['id' => cfg('TRELLO_START_LIST_ID')]) : null;
    $ready = trello_missing_config(true) === [];

    $body = page_header('Ny oppgave', 'Opprettes som ett kort i Trello' . ($startList ? ' i listen «' . e($startList) . '»' : '') . ', tildelt valgt person.')
        . trello_setup_help(true)
        . capture(function () use ($vals, $members, $ready) {
            if ($ready && !$members) echo '<div class="alert alert-warn">Fant ingen medlemmer på tavlen. Trykk «Oppdater» under Oppgaver eller sjekk Trello-tilgangen.</div>';
            if (!customers_map()) echo '<div class="alert alert-info">Legg inn minst én kunde før du delegerer. <a href="' . e(url('/kunder/ny')) . '">Ny kunde</a></div>'; ?>
<form class="card form" method="post" action="<?= e(url('/oppgaver/deleger')) ?>" data-once>
  <?= csrf_field() ?>
  <input type="hidden" name="uuid" value="<?= e(uuid4()) ?>">
  <input type="hidden" name="idea_id" value="<?= e($vals['idea_id']) ?>">
  <div class="form-grid">
    <div class="field wide"><label for="d_title">Tittel <span class="req">*</span></label><input id="d_title" name="title" required maxlength="200" value="<?= e($vals['title']) ?>"></div>
    <div class="field wide"><label for="d_desc">Beskrivelse</label><textarea id="d_desc" name="description" rows="5"><?= e($vals['description']) ?></textarea></div>
    <div class="field"><label for="d_c">Kunde <span class="req">*</span></label><select id="d_c" name="customer_id" required data-project-filter="d_p"><?= select_options(customers_map(), $vals['customer_id'], 'Velg kunde') ?></select></div>
    <div class="field"><label for="d_p">Prosjekt (valgfritt)</label><select id="d_p" name="project_id"><?= project_options($vals['project_id']) ?></select></div>
    <div class="field"><label for="d_m">Ansvarlig <span class="req">*</span></label><select id="d_m" name="member_id" required><?= select_options($members, $vals['member_id'], 'Velg person fra tavlen') ?></select></div>
    <div class="field"><label for="d_due">Frist <span class="req">*</span></label><div class="inline"><input id="d_due" name="due_date" type="date" required value="<?= e($vals['due_date']) ?>" min="<?= e(today()) ?>"><input name="due_time" type="time" value="<?= e($vals['due_time']) ?>" aria-label="Klokkeslett"></div><small class="help">Norsk tid (Europe/Oslo).</small></div>
  </div>
  <div class="form-actions"><button class="btn" type="submit"<?= $ready ? '' : ' disabled' ?> data-busy="Delegerer …">Deleger</button><a class="btn btn-ghost" href="<?= e(url('/oppgaver')) ?>">Avbryt</a></div>
</form>
<?php });
    layout('Ny oppgave', $body, ['narrow' => true]);
}

function page_task_delegate(): void
{
    $u = require_login();
    csrf_check();
    require_can('tasks.delegate');
    $in = array_map(fn($v) => is_string($v) ? trim($v) : '', $_POST);
    try {
        $d = delegate_task($u, $in);
    } catch (ValidationError $e) {
        $_SESSION['delegation_form'] = array_intersect_key($in, array_flip(['title', 'description', 'customer_id', 'project_id', 'member_id', 'due_date', 'due_time', 'idea_id']));
        foreach ($e->errors as $err) flash('error', $err);
        redirect('/oppgaver/ny');
    }
    redirect('/oppgaver/delegering/' . $d['uuid']);
}

function load_delegation(string $uuid): array
{
    require_can('tasks.delegate');
    $d = is_uuid($uuid) ? delegation_by_uuid($uuid) : null;
    if (!$d) throw new HttpError('Fant ikke delegeringen.', 404);
    return $d;
}

function page_delegation_status(array $m): void
{
    require_login();
    $d = load_delegation($m[1]);
    $member = val('SELECT full_name FROM trello_members WHERE member_id = :m', ['m' => $d['member_id']]) ?? 'Ukjent';
    $customer = $d['customer_id'] ? val('SELECT name FROM customers WHERE id = :id', ['id' => $d['customer_id']]) : null;
    $body = capture(function () use ($d, $member, $customer) { ?>
<p class="crumbs"><a href="<?= e(url('/oppgaver')) ?>">← Oppgaver</a></p>
<div class="card">
  <h1><?= e($d['title']) ?></h1>
  <dl class="meta">
    <div><dt>Kunde</dt><dd><?= e($customer ?? '–') ?></dd></div>
    <div><dt>Ansvarlig</dt><dd><?= e($member) ?></dd></div>
    <div><dt>Frist</dt><dd><?= e(tidspunkt($d['due_utc'])) ?></dd></div>
  </dl>
  <?php switch ($d['status']):
    case 'created': ?>
      <div class="alert alert-success" role="status"><strong>Kortet er opprettet i Trello.</strong>
        <?= (int)$d['member_confirmed'] ? badge('Tildelt', 'green') : badge('Tildeling ikke bekreftet', 'yellow') ?>
        <?= notification_verified_for($d['card_id']) ? badge('Varsel bekreftet', 'green') : '' ?></div>
      <?php if ($d['error']): ?><div class="alert alert-warn"><?= e($d['error']) ?></div><?php endif; ?>
      <?php if (!notification_verified_for($d['card_id'])): ?><p class="muted small">Trello sender selv varsel til personen som tildeles kortet. «Varsel bekreftet» vises bare for kort der leveringen er bekreftet i test (Innstillinger → Varseltest).</p><?php endif; ?>
      <div class="btn-row">
        <a class="btn btn-outline" href="<?= e($d['card_url']) ?>" target="_blank" rel="noopener noreferrer">Åpne i Trello <?= icon('external') ?></a>
        <a class="btn" href="<?= e(url('/oppgaver/' . $d['card_id'])) ?>">Se oppgaven</a>
        <a class="btn btn-ghost" href="<?= e(url('/oppgaver/ny')) ?>">Deleger en til</a>
      </div>
    <?php break;
    case 'pending': case 'sending': ?>
      <meta http-equiv="refresh" content="3">
      <div class="alert alert-info" role="status">Delegeringen behandles … Siden oppdateres automatisk.</div>
    <?php break;
    case 'uncertain': ?>
      <div class="alert alert-warn" role="alert"><?= e($d['error'] ?? 'Utfallet er usikkert.') ?></div>
      <form method="post" action="<?= e(url('/oppgaver/delegering/' . $d['uuid'] . '/sjekk')) ?>" data-once><?= csrf_field() ?><button class="btn" type="submit" data-busy="Sjekker …">Sjekk status</button></form>
    <?php break;
    default: ?>
      <div class="alert alert-error" role="alert"><?= e($d['error'] ?? 'Delegeringen feilet.') ?></div>
      <div class="btn-row">
        <form method="post" action="<?= e(url('/oppgaver/delegering/' . $d['uuid'] . '/prov-igjen')) ?>" data-once><?= csrf_field() ?><button class="btn" type="submit" data-busy="Prøver …">Prøv igjen</button></form>
        <a class="btn btn-ghost" href="<?= e(url('/oppgaver/ny')) ?>">Start på nytt</a>
      </div>
  <?php endswitch; ?>
</div>
<?php });
    layout('Delegering', $body, ['narrow' => true]);
}

function page_delegation_check(array $m): void
{
    require_login();
    csrf_check();
    $d = load_delegation($m[1]);
    if (in_array($d['status'], ['uncertain', 'pending', 'sending'], true)) delegation_reconcile($d);
    redirect('/oppgaver/delegering/' . $d['uuid']);
}

function page_delegation_retry(array $m): void
{
    $u = require_login();
    csrf_check();
    $d = load_delegation($m[1]);
    try { delegation_retry($d, $u); }
    catch (ValidationError $e) { flash('error', $e->getMessage()); }
    redirect('/oppgaver/delegering/' . $d['uuid']);
}
