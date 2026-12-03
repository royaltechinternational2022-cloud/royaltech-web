<?php
declare(strict_types=1);

define('ADMIN_ROOT', dirname(__DIR__));
date_default_timezone_set('Europe/Oslo');
mb_internal_encoding('UTF-8');

foreach (['core', 'auth', 'trello', 'domain', 'view', 'entities'] as $f) require __DIR__ . '/lib/' . $f . '.php';
foreach (['core', 'tasks', 'modules', 'admin'] as $f) require __DIR__ . '/pages/' . $f . '.php';

// Lokal demo uten ekte Trello-tilgang. Kan ikke slås på i produksjon.
if (cfg('TRELLO_FAKE') === '1' && !is_production() && is_file(ADMIN_ROOT . '/tests/fake_trello.php')) {
    require_once ADMIN_ROOT . '/tests/fake_trello.php';
    trello_transport((new FakeTrello(ADMIN_ROOT . '/storage/fake-trello.json'))->transport());
}
