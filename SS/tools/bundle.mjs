/* ============================================================
   SwiftSync — single-file bundler
   Inlines every stylesheet and script into one self-contained
   document. Two outputs:
     build/swiftsync.html   full standalone page (open anywhere)
     build/artifact.html    same page, minus the document shell,
                            for hosts that supply their own
   Run: node build.mjs
   ============================================================ */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');  // SS root
const read = p => readFileSync(join(root, p), 'utf8');

let html = read('index.html');

// inline <link rel="stylesheet" href="assets/..."> (leave remote hosts alone)
html = html.replace(
  /<link rel="stylesheet" href="(assets\/[^"]+)">/g,
  (_, href) => `<style>\n/* ${href} */\n${read(href)}\n</style>`
);

// inline <script src="assets/...">
html = html.replace(
  /<script src="(assets\/[^"]+)"><\/script>/g,
  (_, src) => `<script>\n/* ${src} */\n${read(src)}\n</script>`
);

// inline every local image as a data URI so the file stands alone.
// CSS was inlined above, so its url("../img/x.png") references are now
// relative to the document and resolve to assets/img/x.png.
const dataURI = rel => {
  const mime = rel.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  return 'data:' + mime + ';base64,' + readFileSync(join(root, rel)).toString('base64');
};
html = html
  .replace(/(src|href)="(assets\/img\/[^"]+\.(?:png|svg))"/g, (_, attr, rel) => `${attr}="${dataURI(rel)}"`)
  .replace(/url\("\.\.\/img\/([^"]+\.(?:png|svg))"\)/g, (_, name) => `url("${dataURI('assets/img/' + name)}")`);

mkdirSync(join(root, 'build'), { recursive: true });
writeFileSync(join(root, 'build/swiftsync.html'), html);

// artifact variant: strip the document shell, keep head + body contents
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];

// the host supplies charset/viewport/theme-color; keep title, fonts, styles, JSON-LD
const keep = head
  .replace(/<meta charset[^>]*>/g, '')
  .replace(/<meta name="viewport"[^>]*>/g, '')
  .replace(/<meta name="theme-color"[^>]*>/g, '')
  .replace(/<meta property="og:[^>]*>/g, '')
  .replace(/<meta name="twitter:[^>]*>/g, '')
  .replace(/<link rel="canonical"[^>]*>/g, '')
  .replace(/<link rel="icon"[^>]*>/g, '')
  .replace(/\n{3,}/g, '\n\n');

// gallery name is the brand itself; the descriptive SEO title stays on the real site
const artifactHead = keep.replace(/<title>[^<]*<\/title>/, '<title>SwiftSync Digital</title>');
writeFileSync(join(root, 'build/artifact.html'), artifactHead.trim() + '\n' + body.trim() + '\n');

const kb = n => (n / 1024).toFixed(1) + ' KB';
console.log('build/swiftsync.html', kb(html.length));
console.log('build/artifact.html ', kb((keep + body).length));
