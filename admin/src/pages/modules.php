<?php
/* ============================================================
   Generiske modulsider (liste/skjema/slett) og detaljsider for
   kunder og prosjekter, samt spesialhandlinger.
   ============================================================ */
declare(strict_types=1);

function entity_require_view(array $def): void { if ($def['view'] !== null) require_can($def['view']); }

function entity_load(array $def, int $id, array $u): array
{
    [$where, $p] = isset($def['scope']) ? $def['scope']($u) : ['1=1', []];
    $r = row('SELECT * FROM ' . ident($def['table']) . ' WHERE id = :id AND ' . $where, ['id' => $id] + $p);
    if (!$r) throw new HttpError('Fant ikke ' . $def['singular'] . '.', 404);
    return $r;
}

function page_entity_list(string $key): void
{
    $u = require_login();
    $def = entity_def($key);
    entity_require_view($def);
    $query = array_map(fn($v) => is_string($v) ? trim($v) : '', $_GET);
    $rows = entity_rows($def, $u, $query);
    $actions = can($def['create']) ? '<a class="btn" href="' . e(url('/' . $key . '/ny')) . '">' . icon('plus') . ' ' . e($def['new']) . '</a>' : '';
    if ($key === 'kunder' && can('settings.manage')) $actions = '<a class="btn btn-ghost" href="' . e(url('/kunder/import')) . '">Importer</a>' . $actions;
    $calendar = !empty($def['calendar']) && ($query['visning'] ?? '') === 'kalender';

    $body = page_header($def['title'], '', $actions)
        . (isset($def['intro']) ? '<p class="muted intro">' . e($def['intro']) . '</p>' : '')
        . ($key === 'okonomi/fakturaer' ? invoice_summary() : '')
        . (!empty($def['calendar']) ? view_toggle($key, $query) : '')
        . entity_filters_form($def, $query);
    if (isset($def['sum']) && $rows) {
        $body .= '<p class="sum-line">' . count($rows) . ' rader · Sum <strong>' . e(nok(array_sum(array_column($rows, $def['sum'])))) . '</strong></p>';
    }
    $body .= $calendar ? social_calendar($def, $u, $query) : entity_table($def, $rows, $u);
    layout($def['title'], $body);
}

function view_toggle(string $key, array $query): string
{
    $cal = ($query['visning'] ?? '') === 'kalender';
    return '<div class="seg seg-lg" role="group" aria-label="Visning"><a class="' . (!$cal ? 'on' : '') . '" href="' . e(url('/' . $key, array_merge($query, ['visning' => null]))) . '">' . icon('list') . ' Liste</a>'
        . '<a class="' . ($cal ? 'on' : '') . '" href="' . e(url('/' . $key, array_merge($query, ['visning' => 'kalender']))) . '">' . icon('calendar') . ' Kalender</a></div>';
}

function invoice_summary(): string
{
    $sum = fn(string $s) => row('SELECT COUNT(*) AS n, COALESCE(SUM(amount_ore), 0) AS a FROM invoices WHERE ' . invoice_status_sql($s)[0], invoice_status_sql($s)[1]);
    $html = '<div class="mini-kpis">';
    foreach (['apen' => 'Åpne', 'forfalt' => 'Forfalte', 'betalt' => 'Betalte'] as $s => $label) {
        $r = $sum($s);
        $html .= '<a class="mini-kpi mk-' . $s . '" href="' . e(url('/okonomi/fakturaer', ['status' => $s])) . '"><span>' . e($label) . '</span><strong>' . e(nok($r['a'])) . '</strong><small>' . (int)$r['n'] . ' fakturaer</small></a>';
    }
    return $html . '</div>';
}

