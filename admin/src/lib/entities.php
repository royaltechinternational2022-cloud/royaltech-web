<?php
/* ============================================================
   Moduldefinisjoner og generisk liste/skjema/lagring.
   Hver modul beskriver felt, filtre, tilgang og regler; selve
   listene og skjemaene bygges likt for alle.
   ============================================================ */
declare(strict_types=1);

function entity_defs(): array
{
    static $defs = null;
    if ($defs !== null) return $defs;
    $statusSelect = fn(array $o, string $all) => ['col' => 'status', 'options' => $o, 'label' => $all];
    return $defs = [
        'kunder' => [
            'table' => 'customers', 'title' => 'Kunder', 'singular' => 'kunde', 'new' => 'Ny kunde',
            'view' => 'customers.view', 'create' => 'customers.edit', 'edit' => 'customers.edit', 'detail' => true,
            'fields' => [
                'name' => ['label' => 'Navn', 'type' => 'text', 'required' => true, 'max' => 190],
                'status' => ['label' => 'Status', 'type' => 'select', 'options' => CUSTOMER_STATUS, 'required' => true, 'default' => 'aktiv'],
                'contact_person' => ['label' => 'Kontaktperson', 'type' => 'text', 'max' => 190],
                'email' => ['label' => 'E-post', 'type' => 'email', 'max' => 190],
                'phone' => ['label' => 'Telefon', 'type' => 'tel', 'max' => 60],
                'services' => ['label' => 'Tjenester', 'type' => 'textarea', 'help' => 'F.eks. nettside, SEO, sosiale medier.'],
                'account_manager_id' => ['label' => 'Kundeansvarlig', 'type' => 'user'],
                'notes' => ['label' => 'Notater', 'type' => 'textarea'],
            ],
            'columns' => ['name', 'status', 'contact_person', 'account_manager_id'],
            'filters' => ['q' => ['name', 'contact_person', 'email', 'services'], 'status' => $statusSelect(CUSTOMER_STATUS, 'Alle statuser')],
            'order' => 'name ASC',
            'can_delete' => function (array $r): ?string {
                if (val('SELECT 1 FROM invoices WHERE customer_id = :id', ['id' => $r['id']])) return 'Kunden har fakturaer og kan ikke slettes. Sett status til «Avsluttet» i stedet.';
                return null;
            },
        ],
        'prosjekter' => [
            'table' => 'projects', 'title' => 'Prosjekter', 'singular' => 'prosjekt', 'new' => 'Nytt prosjekt',
            'view' => null, 'create' => 'projects.edit', 'edit' => 'projects.edit', 'detail' => true,
            'fields' => [
                'name' => ['label' => 'Prosjektnavn', 'type' => 'text', 'required' => true, 'max' => 190],
                'customer_id' => ['label' => 'Kunde', 'type' => 'customer'],
                'manager_id' => ['label' => 'Prosjektleder', 'type' => 'user'],
                'members' => ['label' => 'Deltakere', 'type' => 'members', 'help' => 'Medarbeidere som deltar ser prosjektet.'],
                'start_date' => ['label' => 'Startdato', 'type' => 'date'],
                'due_date' => ['label' => 'Frist', 'type' => 'date'],
                'status' => ['label' => 'Status', 'type' => 'select', 'options' => PROJECT_STATUS, 'required' => true, 'default' => 'planlagt'],
                'description' => ['label' => 'Beskrivelse', 'type' => 'textarea'],
            ],
            'columns' => ['name', 'customer_id', 'manager_id', 'due_date', 'status'],
            'filters' => ['q' => ['name'], 'kunde' => 'customer_id', 'status' => $statusSelect(PROJECT_STATUS, 'Alle statuser')],
            'order' => "CASE status WHEN 'pagar' THEN 0 WHEN 'planlagt' THEN 1 WHEN 'pause' THEN 2 ELSE 3 END, due_date IS NULL, due_date ASC",
            'scope' => function (array $u): array {
                if (can('projects.view_all', $u)) return ['1=1', []];
                return ['(manager_id = :su OR id IN (SELECT project_id FROM project_members WHERE user_id = :su2))', ['su' => (int)$u['id'], 'su2' => (int)$u['id']]];
            },
            'validate' => function (array $d): array {
                return ($d['start_date'] && $d['due_date'] && $d['due_date'] < $d['start_date']) ? ['Frist kan ikke være før startdato.'] : [];
            },
        ],
        'sosiale-medier' => [
            'table' => 'social_posts', 'title' => 'Sosiale medier', 'singular' => 'innlegg', 'new' => 'Planlegg innlegg',
            'view' => 'social.view', 'create' => 'social.edit', 'edit' => 'social.edit', 'calendar' => 'planned_date',
            'fields' => [
                'customer_id' => ['label' => 'Kunde', 'type' => 'customer'],
                'channel' => ['label' => 'Kanal', 'type' => 'select', 'options' => SOCIAL_CHANNELS, 'required' => true],
                'content' => ['label' => 'Innhold', 'type' => 'textarea', 'required' => true],
                'responsible_id' => ['label' => 'Ansvarlig', 'type' => 'user'],
                'planned_date' => ['label' => 'Planlagt dato', 'type' => 'date'],
                'status' => ['label' => 'Status', 'type' => 'select', 'options' => SOCIAL_STATUS, 'required' => true, 'default' => 'planlagt'],
                'published_url' => ['label' => 'Publisert lenke', 'type' => 'url', 'max' => 500],
            ],
            'columns' => ['planned_date', 'customer_id', 'channel', 'content', 'responsible_id', 'status', 'published_url'],
            'filters' => ['q' => ['content'], 'kunde' => 'customer_id', 'kanal' => ['col' => 'channel', 'options' => SOCIAL_CHANNELS, 'label' => 'Alle kanaler'],
                'status' => $statusSelect(SOCIAL_STATUS, 'Alle statuser')],
            'order' => 'planned_date IS NULL, planned_date ASC',
            'validate' => fn(array $d) => ($d['status'] === 'publisert' && !$d['published_url']) ? ['Legg inn lenken til det publiserte innlegget.'] : [],
        ],
        'leads' => [
            'table' => 'leads', 'title' => 'Leads', 'singular' => 'lead', 'new' => 'Nytt lead',
            'view' => 'leads.view', 'create' => 'leads.edit', 'edit' => 'leads.edit',
            'fields' => [
                'company' => ['label' => 'Bedrift', 'type' => 'text', 'required' => true, 'max' => 190],
                'contact_person' => ['label' => 'Kontaktperson', 'type' => 'text', 'max' => 190],
                'email' => ['label' => 'E-post', 'type' => 'email', 'max' => 190],
                'phone' => ['label' => 'Telefon', 'type' => 'tel', 'max' => 60],
                'source' => ['label' => 'Kilde', 'type' => 'text', 'max' => 80, 'suggest' => ['Nettside', 'Henvisning', 'Sosiale medier', 'Telefon', 'E-post', 'Messe']],
                'responsible_id' => ['label' => 'Ansvarlig', 'type' => 'user'],
                'next_followup' => ['label' => 'Neste oppfølging', 'type' => 'date'],
                'status' => ['label' => 'Status', 'type' => 'select', 'options' => LEAD_STATUS, 'required' => true, 'default' => 'ny'],
                'notes' => ['label' => 'Notater', 'type' => 'textarea'],
            ],
            'columns' => ['company', 'contact_person', 'source', 'responsible_id', 'next_followup', 'status'],
            'filters' => ['q' => ['company', 'contact_person', 'email'], 'status' => $statusSelect(LEAD_STATUS, 'Alle statuser'), 'ansvarlig' => 'responsible_id'],
            'order' => "CASE status WHEN 'vunnet' THEN 2 WHEN 'tapt' THEN 3 ELSE 0 END, next_followup IS NULL, next_followup ASC",
            'after_save' => function (int $id, array $d, ?array $before, array $u): void {
                if ($d['status'] === 'vunnet') {
                    $cid = lead_convert($id, $u);
                    flash('success', 'Leadet er vunnet og koblet til kunden «' . val('SELECT name FROM customers WHERE id = :id', ['id' => $cid]) . '».');
                }
            },
            'row_actions' => function (array $r): string {
                if ($r['customer_id']) return '<a class="btn btn-sm btn-ghost" href="' . e(url('/kunder/' . $r['customer_id'])) . '">Se kunde</a>';
                if (!can('leads.edit') || !can('customers.edit') || $r['status'] === 'tapt') return '';
                return '<form method="post" action="' . e(url('/leads/' . $r['id'] . '/konverter')) . '">' . csrf_field()
                    . '<button class="btn btn-sm" type="submit">Gjør til kunde</button></form>';
            },
        ],
        'ideer' => [
            'table' => 'ideas', 'title' => 'Ideer', 'singular' => 'idé', 'new' => 'Ny idé',
            'view' => 'ideas.view', 'create' => 'ideas.view', 'edit' => 'ideas.view',
            'fields' => [
                'title' => ['label' => 'Tittel', 'type' => 'text', 'required' => true, 'max' => 190],
                'description' => ['label' => 'Beskrivelse', 'type' => 'textarea'],
                'category' => ['label' => 'Kategori', 'type' => 'select', 'options' => IDEA_CATEGORIES],
                'responsible_id' => ['label' => 'Ansvarlig', 'type' => 'user'],
                'status' => ['label' => 'Status', 'type' => 'select', 'options' => IDEA_STATUS, 'required' => true, 'default' => 'ny'],
            ],
            'columns' => ['title', 'category', 'responsible_id', 'status'],
            'filters' => ['q' => ['title', 'description'], 'kategori' => ['col' => 'category', 'options' => IDEA_CATEGORIES, 'label' => 'Alle kategorier'],
                'status' => $statusSelect(IDEA_STATUS, 'Alle statuser')],
            'order' => "CASE status WHEN 'gjennomfort' THEN 2 WHEN 'forkastet' THEN 3 ELSE 0 END, created_at DESC",
            'can_edit_row' => fn(array $r, array $u) => can('ideas.edit_all', $u) || (int)$r['created_by'] === (int)$u['id'],
            'row_actions' => function (array $r): string {
                $out = '';
                if ($r['card_id']) $out .= '<a class="btn btn-sm btn-ghost" href="' . e(url('/oppgaver/' . $r['card_id'])) . '">Se oppgave</a>';
                elseif (can('tasks.delegate')) $out .= '<a class="btn btn-sm btn-ghost" href="' . e(url('/oppgaver/ny', ['ide' => $r['id']])) . '">Lag oppgave</a>';
                if ($r['project_id']) $out .= '<a class="btn btn-sm btn-ghost" href="' . e(url('/prosjekter/' . $r['project_id'])) . '">Se prosjekt</a>';
                elseif (can('projects.edit')) $out .= '<form method="post" action="' . e(url('/ideer/' . $r['id'] . '/til-prosjekt')) . '">' . csrf_field() . '<button class="btn btn-sm btn-ghost" type="submit">Lag prosjekt</button></form>';
                return $out;
            },
        ],
        'okonomi/inntekter' => [
            'table' => 'income', 'title' => 'Inntekter', 'singular' => 'inntekt', 'new' => 'Registrer inntekt', 'audit' => 'income',
            'view' => 'finance.view', 'create' => 'finance.edit', 'edit' => 'finance.edit', 'sum' => 'amount_ore',
            'intro' => 'Regel: inntekt registreres når betalingen er mottatt. Når en faktura markeres som betalt, opprettes inntekten automatisk og kobles til fakturaen, så beløpet bare telles én gang.',
            'fields' => [
                'amount_ore' => ['label' => 'Beløp (kr)', 'type' => 'money', 'required' => true],
                'date' => ['label' => 'Dato', 'type' => 'date', 'required' => true, 'default' => 'today'],
                'customer_id' => ['label' => 'Kunde', 'type' => 'customer'],
                'category' => ['label' => 'Kategori', 'type' => 'select', 'options' => INCOME_CATEGORIES, 'required' => true],
                'description' => ['label' => 'Beskrivelse', 'type' => 'textarea'],
                'invoice_ref' => ['label' => 'Fakturareferanse', 'type' => 'text', 'max' => 60, 'help' => 'Kun for fakturaer som ikke er registrert under Fakturaer.'],
            ],
            'columns' => ['date', 'amount_ore', 'customer_id', 'category', 'description', 'invoice_ref'],
            'filters' => ['periode' => 'date', 'kunde' => 'customer_id', 'kategori' => ['col' => 'category', 'options' => INCOME_CATEGORIES, 'label' => 'Alle kategorier']],
            'order' => 'date DESC, id DESC',
            'can_edit_row' => fn(array $r, array $u) => can('finance.edit', $u) && !$r['invoice_id'],
            'locked_reason' => fn(array $r) => $r['invoice_id'] ? 'Koblet til faktura – endres via fakturaen.' : null,
            'validate' => function (array $d): array {
                $e = [];
                if ($d['amount_ore'] !== null && $d['amount_ore'] <= 0) $e[] = 'Beløpet må være større enn 0.';
                if ($d['invoice_ref'] && val('SELECT 1 FROM invoices WHERE number = :n', ['n' => $d['invoice_ref']])) {
                    $e[] = 'Faktura ' . $d['invoice_ref'] . ' finnes under Fakturaer. Marker fakturaen som betalt i stedet, så telles beløpet bare én gang.';
                }
                return $e;
            },
        ],
        'okonomi/utgifter' => [
            'table' => 'expenses', 'title' => 'Utgifter', 'singular' => 'utgift', 'new' => 'Registrer utgift', 'audit' => 'expense',
            'view' => 'finance.view', 'create' => 'finance.edit', 'edit' => 'finance.edit', 'sum' => 'amount_ore',
            'fields' => [
                'amount_ore' => ['label' => 'Beløp (kr)', 'type' => 'money', 'required' => true],
                'date' => ['label' => 'Dato', 'type' => 'date', 'required' => true, 'default' => 'today'],
                'category' => ['label' => 'Kategori', 'type' => 'select', 'options' => EXPENSE_CATEGORIES, 'required' => true],
                'supplier' => ['label' => 'Leverandør', 'type' => 'text', 'max' => 190],
                'description' => ['label' => 'Beskrivelse', 'type' => 'textarea'],
                'customer_id' => ['label' => 'Kunde (valgfritt)', 'type' => 'customer'],
                'project_id' => ['label' => 'Prosjekt (valgfritt)', 'type' => 'project'],
            ],
            'columns' => ['date', 'amount_ore', 'category', 'supplier', 'description', 'customer_id'],
            'filters' => ['periode' => 'date', 'kunde' => 'customer_id', 'kategori' => ['col' => 'category', 'options' => EXPENSE_CATEGORIES, 'label' => 'Alle kategorier'], 'q' => ['supplier', 'description']],
            'order' => 'date DESC, id DESC',
            'validate' => fn(array $d) => ($d['amount_ore'] !== null && $d['amount_ore'] <= 0) ? ['Beløpet må være større enn 0.'] : [],
        ],
        'okonomi/fakturaer' => [
            'table' => 'invoices', 'title' => 'Fakturaer', 'singular' => 'faktura', 'new' => 'Ny faktura', 'audit' => 'invoice',
            'view' => 'finance.view', 'create' => 'finance.edit', 'edit' => 'finance.edit', 'sum' => 'amount_ore',
            'fields' => [
                'number' => ['label' => 'Fakturanummer', 'type' => 'text', 'required' => true, 'max' => 50],
                'company' => ['label' => 'Fakturerende selskap', 'type' => 'select', 'options' => COMPANIES, 'required' => true, 'default' => 'royaltech'],
                'customer_id' => ['label' => 'Kunde', 'type' => 'customer', 'required' => true],
                'amount_ore' => ['label' => 'Beløp (kr)', 'type' => 'money', 'required' => true],
                'issued_date' => ['label' => 'Utstedelsesdato', 'type' => 'date', 'required' => true, 'default' => 'today'],
                'due_date' => ['label' => 'Forfallsdato', 'type' => 'date', 'required' => true],
                'paid_date' => ['label' => 'Betalingsdato', 'type' => 'date', 'help' => 'Fyll inn når betalingen er mottatt. Da registreres inntekten automatisk.'],
                'description' => ['label' => 'Beskrivelse', 'type' => 'textarea'],
            ],
            'columns' => ['number', 'company', 'customer_id', 'amount_ore', 'issued_date', 'due_date', '_status', 'paid_date'],
            'filters' => ['q' => ['number', 'description'], 'kunde' => 'customer_id', 'selskap' => ['col' => 'company', 'options' => COMPANIES, 'label' => 'Begge selskaper'],
                'status' => ['computed' => true, 'options' => INVOICE_STATUS, 'label' => 'Alle statuser'], 'periode' => 'issued_date'],
            'order' => 'paid_date IS NOT NULL, due_date ASC',
            'validate' => function (array $d, ?array $before): array {
                $e = [];
                if ($d['amount_ore'] !== null && $d['amount_ore'] <= 0) $e[] = 'Beløpet må være større enn 0.';
                if ($d['due_date'] && $d['issued_date'] && $d['due_date'] < $d['issued_date']) $e[] = 'Forfallsdato kan ikke være før utstedelsesdato.';
                $dup = val('SELECT id FROM invoices WHERE company = :c AND number = :n', ['c' => $d['company'], 'n' => $d['number']]);
                if ($dup && (!$before || (int)$dup !== (int)$before['id'])) $e[] = 'Fakturanummeret er allerede brukt for dette selskapet.';
                return $e;
            },
            'after_save' => function (int $id, array $d, ?array $before, array $u): void {
                invoice_sync_income(row('SELECT * FROM invoices WHERE id = :id', ['id' => $id]), $u);
            },
            'row_actions' => function (array $r): string {
                if (!can('finance.edit')) return '';
                if ($r['paid_date']) {
                    return '<form method="post" action="' . e(url('/okonomi/fakturaer/' . $r['id'] . '/betaling')) . '" data-confirm="Angre betalingen? Den koblede inntekten fjernes.">' . csrf_field()
                        . '<input type="hidden" name="paid_date" value=""><button class="btn btn-sm btn-ghost" type="submit">Angre betaling</button></form>';
                }
                return '<form class="inline-form" method="post" action="' . e(url('/okonomi/fakturaer/' . $r['id'] . '/betaling')) . '">' . csrf_field()
                    . '<input type="date" name="paid_date" value="' . e(today()) . '" aria-label="Betalingsdato" required><button class="btn btn-sm" type="submit">Marker betalt</button></form>';
            },
        ],
    ];
}

