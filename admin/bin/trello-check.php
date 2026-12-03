<?php
// Tester Trello-oppsettet fra kommandolinjen:  php admin/bin/trello-check.php
require __DIR__ . '/_cli.php';
if ($missing = trello_missing_config(true)) fail('Mangler: ' . implode(', ', $missing));
try {
    $me = trello_request('GET', '/members/me', ['fields' => 'fullName,username']);
    out('OK  /members/me → ' . $me['fullName'] . ' (@' . $me['username'] . ')');
    $b = trello_request('GET', '/boards/' . cfg('TRELLO_BOARD_ID'), ['fields' => 'name,url']);
    out('OK  /boards/{id} → ' . $b['name'] . ' ' . $b['url']);
    $lists = trello_request('GET', '/boards/' . cfg('TRELLO_BOARD_ID') . '/lists', ['fields' => 'id,name', 'filter' => 'open']);
    foreach ($lists as $l) out(sprintf('    liste %s  %s%s  → %s', $l['id'], $l['name'], $l['id'] === cfg('TRELLO_START_LIST_ID') ? ' [START]' : '', TRELLO_STATUS[trello_guess_status($l['name']) ?? ''] ?? 'ikke gjenkjent'));
    if (!in_array(cfg('TRELLO_START_LIST_ID'), array_column($lists, 'id'), true)) out('FEIL TRELLO_START_LIST_ID er ikke en åpen liste på tavlen.');
    $members = trello_request('GET', '/boards/' . cfg('TRELLO_BOARD_ID') . '/members', ['fields' => 'id,fullName']);
    foreach ($members as $m) out(sprintf('    medlem %s  %s', $m['id'], $m['fullName']));
    $r = trello_sync(true);
    out($r['ok'] ? 'OK  synk fullført' : 'FEIL synk: ' . $r['error']);
} catch (TrelloError $e) {
    fail('FEIL ' . $e->getMessage());
}
