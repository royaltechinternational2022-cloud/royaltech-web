/* ============================================================
   RoyalTech — contact form endpoint
   ------------------------------------------------------------
   Receives the brief from the website form and emails it to the
   team. Nothing sensitive lives in the browser.

   SETUP — pick ONE transport and set its variables in your
   Vercel project (Settings -> Environment Variables):

   A) Resend (simplest; no dependency, verify royaltech.no once
      at resend.com/domains)
        RESEND_API_KEY = re_xxxxxxxx

   B) Your existing royaltech.no mailbox over SMTP
        SMTP_HOST = mail.royaltech.no
        SMTP_PORT = 465
        SMTP_USER = info@royaltech.no
        SMTP_PASS = ••••••••

   Optional:
        MAIL_TO   = info@royaltech.no,vishaal@royaltech.no
        MAIL_FROM = RoyalTech Website <noreply@royaltech.no>

   With neither configured the endpoint returns 503 and the form
   falls back to opening the visitor's own mail client, so the
   page keeps working either way.
   ============================================================ */

const TO = (process.env.MAIL_TO || 'info@royaltech.no,vishaal@royaltech.no')
  .split(',').map(s => s.trim()).filter(Boolean);
const FROM = process.env.MAIL_FROM || 'RoyalTech Website <noreply@royaltech.no>';

const LIMIT = 4000;
const clean = v => String(v == null ? '' : v).slice(0, LIMIT).trim();
const esc = v => clean(v).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/* --- naive per-instance throttle. Serverless instances are shed
       often, so this blunts bursts rather than replacing a real
       rate limiter; add one at the edge if abuse appears. --- */
const seen = new Map();
function throttled(ip) {
  const now = Date.now();
  for (const [k, t] of seen) if (now - t > 60000) seen.delete(k);
  const last = seen.get(ip);
  return !!last && now - last < 8000;
}
/* Recorded only once a submission is valid. Counting rejected
   attempts would lock out someone who mistypes their address and
   corrects it a couple of seconds later. */
function record(ip) { seen.set(ip, Date.now()); }

function buildEmail(d) {
  const rows = [
    ['Name', d.name],
    ['Company', d.company || '—'],
    ['Email', d.email],
    ['Region', d.region || '—'],
    ['Timeline', d.when || '—'],
    ['Interested in', (d.needs || []).join(', ') || '—'],
    ['Blueprint', d.blueprint ? d.blueprint.name : '—']
  ];

  const html = `<div style="font:15px/1.6 -apple-system,Segoe UI,Roboto,sans-serif;color:#17130A;max-width:620px">
  <p style="font:500 11px/1 monospace;letter-spacing:.18em;text-transform:uppercase;color:#8A6A18;margin:0 0 14px">
    New enquiry &middot; royaltech.no</p>
  <h2 style="font:600 20px/1.3 Georgia,serif;margin:0 0 18px">${esc(d.name)}${d.company ? ' &mdash; ' + esc(d.company) : ''}</h2>
  <table style="border-collapse:collapse;width:100%;margin-bottom:20px">
    ${rows.map(([k, v]) => `<tr>
      <td style="padding:7px 12px 7px 0;color:#6B6558;white-space:nowrap;vertical-align:top;border-bottom:1px solid #eee">${k}</td>
      <td style="padding:7px 0;border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join('')}
  </table>
  <p style="color:#6B6558;font-size:12px;margin:0 0 6px">What they wrote</p>
  <div style="padding:16px;background:#FAF7EF;border-left:3px solid #C9A227;white-space:pre-wrap">${esc(d.msg) || '(no message)'}</div>
  <p style="color:#8A8170;font-size:12px;margin-top:22px">Reply directly to this email to reach ${esc(d.email)}.</p>
</div>`;

  const text = rows.map(([k, v]) => `${k}: ${clean(v)}`).join('\n') + `\n\n${clean(d.msg)}`;
  const subject = `New enquiry — ${clean(d.company) || clean(d.name)}`;
  return { html, text, subject };
}

async function sendViaResend(mail, replyTo) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: FROM, to: TO, reply_to: replyTo,
      subject: mail.subject, html: mail.html, text: mail.text
    })
  });
  if (!res.ok) throw new Error('Resend ' + res.status + ' ' + (await res.text()).slice(0, 200));
}

async function sendViaSmtp(mail, replyTo) {
  const nodemailer = require('nodemailer');
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transport.sendMail({
    from: FROM, to: TO.join(','), replyTo,
    subject: mail.subject, html: mail.html, text: mail.text
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    // bots fill hidden fields; humans never see this one
    if (clean(body.website)) { res.status(200).json({ ok: true }); return; }

    const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    if (throttled(ip)) { res.status(429).json({ error: 'Too many submissions. Please wait a moment.' }); return; }

    const data = {
      name: clean(body.name),
      company: clean(body.company),
      email: clean(body.email),
      region: clean(body.region),
      when: clean(body.when),
      msg: clean(body.msg),
      needs: Array.isArray(body.needs) ? body.needs.slice(0, 20).map(clean) : [],
      blueprint: body.blueprint && body.blueprint.name ? { name: clean(body.blueprint.name) } : null
    };

    if (!data.name || !isEmail(data.email)) {
      res.status(400).json({ error: 'A name and a valid email address are required.' });
      return;
    }

    record(ip);
    const mail = buildEmail(data);

    if (process.env.RESEND_API_KEY) {
      await sendViaResend(mail, data.email);
    } else if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      await sendViaSmtp(mail, data.email);
    } else {
      // not configured yet — the form falls back to the visitor's mail client
      res.status(503).json({ error: 'Email transport not configured' });
      return;
    }

    res.status(200).json({ ok: true, to: TO.length });
  } catch (err) {
    console.error('[contact]', err && err.message);
    res.status(502).json({ error: 'Could not send right now' });
  }
};