function entity_def(string $key): array
{
    $d = entity_defs()[$key] ?? null;
    if (!$d) throw new HttpError('Fant ikke siden.', 404);
    return $d + ['key' => $key];
}

/* ---------- visning av verdier ------------------------------- */

function lookup_maps(): array
{
    static $m = null;
    if ($m !== null && empty($GLOBALS['__maps_reset'])) return $m;
    unset($GLOBALS['__maps_reset']);
    return $m = ['user' => users_map(), 'customer' => customers_map(), 'project' => projects_map()];
}

function field_display(array $def, string $name, array $row): string
{
    if ($name === '_status') return invoice_badge($row);
    $f = $def['fields'][$name];
    $v = $row[$name] ?? null;
    if ($v === null || $v === '') return '<span class="muted">–</span>';
    $maps = lookup_maps();
    return match ($f['type']) {
        'money' => '<span class="num">' . e(nok($v)) . '</span>',
        'date' => e(dato((string)$v)),
        'select' => $name === 'status' && $def['table'] === 'customers' ? status_dot((string)$v) : e($f['options'][$v] ?? $v),
        'user', 'customer', 'project' => ($f['type'] === 'customer' && can('customers.view'))
            ? '<a href="' . e(url('/kunder/' . $v)) . '">' . e($maps['customer'][$v] ?? '–') . '</a>'
            : e($maps[$f['type']][$v] ?? '–'),
        'url' => '<a href="' . e($v) . '" target="_blank" rel="noopener noreferrer">Åpne ' . icon('external', 'ic ic-sm') . '</a>',
        'email' => '<a href="mailto:' . e($v) . '">' . e($v) . '</a>',
        'tel' => '<a href="tel:' . e(preg_replace('/[^\d+]/', '', (string)$v)) . '">' . e($v) . '</a>',
        'textarea' => e(mb_strimwidth((string)$v, 0, 90, '…')),
        default => e($v),
    };
}

