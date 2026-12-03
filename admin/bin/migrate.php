<?php
// Kjører ventende migrasjoner:  php admin/bin/migrate.php
require __DIR__ . '/_cli.php';
$applied = migrate();
out($applied ? 'Kjørte: ' . implode(', ', $applied) : 'Databasen er oppdatert – ingen migrasjoner ventet.');
