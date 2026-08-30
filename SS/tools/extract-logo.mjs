/* ============================================================
   SwiftSync — lift the logo off its mulberry background
   ------------------------------------------------------------
   The artwork is white plus one pink; the background is a flat
   mulberry. Keying on straight colour distance would leave the
   pink word at ~58% alpha and wash it out, so this keys on how
   far each channel rises ABOVE the background, then unpremultiplies
   to recover the true artwork colour — which keeps antialiased
   edges clean instead of fringed.

   Outputs:
     assets/img/logo.png       artwork as drawn (for dark grounds)
     assets/img/logo-dark.png  recoloured for light grounds
   Run from SS/: node tools/extract-logo.mjs <source>
   ============================================================ */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const sharp = require('sharp');   // resolved from the repo root
import { writeFileSync } from 'node:fs';

const SRC = process.argv[2];
if (!SRC) { console.error('usage: node tools/extract-logo.mjs <image>'); process.exit(1); }

const BG = [149, 60, 91];          // sampled from the corners
const FLOOR = 0.055;               // below this is JPEG noise, not artwork

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const out = Buffer.alloc(w * h * 4);

let minX = w, minY = h, maxX = 0, maxY = 0;

for (let i = 0; i < w * h; i++) {
  const r = data[i * c], g = data[i * c + 1], b = data[i * c + 2];

  // how far this pixel rises above the background, per channel
  const ar = (r - BG[0]) / (255 - BG[0]);
  const ag = (g - BG[1]) / (255 - BG[1]);
  const ab = (b - BG[2]) / (255 - BG[2]);
  let a = Math.max(ar, ag, ab);
  a = Math.min(1, Math.max(0, a));
  if (a < FLOOR) a = 0;

  let R = r, G = g, B = b;
  if (a > 0) {
    // unpremultiply: recover the artwork colour without the background bleeding in
    R = (r - BG[0] * (1 - a)) / a;
    G = (g - BG[1] * (1 - a)) / a;
    B = (b - BG[2] * (1 - a)) / a;
  }

  const o = i * 4;
  out[o]     = Math.min(255, Math.max(0, Math.round(R)));
  out[o + 1] = Math.min(255, Math.max(0, Math.round(G)));
  out[o + 2] = Math.min(255, Math.max(0, Math.round(B)));
  out[o + 3] = Math.round(a * 255);

  if (a > 0.35) {
    const x = i % w, y = (i / w) | 0;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
}

const pad = 6;
const box = {
  left: Math.max(0, minX - pad),
  top: Math.max(0, minY - pad),
  width: Math.min(w, maxX + pad) - Math.max(0, minX - pad) + 1,
  height: Math.min(h, maxY + pad) - Math.max(0, minY - pad) + 1
};
console.log('artwork bounds:', box);

const base = sharp(out, { raw: { width: w, height: h, channels: 4 } }).extract(box);
await base.clone().png({ compressionLevel: 9 }).toFile('assets/img/logo.png');

/* --- variant for light backgrounds ---------------------------------
   The logo is drawn white, so on a white site it disappears. This maps
   the white to a deep raspberry and the pink word to the brand pink,
   preserving the two-tone relationship rather than flattening it.     */
const { data: cd, info: ci } = await base.clone().raw().toBuffer({ resolveWithObject: true });
const dark = Buffer.alloc(ci.width * ci.height * 4);
const DEEP = [138, 26, 74];        // white -> deep raspberry
const MID  = [224, 49, 107];       // pink  -> brand raspberry

for (let i = 0; i < ci.width * ci.height; i++) {
  const r = cd[i * 4], g = cd[i * 4 + 1], b = cd[i * 4 + 2], a = cd[i * 4 + 3];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const sat = mx === 0 ? 0 : (mx - mn) / mx;      // pink is saturated, white is not
  const t = Math.min(1, sat / 0.42);
  const o = i * 4;
  dark[o]     = Math.round(DEEP[0] + (MID[0] - DEEP[0]) * t);
  dark[o + 1] = Math.round(DEEP[1] + (MID[1] - DEEP[1]) * t);
  dark[o + 2] = Math.round(DEEP[2] + (MID[2] - DEEP[2]) * t);
  dark[o + 3] = a;
}
await sharp(dark, { raw: { width: ci.width, height: ci.height, channels: 4 } })
  .png({ compressionLevel: 9 }).toFile('assets/img/logo-dark.png');

console.log('wrote assets/img/logo.png and assets/img/logo-dark.png');
