<?php
/* ============================================================
   RoyalTech — contact form endpoint (Hostinger / any PHP host)
   ------------------------------------------------------------
   The Node version in api/contact.js is for Vercel. Hostinger
   shared hosting runs PHP, so this is the one that will actually
   execute there. Both send the same email to the same people.

   SETUP on Hostinger:
     1. Upload this file to the site root (public_html/).
     2. In hPanel -> Emails, confirm info@royaltech.no exists.
     3. Set SMTP_PASS below, or better, put it in a .env-style
        include outside public_html and require it here.
     4. index.html already posts to /contact.php.

   Uses SMTP through your own royaltech.no mailbox so messages
   are authenticated (SPF/DKIM) and do not land in spam, which
   is what happens with bare mail() on shared hosting.
   ============================================================ */

declare(strict_types=1);

// ---- configuration -------------------------------------------------
$RECIPIENTS = ['info@royaltech.no', 'vishaal@royaltech.no'];

$SMTP_HOST = getenv('SMTP_HOST') ?: 'smtp.hostinger.com';
$SMTP_PORT = (int)(getenv('SMTP_PORT') ?: 465);
$SMTP_USER = getenv('SMTP_USER') ?: 'info@royaltech.no';
$SMTP_PASS = getenv('SMTP_PASS') ?: '';          // set this in hPanel or an include
$FROM_NAME = 'RoyalTech Website';

// ---- helpers -------------------------------------------------------
function fail(int $code, string $msg): void {
    http_response_code($code);
    echo json_encode(['error' => $msg]);
    exit;
}
function clean($v, int $max = 4000): string {
    return trim(mb_substr((string)($v ?? ''), 0, $max));
}
function esc(string $v): string {
    return htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
/* Header injection guard: a newline in a header field lets an
   attacker append arbitrary headers, so strip CR/LF entirely. */
function headerSafe(string $v): string {
    return str_replace(["\r", "\n", "%0a", "%0d"], '', $v);
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'Method not allowed');
}

$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '[]', true);
if (!is_array($body)) $body = $_POST;

// bots fill hidden fields; humans never see this one
if (clean($body['website'] ?? '') !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

$name    = clean($body['name'] ?? '', 200);
$email   = clean($body['email'] ?? '', 200);
$company = clean($body['company'] ?? '', 200);
$region  = clean($body['region'] ?? '', 100);
$when    = clean($body['when'] ?? '', 100);
$msg     = clean($body['msg'] ?? '', 4000);
$needs   = is_array($body['needs'] ?? null)
    ? implode(', ', array_map(fn($n) => clean($n, 40), array_slice($body['needs'], 0, 20)))
    : '';
$blueprint = clean($body['blueprint']['name'] ?? '', 120);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail(400, 'A name and a valid email address are required.');
}

/* Simple throttle: one accepted submission per IP per 8 seconds.
   Recorded only after validation passes, so correcting a typo is
   never punished. */
$ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$ip = explode(',', (string)$ip)[0];
$stamp = sys_get_temp_dir() . '/rt_' . md5($ip);
if (is_file($stamp) && (time() - filemtime($stamp)) < 8) {
    fail(429, 'That went through a moment ago — give it a few seconds.');
}
@touch($stamp);

// ---- compose -------------------------------------------------------
$rows = [
    'Name'          => $name,
    'Company'       => $company !== '' ? $company : '—',
    'Email'         => $email,
    'Region'        => $region !== '' ? $region : '—',
    'Timeline'      => $when !== '' ? $when : '—',
    'Interested in' => $needs !== '' ? $needs : '—',
    'Blueprint'     => $blueprint !== '' ? $blueprint : '—',
];

$tableRows = '';
foreach ($rows as $k => $v) {
    $tableRows .= '<tr><td style="padding:7px 12px 7px 0;color:#6B6558;white-space:nowrap;'
        . 'vertical-align:top;border-bottom:1px solid #eee">' . esc($k) . '</td>'
        . '<td style="padding:7px 0;border-bottom:1px solid #eee">' . esc($v) . '</td></tr>';
}

