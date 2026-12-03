<?php
/* ============================================================
   Trello REST API (kun fra serveren), synk, oppgaver,
   delegering med idempotens og kommentarer.
   Tokenet sendes i Authorization-headeren, aldri i URL eller logger.
   ============================================================ */
declare(strict_types=1);

const TRELLO_BASE = 'https://api.trello.com/1';
const TRELLO_TIMEOUT_SECONDS = 15;
const TRELLO_SYNC_TTL_SECONDS = 30;
const TRELLO_STATUS = ['apen' => 'Åpen', 'pagar' => 'Pågår', 'kontroll' => 'Til kontroll', 'fullfort' => 'Fullført'];
const DELEGATION_MARKER = 'RoyalTech Arbeidsrom · ref ';

final class TrelloError extends RuntimeException
{
    public function __construct(
        string $message,
        public readonly string $kind,          // config|auth|forbidden|not_found|bad_request|rate_limit|unavailable|timeout|invalid
        public readonly int $status = 0,
        public readonly bool $maybeApplied = false, // true: en POST kan ha nådd Trello selv om vi ikke fikk svar
    ) {
        parent::__construct($message);
    }
}

final class ValidationError extends RuntimeException
{
    public function __construct(public readonly array $errors) { parent::__construct(implode(' ', $errors)); }
}

function is_trello_id(?string $s): bool { return is_string($s) && (bool)preg_match('/^[0-9a-f]{24}$/', $s); }

function trello_missing_config(bool $forDelegation = false): array
{
    $keys = ['TRELLO_API_KEY', 'TRELLO_API_TOKEN', 'TRELLO_BOARD_ID'];
    if ($forDelegation) $keys[] = 'TRELLO_START_LIST_ID';
    return array_values(array_filter($keys, fn($k) => !cfg($k)));
}
function trello_configured(): bool { return trello_missing_config() === []; }

/** Transport kan byttes ut i tester. Returnerer [status, body, errno, error, headers]. */
function trello_transport(?callable $set = null): callable
{
    static $transport = null;
    if ($set) $transport = $set;
    return $transport ??= function (string $method, string $url, array $headers, ?string $body): array {
        $ch = curl_init($url);
        $respHeaders = [];
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => TRELLO_TIMEOUT_SECONDS,
            CURLOPT_HEADERFUNCTION => function ($ch, $line) use (&$respHeaders) {
                if (str_contains($line, ':')) { [$k, $v] = explode(':', $line, 2); $respHeaders[strtolower(trim($k))] = trim($v); }
                return strlen($line);
            },
        ]);
        if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
        $resp = curl_exec($ch);
        $out = [
            'status' => (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE),
            'body' => is_string($resp) ? $resp : '',
            'errno' => curl_errno($ch),
            'error' => curl_error($ch),
            'headers' => $respHeaders,
        ];
        curl_close($ch);
        return $out;
    };
}