function column_label(array $def, string $name): string
{
    return $name === '_status' ? 'Status' : preg_replace('/ \((kr|valgfritt)\)$/', '', $def['fields'][$name]['label']);
}

/* ---------- liste ------------------------------------------- */

function entity_where(array $def, array $user, array $query): array
{
    $where = [];
    $p = [];
    if (isset($def['scope'])) { [$s, $sp] = $def['scope']($user); $where[] = $s; $p += $sp; }
    foreach ($def['filters'] ?? [] as $key => $spec) {
        $v = (string)($query[$key] ?? '');
        if ($key === 'periode') {
            $from = (string)($query['fra'] ?? ''); $to = (string)($query['til'] ?? '');
            if (valid_date($from)) { $where[] = ident($spec) . ' >= :f_fra'; $p['f_fra'] = $from; }
            if (valid_date($to)) { $where[] = ident($spec) . ' <= :f_til'; $p['f_til'] = $to; }
            continue;
        }
        if ($v === '') continue;
        if ($key === 'q') {
            $ors = [];
            foreach ($spec as $i => $col) { $ors[] = ident($col) . ' LIKE :f_q' . $i; $p['f_q' . $i] = '%' . $v . '%'; }
            $where[] = '(' . implode(' OR ', $ors) . ')';
        } elseif ($key === 'kunde' || $key === 'ansvarlig') {
            if (ctype_digit($v)) { $where[] = ident($spec) . ' = :f_' . $key; $p['f_' . $key] = (int)$v; }
        } elseif (!empty($spec['computed'])) {
            [$s, $sp] = invoice_status_sql($v); $where[] = $s; $p += $sp;
        } elseif (isset($spec['options'][$v])) {
            $where[] = ident($spec['col']) . ' = :f_' . $key; $p['f_' . $key] = $v;
        }
    }
    return [$where ? implode(' AND ', $where) : '1=1', $p];
}

