/* Adapt the shared engine for SwiftSync:
   - the rotating globe becomes a Norway coverage map
   - the crest medallion + three clocks become a single sync device
   Run from repo root: node SS/tools/adapt-engine.mjs                */
import { readFileSync, writeFileSync } from 'node:fs';
const must = (c, m) => { if (!c) throw new Error(m); };

/* ================= sections.js ================= */
let s = readFileSync('SS/assets/js/sections.js', 'utf8');
s = s.replace('RoyalTech — Section renderers', 'SwiftSync — Section renderers');

const gStart = s.indexOf('  /* ============ GLOBE ============ */');
const gEnd = s.indexOf('  /* ============ VOICES ============ */');
must(gStart > 0 && gEnd > gStart, 'globe block');

const map = `  /* ============ NORWAY COVERAGE MAP ============ */
  /* A rotating globe made sense for three continents. For one
     country it would be silly, so this plots the real coordinates
     of the cities we cover onto a Norway-shaped canvas. The
     outline that emerges is the coastline the cities sit on. */
  function globe() {
    const c = $('#mapC'), legend = $('#mapLegend');
    if (!c) return;
    const ctx = c.getContext('2d');

    legend.innerHTML = D.hubs.map((h, i) =>
      \`<button class="hub\${h.main ? ' hub--main' : ''}" data-i="\${i}" data-cursor="\${h.n}">
         <i></i><div><b>\${h.n}</b><span>\${h.c}</span><p>\${h.note}</p></div>
       </button>\`).join('');

    // mainland Norway, generously bounded
    const B = { latMin: 57.6, latMax: 71.4, lngMin: 4.2, lngMax: 31.4 };
    let W = 0, H = 0, hover = -1, t0 = performance.now(), raf = null;
    const dpr = () => Math.min(devicePixelRatio || 1, 2);

    function size() {
      const r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = W * dpr(); c.height = H * dpr();
      ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
    }

    /* Equirectangular, corrected for latitude so Norway is not
       stretched sideways the way a naive projection leaves it. */
    function project(lat, lng) {
      const midLat = (B.latMin + B.latMax) / 2;
      const k = Math.cos(midLat * Math.PI / 180);
      const x0 = (B.lngMin - B.lngMin) * k, x1 = (B.lngMax - B.lngMin) * k;
      const px = ((lng - B.lngMin) * k - x0) / (x1 - x0);
      const py = 1 - (lat - B.latMin) / (B.latMax - B.latMin);
      const pad = 0.10;
      return { x: (pad + px * (1 - pad * 2)) * W, y: (pad + py * (1 - pad * 2)) * H };
    }

    function css(v) {
      return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    }

    function draw(now) {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);

      const ras = css('--ras') || '#E0316B';
      const line = css('--line-2');
      const oslo = D.hubs.find(h => h.main) || D.hubs[0];
      const o = project(oslo.lat, oslo.lng);

      // faint latitude rules, so the shape reads as a map not a scatter
      ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.globalAlpha = .5;
      for (let lat = 60; lat <= 70; lat += 5) {
        const p = project(lat, B.lngMin), q = project(lat, B.lngMax);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // links from Oslo, with a pulse travelling out
      D.hubs.forEach((h, i) => {
        if (h.main) return;
        const p = project(h.lat, h.lng);
        const mx = (o.x + p.x) / 2 + (p.y - o.y) * 0.13;
        const my = (o.y + p.y) / 2 - (p.x - o.x) * 0.13;

        ctx.strokeStyle = hover === i ? ras : line;
        ctx.lineWidth = hover === i ? 1.6 : 1;
        ctx.beginPath();
        ctx.moveTo(o.x, o.y);
        ctx.quadraticCurveTo(mx, my, p.x, p.y);
        ctx.stroke();

        if (!U.reduced) {
          const f = ((t * 0.32) + i * 0.17) % 1;
          const q1 = 1 - f;
          const px = q1 * q1 * o.x + 2 * q1 * f * mx + f * f * p.x;
          const py = q1 * q1 * o.y + 2 * q1 * f * my + f * f * p.y;
          ctx.fillStyle = ras;
          ctx.globalAlpha = Math.sin(f * Math.PI);
          ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
        }
      });

      // the cities
      D.hubs.forEach((h, i) => {
        const p = project(h.lat, h.lng);
        const active = hover === i;
        const r = h.main ? 6 : 4;

        if (h.main || active) {
          const pulse = U.reduced ? 0 : (t * 0.7 + i) % 1;
          ctx.strokeStyle = ras;
          ctx.globalAlpha = (1 - pulse) * 0.5;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(p.x, p.y, r + pulse * 26, 0, 7); ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = h.main ? ras : (active ? ras : css('--dim'));
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill();

        if (h.main || active) {
          ctx.fillStyle = css('--text');
          ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(h.n, p.x + 11, p.y + 4);
        }
      });

      raf = requestAnimationFrame(draw);
    }

    legend.addEventListener('mouseover', e => {
      const b = e.target.closest('.hub');
      hover = b ? parseInt(b.dataset.i, 10) : -1;
    });
    legend.addEventListener('mouseleave', () => { hover = -1; });
    legend.addEventListener('click', e => {
      const b = e.target.closest('.hub');
      if (b) { hover = parseInt(b.dataset.i, 10); U.Sound.click(); }
    });

    size();
    addEventListener('resize', size, { passive: true });

    const io = new IntersectionObserver(en => {
      en.forEach(e => {
        if (e.isIntersecting) { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(draw); } }
        else { cancelAnimationFrame(raf); raf = null; }
      });
    }, { threshold: 0.05 });
    io.observe(c);
  }

`;
s = s.slice(0, gStart) + map + s.slice(gEnd);
writeFileSync('SS/assets/js/sections.js', s);

