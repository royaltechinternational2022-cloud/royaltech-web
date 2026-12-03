<?php
/* ============================================================
   Forretningsregler: økonomi, kundestatus, import, leads, ideer.
   ============================================================ */
declare(strict_types=1);

const CUSTOMER_STATUS = ['aktiv' => 'Aktiv', 'avklaring' => 'Til avklaring', 'avsluttet' => 'Avsluttet'];
const CUSTOMER_STATUS_COLOR = ['aktiv' => 'green', 'avsluttet' => 'red', 'avklaring' => 'yellow'];
const PROJECT_STATUS = ['planlagt' => 'Planlagt', 'pagar' => 'Pågår', 'pause' => 'På vent', 'fullfort' => 'Fullført'];
const COMPANIES = ['royaltech' => 'RoyalTech', 'swiftsync' => 'SwiftSync Digital'];
const INVOICE_STATUS = ['apen' => 'Åpen', 'forfalt' => 'Forfalt', 'betalt' => 'Betalt'];
const INCOME_CATEGORIES = ['Nettside' => 'Nettside', 'Markedsføring' => 'Markedsføring', 'Sosiale medier' => 'Sosiale medier',
    'Abonnement' => 'Abonnement', 'Konsulenttimer' => 'Konsulenttimer', 'Fakturabetaling' => 'Fakturabetaling', 'Annet' => 'Annet'];
const EXPENSE_CATEGORIES = ['Programvare' => 'Programvare', 'Hosting' => 'Hosting', 'Annonser' => 'Annonser', 'Lønn' => 'Lønn',
    'Drift' => 'Drift', 'Utstyr' => 'Utstyr', 'Reise' => 'Reise', 'Annet' => 'Annet'];
const SOCIAL_CHANNELS = ['Instagram' => 'Instagram', 'Facebook' => 'Facebook', 'LinkedIn' => 'LinkedIn', 'TikTok' => 'TikTok',
    'YouTube' => 'YouTube', 'X' => 'X', 'Google Business' => 'Google Business', 'Annet' => 'Annet'];
const SOCIAL_STATUS = ['ide' => 'Idé', 'planlagt' => 'Planlagt', 'klar' => 'Klar til publisering', 'publisert' => 'Publisert'];
const LEAD_STATUS = ['ny' => 'Ny', 'kontaktet' => 'Kontaktet', 'tilbud' => 'Tilbud sendt', 'vunnet' => 'Vunnet', 'tapt' => 'Tapt'];
const IDEA_STATUS = ['ny' => 'Ny', 'vurderes' => 'Vurderes', 'godkjent' => 'Godkjent', 'gjennomfort' => 'Gjennomført', 'forkastet' => 'Forkastet'];
const IDEA_CATEGORIES = ['Tjeneste' => 'Tjeneste', 'Markedsføring' => 'Markedsføring', 'Intern drift' => 'Intern drift', 'Produkt' => 'Produkt', 'Annet' => 'Annet'];

/* ---------- økonomi ----------------------------------------- */

/** [første dag, første dag i neste måned] for «YYYY-MM». */
function month_bounds(string $ym): array
{
    $start = DateTimeImmutable::createFromFormat('!Y-m', $ym, tz());
    if (!$start) throw new InvalidArgumentException('Ugyldig måned');
    return [$start->format('Y-m-d'), $start->modify('+1 month')->format('Y-m-d')];
}

/** Resultat = registrerte inntekter − registrerte utgifter i måneden. */
function finance_month_totals(?string $ym = null): array
{
    [$s, $e] = month_bounds($ym ?? substr(today(), 0, 7));
    $income = (int)val('SELECT COALESCE(SUM(amount_ore), 0) FROM income WHERE date >= :s AND date < :e', ['s' => $s, 'e' => $e]);
    $expenses = (int)val('SELECT COALESCE(SUM(amount_ore), 0) FROM expenses WHERE date >= :s AND date < :e', ['s' => $s, 'e' => $e]);
    return ['income' => $income, 'expenses' => $expenses, 'result' => $income - $expenses];
}