function trello_request(string $method, string $path, array $query = [], ?array $body = null): array
{
    if (!trello_configured()) throw new TrelloError('Trello er ikke konfigurert ennå.', 'config');
    $url = TRELLO_BASE . $path . ($query ? '?' . http_build_query($query) : '');
    $headers = [
        sprintf('Authorization: OAuth oauth_consumer_key="%s", oauth_token="%s"', cfg('TRELLO_API_KEY'), cfg('TRELLO_API_TOKEN')),
        'Accept: application/json',
    ];
    if ($body !== null) $headers[] = 'Content-Type: application/json';
    $isWrite = $method !== 'GET';

    $res = (trello_transport())($method, $url, $headers, $body === null ? null : json_encode($body, JSON_UNESCAPED_UNICODE));

    if ($res['errno'] !== 0) {
        // 6/7 = DNS/tilkobling feilet: forespørselen nådde aldri Trello.
        $neverSent = in_array($res['errno'], [6, 7], true);
        $kind = $res['errno'] === 28 ? 'timeout' : 'unavailable';
        throw new TrelloError($kind === 'timeout' ? 'Trello svarte ikke i tide.' : 'Får ikke kontakt med Trello akkurat nå.', $kind, 0, $isWrite && !$neverSent);
    }
    $status = $res['status'];
    if ($status >= 200 && $status < 300) {
        $data = json_decode($res['body'], true);
        if (!is_array($data)) throw new TrelloError('Uventet svar fra Trello.', 'unavailable', $status, $isWrite);
        return $data;
    }
    $snippet = mb_substr(trim(strip_tags($res['body'])), 0, 160);
    throw match (true) {
        $status === 401 => new TrelloError('Trello avviste tilgangen. API-nøkkelen eller tokenet er ugyldig eller utløpt.', 'auth', $status),
        $status === 403 => new TrelloError('Trello-brukeren mangler tilgang til tavlen eller handlingen.', 'forbidden', $status),
        $status === 404 => new TrelloError('Fant ikke dette i Trello (feil ID, eller tokenet har ikke tilgang).', 'not_found', $status),
        $status === 429 => new TrelloError('Trello begrenser antall forespørsler akkurat nå. Vent litt og prøv igjen.', 'rate_limit', $status),
        $status >= 500 => new TrelloError('Trello har driftsproblemer akkurat nå.', 'unavailable', $status, $isWrite),
        default => new TrelloError('Trello avviste forespørselen' . ($snippet !== '' ? ': ' . $snippet : '.'), 'bad_request', $status),
    };
}

function trello_iso_to_utc(?string $iso): ?string
{
    if (!$iso) return null;
    try { return (new DateTimeImmutable($iso))->setTimezone(utc())->format('Y-m-d H:i:s'); }
    catch (Exception) { return null; }
}

/** Forslag til statuskobling ut fra kolonnenavnet. Administrator kan overstyre. */
function trello_guess_status(string $name): ?string
{
    $n = mb_strtolower($name);
    return match (true) {
        (bool)preg_match('/fullf|ferdig|done|complete|levert|avsluttet/u', $n) => 'fullfort',
        (bool)preg_match('/kontroll|review|godkjen|\btest|qa\b|verif/u', $n) => 'kontroll',
        (bool)preg_match('/pågår|pagar|doing|progress|arbeid|jobber|under/u', $n) => 'pagar',
        (bool)preg_match('/åpen|apen|to ?do|backlog|\bny\b|nye|innboks|inbox|start|planlagt|oppgaver/u', $n) => 'apen',
        default => null,
    };
}

/* ---------- synk -------------------------------------------- */

function trello_sync_state(): array
{
    return [
        'configured' => trello_configured(),
        'last_sync_at' => setting('trello_last_sync_at'),
        'last_error' => setting('trello_last_error'),
        'last_error_at' => setting('trello_last_error_at'),
        'board_name' => setting('trello_board_name'),
        'board_url' => setting('trello_board_url'),
    ];
}

function trello_store_card(array $c, string $now): void
{
    if (!is_trello_id($c['id'] ?? null)) return;
    $members = array_values(array_filter((array)($c['idMembers'] ?? []), 'is_trello_id'));
    db_upsert('trello_cards', [
        'card_id' => $c['id'],
        'name' => mb_substr((string)($c['name'] ?? ''), 0, 512),
        'description' => (string)($c['desc'] ?? ''),
        'list_id' => (string)($c['idList'] ?? ''),
        'member_ids' => $members ? ',' . implode(',', $members) . ',' : '',
        'due_utc' => trello_iso_to_utc($c['due'] ?? null),
        'due_complete' => !empty($c['dueComplete']) ? 1 : 0,
        'url' => (string)($c['url'] ?? $c['shortUrl'] ?? ''),
        'closed' => !empty($c['closed']) ? 1 : 0,
        'last_activity' => trello_iso_to_utc($c['dateLastActivity'] ?? null),
        'synced_at' => $now,
    ], ['card_id']);
}