/* ================= main.js ================= */
let m = readFileSync('SS/assets/js/main.js', 'utf8');
m = m.replace('RoyalTech — Application entry', 'SwiftSync — Application entry');

const pStart = m.indexOf('  /* ============ HERO PANEL: MEDALLION + HUB CLOCKS ============ */');
const pEnd = m.indexOf('  /* ============ CONTACT PEOPLE ============ */');
must(pStart > 0 && pEnd > pStart, 'hero panel block');

const device = `  /* ============ HERO: THE SYNC DEVICE ============ */
  /* Norway is a single time zone, so a row of world clocks would be
     three copies of the same number. This shows something real
     instead: the site's own frame budget, and how long since the
     page synced. */
  function heroPanel() {
    const dev = $('#syncDevice');
    if (!dev) return;

    const fpsEl = $('#syncFps'), msEl = $('#syncMs'), stateEl = $('#syncState');
    const ring = $('#syncRing');
    let frames = 0, last = performance.now(), started = Date.now();

    function tick(now) {
      frames++;
      if (now - last >= 1000) {
        const fps = Math.round(frames * 1000 / (now - last));
        frames = 0; last = now;
        if (fpsEl) fpsEl.textContent = fps;
        if (msEl) msEl.textContent = (1000 / Math.max(fps, 1)).toFixed(1);
        if (stateEl) stateEl.textContent = fps >= 50 ? 'IN SYNC' : 'CATCHING UP';
        if (ring) ring.classList.toggle('lag', fps < 50);
      }
      requestAnimationFrame(tick);
    }
    if (!U.reduced) requestAnimationFrame(tick);

    const upEl = $('#syncUp');
    if (upEl) setInterval(() => {
      const s = Math.floor((Date.now() - started) / 1000);
      upEl.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    }, 1000);

    // pointer tilt, same trick as the rest of the site
    if (!U.coarse && !U.reduced) {
      dev.addEventListener('mousemove', e => {
        const r = dev.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        dev.style.transform = \`perspective(900px) rotateX(\${(-py * 10).toFixed(2)}deg) rotateY(\${(px * 10).toFixed(2)}deg)\`;
      });
      dev.addEventListener('mouseleave', () => { dev.style.transform = ''; });
    }
  }

`;
m = m.slice(0, pStart) + device + m.slice(pEnd);
m = m.replace(/if \(window\.RTGlobe\) window\.RTGlobe\.focus\(i\);\n?/g, '');
writeFileSync('SS/assets/js/main.js', m);

console.log('engine adapted for SwiftSync');