function entity_filters_form(array $def, array $query): string
{
    if (empty($def['filters'])) return '';
    $html = '<form class="filters" method="get" role="search">';
    $maps = lookup_maps();
    foreach ($def['filters'] as $key => $spec) {
        $v = (string)($query[$key] ?? '');
        if ($key === 'q') $html .= '<label class="f-grow"><span class="sr-only">Søk</span><input type="search" name="q" value="' . e($v) . '" placeholder="Søk …"></label>';
        elseif ($key === 'kunde') $html .= '<label><span class="sr-only">Kunde</span><select name="kunde">' . select_options($maps['customer'], $v, 'Alle kunder') . '</select></label>';
        elseif ($key === 'ansvarlig') $html .= '<label><span class="sr-only">Ansvarlig</span><select name="ansvarlig">' . select_options($maps['user'], $v, 'Alle ansvarlige') . '</select></label>';
        elseif ($key === 'periode') {
            $html .= '<label class="f-date"><span>Fra</span><input type="date" name="fra" value="' . e($query['fra'] ?? '') . '"></label>'
                . '<label class="f-date"><span>Til</span><input type="date" name="til" value="' . e($query['til'] ?? '') . '"></label>';
        } else $html .= '<label><span class="sr-only">' . e($spec['label']) . '</span><select name="' . e($key) . '">' . select_options($spec['options'], $v, $spec['label']) . '</select></label>';
    }
    if (!empty($def['calendar'])) $html .= '<input type="hidden" name="visning" value="' . e($query['visning'] ?? '') . '">';
    $html .= '<button class="btn btn-ghost" type="submit">Filtrer</button>';
    $active = array_filter(array_intersect_key($query, $def['filters'] + ['fra' => 1, 'til' => 1]), fn($x) => $x !== '');
    if ($active) $html .= '<a class="btn btn-ghost" href="' . e(url('/' . $def['key'], ['visning' => $query['visning'] ?? null])) . '">Nullstill</a>';
    return $html . '</form>';
}

