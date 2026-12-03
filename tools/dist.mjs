/* ============================================================
   RoyalTech — Hostinger package
   Assembles exactly what belongs in public_html, and nothing
   else. Run: node tools/dist.mjs
   ============================================================ */
import { cpSync, mkdirSync, rmSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const files = [
  'index.html', 'careers.html', 'privacy.html', 'cookies.html',
  'terms.html', 'accessibility.html', '404.html',
  'contact.php', '.htaccess', 'robots.txt', 'sitemap.xml'
];

for (const f of files) {
  if (!existsSync(f)) { console.warn('  missing:', f); continue; }
  cpSync(f, join(OUT, f));
}
cpSync('assets', join(OUT, 'assets'), { recursive: true });

// RoyalTech Arbeidsrom (/admin): PHP-app. Tester, lokal lagring, lokal .env og dev-router publiseres ikke.
const ADMIN_SKIP = [/^admin\/tests(\/|$)/, /^admin\/storage\/(?!\.htaccess$)/, /^admin\/\.env$/, /^admin\/dev-router\.php$/, /\.md$/];
cpSync('admin', join(OUT, 'admin'), {
  recursive: true,
  filter: (src) => !ADMIN_SKIP.some((re) => re.test(src.replace(/\\/g, '/'))),
});

// tally
let bytes = 0, count = 0;
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else { bytes += s.size; count++; }
  }
})(OUT);

console.log(`dist/ ready — ${count} files, ${(bytes / 1024 / 1024).toFixed(2)} MB`);
console.log('Upload the CONTENTS of dist/ into public_html/');