$html = '<div style="font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#17130A;max-width:620px">'
    . '<p style="font:500 11px/1 monospace;letter-spacing:.18em;text-transform:uppercase;color:#8A6A18;margin:0 0 14px">'
    . 'New enquiry &middot; royaltech.no</p>'
    . '<h2 style="font:600 20px/1.3 Georgia,serif;margin:0 0 18px">' . esc($name)
    . ($company !== '' ? ' &mdash; ' . esc($company) : '') . '</h2>'
    . '<table style="border-collapse:collapse;width:100%;margin-bottom:20px">' . $tableRows . '</table>'
    . '<p style="color:#6B6558;font-size:12px;margin:0 0 6px">What they wrote</p>'
    . '<div style="padding:16px;background:#FAF7EF;border-left:3px solid #C9A227;white-space:pre-wrap">'
    . ($msg !== '' ? esc($msg) : '(no message)') . '</div>'
    . '<p style="color:#8A8170;font-size:12px;margin-top:22px">Reply directly to this email to reach '
    . esc($email) . '.</p></div>';

$subject = 'New enquiry — ' . ($company !== '' ? $company : $name);

// ---- send ----------------------------------------------------------
$sent = false;

if ($SMTP_PASS !== '') {
    $sent = smtpSend($SMTP_HOST, $SMTP_PORT, $SMTP_USER, $SMTP_PASS,
                     $FROM_NAME, $RECIPIENTS, $subject, $html, $email);
}

if (!$sent) {
    // last resort on hosts where SMTP is blocked
    $headers = "MIME-Version: 1.0\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\n"
        . 'From: ' . headerSafe($FROM_NAME) . ' <' . headerSafe($SMTP_USER) . ">\r\n"
        . 'Reply-To: ' . headerSafe($email) . "\r\n";
    $sent = @mail(implode(',', $RECIPIENTS), headerSafe($subject), $html, $headers);
}

if (!$sent) fail(502, 'Could not send right now');

echo json_encode(['ok' => true, 'to' => count($RECIPIENTS)]);

// ---- minimal SMTP client (no Composer needed on shared hosting) -----
function smtpSend(string $host, int $port, string $user, string $pass, string $fromName,
                  array $to, string $subject, string $html, string $replyTo): bool {
    $transport = $port === 465 ? 'ssl://' : '';
    $fp = @stream_socket_client($transport . $host . ':' . $port, $errno, $errstr, 20);
    if (!$fp) return false;
    stream_set_timeout($fp, 20);

    $read = function () use ($fp): string {
        $out = '';
        while ($line = fgets($fp, 515)) {
            $out .= $line;
            if (isset($line[3]) && $line[3] === ' ') break;
        }
        return $out;
    };
    $cmd = function (string $c, string $expect) use ($fp, $read): bool {
        fwrite($fp, $c . "\r\n");
        return str_starts_with(ltrim($read()), $expect);
    };

    $read();
    $ehlo = 'EHLO ' . (($_SERVER['SERVER_NAME'] ?? 'royaltech.no'));
    if (!$cmd($ehlo, '250')) { fclose($fp); return false; }

    if ($port === 587) {                       // STARTTLS path
        if (!$cmd('STARTTLS', '220')) { fclose($fp); return false; }
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            fclose($fp); return false;
        }
        if (!$cmd($ehlo, '250')) { fclose($fp); return false; }
    }

    if (!$cmd('AUTH LOGIN', '334')) { fclose($fp); return false; }
    if (!$cmd(base64_encode($user), '334')) { fclose($fp); return false; }
    if (!$cmd(base64_encode($pass), '235')) { fclose($fp); return false; }
    if (!$cmd('MAIL FROM:<' . $user . '>', '250')) { fclose($fp); return false; }

    foreach ($to as $rcpt) {
        if (!$cmd('RCPT TO:<' . $rcpt . '>', '250')) { fclose($fp); return false; }
    }
    if (!$cmd('DATA', '354')) { fclose($fp); return false; }

    $headers = 'From: ' . headerSafe($fromName) . ' <' . headerSafe($user) . ">\r\n"
        . 'To: ' . headerSafe(implode(', ', $to)) . "\r\n"
        . 'Reply-To: ' . headerSafe($replyTo) . "\r\n"
        . 'Subject: =?UTF-8?B?' . base64_encode($subject) . "?=\r\n"
        . "MIME-Version: 1.0\r\n"
        . "Content-Type: text/html; charset=UTF-8\r\n"
        . "Content-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($html));

    // a lone "." on its own line terminates DATA, so protect any in the body
    $headers = preg_replace('/^\./m', '..', $headers);

    fwrite($fp, $headers . "\r\n.\r\n");
    $ok = str_starts_with(ltrim($read()), '250');
    $cmd('QUIT', '221');
    fclose($fp);
    return $ok;
}
