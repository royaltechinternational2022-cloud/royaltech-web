/* Give the coverage map an actual Norway to sit on. Without an
   outline the cities read as a scatter, and the empty north looks
   like missing data rather than a real, sparsely-populated region.
   Run from repo root: node SS/tools/add-outline.mjs               */
import { readFileSync, writeFileSync } from 'node:fs';
const p = 'SS/assets/js/sections.js';
let s = readFileSync(p, 'utf8');
const must = (c, m) => { if (!c) throw new Error(m); };

/* Simplified mainland outline, [lat, lng], clockwise from the
   southern tip up the west coast, round the top and back down the
   eastern border. Coarse on purpose — it is a locator map, not a
   survey. */
const OUTLINE = `    const NORWAY = [
      [58.00,7.05],[58.45,5.95],[58.97,5.55],[59.65,5.20],[60.40,4.95],[61.30,4.85],
      [62.10,5.35],[62.60,6.20],[63.05,7.60],[63.45,9.10],[64.10,10.40],[64.80,11.30],
      [65.50,12.20],[66.30,13.30],[67.10,14.60],[67.90,15.60],[68.60,16.60],[69.30,18.10],
      [69.90,20.20],[70.40,22.30],[70.90,24.60],[71.10,25.80],[70.95,27.60],[70.60,29.20],
      [69.95,30.90],[69.30,29.30],[68.90,28.20],[68.60,24.80],[68.35,22.30],[68.05,20.30],
      [67.30,17.30],[66.40,15.40],[65.40,14.30],[64.50,13.90],[64.00,12.80],[63.30,12.10],
      [62.50,12.10],[61.60,12.60],[60.80,12.50],[60.10,11.90],[59.30,11.80],[59.05,11.10],
      [58.90,10.20],[58.40,8.70],[58.10,7.90]
    ];
`;

must(s.includes('    // mainland Norway, generously bounded'), 'bounds marker');
s = s.replace('    // mainland Norway, generously bounded', OUTLINE + '\n    // mainland Norway, generously bounded');

/* draw it first, under the graticule */
const from = `      // faint latitude rules, so the shape reads as a map not a scatter
      ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.globalAlpha = .5;
      for (let lat = 60; lat <= 70; lat += 5) {
        const p = project(lat, B.lngMin), q = project(lat, B.lngMax);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;`;
must(s.includes(from), 'graticule block');

const to = `      // the country itself, so the empty north reads as Norway
      ctx.beginPath();
      NORWAY.forEach(([lat, lng], i) => {
        const q = project(lat, lng);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      });
      ctx.closePath();
      ctx.fillStyle = css('--blush') || 'rgba(224,49,107,.06)';
      ctx.fill();
      ctx.strokeStyle = css('--line-2');
      ctx.lineWidth = 1.2;
      ctx.stroke();`;
s = s.replace(from, to);

writeFileSync(p, s);
console.log('Norway outline added to the coverage map');