function entity_rows(array $def, array $user, array $query, int $limit = 500): array
{
    [$where, $p] = entity_where($def, $user, $query);
    return rows('SELECT * FROM ' . ident($def['table']) . ' WHERE ' . $where . ' ORDER BY ' . $def['order'] . ' LIMIT ' . $limit, $p);
}

function entity_can_edit_row(array $def, array $row, array $user): bool
{
    if (!can($def['edit'], $user)) return false;
    return isset($def['can_edit_row']) ? (bool)$def['can_edit_row']($row, $user) : true;
}

function entity_table(array $def, array $rows, array $user, bool $actions = true): string
{
    if (!$rows) return empty_state('Ingen ' . mb_strtolower($def['title']) . ' å vise.');
    $html = '<div class="table-wrap"><table class="table"><thead><tr>';
    foreach ($def['columns'] as $c) $html .= '<th scope="col">' . e(column_label($def, $c)) . '</th>';
    if ($actions) $html .= '<th scope="col"><span class="sr-only">Handlinger</span></th>';
    $html .= '</tr></thead><tbody>';
    foreach ($rows as $r) {
        $html .= '<tr>';
        foreach ($def['columns'] as $i => $c) {
            $cell = field_display($def, $c, $r);
            if ($i === 0) {
                $href = !empty($def['detail']) ? url('/' . $def['key'] . '/' . $r['id']) : (entity_can_edit_row($def, $r, $user) ? url('/' . $def['key'] . '/' . $r['id'] . '/rediger') : null);
                if ($href) $cell = '<a class="row-link" href="' . e($href) . '">' . $cell . '</a>';
                $html .= '<th scope="row" data-label="' . e(column_label($def, $c)) . '">' . $cell . '</th>';
            } else {
                $html .= '<td data-label="' . e(column_label($def, $c)) . '">' . $cell . '</td>';
            }
        }
        if ($actions) {
            $act = isset($def['row_actions']) ? $def['row_actions']($r) : '';
            if (entity_can_edit_row($def, $r, $user)) $act .= '<a class="btn btn-sm btn-ghost" href="' . e(url('/' . $def['key'] . '/' . $r['id'] . '/rediger')) . '">Rediger</a>';
            elseif (isset($def['locked_reason']) && ($why = $def['locked_reason']($r))) $act .= '<span class="muted small">' . e($why) . '</span>';
            $html .= '<td class="actions">' . $act . '</td>';
        }
        $html .= '</tr>';
    }
    return $html . '</tbody></table></div>';
}