/** Henter tavle, lister, medlemmer og kort. Throttles (standard 30 s) med mindre $force. */
function trello_sync(bool $force = false, int $ttl = TRELLO_SYNC_TTL_SECONDS): array
{
    if (!trello_configured()) return ['ok' => false, 'kind' => 'config', 'error' => 'Trello er ikke konfigurert ennå.'];
    $last = setting('trello_last_sync_at');
    if (!$force && $last && !setting('trello_last_error') && strtotime($last . ' UTC') > time() - $ttl) {
        return ['ok' => true, 'cached' => true];
    }
    $board = (string)cfg('TRELLO_BOARD_ID');
    try {
        $b = trello_request('GET', '/boards/' . rawurlencode($board), ['fields' => 'id,name,url,closed']);
        $lists = trello_request('GET', '/boards/' . rawurlencode($board) . '/lists', ['fields' => 'id,name,pos,closed', 'filter' => 'open']);
        $members = trello_request('GET', '/boards/' . rawurlencode($board) . '/members', ['fields' => 'id,fullName,username']);
        $cards = trello_request('GET', '/boards/' . rawurlencode($board) . '/cards', [
            'fields' => 'id,name,desc,idList,idMembers,due,dueComplete,url,shortUrl,closed,dateLastActivity', 'filter' => 'open',
        ]);
    } catch (TrelloError $e) {
        setting_set('trello_last_error', $e->getMessage());
        setting_set('trello_last_error_at', now_utc());
        return ['ok' => false, 'kind' => $e->kind, 'error' => $e->getMessage()];
    }

    $now = now_utc();
    tx(function () use ($b, $lists, $members, $cards, $now) {
        $seenLists = [];
        foreach ($lists as $l) {
            if (!is_trello_id($l['id'] ?? null)) continue;
            $seenLists[] = $l['id'];
            $existing = row('SELECT status_key, status_set_manually FROM trello_lists WHERE list_id = :id', ['id' => $l['id']]);
            $status = $existing && (int)$existing['status_set_manually'] === 1 ? $existing['status_key'] : trello_guess_status((string)$l['name']);
            db_upsert('trello_lists', [
                'list_id' => $l['id'], 'name' => (string)$l['name'], 'pos' => (float)($l['pos'] ?? 0),
                'closed' => 0, 'status_key' => $status, 'synced_at' => $now,
            ], ['list_id']);
        }
        q('UPDATE trello_lists SET closed = 1 WHERE synced_at <> :n', ['n' => $now]);

        foreach ($members as $m) {
            if (!is_trello_id($m['id'] ?? null)) continue;
            db_upsert('trello_members', [
                'member_id' => $m['id'], 'full_name' => (string)($m['fullName'] ?? $m['username'] ?? 'Ukjent'),
                'username' => $m['username'] ?? null, 'on_board' => 1, 'synced_at' => $now,
            ], ['member_id']);
        }
        q('UPDATE trello_members SET on_board = 0 WHERE synced_at <> :n', ['n' => $now]);

        foreach ($cards as $c) trello_store_card($c, $now);
        // Kort som ikke lenger er åpne (arkivert/slettet) skjules, men koblingene beholdes.
        q('UPDATE trello_cards SET closed = 1 WHERE synced_at <> :n', ['n' => $now]);

        setting_set('trello_board_real_id', (string)$b['id']);
        setting_set('trello_board_name', (string)($b['name'] ?? ''));
        setting_set('trello_board_url', (string)($b['url'] ?? ''));
        setting_set('trello_last_sync_at', $now);
        setting_set('trello_last_error', null);
        setting_set('trello_last_error_at', null);
    });
    return ['ok' => true, 'cached' => false];
}

/** Henter ferskt kort når detaljvisningen åpnes. Avviser kort som ikke ligger på den konfigurerte tavlen. */
function trello_refresh_card(string $cardId): array
{
    $c = trello_request('GET', '/cards/' . $cardId, ['fields' => 'id,idBoard,name,desc,idList,idMembers,due,dueComplete,url,shortUrl,closed,dateLastActivity']);
    $boardReal = setting('trello_board_real_id');
    if ($boardReal && ($c['idBoard'] ?? '') !== $boardReal) throw new TrelloError('Kortet hører ikke til den konfigurerte tavlen.', 'invalid');
    trello_store_card($c, (string)val('SELECT synced_at FROM trello_cards WHERE card_id = :id', ['id' => $cardId]) ?: now_utc());
    return $c;
}

