<?php
// Legger inn testdata fra prototypen (merket is_demo = 1). Kun utenfor produksjon.
//   php admin/bin/seed-demo.php
// Alle beløp, frister og kommentarer her er eksempeldata og fjernes med «Fjern testdata» under Innstillinger.
require __DIR__ . '/_cli.php';
if (is_production()) fail('Nekter å legge inn testdata når APP_ENV=production.');
migrate();
if (val('SELECT 1 FROM customers WHERE is_demo = 1')) fail('Testdata finnes allerede.');

$now = now_utc();
$pw = getenv('DEMO_PASSWORD') ?: 'Demo-passord-123';
$users = [];
foreach ([
    ['Suthassen', 'suthassen@example.test', 'admin', 'write', 'suthassen'],
    ['Warzan', 'warzan@example.test', 'koordinator', 'read', 'warzan'],
    ['Zaheer', 'zaheer@example.test', 'medarbeider', 'none', 'zaheer'],
    ['Økonomi Test', 'okonomi@example.test', 'medarbeider', 'write', null],
] as [$name, $email, $role, $fin, $trello]) {
    $id = val('SELECT id FROM users WHERE email = :e', ['e' => $email]);
    if (!$id) {
        $id = db_insert('users', ['name' => $name, 'email' => $email, 'password_hash' => password_hash($pw, PASSWORD_DEFAULT), 'role' => $role,
            'finance_access' => $fin, 'trello_member_id' => $trello ? (cfg('TRELLO_FAKE') === '1' ? substr(hash('sha1', "m$trello"), 0, 24) : null) : null,
            'active' => 1, 'must_change_password' => 0, 'created_at' => $now, 'updated_at' => $now]);
    }
    $users[$name] = (int)$id;
}

$customers = [];
$names = ['Marajah Catering' => 'aktiv', 'Plaza Event' => 'avklaring', 'Fjordkafé AS' => 'aktiv', 'Nordlys Tannklinikk' => 'aktiv', 'Bergen Flyttebyrå' => 'aktiv',
    'Oslo Hudpleie' => 'aktiv', 'Grønland Bakeri' => 'aktiv', 'Vestkant Eiendom' => 'aktiv', 'Lofoten Opplevelser' => 'aktiv', 'Kystlinje Transport' => 'aktiv',
    'Smak av Sri Lanka' => 'aktiv', 'Trondheim Treningssenter' => 'aktiv', 'Byens Blomster' => 'aktiv', 'Nordic Auto Service' => 'aktiv', 'Sjøbris Hotell' => 'aktiv',
    'Fjellstua Restaurant' => 'aktiv', 'Gammel Kunde AS' => 'avsluttet', 'Polar Regnskap' => 'aktiv'];