function social_calendar(array $def, array $u, array $query): string
{
    $ym = preg_match('/^\d{4}-\d{2}$/', $query['maned'] ?? '') ? $query['maned'] : substr(today(), 0, 7);
    [$start, $end] = month_bounds($ym);
    [$where, $p] = entity_where($def, $u, $query);
    $posts = rows('SELECT * FROM social_posts WHERE ' . $where . ' AND planned_date >= :cs AND planned_date < :ce ORDER BY planned_date', $p + ['cs' => $start, 'ce' => $end]);
    $byDay = [];
    foreach ($posts as $post) $byDay[$post['planned_date']][] = $post;
    $first = new DateTimeImmutable($start, tz());
    $prev = $first->modify('-1 month')->format('Y-m'); $next = $first->modify('+1 month')->format('Y-m');
    $customers = customers_map();
    $html = '<div class="card cal"><div class="card-head"><a class="btn btn-sm btn-ghost" href="' . e(url('/sosiale-medier', array_merge($query, ['maned' => $prev]))) . '" aria-label="Forrige måned">←</a>'
        . '<h2>' . e(ucfirst(MANEDER[(int)$first->format('n') - 1]) . ' ' . $first->format('Y')) . '</h2>'
        . '<a class="btn btn-sm btn-ghost" href="' . e(url('/sosiale-medier', array_merge($query, ['maned' => $next]))) . '" aria-label="Neste måned">→</a></div>'
        . '<div class="cal-grid"><div class="cal-dow">Man</div><div class="cal-dow">Tir</div><div class="cal-dow">Ons</div><div class="cal-dow">Tor</div><div class="cal-dow">Fre</div><div class="cal-dow">Lør</div><div class="cal-dow">Søn</div>';
    $offset = (int)$first->format('N') - 1;
    for ($i = 0; $i < $offset; $i++) $html .= '<div class="cal-day out" aria-hidden="true"></div>';
    $days = (int)$first->format('t');
    for ($d = 1; $d <= $days; $d++) {
        $date = $first->format('Y-m-') . str_pad((string)$d, 2, '0', STR_PAD_LEFT);
        $html .= '<div class="cal-day' . ($date === today() ? ' today' : '') . '"><span class="cal-num">' . $d . '</span>';
        foreach ($byDay[$date] ?? [] as $post) {
            $html .= '<a class="cal-item st-' . e($post['status']) . '" href="' . e(url('/sosiale-medier/' . $post['id'] . '/rediger')) . '" title="' . e(SOCIAL_STATUS[$post['status']] ?? '') . '">'
                . '<strong>' . e($post['channel']) . '</strong> ' . e($customers[$post['customer_id']] ?? '') . '<span>' . e(mb_strimwidth($post['content'], 0, 40, '…')) . '</span></a>';
        }
        $html .= '</div>';
    }
    $html .= '</div><div class="legend">';
    foreach (SOCIAL_STATUS as $k => $label) $html .= '<span><i class="sw st-' . e($k) . '"></i>' . e($label) . '</span>';
    return $html . '</div></div>';
}

function page_entity_form(string $key, ?array $m = null): void
{
    $u = require_login();
    $def = entity_def($key);
    $row = null;
    if ($m) {
        $row = entity_load($def, (int)$m[1], $u);
        if (!entity_can_edit_row($def, $row, $u)) throw new HttpError(isset($def['locked_reason']) && ($w = $def['locked_reason']($row)) ? $w : 'Du har ikke tilgang til å endre dette.', 403);
    } else {
        require_can($def['create']);
    }
    $errors = [];
    $vals = entity_form_values($def, $row);
    if (!$row) foreach ($def['fields'] as $name => $f) if (get($name) !== '' && in_array($f['type'], ['customer', 'project', 'user', 'select'], true)) $vals[$name] = get($name);
    if (is_post()) {
        csrf_check();
        [$data, $members, $errors] = entity_parse($def, $_POST, $row);
        if (!$errors) {
            $id = entity_save($def, $data, $members, $row, $u);
            flash('success', ucfirst($def['singular']) . ' er lagret.');
            redirect(!empty($def['detail']) ? '/' . $key . '/' . $id : '/' . $key);
        }
        foreach ($def['fields'] as $name => $f) {
            $vals[$name] = $f['type'] === 'members' ? array_map('intval', (array)($_POST[$name] ?? [])) : (is_string($_POST[$name] ?? null) ? $_POST[$name] : '');
        }
    }
    $title = $row ? 'Rediger ' . $def['singular'] : $def['new'];
    $action = url('/' . $key . ($row ? '/' . $row['id'] . '/rediger' : '/ny'));
    layout($title, page_header($title) . entity_form($def, $vals, $errors, $action, $row), ['narrow' => true]);
}