/** Betalt når betalingsdato er satt (utestående = 0). Ellers forfalt hvis forfallsdato er passert, ellers åpen. */
function invoice_status(array $inv, ?string $today = null): string
{
    $outstanding = invoice_outstanding($inv);
    if ($outstanding <= 0) return 'betalt';
    return $inv['due_date'] < ($today ?? today()) ? 'forfalt' : 'apen';
}
function invoice_outstanding(array $inv): int { return $inv['paid_date'] ? 0 : (int)$inv['amount_ore']; }

/** SQL-uttrykk for fakturastatus, så filtrering og telling bruker samme regel som invoice_status(). */
function invoice_status_sql(string $status): array
{
    return match ($status) {
        'betalt' => ['paid_date IS NOT NULL', []],
        'forfalt' => ['paid_date IS NULL AND due_date < :today', ['today' => today()]],
        'apen' => ['paid_date IS NULL AND due_date >= :today', ['today' => today()]],
        'ubetalt' => ['paid_date IS NULL', []],
        default => ['1=1', []],
    };
}

function invoices_outstanding(): array
{
    $r = row('SELECT COALESCE(SUM(amount_ore), 0) AS amount, COUNT(*) AS n FROM invoices WHERE paid_date IS NULL');
    return ['amount' => (int)$r['amount'], 'count' => (int)$r['n']];
}

/** Inntekter og utgifter per måned, eldste først, inkludert inneværende måned. */
function finance_chart(int $months): array
{
    $months = in_array($months, [3, 6, 12], true) ? $months : 6;
    $first = (new DateTimeImmutable(substr(today(), 0, 7) . '-01', tz()))->modify('-' . ($months - 1) . ' months');
    $end = (new DateTimeImmutable(substr(today(), 0, 7) . '-01', tz()))->modify('+1 month');
    $p = ['s' => $first->format('Y-m-d'), 'e' => $end->format('Y-m-d')];
    $inc = array_column(rows('SELECT SUBSTR(date, 1, 7) AS ym, SUM(amount_ore) AS total FROM income WHERE date >= :s AND date < :e GROUP BY SUBSTR(date, 1, 7)', $p), 'total', 'ym');
    $exp = array_column(rows('SELECT SUBSTR(date, 1, 7) AS ym, SUM(amount_ore) AS total FROM expenses WHERE date >= :s AND date < :e GROUP BY SUBSTR(date, 1, 7)', $p), 'total', 'ym');
    $out = [];
    for ($i = 0; $i < $months; $i++) {
        $m = $first->modify("+$i months");
        $ym = $m->format('Y-m');
        $out[] = ['ym' => $ym, 'label' => ucfirst(MANEDER_KORT[(int)$m->format('n') - 1]) . ($months === 12 || $m->format('m') === '01' ? ' ' . $m->format('y') : ''),
            'income' => (int)($inc[$ym] ?? 0), 'expenses' => (int)($exp[$ym] ?? 0)];
    }
    return $out;
}

/**
 * Registrerer eller angrer betaling. Regel: inntekten registreres på betalingsdatoen,
 * og en betalt faktura har nøyaktig én koblet inntektsrad (income.invoice_id er UNIQUE).
 */
function invoice_set_paid(int $invoiceId, ?string $paidDate, array $user): void
{
    if ($paidDate !== null && !valid_date($paidDate)) throw new ValidationError(['Ugyldig betalingsdato.']);
    tx(function () use ($invoiceId, $paidDate, $user) {
        $inv = row('SELECT * FROM invoices WHERE id = :id', ['id' => $invoiceId]);
        if (!$inv) throw new HttpError('Fakturaen finnes ikke.', 404);
        db_update('invoices', ['paid_date' => $paidDate, 'updated_at' => now_utc()], 'id = :id', ['id' => $invoiceId]);
        invoice_sync_income(row('SELECT * FROM invoices WHERE id = :id', ['id' => $invoiceId]), $user);
        audit($paidDate ? 'invoice.paid' : 'invoice.unpaid', 'invoice', $invoiceId, ['nummer' => $inv['number'], 'beløp_øre' => (int)$inv['amount_ore'], 'betalt' => $paidDate]);
    });
}