foreach ($names as $n => $st) {
    $customers[$n] = db_insert('customers', ['name' => $n, 'status' => $st, 'contact_person' => 'Kontaktperson ' . explode(' ', $n)[0], 'email' => 'post@' . strtolower(preg_replace('/[^a-z]/i', '', $n)) . '.example',
        'phone' => '+47 400 00 ' . str_pad((string)count($customers), 3, '0', STR_PAD_LEFT), 'services' => 'Nettside, sosiale medier', 'account_manager_id' => $users['Warzan'],
        'notes' => $n === 'Plaza Event' ? 'Status uavklart – venter på svar om videre samarbeid.' : null, 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
$projects = [];
foreach ([['Ny nettside med nettbestilling', 'Marajah Catering', 'pagar'], ['SoMe-pakke desember', 'Fjordkafé AS', 'pagar'], ['SEO-løft', 'Nordlys Tannklinikk', 'pagar'], ['Eventside', 'Plaza Event', 'planlagt']] as [$p, $c, $st]) {
    $projects[$p] = db_insert('projects', ['name' => $p, 'customer_id' => $customers[$c], 'manager_id' => $users['Warzan'], 'start_date' => date('Y-m-d', strtotime('-30 days')),
        'due_date' => date('Y-m-d', strtotime('+30 days')), 'status' => $st, 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
db_insert('project_members', ['project_id' => $projects['Ny nettside med nettbestilling'], 'user_id' => $users['Zaheer']]);

// Økonomi: denne måneden gir inntekter 54 800, utgifter 4 349 og resultat 50 451 (tallene fra prototypen).
$month = substr(today(), 0, 7);
foreach ([[32000_00, 'Nettside', 'Marajah Catering'], [12800_00, 'Sosiale medier', 'Fjordkafé AS'], [10000_00, 'Konsulenttimer', 'Nordlys Tannklinikk']] as $i => [$a, $cat, $c]) {
    db_insert('income', ['amount_ore' => $a, 'date' => $month . '-0' . ($i + 1), 'customer_id' => $customers[$c], 'category' => $cat, 'description' => 'Testdata', 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
foreach ([[1249_00, 'Programvare', 'Adobe'], [600_00, 'Hosting', 'Hostinger'], [2500_00, 'Annonser', 'Meta']] as $i => [$a, $cat, $s]) {
    db_insert('expenses', ['amount_ore' => $a, 'date' => $month . '-0' . ($i + 1), 'category' => $cat, 'supplier' => $s, 'description' => 'Testdata', 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
for ($m = 1; $m <= 11; $m++) {
    $d = date('Y-m-15', strtotime("first day of -$m month"));
    db_insert('income', ['amount_ore' => (30000 + 2500 * ((7 * $m) % 9)) * 100, 'date' => $d, 'customer_id' => $customers['Marajah Catering'], 'category' => 'Nettside', 'description' => 'Testdata', 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
    db_insert('expenses', ['amount_ore' => (9000 + 1200 * ((5 * $m) % 7)) * 100, 'date' => $d, 'category' => 'Drift', 'supplier' => 'Diverse', 'description' => 'Testdata', 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
// Utestående 17 200 fordelt på to åpne fakturaer (én forfalt), pluss én betalt fra forrige måned.
foreach ([['RT-1041', 'royaltech', 'Plaza Event', 9700_00, '-20 days', '-6 days', null], ['SS-207', 'swiftsync', 'Fjordkafé AS', 7500_00, '-3 days', '+11 days', null],
          ['RT-1038', 'royaltech', 'Marajah Catering', 15000_00, '-50 days', '-36 days', '-40 days']] as [$no, $co, $c, $a, $iss, $due, $paid]) {
    $iid = db_insert('invoices', ['number' => $no, 'company' => $co, 'customer_id' => $customers[$c], 'amount_ore' => $a, 'issued_date' => date('Y-m-d', strtotime($iss)),
        'due_date' => date('Y-m-d', strtotime($due)), 'paid_date' => $paid ? date('Y-m-d', strtotime($paid)) : null, 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
    if ($paid) invoice_sync_income(row('SELECT * FROM invoices WHERE id = :id', ['id' => $iid]), ['id' => $users['Suthassen']]);
}
foreach ([['Instagram', 'Marajah Catering', 'Julemeny – karusell med 5 bilder', '+2 days', 'planlagt'], ['Facebook', 'Fjordkafé AS', 'Ukens kake', '+4 days', 'klar'],
          ['LinkedIn', 'Nordlys Tannklinikk', 'Ny ansatt-presentasjon', '-3 days', 'publisert']] as [$ch, $c, $txt, $when, $st]) {
    db_insert('social_posts', ['customer_id' => $customers[$c], 'channel' => $ch, 'content' => $txt, 'responsible_id' => $users['Warzan'], 'planned_date' => date('Y-m-d', strtotime($when)),
        'status' => $st, 'published_url' => $st === 'publisert' ? 'https://www.linkedin.com/feed/' : null, 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
foreach ([['Sentrum Frisør', 'Ny', 'Nettside', '+1 day'], ['Havna Sjømat', 'kontaktet', 'Henvisning', '+3 days'], ['Plaza Event', 'tilbud', 'Telefon', '-1 day']] as [$co, $st, $src, $f]) {
    db_insert('leads', ['company' => $co, 'contact_person' => 'Daglig leder', 'source' => $src, 'responsible_id' => $users['Warzan'], 'next_followup' => date('Y-m-d', strtotime($f)),
        'status' => strtolower($st), 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);
}
db_insert('ideas', ['title' => 'Fast månedspakke for restauranter', 'description' => 'Nettside + SoMe + Google Business til fast pris.', 'category' => 'Tjeneste', 'responsible_id' => $users['Suthassen'],
    'status' => 'vurderes', 'created_by' => $users['Suthassen'], 'is_demo' => 1, 'created_at' => $now, 'updated_at' => $now]);

if (cfg('TRELLO_FAKE') === '1') {
    trello_sync(true);
    $links = ['Oppdater menyprisene' => ['Marajah Catering', 'Ny nettside med nettbestilling'], 'Godkjenn ukens innlegg' => ['Fjordkafé AS', 'SoMe-pakke desember'], 'Test nettbestillingen' => ['Marajah Catering', 'Ny nettside med nettbestilling']];
    foreach ($links as $card => [$c, $p]) {
        $cid = val('SELECT card_id FROM trello_cards WHERE name = :n', ['n' => $card]);
        if ($cid) db_upsert('task_links', ['card_id' => $cid, 'customer_id' => $customers[$c], 'project_id' => $projects[$p], 'source' => 'manuell', 'linked_by' => $users['Suthassen'], 'linked_at' => $now], ['card_id']);
    }
}
out('Testdata lagt inn. Innlogging: suthassen@example.test / warzan@example.test / zaheer@example.test / okonomi@example.test (passord fra DEMO_PASSWORD eller standard).');