/* ---------- skjema ------------------------------------------ */

function entity_form_values(array $def, ?array $row): array
{
    $vals = [];
    foreach ($def['fields'] as $name => $f) {
        if ($f['type'] === 'members') {
            $vals[$name] = $row ? array_map('intval', array_column(rows('SELECT user_id FROM project_members WHERE project_id = :p', ['p' => $row['id']]), 'user_id')) : [];
            continue;
        }
        $v = $row[$name] ?? null;
        if ($row === null && isset($f['default'])) $v = $f['default'] === 'today' ? today() : $f['default'];
        $vals[$name] = $f['type'] === 'money' ? money_input($v) : (string)($v ?? '');
    }
    return $vals;
}

function entity_form(array $def, array $vals, array $errors, string $action, ?array $row): string
{
    $maps = lookup_maps();
    $usersActive = users_map(true);
    $html = '';
    if ($errors) $html .= '<div class="alert alert-error" role="alert"><strong>Kontroller skjemaet:</strong><ul>' . implode('', array_map(fn($e) => '<li>' . e($e) . '</li>', $errors)) . '</ul></div>';
    $html .= '<form class="card form" method="post" action="' . e($action) . '" data-once>' . csrf_field() . '<div class="form-grid">';
    foreach ($def['fields'] as $name => $f) {
        $id = 'f_' . $name;
        $req = !empty($f['required']);
        $wide = in_array($f['type'], ['textarea', 'members'], true) ? ' wide' : '';
        $html .= '<div class="field' . $wide . '"><label for="' . $id . '">' . e($f['label']) . ($req ? ' <span class="req" aria-hidden="true">*</span>' : '') . '</label>';
        $v = $vals[$name] ?? '';
        $attr = 'id="' . $id . '" name="' . e($name) . '"' . ($req ? ' required' : '') . (isset($f['max']) ? ' maxlength="' . (int)$f['max'] . '"' : '');
        $html .= match ($f['type']) {
            'textarea' => '<textarea ' . $attr . ' rows="4">' . e($v) . '</textarea>',
            'select' => '<select ' . $attr . '>' . select_options($f['options'], $v, $req ? '' : '— Ingen —') . '</select>',
            'user' => '<select ' . $attr . '>' . select_options($usersActive + ($v !== '' && !isset($usersActive[$v]) ? [$v => $maps['user'][$v] ?? 'Ukjent'] : []), $v, '— Ingen —') . '</select>',
            'customer' => '<select ' . $attr . '>' . select_options($maps['customer'], $v, $req ? 'Velg kunde' : '— Ingen —') . '</select>',
            'project' => '<select ' . $attr . '>' . select_options($maps['project'], $v, '— Ingen —') . '</select>',
            'members' => '<div class="checks">' . implode('', array_map(fn($uid, $uname) => '<label class="check"><input type="checkbox" name="members[]" value="' . (int)$uid . '"' . (in_array((int)$uid, (array)$v, true) ? ' checked' : '') . '> ' . e($uname) . '</label>', array_keys($usersActive), $usersActive)) . '</div>',
            'money' => '<input ' . $attr . ' type="text" inputmode="decimal" value="' . e($v) . '" placeholder="0">',
            'date' => '<input ' . $attr . ' type="date" value="' . e($v) . '">',
            'email' => '<input ' . $attr . ' type="email" value="' . e($v) . '" autocomplete="off">',
            'tel' => '<input ' . $attr . ' type="tel" value="' . e($v) . '">',
            'url' => '<input ' . $attr . ' type="url" value="' . e($v) . '" placeholder="https://">',
            default => '<input ' . $attr . ' type="text" value="' . e($v) . '"' . (isset($f['suggest']) ? ' list="dl_' . $name . '"' : '') . '>'
                . (isset($f['suggest']) ? '<datalist id="dl_' . $name . '">' . implode('', array_map(fn($s) => '<option value="' . e($s) . '">', $f['suggest'])) . '</datalist>' : ''),
        };
        if (isset($f['help'])) $html .= '<small class="help">' . e($f['help']) . '</small>';
        $html .= '</div>';
    }
    $html .= '</div><div class="form-actions"><button class="btn" type="submit">Lagre</button><a class="btn btn-ghost" href="' . e(url('/' . $def['key'] . ($row && !empty($def['detail']) ? '/' . $row['id'] : ''))) . '">Avbryt</a></div></form>';
    if ($row && can($def['edit'])) {
        $html .= '<form class="danger-zone" method="post" action="' . e(url('/' . $def['key'] . '/' . $row['id'] . '/slett')) . '" data-confirm="Slette denne raden permanent?">' . csrf_field()
            . '<button class="btn btn-danger btn-sm" type="submit">Slett ' . e($def['singular']) . '</button></form>';
    }
    return $html;
}