/* ---------- oppgaver ---------------------------------------- */

function trello_members_map(): array
{
    static $map = null;
    if ($map !== null && empty($GLOBALS['__members_reset'])) return $map;
    unset($GLOBALS['__members_reset']);
    $map = [];
    foreach (rows('SELECT member_id, full_name FROM trello_members') as $m) $map[$m['member_id']] = $m['full_name'];
    return $map;
}

function task_decorate(array $t): array
{
    $members = trello_members_map();
    $ids = array_values(array_filter(explode(',', (string)$t['member_ids'])));
    $t['member_list'] = $ids;
    $t['member_names'] = array_map(fn($id) => $members[$id] ?? 'Ukjent medlem', $ids);
    $t['status_label'] = $t['status_key'] ? TRELLO_STATUS[$t['status_key']] : ($t['list_name'] ? 'Ukjent kolonne' : 'Ukjent');
    $t['done'] = $t['status_key'] === 'fullfort';
    $t['due_local'] = utc_to_local_date($t['due_utc']);
    $t['overdue'] = !$t['done'] && !(int)$t['due_complete'] && $t['due_utc'] && $t['due_utc'] < now_utc();
    return $t;
}

const TASK_SELECT = 'SELECT c.*, l.name AS list_name, l.status_key, tl.customer_id, tl.project_id, tl.source AS link_source,
        cu.name AS customer_name, p.name AS project_name
    FROM trello_cards c
    LEFT JOIN trello_lists l ON l.list_id = c.list_id
    LEFT JOIN task_links tl ON tl.card_id = c.card_id
    LEFT JOIN customers cu ON cu.id = tl.customer_id
    LEFT JOIN projects p ON p.id = tl.project_id';

/**
 * Filtre: kunde (id|'uten'), prosjekt (id), ansvarlig (member id), status (apen|pagar|kontroll|fullfort|aktive|ukjent),
 * frist (forfalt|idag|uke|ingen), q (fritekst). Medarbeidere ser bare egne kort.
 */
function tasks_query(array $f, array $user, int $limit = 1000): array
{
    $where = ['c.closed = 0'];
    $p = [];
    if (!can('tasks.view_all', $user)) {
        $mid = (string)($user['trello_member_id'] ?? '');
        if ($mid === '') return [];
        $where[] = 'c.member_ids LIKE :me';
        $p['me'] = '%,' . $mid . ',%';
    }
    if (($f['kunde'] ?? '') === 'uten') $where[] = 'tl.customer_id IS NULL';
    elseif (ctype_digit((string)($f['kunde'] ?? ''))) { $where[] = 'tl.customer_id = :cu'; $p['cu'] = (int)$f['kunde']; }
    if (ctype_digit((string)($f['prosjekt'] ?? ''))) { $where[] = 'tl.project_id = :pr'; $p['pr'] = (int)$f['prosjekt']; }
    if (is_trello_id($f['ansvarlig'] ?? null)) { $where[] = 'c.member_ids LIKE :an'; $p['an'] = '%,' . $f['ansvarlig'] . ',%'; }
    $status = $f['status'] ?? '';
    if (isset(TRELLO_STATUS[$status])) { $where[] = 'l.status_key = :st'; $p['st'] = $status; }
    elseif ($status === 'aktive') $where[] = "(l.status_key IS NULL OR l.status_key <> 'fullfort')";
    elseif ($status === 'ukjent') $where[] = 'l.status_key IS NULL';
    $now = now_utc();
    switch ($f['frist'] ?? '') {
        case 'forfalt':
            $where[] = "c.due_utc < :now AND c.due_complete = 0 AND (l.status_key IS NULL OR l.status_key <> 'fullfort')"; $p['now'] = $now; break;
        case 'idag':
        case 'uke':
            $start = new DateTimeImmutable(today() . ' 00:00', tz());
            $end = $f['frist'] === 'idag' ? $start->modify('+1 day') : $start->modify('+8 days');
            $where[] = 'c.due_utc >= :ds AND c.due_utc < :de';
            $p['ds'] = $start->setTimezone(utc())->format('Y-m-d H:i:s');
            $p['de'] = $end->setTimezone(utc())->format('Y-m-d H:i:s');
            break;
        case 'ingen': $where[] = 'c.due_utc IS NULL'; break;
    }
    if (($f['q'] ?? '') !== '') { $where[] = '(c.name LIKE :q OR cu.name LIKE :q2)'; $p['q'] = '%' . $f['q'] . '%'; $p['q2'] = '%' . $f['q'] . '%'; }

    $list = array_map('task_decorate', rows(TASK_SELECT . ' WHERE ' . implode(' AND ', $where) . ' LIMIT ' . (int)$limit, $p));
    usort($list, 'task_compare');
    return $list;
}