function page_entity_delete(string $key, array $m): void
{
    $u = require_login();
    csrf_check();
    $def = entity_def($key);
    $row = entity_load($def, (int)$m[1], $u);
    if (!entity_can_edit_row($def, $row, $u)) throw new HttpError('Du har ikke tilgang til å slette dette.', 403);
    if (isset($def['can_delete']) && ($why = $def['can_delete']($row))) { flash('error', $why); redirect('/' . $key . '/' . $row['id'] . '/rediger'); }
    tx(function () use ($def, $row) {
        q('DELETE FROM ' . ident($def['table']) . ' WHERE id = :id', ['id' => $row['id']]);
        audit(($def['audit'] ?? $def['table']) . '.delete', $def['table'], $row['id'], ['slettet' => $row]);
    });
    flash('success', ucfirst($def['singular']) . ' er slettet.');
    redirect('/' . $key);
}

/* ---------- kundedetaljer ------------------------------------ */

function page_customer_detail(array $m): void
{
    $u = require_login();
    require_can('customers.view');
    $def = entity_def('kunder');
    $c = entity_load($def, (int)$m[1], $u);
    $maps = lookup_maps();
    $projects = rows('SELECT * FROM projects WHERE customer_id = :id ORDER BY ' . entity_def('prosjekter')['order'], ['id' => $c['id']]);
    $tasks = tasks_query(['kunde' => (string)$c['id']], $u);
    $posts = can('social.view') ? rows('SELECT * FROM social_posts WHERE customer_id = :id ORDER BY planned_date IS NULL, planned_date DESC LIMIT 20', ['id' => $c['id']]) : [];
    $finance = can('finance.view');
    $lead = row('SELECT id FROM leads WHERE customer_id = :id', ['id' => $c['id']]);

    $actions = can('customers.edit') ? '<a class="btn btn-ghost" href="' . e(url('/kunder/' . $c['id'] . '/rediger')) . '">Rediger</a>' : '';
    if (can('tasks.delegate')) $actions .= '<a class="btn" href="' . e(url('/oppgaver/ny', ['kunde' => $c['id']])) . '">' . icon('plus') . ' Ny oppgave</a>';

    $body = '<p class="crumbs"><a href="' . e(url('/kunder')) . '">← Kunder</a></p>' . page_header($c['name'], status_dot($c['status']), $actions)
        . capture(function () use ($c, $maps, $projects, $tasks, $posts, $finance, $lead) { ?>
<div class="grid-2">
  <section class="card">
    <h2>Kontakt</h2>
    <dl class="meta">
      <div><dt>Kontaktperson</dt><dd><?= e($c['contact_person'] ?: '–') ?></dd></div>
      <div><dt>E-post</dt><dd><?= $c['email'] ? '<a href="mailto:' . e($c['email']) . '">' . e($c['email']) . '</a>' : '–' ?></dd></div>
      <div><dt>Telefon</dt><dd><?= $c['phone'] ? '<a href="tel:' . e(preg_replace('/[^\d+]/', '', $c['phone'])) . '">' . e($c['phone']) . '</a>' : '–' ?></dd></div>
      <div><dt>Kundeansvarlig</dt><dd><?= e($maps['user'][$c['account_manager_id']] ?? '–') ?></dd></div>
      <div><dt>Tjenester</dt><dd><?= $c['services'] ? nl2br(e($c['services'])) : '–' ?></dd></div>
      <?php if ($lead): ?><div><dt>Kilde</dt><dd>Vunnet lead</dd></div><?php endif; ?>
    </dl>
  </section>
  <section class="card">
    <h2>Notater</h2>
    <div class="prose"><?= $c['notes'] ? nl2br(e($c['notes'])) : '<span class="muted">Ingen notater.</span>' ?></div>
  </section>
</div>

<section class="card">
  <div class="card-head"><h2>Prosjekter</h2><?php if (can('projects.edit')): ?><a class="btn btn-sm btn-ghost" href="<?= e(url('/prosjekter/ny', ['customer_id' => $c['id']])) ?>">Nytt prosjekt</a><?php endif; ?></div>
  <?= entity_table(entity_def('prosjekter'), $projects, current_user(), false) ?>
</section>

<section class="card">
  <div class="card-head"><h2>Oppgaver</h2></div>
  <?= tasks_table($tasks, true) ?>
</section>

<?php if (can('social.view')): ?>
<section class="card">
  <div class="card-head"><h2>Planlagte innlegg</h2><?php if (can('social.edit')): ?><a class="btn btn-sm btn-ghost" href="<?= e(url('/sosiale-medier/ny', ['customer_id' => $c['id']])) ?>">Planlegg innlegg</a><?php endif; ?></div>
  <?= entity_table(entity_def('sosiale-medier'), $posts, current_user(), false) ?>
</section>
<?php endif; ?>

<?php if ($finance):
    $inv = rows('SELECT * FROM invoices WHERE customer_id = :id ORDER BY issued_date DESC LIMIT 50', ['id' => $c['id']]);
    $paid = (int)val('SELECT COALESCE(SUM(amount_ore), 0) FROM income WHERE customer_id = :id', ['id' => $c['id']]);
    $open = array_sum(array_map('invoice_outstanding', $inv)); ?>
<section class="card">
  <div class="card-head"><h2>Fakturaer</h2><span class="muted small">Registrert inntekt totalt <?= e(nok($paid)) ?> · Utestående <?= e(nok($open)) ?></span></div>
  <?= entity_table(entity_def('okonomi/fakturaer'), $inv, current_user(), false) ?>
</section>
<?php endif;
    });
    layout($c['name'], $body);
}