/** Leser og validerer innsendte verdier. Returnerer [data, members, errors]. */
function entity_parse(array $def, array $input, ?array $before): array
{
    $data = []; $errors = []; $members = null;
    foreach ($def['fields'] as $name => $f) {
        $raw = $input[$name] ?? '';
        if ($f['type'] === 'members') {
            $ids = array_values(array_unique(array_map('intval', array_filter((array)$raw, fn($x) => is_string($x) && ctype_digit($x)))));
            $members = array_values(array_filter($ids, fn($id) => (bool)val('SELECT 1 FROM users WHERE id = :id', ['id' => $id])));
            continue;
        }
        $raw = is_string($raw) ? trim($raw) : '';
        $label = $f['label'];
        $v = $raw === '' ? null : $raw;
        switch ($f['type']) {
            case 'money':
                $v = parse_money($raw);
                if ($raw !== '' && $v === null) $errors[] = "$label: skriv et gyldig beløp, f.eks. 12 500 eller 12500,50.";
                break;
            case 'date':
                if ($v !== null && !valid_date($v)) { $errors[] = "$label: ugyldig dato."; $v = null; }
                break;
            case 'select':
                if ($v !== null && !isset($f['options'][$v])) { $errors[] = "$label: ugyldig valg."; $v = null; }
                break;
            case 'user': case 'customer': case 'project':
                $table = ['user' => 'users', 'customer' => 'customers', 'project' => 'projects'][$f['type']];
                if ($v !== null && (!ctype_digit($v) || !val('SELECT 1 FROM ' . $table . ' WHERE id = :id', ['id' => (int)$v]))) { $errors[] = "$label: ugyldig valg."; $v = null; }
                $v = $v === null ? null : (int)$v;
                break;
            case 'email':
                if ($v !== null && !filter_var($v, FILTER_VALIDATE_EMAIL)) $errors[] = "$label: ugyldig e-postadresse.";
                break;
            case 'url':
                if ($v !== null && (!filter_var($v, FILTER_VALIDATE_URL) || !preg_match('#^https?://#i', $v))) $errors[] = "$label: må være en lenke som starter med https://.";
                break;
        }
        if (is_string($v) && isset($f['max']) && mb_strlen($v) > $f['max']) $errors[] = "$label: maks {$f['max']} tegn.";
        if (!empty($f['required']) && ($v === null || $v === '')) $errors[] = "$label må fylles ut.";
        $data[$name] = $v;
    }
    if (!$errors && isset($def['validate'])) $errors = array_merge($errors, $def['validate']($data, $before));
    return [$data, $members, $errors];
}

