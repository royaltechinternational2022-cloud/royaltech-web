<?php
// Oppretter en administrator:  php admin/bin/create-admin.php --email=navn@royaltech.no --name="Navn Navnesen"
// Passordet leses fra miljøvariabelen ADMIN_PASSWORD eller spørres om interaktivt (vises ikke i shell-historikken).
require __DIR__ . '/_cli.php';
migrate();
$email = mb_strtolower((string)arg('email'));
$name = (string)arg('name');
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $name === '') fail('Bruk: php admin/bin/create-admin.php --email=... --name="..."');
$pw = getenv('ADMIN_PASSWORD') ?: '';
if ($pw === '') { fwrite(STDOUT, 'Passord (minst 10 tegn): '); system('stty -echo'); $pw = trim((string)fgets(STDIN)); system('stty echo'); fwrite(STDOUT, PHP_EOL); }
if ($p = password_problem($pw)) fail($p);
if (val('SELECT 1 FROM users WHERE email = :e', ['e' => $email])) fail('Brukeren finnes allerede.');
$now = now_utc();
$id = db_insert('users', ['name' => $name, 'email' => $email, 'password_hash' => password_hash($pw, PASSWORD_DEFAULT), 'role' => 'admin',
    'finance_access' => 'write', 'active' => 1, 'must_change_password' => 0, 'created_at' => $now, 'updated_at' => $now]);
audit('user.create', 'user', $id, ['bruker' => $email, 'rolle' => 'admin', 'kilde' => 'cli']);
out("Administrator opprettet (id $id).");