function page_project_detail(array $m): void
{
    $u = require_login();
    $def = entity_def('prosjekter');
    $p = entity_load($def, (int)$m[1], $u);
    $maps = lookup_maps();
    $members = array_column(rows('SELECT u.name FROM project_members pm JOIN users u ON u.id = pm.user_id WHERE pm.project_id = :p ORDER BY u.name', ['p' => $p['id']]), 'name');
    $tasks = tasks_query(['prosjekt' => (string)$p['id']], $u);
    $actions = can('projects.edit') ? '<a class="btn btn-ghost" href="' . e(url('/prosjekter/' . $p['id'] . '/rediger')) . '">Rediger</a>' : '';
    if (can('tasks.delegate') && $p['customer_id']) $actions .= '<a class="btn" href="' . e(url('/oppgaver/ny', ['kunde' => $p['customer_id'], 'prosjekt' => $p['id']])) . '">' . icon('plus') . ' Ny oppgave</a>';
    $body = '<p class="crumbs"><a href="' . e(url('/prosjekter')) . '">← Prosjekter</a></p>'
        . page_header($p['name'], e(PROJECT_STATUS[$p['status']] ?? $p['status']), $actions)
        . capture(function () use ($p, $maps, $members, $tasks) { ?>
<section class="card">
  <dl class="meta cols">
    <div><dt>Kunde</dt><dd><?= $p['customer_id'] ? (can('customers.view') ? '<a href="' . e(url('/kunder/' . $p['customer_id'])) . '">' . e($maps['customer'][$p['customer_id']] ?? '–') . '</a>' : e($maps['customer'][$p['customer_id']] ?? '–')) : '–' ?></dd></div>
    <div><dt>Prosjektleder</dt><dd><?= e($maps['user'][$p['manager_id']] ?? '–') ?></dd></div>
    <div><dt>Startdato</dt><dd><?= e(dato($p['start_date'])) ?></dd></div>
    <div><dt>Frist</dt><dd><?= e(dato($p['due_date'])) ?></dd></div>
    <div><dt>Deltakere</dt><dd><?= $members ? e(implode(', ', $members)) : '–' ?></dd></div>
  </dl>
  <?php if ($p['description']): ?><div class="prose"><?= nl2br(e($p['description'])) ?></div><?php endif; ?>
</section>
<section class="card"><div class="card-head"><h2>Tilknyttede oppgaver</h2></div><?= tasks_table($tasks, true) ?></section>
<?php });
    layout($p['name'], $body);
}