/** Forfalte først, så nærmeste frist, så uten frist; fullførte nederst. */
function task_compare(array $a, array $b): int
{
    return [$a['done'] ? 1 : 0, $a['overdue'] ? 0 : 1, $a['due_utc'] === null ? 1 : 0, $a['due_utc'] ?? '', $a['name']]
       <=> [$b['done'] ? 1 : 0, $b['overdue'] ? 0 : 1, $b['due_utc'] === null ? 1 : 0, $b['due_utc'] ?? '', $b['name']];
}

/** «Kommende oppgaver»: åpne oppgaver (ikke fullført), forfalte først. */
function upcoming_tasks(array $user, int $limit = 8): array
{
    return array_slice(tasks_query(['status' => 'aktive'], $user), 0, $limit);
}

function task_find(string $cardId): ?array
{
    if (!is_trello_id($cardId)) return null;
    $t = row(TASK_SELECT . ' WHERE c.card_id = :id', ['id' => $cardId]);
    return $t ? task_decorate($t) : null;
}

function task_link_set(string $cardId, ?int $customerId, ?int $projectId, array $user): void
{
    if ($projectId) {
        $pc = val('SELECT customer_id FROM projects WHERE id = :id', ['id' => $projectId]);
        if ($pc === null && !val('SELECT 1 FROM projects WHERE id = :id', ['id' => $projectId])) throw new ValidationError(['Prosjektet finnes ikke.']);
        if ($customerId && $pc !== null && (int)$pc !== $customerId) throw new ValidationError(['Prosjektet tilhører en annen kunde.']);
        $customerId ??= $pc !== null ? (int)$pc : null;
    }
    if ($customerId && !val('SELECT 1 FROM customers WHERE id = :id', ['id' => $customerId])) throw new ValidationError(['Kunden finnes ikke.']);
    $before = row('SELECT customer_id, project_id FROM task_links WHERE card_id = :c', ['c' => $cardId]);
    db_upsert('task_links', ['card_id' => $cardId, 'customer_id' => $customerId, 'project_id' => $projectId, 'source' => 'manuell',
        'linked_by' => (int)$user['id'], 'linked_at' => now_utc()], ['card_id']);
    audit('task.link', 'card', $cardId, ['før' => $before, 'kunde' => $customerId, 'prosjekt' => $projectId]);
}

/* ---------- kommentarer -------------------------------------- */

