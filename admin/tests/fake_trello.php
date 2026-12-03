<?php
/* ============================================================
   Falsk Trello-API for tester og lokal demo (TRELLO_FAKE=1).
   Aldri i produksjon. Tilstanden lagres i en JSON-fil.
   ============================================================ */
declare(strict_types=1);

final class FakeTrello
{
    public array $s;
    public array $log = [];

    public function __construct(private ?string $file = null)
    {
        $this->s = ($file && is_file($file)) ? json_decode((string)file_get_contents($file), true) : self::fixture();
    }

    public static function id(string $seed): string { return substr(hash('sha1', $seed), 0, 24); }

    public static function fixture(): array
    {
        $board = self::id('board');
        $lists = [];
        foreach (['Innboks', 'Pågår', 'Til kontroll', 'Fullført'] as $i => $n) $lists[] = ['id' => self::id("list$i"), 'name' => $n, 'pos' => ($i + 1) * 1024, 'closed' => false];
        $members = [];
        foreach (['Warzan' => 'warzan', 'Zaheer' => 'zaheer', 'Suthassen' => 'suthassen', 'Testbruker' => 'testbruker'] as $n => $u) $members[] = ['id' => self::id("m$u"), 'fullName' => $n, 'username' => $u];
        $d = fn(string $mod) => (new DateTimeImmutable('today 15:00', new DateTimeZone('UTC')))->modify($mod)->format('Y-m-d\TH:i:s.000\Z');
        $card = fn($k, $name, $list, $mem, $due, $desc = '') => ['id' => self::id("card$k"), 'name' => $name, 'desc' => $desc, 'idList' => $lists[$list]['id'],
            'idMembers' => array_map(fn($m) => $members[$m]['id'], $mem), 'due' => $due, 'dueComplete' => false, 'closed' => false, 'idBoard' => $board,
            'url' => 'https://trello.com/c/fake' . $k . '/demo', 'shortUrl' => 'https://trello.com/c/fake' . $k, 'dateLastActivity' => $d('-1 day')];
        $cards = [
            $card(1, 'Oppdater menyprisene', 2, [1], $d('+1 day'), 'Nye priser fra kunden ligger i e-posten.'),
            $card(2, 'Godkjenn ukens innlegg', 0, [0], $d('+2 days')),
            $card(3, 'Test nettbestillingen', 1, [2], $d('-2 days')),
            $card(4, 'Sett opp Google Business-profil', 0, [1], null),
            $card(5, 'Lever logo-varianter', 3, [3], $d('-5 days')),
        ];
        $actions = [
            $cards[0]['id'] => [
                ['id' => self::id('a2'), 'date' => $d('-2 hours'), 'data' => ['text' => 'Menyprisene er oppdatert på testsiden.'], 'memberCreator' => ['fullName' => 'Zaheer', 'username' => 'zaheer']],
                ['id' => self::id('a1'), 'date' => $d('-1 day'), 'data' => ['text' => "Takk! Jeg sjekker prisene før vi publiserer.\n<b>Ikke HTML</b>"], 'memberCreator' => ['fullName' => 'Warzan', 'username' => 'warzan']],
            ],
        ];
        for ($i = 0; $i < 13; $i++) {
            $actions[$cards[0]['id']][] = ['id' => self::id("old$i"), 'date' => $d('-' . ($i + 2) . ' days'), 'data' => ['text' => 'Eldre kommentar ' . ($i + 1)], 'memberCreator' => ['fullName' => 'Warzan']];
        }
        return ['board' => ['id' => $board, 'shortLink' => 'pCYI0os4', 'name' => 'RoyalTech - WorkFlow', 'url' => 'https://trello.com/b/pCYI0os4/royaltech-workflow', 'closed' => false],
            'me' => ['fullName' => 'Integrasjon', 'username' => 'royaltech_integrasjon'], 'lists' => $lists, 'members' => $members, 'cards' => $cards, 'actions' => $actions, 'fail' => [], 'seq' => 100];
    }

    private function save(): void { if ($this->file) file_put_contents($this->file, json_encode($this->s, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)); }

    public function failNext(string $what, int $times = 1): void { for ($i = 0; $i < $times; $i++) $this->s['fail'][] = $what; $this->save(); }