/* ---------- spesialhandlinger -------------------------------- */

function page_customer_import(): void
{
    $u = require_login();
    require_can('settings.manage');
    $report = null;
    if (is_post()) {
        csrf_check();
        $file = $_FILES['csv'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > 2_000_000) {
            flash('error', 'Velg en CSV-fil (maks 2 MB).');
            redirect('/kunder/import');
        }
        try { $report = import_customers_csv((string)file_get_contents($file['tmp_name']), $u); }
        catch (ValidationError $e) { flash('error', $e->getMessage()); redirect('/kunder/import'); }
    }
    layout('Importer kunder', page_header('Importer kunder', 'Fra tidligere oversikt (CSV)') . capture(function () use ($report) { ?>
<?php if ($report): ?>
<div class="alert alert-success" role="status"><?= (int)$report['created'] ?> nye og <?= (int)$report['updated'] ?> oppdaterte kunder.</div>
<?php if ($report['warnings']): ?><div class="alert alert-warn"><ul><?php foreach ($report['warnings'] as $w): ?><li><?= e($w) ?></li><?php endforeach; ?></ul></div><?php endif; ?>
<?php endif; ?>
<form class="card form" method="post" enctype="multipart/form-data" action="<?= e(url('/kunder/import')) ?>" data-once>
  <?= csrf_field() ?>
  <p>Første rad må være overskrifter. Gjenkjente kolonner: <code>navn</code>, <code>status</code>, <code>kontaktperson</code>, <code>e-post</code>, <code>telefon</code>, <code>tjenester</code>, <code>notater</code>. Skilletegn <code>;</code> eller <code>,</code>.</p>
  <ul class="muted small">
    <li>«I porteføljen» importeres som <strong>Aktiv</strong>.</li>
    <li>«Til avklaring» beholdes (f.eks. Plaza Event så lenge statusen er uavklart).</li>
    <li>Kunder med samme navn oppdateres i stedet for å dupliseres.</li>
  </ul>
  <div class="field"><label for="csv">CSV-fil</label><input id="csv" type="file" name="csv" accept=".csv,text/csv" required></div>
  <button class="btn" type="submit">Importer</button>
</form>
<?php }), ['narrow' => true]);
}

function page_lead_convert(array $m): void
{
    $u = require_login();
    csrf_check();
    require_can('leads.edit');
    require_can('customers.edit');
    $cid = lead_convert((int)$m[1], $u);
    flash('success', 'Leadet er markert som vunnet og koblet til kunden.');
    redirect('/kunder/' . $cid);
}

function page_idea_to_project(array $m): void
{
    $u = require_login();
    csrf_check();
    require_can('projects.edit');
    $pid = idea_to_project((int)$m[1], null, $u);
    flash('success', 'Prosjektet er opprettet fra ideen. Velg kunde og prosjektleder.');
    redirect('/prosjekter/' . $pid . '/rediger');
}

function page_invoice_payment(array $m): void
{
    $u = require_login();
    csrf_check();
    require_can('finance.edit');
    $date = post('paid_date');
    try {
        invoice_set_paid((int)$m[1], $date === '' ? null : $date, $u);
        flash('success', $date === '' ? 'Betalingen er angret og den koblede inntekten fjernet.' : 'Fakturaen er markert som betalt, og inntekten er registrert.');
    } catch (ValidationError $e) {
        flash('error', $e->getMessage());
    }
    redirect('/okonomi/fakturaer');
}