/** Holder den koblede inntekten i takt med fakturaen (beløp, kunde, dato). */
function invoice_sync_income(array $inv, array $user): void
{
    if (!$inv['paid_date']) { q('DELETE FROM income WHERE invoice_id = :id', ['id' => $inv['id']]); return; }
    $now = now_utc();
    $data = [
        'amount_ore' => (int)$inv['amount_ore'], 'date' => $inv['paid_date'], 'customer_id' => (int)$inv['customer_id'],
        'category' => 'Fakturabetaling', 'description' => 'Betaling av faktura ' . $inv['number'] . ' (' . (COMPANIES[$inv['company']] ?? $inv['company']) . ')',
        'invoice_ref' => $inv['number'], 'is_demo' => (int)$inv['is_demo'], 'updated_at' => $now,
    ];
    if (val('SELECT 1 FROM income WHERE invoice_id = :id', ['id' => $inv['id']])) {
        db_update('income', $data, 'invoice_id = :id', ['id' => $inv['id']]);
    } else {
        db_insert('income', $data + ['invoice_id' => (int)$inv['id'], 'created_by' => (int)$user['id'], 'created_at' => $now]);
    }
}

/* ---------- kunder ------------------------------------------ */

/** Statusmapping ved import av tidligere data. «I porteføljen» blir «Aktiv». Ukjent → null. */
function customer_status_from_import(string $raw): ?string
{
    $n = mb_strtolower(trim($raw));
    $n = strtr($n, ['ø' => 'o', 'å' => 'a', 'æ' => 'ae']);
    return match (true) {
        in_array($n, ['i portefoljen', 'portefolje', 'portefoljen', 'aktiv', 'active'], true) => 'aktiv',
        in_array($n, ['avsluttet', 'inaktiv', 'tidligere kunde', 'closed', 'ended'], true) => 'avsluttet',
        in_array($n, ['til avklaring', 'avklaring', 'uavklart', 'usikker', 'pending'], true) => 'avklaring',
        default => null,
    };
}

/** Importerer kunder fra CSV (skilletegn ; eller ,). Eksisterende kunder (samme navn) oppdateres. */
function import_customers_csv(string $csv, array $user): array
{
    $csv = preg_replace('/^\xEF\xBB\xBF/', '', $csv);
    $lines = preg_split('/\r\n|\n|\r/', trim($csv));
    if (!$lines || count($lines) < 2) throw new ValidationError(['Filen må ha en overskriftsrad og minst én kunde.']);
    $delim = substr_count($lines[0], ';') >= substr_count($lines[0], ',') ? ';' : ',';
    $header = array_map(fn($h) => mb_strtolower(trim($h)), str_getcsv($lines[0], $delim, '"', ''));
    $aliases = [
        'name' => ['navn', 'kunde', 'name', 'bedrift'], 'status' => ['status'], 'contact_person' => ['kontaktperson', 'kontakt'],
        'email' => ['e-post', 'epost', 'email'], 'phone' => ['telefon', 'tlf', 'phone'], 'services' => ['tjenester', 'tjeneste', 'services'],
        'notes' => ['notater', 'notat', 'notes'],
    ];
    $idx = [];
    foreach ($aliases as $field => $names) foreach ($names as $n) if (($i = array_search($n, $header, true)) !== false) { $idx[$field] = $i; break; }
    if (!isset($idx['name'])) throw new ValidationError(['Fant ingen kolonne for kundenavn (navn/kunde).']);

    $report = ['created' => 0, 'updated' => 0, 'warnings' => []];
    tx(function () use ($lines, $delim, $idx, $user, &$report) {
        foreach (array_slice($lines, 1) as $no => $line) {
            if (trim($line) === '') continue;
            $cols = str_getcsv($line, $delim, '"', '');
            $get = fn($f) => isset($idx[$f]) ? trim((string)($cols[$idx[$f]] ?? '')) : '';
            $name = $get('name');
            if ($name === '') { $report['warnings'][] = 'Rad ' . ($no + 2) . ': mangler navn – hoppet over.'; continue; }
            $rawStatus = $get('status');
            $status = customer_status_from_import($rawStatus);
            if ($status === null) {
                $status = 'avklaring';
                $report['warnings'][] = "Rad " . ($no + 2) . " ($name): ukjent status «{$rawStatus}» – satt til «Til avklaring».";
            }
            $data = array_filter([
                'status' => $status, 'contact_person' => $get('contact_person'), 'email' => $get('email'),
                'phone' => $get('phone'), 'services' => $get('services'), 'notes' => $get('notes'),
            ], fn($v) => $v !== '');
            $data['status'] = $status;
            $now = now_utc();
            $existing = val('SELECT id FROM customers WHERE LOWER(name) = LOWER(:n)', ['n' => $name]);
            if ($existing) { db_update('customers', $data + ['updated_at' => $now], 'id = :id', ['id' => (int)$existing]); $report['updated']++; }
            else { db_insert('customers', $data + ['name' => $name, 'created_at' => $now, 'updated_at' => $now]); $report['created']++; }
        }
        audit('customers.import', 'customer', null, ['nye' => $report['created'], 'oppdatert' => $report['updated']]);
    });
    return $report;
}

