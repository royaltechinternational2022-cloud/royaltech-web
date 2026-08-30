/* ============================================================
   RoyalTech — UI kernel
   Cursor, magnetism, reveal, counters, theme, sound, palette, nav
   ============================================================ */
window.RTUI = (function () {
  'use strict';

  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse  = matchMedia('(pointer: coarse)').matches;

  /* ---------------- interface sound ---------------- */
  const Sound = (() => {
    let ctx = null, on = false;
    const wake = () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
    function tone(freq, dur, type, gain) {
      if (!on) return;
      try {
        const c = wake(), o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0, c.currentTime);
        g.gain.linearRampToValueAtTime(gain == null ? 0.05 : gain, c.currentTime + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
        o.connect(g); g.connect(c.destination);
        o.start(); o.stop(c.currentTime + dur + 0.02);
      } catch (e) { /* audio unavailable */ }
    }
    return {
      get enabled() { return on; },
      toggle() { on = !on; if (on) { wake(); tone(880, 0.09, 'sine', 0.045); } return on; },
      tick()   { tone(1180, 0.045, 'triangle', 0.028); },
      click()  { tone(560, 0.075, 'sine', 0.045); },
      send()   { tone(760, 0.08, 'sine', 0.05); setTimeout(() => tone(1140, 0.1, 'sine', 0.04), 70); },
      recv()   { tone(520, 0.11, 'sine', 0.035); },
      ok()     { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.16, 'sine', 0.05), i * 90)); }
    };
  })();

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg, ms) {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('on'), ms || 3200);
  }

  /* ---------------- custom cursor ---------------- */
  function cursor() {
    if (coarse || reduced) return { move() {} };
    const el = $('#cursor'); if (!el) return { move() {} };
    const dot = $('.cursor__dot', el), ring = $('.cursor__ring', el), label = $('.cursor__label', el);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;

    addEventListener('mousemove', e => {
      x = e.clientX; y = e.clientY; el.classList.add('on');
      dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }, { passive: true });

    (function loop() {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      label.style.transform = `translate(${rx}px,${ry + 0}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    const hot = 'a,button,.capcard,.wcard,.node,.opt,.fq__q,.acap,input,textarea,select,.hub';
    document.addEventListener('mouseover', e => {
      const t = e.target.closest(hot);
      if (t) { el.classList.add('hot'); label.textContent = t.dataset.cursor || ''; }
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(hot)) { el.classList.remove('hot'); label.textContent = ''; }
    });
    addEventListener('mouseleave', () => el.classList.remove('on'));
    return {};
  }

  /* ---------------- magnetic buttons ---------------- */
  function magnetic() {
    if (coarse || reduced) return;
    $$('.magnetic').forEach(el => {
      let raf;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          el.style.transform = `translate(${mx * 0.22}px, ${my * 0.34}px)`;
        });
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- 3D tilt + spotlight ---------------- */
  function tilt(root) {
    if (coarse || reduced) return;
    $$('.tilt', root).forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateY(-5px)`;
        el.style.setProperty('--cx', px * 100 + '%');
        el.style.setProperty('--cy', py * 100 + '%');
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- split text ---------------- */
  function split() {
    $$('[data-split]').forEach(el => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const text = el.textContent.trim();
      el.textContent = '';
      // group by word so lines can break, animate per character inside
      let i = 0;
      const words = text.split(/\s+/);
      words.forEach((word, w) => {
        const wordEl = document.createElement('span');
        wordEl.className = 'word';
        [...word].forEach(c => {
          const s = document.createElement('span');
          s.className = 'ch';
          s.textContent = c;
          s.style.transitionDelay = (i++ * 22) + 'ms';
          wordEl.appendChild(s);
        });
        el.appendChild(wordEl);
        if (w < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ---------------- reveal on scroll ---------------- */
  let io;
  function observe(root) {
    if (!io) {
      io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (!en.isIntersecting) return;
          en.target.classList.add('in');
          if (en.target.classList.contains('count')) count(en.target);
          io.unobserve(en.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    }
    $$('.reveal,[data-split],.count,.pstep', root).forEach(el => io.observe(el));
  }

  /* ---------------- number counters ---------------- */
  function count(el) {
    const to = parseFloat(el.dataset.to || '0');
    const dec = parseInt(el.dataset.dec || '0', 10);
    const suf = el.dataset.suffix || '';
    if (reduced) { el.textContent = to.toFixed(dec) + suf; return; }
    const dur = 1700, t0 = performance.now();
    (function step(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------------- theme ---------------- */
  function theme(onChange) {
    const root = document.documentElement;
    let saved = null;
    try { saved = localStorage.getItem('rt-theme'); } catch (e) {}
    if (saved) root.setAttribute('data-theme', saved);
    const btn = $('#themeBtn');
    if (btn) btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('rt-theme', next); } catch (e) {}
      Sound.click();
      onChange && onChange(next);
      toast(next === 'light' ? 'Daylight mode' : 'Midnight mode', 1600);
    });
    onChange && onChange(root.getAttribute('data-theme'));
  }

  /* ---------------- scroll progress + nav ---------------- */
  function scroller(onScroll) {
    const bar = $('#scrollBar'), nav = $('#nav');
    let last = 0, ticking = false;
    function run() {
      const y = scrollY;
      const max = document.body.scrollHeight - innerHeight;
      const p = max > 0 ? y / max : 0;
      if (bar) bar.style.width = (p * 100) + '%';
      if (nav) {
        const mega = $('#mega');
        nav.classList.toggle('stuck', y > 24);
        // pages without a mega menu must not blow up here
        nav.classList.toggle('hide', y > last && y > 460 && !(mega && mega.classList.contains('on')));
      }
      last = y;
      onScroll && onScroll(p, y);
      ticking = false;
    }
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------------- section spy ---------------- */
  function spy() {
    const links = $$('.nlink');
    const secs = links.map(l => $(l.getAttribute('href'))).filter(Boolean);
    if (!secs.length) return;
    const o = new IntersectionObserver(en => {
      en.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
      });
    }, { threshold: 0.25, rootMargin: '-20% 0px -60% 0px' });
    secs.forEach(s => o.observe(s));
  }

  /* ---------------- nav: mega + burger ---------------- */
  function nav() {
    const mega = $('#mega'), trigger = $('[data-mega]'), header = $('#nav');
    let t;
    if (mega && trigger) {
      const open  = () => { clearTimeout(t); mega.classList.add('on'); };
      const close = () => { t = setTimeout(() => mega.classList.remove('on'), 220); };
      trigger.addEventListener('mouseenter', open);
      trigger.addEventListener('focus', open);
      header.addEventListener('mouseleave', close);
      mega.addEventListener('mouseenter', open);
      mega.addEventListener('mouseleave', close);
      $$('a', mega).forEach(a => a.addEventListener('click', () => mega.classList.remove('on')));
    }
    const burger = $('#burger'), links = $('.nav__links');
    if (burger && links) {
      burger.addEventListener('click', () => {
        const open = links.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(open));
        document.documentElement.classList.toggle('is-locked', open);
        Sound.click();
      });
      $$('.nlink', links).forEach(a => a.addEventListener('click', () => {
        links.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('is-locked');
      }));
    }
  }

  /* ---------------- command palette ---------------- */
  function palette(index, onAsk) {
    const box = $('#palette'), input = $('#paletteInput'), body = $('#paletteBody');
    if (!box) return { open() {} };
    let items = [], sel = 0, open = false;

    const ICON = {
      section:'<path d="M4 6h16M4 12h16M4 18h10"/>',
      cap:'<circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
      work:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      action:'<path d="M13 2L4.5 13H11l-1 9 8.5-11H12z"/>',
      ask:'<path d="M21 12a8 8 0 1 1-3.1-6.3"/><path d="M12 8v4l3 2"/>'
    };

    function render(q) {
      const query = (q || '').trim().toLowerCase();
      items = index.filter(it => !query || (it.t + ' ' + (it.s || '') + ' ' + (it.kw || '')).toLowerCase().includes(query));
      if (query) items.unshift({ type: 'ask', t: `Ask ROYA: “${q.trim()}”`, s: 'Get an answer from our assistant', ask: q.trim(), group: 'Assistant' });
      sel = 0;
      if (!items.length) { body.innerHTML = '<div class="pempty">Nothing matched. Try “AI”, “pricing”, “security”.</div>'; return; }
      let html = '', group = '';
      items.forEach((it, i) => {
        if (it.group !== group) { group = it.group; html += `<div class="pgroup">${group}</div>`; }
        html += `<div class="pitem${i === 0 ? ' on' : ''}" data-i="${i}">
          <span class="pitem__ic"><svg viewBox="0 0 24 24" class="i">${ICON[it.type] || ICON.section}</svg></span>
          <span class="pitem__t"><b>${it.t}</b><span>${it.s || ''}</span></span>
          <span class="pitem__hint">${it.hint || (it.type === 'ask' ? 'ask' : 'open')}</span>
        </div>`;
      });
      body.innerHTML = html;
    }

    function mark() {
      $$('.pitem', body).forEach((el, i) => el.classList.toggle('on', i === sel));
      const el = $$('.pitem', body)[sel];
      if (el) el.scrollIntoView({ block: 'nearest' });
    }

    function go(i) {
      const it = items[i]; if (!it) return;
      close();
      if (it.type === 'ask') { onAsk && onAsk(it.ask); return; }
      if (it.run) { it.run(); return; }
      if (it.href) {
        const target = $(it.href);
        if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        if (it.after) setTimeout(it.after, 620);
      }
    }

    function show() {
      open = true; box.hidden = false;
      document.documentElement.classList.add('is-locked');
      input.value = ''; render(''); input.focus();
      Sound.tick();
    }
    function close() {
      open = false; box.hidden = true;
      document.documentElement.classList.remove('is-locked');
    }

    input.addEventListener('input', () => render(input.value));
    body.addEventListener('click', e => {
      const it = e.target.closest('.pitem'); if (it) go(parseInt(it.dataset.i, 10));
    });
    body.addEventListener('mousemove', e => {
      const it = e.target.closest('.pitem');
      if (it) { sel = parseInt(it.dataset.i, 10); mark(); }
    });
    $('.palette__scrim', box).addEventListener('click', close);
    $('#openPalette').addEventListener('click', show);

    addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open ? close() : show(); return; }
      if (!open) { if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); show(); } return; }
      if (e.key === 'Escape') { close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % items.length; mark(); Sound.tick(); }
      else if (e.key === 'ArrowUp')   { e.preventDefault(); sel = (sel - 1 + items.length) % items.length; mark(); Sound.tick(); }
      else if (e.key === 'Enter')     { e.preventDefault(); go(sel); }
    });

    return { open: show, close };
  }

  /* ---------------- smooth anchors ---------------- */
  function anchors() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', id);
      Sound.click();
    });
  }

  /* ---------------- pointer-driven ambience ---------------- */
  function ambience(gl) {
    const spot = $('#spot');
    addEventListener('mousemove', e => {
      const nx = e.clientX / innerWidth, ny = e.clientY / innerHeight;
      if (spot) { spot.style.setProperty('--mx', (nx * 100) + '%'); spot.style.setProperty('--my', (ny * 100) + '%'); }
      if (gl) gl.pointer((nx - 0.5) * 2, (0.5 - ny) * 2);
    }, { passive: true });
  }

  return { $, $$, clamp, reduced, coarse, Sound, toast, cursor, magnetic, tilt, split, observe, count, theme, scroller, spy, nav, palette, anchors, ambience };
})();