/** Nyeste først. $before = ID til eldste viste kommentar (sideinndeling). Tekst returneres rå og må escapes ved visning. */
function trello_comments(string $cardId, ?string $before = null, int $limit = 10): array
{
    if (!is_trello_id($cardId)) throw new TrelloError('Ugyldig kort-ID.', 'invalid');
    $query = ['filter' => 'commentCard', 'limit' => $limit + 1, 'fields' => 'id,date,data',
        'memberCreator' => 'true', 'memberCreator_fields' => 'fullName,username,initials'];
    if ($before !== null && $before !== '') {
        if (!is_trello_id($before)) throw new TrelloError('Ugyldig sidepeker.', 'invalid');
        $query['before'] = $before;
    }
    $actions = trello_request('GET', '/cards/' . $cardId . '/actions', $query);
    $hasMore = count($actions) > $limit;
    $actions = array_slice($actions, 0, $limit);
    $comments = [];
    foreach ($actions as $a) {
        $author = (string)($a['memberCreator']['fullName'] ?? $a['memberCreator']['username'] ?? 'Ukjent');
        $dateUtc = trello_iso_to_utc($a['date'] ?? null);
        $comments[] = [
            'id' => (string)($a['id'] ?? ''),
            'author' => $author,
            'initials' => initials($author),
            'date_utc' => $dateUtc,
            'date_label' => tidspunkt($dateUtc),
            'text' => (string)($a['data']['text'] ?? ''),
        ];
    }
    return ['comments' => $comments, 'has_more' => $hasMore, 'oldest_id' => $comments ? end($comments)['id'] : null];
}

/* ---------- delegering --------------------------------------- */

function delegation_by_uuid(string $uuid): ?array { return row('SELECT * FROM delegations WHERE uuid = :u', ['u' => $uuid]); }

function delegation_validate(array $in): array
{
    $errors = [];
    $uuid = (string)($in['uuid'] ?? '');
    if (!is_uuid($uuid)) $errors[] = 'Skjemaet mangler en gyldig delegerings-ID. Last siden på nytt.';
    $title = trim((string)($in['title'] ?? ''));
    if ($title === '' || mb_strlen($title) > 200) $errors[] = 'Skriv en tittel (maks 200 tegn).';
    $desc = trim((string)($in['description'] ?? ''));
    if (mb_strlen($desc) > 8000) $errors[] = 'Beskrivelsen er for lang.';
    $customerId = ctype_digit((string)($in['customer_id'] ?? '')) ? (int)$in['customer_id'] : null;
    if (!$customerId || !val('SELECT 1 FROM customers WHERE id = :id', ['id' => $customerId])) $errors[] = 'Velg en kunde.';
    $projectId = ctype_digit((string)($in['project_id'] ?? '')) ? (int)$in['project_id'] : null;
    if ($projectId) {
        $pc = val('SELECT customer_id FROM projects WHERE id = :id', ['id' => $projectId]);
        if ($pc === null || (int)$pc !== $customerId) $errors[] = 'Prosjektet hører ikke til valgt kunde.';
    }
    $member = (string)($in['member_id'] ?? '');
    if (!is_trello_id($member)) $errors[] = 'Velg en ansvarlig fra tavlen.';
    $dueUtc = null;
    try { $dueUtc = oslo_to_utc_iso((string)($in['due_date'] ?? ''), (string)(($in['due_time'] ?? '') ?: '16:00')); }
    catch (InvalidArgumentException) { $errors[] = 'Velg en gyldig frist.'; }
    return [[
        'uuid' => $uuid, 'title' => $title, 'description' => $desc, 'customer_id' => $customerId, 'project_id' => $projectId,
        'member_id' => $member, 'due_iso' => $dueUtc, 'idea_id' => ctype_digit((string)($in['idea_id'] ?? '')) ? (int)$in['idea_id'] : null,
    ], $errors];
}

/**
 * Oppretter ett Trello-kort. Samme uuid gir aldri mer enn ett kort:
 *  - finnes raden og kortet er opprettet → returneres som den er
 *  - en annen forespørsel holder på → returneres som «pending»
 *  - utfallet er usikkert (timeout) → avklares mot Trello før noe nytt sendes
 */