/* ---------- leads og ideer ---------------------------------- */

/** Vunnet lead → kunde. Kjøres flere ganger uten å lage duplikater. */
function lead_convert(int $leadId, array $user): int
{
    return tx(function () use ($leadId, $user) {
        $lead = row('SELECT * FROM leads WHERE id = :id', ['id' => $leadId]);
        if (!$lead) throw new HttpError('Leadet finnes ikke.', 404);
        if ($lead['customer_id'] && val('SELECT 1 FROM customers WHERE id = :id', ['id' => $lead['customer_id']])) {
            if ($lead['status'] !== 'vunnet') db_update('leads', ['status' => 'vunnet', 'updated_at' => now_utc()], 'id = :id', ['id' => $leadId]);
            return (int)$lead['customer_id'];
        }
        $now = now_utc();
        $customerId = (int)(val('SELECT id FROM customers WHERE LOWER(name) = LOWER(:n)', ['n' => $lead['company']]) ?? 0);
        if (!$customerId) {
            $customerId = db_insert('customers', [
                'name' => $lead['company'], 'status' => 'aktiv', 'contact_person' => $lead['contact_person'], 'email' => $lead['email'],
                'phone' => $lead['phone'], 'account_manager_id' => $lead['responsible_id'],
                'notes' => trim('Opprettet fra vunnet lead (kilde: ' . ($lead['source'] ?: 'ukjent') . ").\n" . ($lead['notes'] ?? '')),
                'is_demo' => (int)$lead['is_demo'], 'created_at' => $now, 'updated_at' => $now,
            ]);
        }
        db_update('leads', ['status' => 'vunnet', 'customer_id' => $customerId, 'updated_at' => $now], 'id = :id', ['id' => $leadId]);
        audit('lead.convert', 'lead', $leadId, ['kunde' => $customerId]);
        return $customerId;
    });
}

function idea_to_project(int $ideaId, ?int $customerId, array $user): int
{
    return tx(function () use ($ideaId, $customerId, $user) {
        $idea = row('SELECT * FROM ideas WHERE id = :id', ['id' => $ideaId]);
        if (!$idea) throw new HttpError('Ideen finnes ikke.', 404);
        if ($idea['project_id'] && val('SELECT 1 FROM projects WHERE id = :id', ['id' => $idea['project_id']])) return (int)$idea['project_id'];
        $now = now_utc();
        $pid = db_insert('projects', [
            'name' => $idea['title'], 'customer_id' => $customerId, 'manager_id' => $idea['responsible_id'], 'status' => 'planlagt',
            'description' => $idea['description'], 'start_date' => today(), 'is_demo' => (int)$idea['is_demo'], 'created_at' => $now, 'updated_at' => $now,
        ]);
        db_update('ideas', ['project_id' => $pid, 'status' => 'gjennomfort', 'updated_at' => $now], 'id = :id', ['id' => $ideaId]);
        audit('idea.to_project', 'idea', $ideaId, ['prosjekt' => $pid]);
        return $pid;
    });
}

/* ---------- oppslag ----------------------------------------- */

function users_map(bool $activeOnly = false): array
{
    return array_column(rows('SELECT id, name FROM users' . ($activeOnly ? ' WHERE active = 1' : '') . ' ORDER BY name'), 'name', 'id');
}
function customers_map(): array { return array_column(rows('SELECT id, name FROM customers ORDER BY name'), 'name', 'id'); }
function projects_map(): array { return array_column(rows('SELECT id, name FROM projects ORDER BY name'), 'name', 'id'); }