    public function transport(): callable
    {
        return function (string $method, string $url, array $headers, ?string $body): array {
            $this->log[] = [$method, $url, $headers, $body];
            $u = parse_url($url);
            $path = substr($u['path'], 2); // fjern «/1»
            parse_str($u['query'] ?? '', $q);
            $fail = array_shift($this->s['fail']);
            $this->save();
            if ($fail === '401') return $this->res(401, 'invalid token');
            if ($fail === '429') return $this->res(429, 'rate limited');
            if ($fail === '500') return $this->res(500, 'oops');
            if ($fail === 'connect') return ['status' => 0, 'body' => '', 'errno' => 7, 'error' => 'connect failed', 'headers' => []];
            if ($fail === 'timeout') return ['status' => 0, 'body' => '', 'errno' => 28, 'error' => 'timed out', 'headers' => []];
            $auth = implode("\n", $headers);
            if (!str_contains($auth, 'oauth_token="') || str_contains($url, 'token=')) return $this->res(401, 'unauthorized');

            $b = $this->s['board'];
            $isBoard = fn($id) => $id === $b['id'] || $id === $b['shortLink'];
            if ($method === 'GET' && $path === '/members/me') return $this->json($this->s['me']);
            if ($method === 'GET' && preg_match('#^/boards/([^/]+)$#', $path, $m)) return $isBoard($m[1]) ? $this->json($b) : $this->res(404, 'not found');
            if ($method === 'GET' && preg_match('#^/boards/([^/]+)/(lists|members|cards)$#', $path, $m)) {
                if (!$isBoard($m[1])) return $this->res(404, 'not found');
                $items = $this->s[$m[2]];
                if ($m[2] === 'cards' && ($q['filter'] ?? 'visible') !== 'all') $items = array_values(array_filter($items, fn($c) => !$c['closed']));
                return $this->json($items);
            }
            if ($method === 'GET' && preg_match('#^/cards/([0-9a-f]{24})$#', $path, $m)) {
                foreach ($this->s['cards'] as $c) if ($c['id'] === $m[1]) return $this->json($c);
                return $this->res(404, 'not found');
            }
            if ($method === 'GET' && preg_match('#^/cards/([0-9a-f]{24})/actions$#', $path, $m)) {
                $all = $this->s['actions'][$m[1]] ?? [];
                if (!empty($q['before'])) { $idx = array_search($q['before'], array_column($all, 'id'), true); $all = $idx === false ? [] : array_slice($all, $idx + 1); }
                return $this->json(array_slice($all, 0, (int)($q['limit'] ?? 50)));
            }
            if ($method === 'POST' && $path === '/cards') {
                $in = json_decode((string)$body, true);
                $id = self::id('new' . (++$this->s['seq']));
                $card = ['id' => $id, 'name' => $in['name'], 'desc' => $in['desc'] ?? '', 'idList' => $in['idList'], 'idMembers' => (array)($in['idMembers'] ?? []),
                    'due' => $in['due'] ?? null, 'dueComplete' => false, 'closed' => false, 'idBoard' => $b['id'],
                    'url' => 'https://trello.com/c/fake' . $this->s['seq'] . '/ny', 'shortUrl' => 'https://trello.com/c/fake' . $this->s['seq'], 'dateLastActivity' => gmdate('Y-m-d\TH:i:s.000\Z')];
                $this->s['cards'][] = $card;
                $this->save();
                if ($fail === 'timeout_after_create') return ['status' => 0, 'body' => '', 'errno' => 28, 'error' => 'timed out', 'headers' => []];
                return $this->json($card);
            }
            return $this->res(404, 'not found');
        };
    }

    private function json(array $d): array { return ['status' => 200, 'body' => json_encode($d), 'errno' => 0, 'error' => '', 'headers' => []]; }
    private function res(int $s, string $b): array { return ['status' => $s, 'body' => $b, 'errno' => 0, 'error' => '', 'headers' => []]; }

    /** Hjelper for tester: flytt kort og legg til kommentar «i Trello». */
    public function moveCard(string $cardId, int $listIndex): void
    {
        foreach ($this->s['cards'] as &$c) if ($c['id'] === $cardId) $c['idList'] = $this->s['lists'][$listIndex]['id'];
        unset($c);
        $this->save();
    }
    public function addComment(string $cardId, string $author, string $text): string
    {
        $id = self::id('c' . (++$this->s['seq']));
        $this->s['actions'][$cardId] ??= [];
        array_unshift($this->s['actions'][$cardId], ['id' => $id, 'date' => gmdate('Y-m-d\TH:i:s.000\Z'), 'data' => ['text' => $text], 'memberCreator' => ['fullName' => $author]]);
        $this->save();
        return $id;
    }
}