function entity_save(array $def, array $data, ?array $members, ?array $before, array $user): int
{
    return tx(function () use ($def, $data, $members, $before, $user) {
        $now = now_utc();
        if ($before) {
            db_update($def['table'], $data + ['updated_at' => $now], 'id = :id', ['id' => (int)$before['id']]);
            $id = (int)$before['id'];
        } else {
            $extra = ['created_at' => $now, 'updated_at' => $now];
            if (in_array($def['table'], ['income', 'expenses', 'invoices', 'ideas'], true)) $extra['created_by'] = (int)$user['id'];
            $id = db_insert($def['table'], $data + $extra);
        }
        if ($members !== null && $def['table'] === 'projects') {
            q('DELETE FROM project_members WHERE project_id = :p', ['p' => $id]);
            foreach ($members as $uid) db_insert('project_members', ['project_id' => $id, 'user_id' => $uid]);
        }
        $changes = $before ? array_filter($data, fn($v, $k) => (string)($before[$k] ?? '') !== (string)($v ?? ''), ARRAY_FILTER_USE_BOTH) : $data;
        if ($changes || !$before) {
            audit(($def['audit'] ?? $def['table']) . ($before ? '.update' : '.create'), $def['table'], $id,
                $before ? ['endret' => array_map(fn($k) => [$before[$k] ?? null, $data[$k]], array_combine(array_keys($changes), array_keys($changes)))] : ['ny' => $data]);
        }
        if (isset($def['after_save'])) $def['after_save']($id, $data, $before, $user);
        $GLOBALS['__maps_reset'] = true;
        return $id;
    });
}