function delegate_task(array $user, array $in): array
{
    [$d, $errors] = delegation_validate($in);
    if ($errors) throw new ValidationError($errors);
    $existing = delegation_by_uuid($d['uuid']);
    if ($existing) return delegation_resume($existing);

    $now = now_utc();
    try {
        db_insert('delegations', [
            'uuid' => $d['uuid'], 'created_by' => (int)$user['id'], 'title' => $d['title'], 'description' => $d['description'],
            'customer_id' => $d['customer_id'], 'project_id' => $d['project_id'], 'member_id' => $d['member_id'],
            'list_id' => cfg('TRELLO_START_LIST_ID'), 'due_utc' => trello_iso_to_utc($d['due_iso']), 'status' => 'pending',
            'idea_id' => $d['idea_id'], 'created_at' => $now, 'updated_at' => $now,
        ]);
    } catch (PDOException $e) {
        $existing = delegation_by_uuid($d['uuid']); // samtidig dobbeltklikk: den andre forespørselen vant
        if ($existing) return $existing;
        throw $e;
    }
    return delegation_send(delegation_by_uuid($d['uuid']), $user);
}

function delegation_resume(array $d): array
{
    $stale = strtotime($d['updated_at'] . ' UTC') < time() - 90;
    return match ($d['status']) {
        'pending', 'sending' => $stale ? delegation_reconcile($d) : $d,
        'uncertain' => delegation_reconcile($d),
        default => $d, // created, failed, not_found
    };
}

/** Eksplisitt nytt forsøk. Kun lov når vi vet at Trello ikke har kortet. */
function delegation_retry(array $d, array $user): array
{
    if (!in_array($d['status'], ['failed', 'not_found'], true)) {
        throw new ValidationError(['Denne delegeringen kan ikke sendes på nytt (status: ' . $d['status'] . ').']);
    }
    return delegation_send($d, $user);
}

function delegation_mark(int $id, array $data): array
{
    db_update('delegations', $data + ['updated_at' => now_utc()], 'id = :id', ['id' => $id]);
    return row('SELECT * FROM delegations WHERE id = :id', ['id' => $id]);
}

function delegation_send(array $d, array $user): array
{
    $id = (int)$d['id'];
    // Krev status-overgang fra failed/not_found/pending -> sending atomisk, så to forespørsler ikke sender samtidig.
    $claimed = q("UPDATE delegations SET status = 'sending', attempts = attempts + 1, updated_at = :n WHERE id = :id AND status IN ('pending','failed','not_found')",
        ['n' => now_utc(), 'id' => $id])->rowCount();
    if ($claimed !== 1) return row('SELECT * FROM delegations WHERE id = :id', ['id' => $id]);

    $missing = trello_missing_config(true);
    if ($missing) return delegation_mark($id, ['status' => 'failed', 'error' => 'Trello er ikke ferdig konfigurert: ' . implode(', ', $missing) . ' mangler.']);
    $board = (string)cfg('TRELLO_BOARD_ID');
    $startList = (string)cfg('TRELLO_START_LIST_ID');

    try {
        $lists = trello_request('GET', '/boards/' . rawurlencode($board) . '/lists', ['fields' => 'id,name', 'filter' => 'open']);
        if (!in_array($startList, array_column($lists, 'id'), true)) {
            return delegation_mark($id, ['status' => 'failed', 'error' => 'Startlisten (TRELLO_START_LIST_ID) finnes ikke som åpen liste på tavlen.']);
        }
        $members = trello_request('GET', '/boards/' . rawurlencode($board) . '/members', ['fields' => 'id,fullName']);
        if (!in_array($d['member_id'], array_column($members, 'id'), true)) {
            return delegation_mark($id, ['status' => 'failed', 'error' => 'Valgt person er ikke medlem av tavlen.']);
        }
    } catch (TrelloError $e) {
        return delegation_mark($id, ['status' => 'failed', 'error' => $e->getMessage() . ' Ingen kort ble opprettet.']);
    }

    $desc = trim((string)$d['description']);
    $desc = ($desc !== '' ? $desc . "\n\n" : '') . "---\n" . DELEGATION_MARKER . $d['uuid'];
    $dueIso = (new DateTimeImmutable($d['due_utc'], utc()))->format('Y-m-d\TH:i:s.000\Z');
    try {
        $card = trello_request('POST', '/cards', [], [
            'name' => $d['title'], 'desc' => $desc, 'idList' => $startList,
            'idMembers' => [$d['member_id']], 'due' => $dueIso, 'pos' => 'top',
        ]);
    } catch (TrelloError $e) {
        if ($e->maybeApplied) {
            return delegation_mark($id, ['status' => 'uncertain',
                'error' => $e->getMessage() . ' Kortet kan likevel være opprettet. Trykk «Sjekk status» før du prøver igjen.']);
        }
        return delegation_mark($id, ['status' => 'failed', 'error' => $e->getMessage() . ' Ingen kort ble opprettet.']);
    }
    if (!is_trello_id($card['id'] ?? null)) {
        return delegation_mark($id, ['status' => 'uncertain', 'error' => 'Trello svarte uten kort-ID. Trykk «Sjekk status».']);
    }
    return delegation_finalize(row('SELECT * FROM delegations WHERE id = :id', ['id' => $id]), $card, $user);
}

/** Lagrer bekreftet kort: kobling til kunde/prosjekt, cache og revisjonslogg. */
function delegation_finalize(array $d, array $card, ?array $user): array
{
    $memberOk = in_array($d['member_id'], (array)($card['idMembers'] ?? []), true);
    $listOk = !$d['list_id'] || ($card['idList'] ?? '') === $d['list_id'];
    return tx(function () use ($d, $card, $memberOk, $listOk, $user) {
        $now = now_utc();
        trello_store_card($card + ['closed' => false], $now);
        db_upsert('task_links', ['card_id' => $card['id'], 'customer_id' => $d['customer_id'], 'project_id' => $d['project_id'],
            'source' => 'delegering', 'linked_by' => $d['created_by'], 'linked_at' => $now], ['card_id']);
        if ($d['idea_id']) db_update('ideas', ['card_id' => $card['id'], 'status' => 'gjennomfort', 'updated_at' => $now], 'id = :id', ['id' => (int)$d['idea_id']]);
        $out = delegation_mark((int)$d['id'], [
            'status' => 'created', 'card_id' => $card['id'], 'card_url' => (string)($card['url'] ?? $card['shortUrl'] ?? ''),
            'member_confirmed' => $memberOk ? 1 : 0,
            'error' => $memberOk && $listOk ? null : 'Kortet ble opprettet, men Trello bekreftet ikke ' . (!$memberOk ? 'tildelingen' : 'startlisten') . '. Sjekk kortet i Trello.',
        ]);
        audit('task.delegate', 'card', $card['id'], [
            'tittel' => $d['title'], 'ansvarlig' => $d['member_id'], 'frist_utc' => $d['due_utc'],
            'kunde' => $d['customer_id'], 'prosjekt' => $d['project_id'], 'delegering' => $d['uuid'], 'tildelt_bekreftet' => $memberOk,
        ]);
        return $out;
    });
}

/** Avklarer usikkert utfall ved å lete etter referansen i kortbeskrivelsene på tavlen (også arkiverte kort). */
function delegation_reconcile(array $d): array
{
    try {
        $cards = trello_request('GET', '/boards/' . rawurlencode((string)cfg('TRELLO_BOARD_ID')) . '/cards',
            ['fields' => 'id,name,desc,idList,idMembers,due,dueComplete,url,shortUrl,closed,dateLastActivity', 'filter' => 'all']);
    } catch (TrelloError $e) {
        return delegation_mark((int)$d['id'], ['error' => 'Kunne ikke sjekke Trello: ' . $e->getMessage()]);
    }
    $needle = DELEGATION_MARKER . $d['uuid'];
    foreach ($cards as $c) {
        if (str_contains((string)($c['desc'] ?? ''), $needle) && is_trello_id($c['id'] ?? null)) {
            return delegation_finalize($d, $c, current_user());
        }
    }
    return delegation_mark((int)$d['id'], ['status' => 'not_found', 'error' => 'Trello har ikke dette kortet. Du kan trygt prøve igjen.']);
}

/** «Varsel bekreftet» vises bare for kortet administrator har bekreftet i en faktisk test. */
function notification_verified_for(?string $cardId): bool
{
    return $cardId !== null && $cardId !== '' && setting('trello_notify_verified_card') === $cardId;
}
