/* ============================================================
   SwiftSync — Section renderers
   Every section is built from window.RT (data.js).
   ============================================================ */
window.RTSections = (function () {
  'use strict';

  const D = window.RT;
  const U = window.RTUI;
  const { $, $$ } = U;

  /* ============ TRUST MARQUEE ============ */
  function marquee() {
    const t = $('#mqTrack'); if (!t) return;
    const row = D.logos.map(n => `<span class="mq__item"><i></i>${n}</span>`).join('');
    t.innerHTML = row + row;
  }

  /* ============ CAPABILITIES ============ */
  function capabilities() {
    const grid = $('#capGrid'), detail = $('#capDetail'), groups = $('#capGroups');
    if (!grid) return;

    // family tabs, derived from the data rather than hard-coded
    const families = [...new Set(D.caps.map(c => c.group))];
    if (groups) {
      groups.innerHTML = [['all', 'All twenty']].concat(families.map(f => [f, f]))
        .map(([v, label], i) => `<button class="cgroup${i === 0 ? ' on' : ''}" role="tab"
          aria-selected="${i === 0}" data-g="${v}">${label}<em>${v === 'all' ? D.caps.length : D.caps.filter(c => c.group === v).length}</em></button>`).join('');

      groups.addEventListener('click', e => {
        const b = e.target.closest('.cgroup'); if (!b) return;
        $$('.cgroup', groups).forEach(x => {
          const on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-selected', String(on));
        });
        const g = b.dataset.g;
        $$('.capcard', grid).forEach(card => card.classList.toggle('gone', g !== 'all' && card.dataset.group !== g));
        U.Sound.click();
      });
    }

    grid.innerHTML = D.caps.map((c, i) => `
      <button class="capcard${i === 0 ? ' on' : ''}" data-id="${c.id}" data-group="${c.group}" data-cursor="Explore">
        <span class="capcard__ic"><svg viewBox="0 0 24 24" class="i">${c.icon}</svg></span>
        <h3>${c.name}</h3>
        <p>${c.short}</p>
      </button>`).join('');

    function show(id) {
      const c = D.caps.find(x => x.id === id) || D.caps[0];
      // a deep link may target a service the active family filter hides
      const card = $(`.capcard[data-id="${c.id}"]`, grid);
      if (card && card.classList.contains('gone') && groups) {
        const all = $('.cgroup[data-g="all"]', groups);
        if (all) all.click();
      }
      $$('.capcard', grid).forEach(b => b.classList.toggle('on', b.dataset.id === c.id));
      detail.innerHTML = `
        <div class="capd">
          <span class="capd__tag">${c.tag}</span>
          <h3>${c.name}</h3>
          <p class="capd__lead">${c.lead}</p>
          <div class="capd__cols">
            <div><h5>What we deliver</h5><ul>${c.deliver.map(x => `<li>${x}</li>`).join('')}</ul></div>
            <div><h5>How we work</h5><ul>${c.how.map(x => `<li>${x}</li>`).join('')}</ul></div>
          </div>
          <div class="capd__kpis">${c.kpis.map(k => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
          <div class="capd__chips">${c.stack.map(s => `<span>${s}</span>`).join('')}</div>
          <a href="#contact" class="btn btn--primary btn--sm">Talk to us about this &#8594;</a>
        </div>`;
    }

    grid.addEventListener('click', e => {
      const b = e.target.closest('.capcard');
      if (b) { show(b.dataset.id); U.Sound.click(); }
    });

    document.addEventListener('click', e => {
      const a = e.target.closest('[data-svc]');
      if (a) setTimeout(() => show(a.dataset.svc), 500);
    });

    show(D.caps[0].id);
    return { show };
  }

  /* ============ WORK ============ */
  function work() {
    const grid = $('#workGrid'), filters = $('#workFilters');
    if (!grid) return;

    const cats = [['all', 'All work'], ['web', 'Web & Commerce'], ['ai', 'AI'], ['saas', 'SaaS'], ['erp', 'ERP'], ['digital', 'Digitalisation'], ['cloud', 'Cloud & Platform']];
    filters.innerHTML = cats.map((c, i) => `<button class="wfilter${i === 0 ? ' on' : ''}" data-c="${c[0]}">${c[1]}</button>`).join('');

    grid.innerHTML = D.work.map(w => `
      <article class="wcard reveal" data-c="${w.cat}" data-cursor="Read case">
        <div class="wcard__bg" style="background:
          radial-gradient(520px 300px at 78% 12%, hsla(${w.hue},92%,62%,.20), transparent 68%),
          radial-gradient(420px 260px at 8% 92%, hsla(${(w.hue + 55) % 360},88%,58%,.14), transparent 66%)"></div>
        <div class="wcard__top">
          <span class="wcard__tag">${w.tag}</span>
          <span class="wcard__yr">${w.region} · ${w.year}</span>
        </div>
        <div class="wcard__body">
          <h3>${w.title}</h3>
          <p>${w.desc}</p>
          <div class="wcard__kpis">${w.kpis.map(k => `<div><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
        </div>
        <span class="wcard__go"><svg viewBox="0 0 24 24" class="i"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </article>`).join('');

    /* Column spans are assigned to VISIBLE cards only. Relying on
       :nth-child leaves ragged holes once a filter hides cards, because
       the hidden ones keep their place in the selector count. */
    function relayout() {
      const shown = $$('.wcard', grid).filter(c => !c.classList.contains('gone'));
      const rhythm = [4, 2, 2, 4];
      shown.forEach((card, i) => {
        let span = rhythm[i % rhythm.length];
        const isLast = i === shown.length - 1;
        // a lone card on the final row stretches rather than floating
        if (isLast && i % 2 === 0) span = 6;
        card.style.gridColumn = 'span ' + span;
      });
    }

    filters.addEventListener('click', e => {
      const b = e.target.closest('.wfilter'); if (!b) return;
      $$('.wfilter', filters).forEach(x => x.classList.toggle('on', x === b));
      const c = b.dataset.c;
      $$('.wcard', grid).forEach(card => {
        const hit = c === 'all' || card.dataset.c === c;
        card.classList.toggle('gone', !hit);
      });
      relayout();
      U.Sound.click();
    });
    relayout();

    grid.addEventListener('click', e => {
      const card = e.target.closest('.wcard');
      if (card) U.toast('Full case study available under NDA — ask SYNC or the team for the detailed write-up.', 4200);
    });
  }

  /* ============ PROCESS ============ */
  function process() {
    const ol = $('#proc'); if (!ol) return;
    ol.innerHTML = '<div class="proc__fill" id="procFill"></div>' + D.proc.map((p, i) => `
      <li class="pstep">
        <span class="pstep__dot">${String(i + 1).padStart(2, '0')}</span>
        <span class="pstep__wk">${p.wk}</span>
        <h3>${p.t}</h3>
        <p>${p.d}</p>
        <div class="pstep__out">${p.out.map(o => `<span>${o}</span>`).join('')}</div>
      </li>`).join('');

    const fill = $('#procFill');
    function update() {
      const r = ol.getBoundingClientRect();
      const p = U.clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1);
      fill.style.height = (p * (r.height - 40)) + 'px';
    }
    addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ============ STACK ORBIT ============ */
  function orbit() {
    const box = $('#orbit'), info = $('#stackInfo');
    if (!box) return;

    [[0, 44], [18, 62], [30, 88]].forEach(([inset, dur]) => {
      const r = document.createElement('div');
      r.className = 'stack__ring';
      r.style.inset = inset + '%';
      r.style.animationDuration = dur + 's';
      if (inset === 18) r.style.animationDirection = 'reverse';
      box.appendChild(r);
    });

    D.nodes.forEach((n, i) => {
      const rad = n.a * Math.PI / 180;
      const dist = n.r === 1 ? 47 : 30;
      const el = document.createElement('button');
      el.className = 'node';
      el.style.left = (50 + Math.cos(rad) * dist) + '%';
      el.style.top  = (50 + Math.sin(rad) * dist) + '%';
      el.innerHTML = `<i></i>${n.n}`;
      el.dataset.i = i;
      el.setAttribute('data-cursor', 'Inspect');
      box.appendChild(el);
    });

    function show(i) {
      const n = D.nodes[i];
      $$('.node', box).forEach(b => b.classList.toggle('on', +b.dataset.i === i));
      info.innerHTML = `<h4>${n.t}</h4><p>${n.p}</p><ul>${n.l.map(x => `<li>${x}</li>`).join('')}</ul>`;
    }

    box.addEventListener('mouseover', e => {
      const b = e.target.closest('.node'); if (b) show(+b.dataset.i);
    });
    box.addEventListener('click', e => {
      const b = e.target.closest('.node'); if (b) { show(+b.dataset.i); U.Sound.click(); }
    });
  }

  /* ============ NORWAY COVERAGE MAP ============ */
  /* A rotating globe made sense for three continents. For one
     country it would be silly, so this plots the real coordinates
     of the cities we cover onto a Norway-shaped canvas. The
     outline that emerges is the coastline the cities sit on. */
  function globe() {
    const c = $('#mapC'), legend = $('#mapLegend');
    if (!c) return;
    const ctx = c.getContext('2d');

    legend.innerHTML = D.hubs.map((h, i) =>
      `<button class="hub${h.main ? ' hub--main' : ''}" data-i="${i}" data-cursor="${h.n}">
         <i></i><div><b>${h.n}</b><span>${h.c}</span><p>${h.note}</p></div>
       </button>`).join('');

    const NORWAY = [
      [58.00,7.05],[58.45,5.95],[58.97,5.55],[59.65,5.20],[60.40,4.95],[61.30,4.85],
      [62.10,5.35],[62.60,6.20],[63.05,7.60],[63.45,9.10],[64.10,10.40],[64.80,11.30],
      [65.50,12.20],[66.30,13.30],[67.10,14.60],[67.90,15.60],[68.60,16.60],[69.30,18.10],
      [69.90,20.20],[70.40,22.30],[70.90,24.60],[71.10,25.80],[70.95,27.60],[70.60,29.20],
      [69.95,30.90],[69.30,29.30],[68.90,28.20],[68.60,24.80],[68.35,22.30],[68.05,20.30],
      [67.30,17.30],[66.40,15.40],[65.40,14.30],[64.50,13.90],[64.00,12.80],[63.30,12.10],
      [62.50,12.10],[61.60,12.60],[60.80,12.50],[60.10,11.90],[59.30,11.80],[59.05,11.10],
      [58.90,10.20],[58.40,8.70],[58.10,7.90]
    ];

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

      // the country itself, so the empty north reads as Norway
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
      ctx.stroke();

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

  /* ============ VOICES ============ */
  function voices() {
    const stage = $('#voiceStage'), dots = $('#voiceDots');
    if (!stage) return;
    stage.innerHTML = D.voices.map((v, i) => `
      <blockquote class="vq${i === 0 ? ' on' : ''}">
        <span class="vq__mark">&ldquo;</span>
        <p>${v.q}</p>
        <div class="vq__who"><span class="vq__av">${v.n.split(' ').map(s => s[0]).join('')}</span><div><b>${v.n}</b><span>${v.r}</span></div></div>
      </blockquote>`).join('');
    dots.innerHTML = D.voices.map((_, i) => `<button class="vdot${i === 0 ? ' on' : ''}" data-i="${i}" aria-label="Quote ${i + 1}"></button>`).join('');

    let cur = 0, timer;
    function go(i) {
      cur = (i + D.voices.length) % D.voices.length;
      $$('.vq', stage).forEach((el, k) => el.classList.toggle('on', k === cur));
      $$('.vdot', dots).forEach((el, k) => el.classList.toggle('on', k === cur));
      restart();
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(cur + 1), 7000); }
    $('#vNext').addEventListener('click', () => { go(cur + 1); U.Sound.click(); });
    $('#vPrev').addEventListener('click', () => { go(cur - 1); U.Sound.click(); });
    dots.addEventListener('click', e => { const b = e.target.closest('.vdot'); if (b) go(+b.dataset.i); });
    restart();
  }

  /* ============ PLANS ============ */
  function plans() {
    const el = $('#plans'); if (!el) return;
    el.innerHTML = D.plans.map(p => `
      <div class="plan reveal${p.feat ? ' feat' : ''}">
        ${p.feat ? '<span class="plan__flag">Most chosen</span>' : ''}
        <h3>${p.n}</h3>
        <p class="plan__for">${p.for}</p>
        <ul>${p.f.map(f => `<li>${f}</li>`).join('')}</ul>
        <a href="#contact" class="btn ${p.feat ? 'btn--primary' : 'btn--ghost'} btn--sm">${p.cta} &#8594;</a>
      </div>`).join('');
  }

  /* ============ POSTS ============ */
  function posts() {
    const el = $('#posts'); if (!el) return;
    el.innerHTML = D.posts.map(p => `
      <article class="post reveal tilt">
        <div class="post__meta"><b>${p.c}</b><span>${p.d} read</span></div>
        <h3>${p.t}</h3>
        <p>${p.x}</p>
        <span class="post__go">Read the note <svg viewBox="0 0 24 24" class="i"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
      </article>`).join('');
  }

  /* ============ FAQ — the ledger ============ */
  /* Questions are an index down the left; the answer turns in like a
     page. Deliberately not an accordion: the answer keeps one stable
     position, so reading question three does not push question four
     down the screen. */
  function faq() {
    const index = $('#faqIndex'), leaf = $('#faqLeaf'), ask = $('#faqAsk');
    if (!index) return;

    const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X"];
    let active = -1;

    index.innerHTML = D.faq.map(([q], i) => `
      <li>
        <button class="lq" role="tab" aria-selected="false" data-i="${i}" data-cursor="Read">
          <span class="lq__num">${ROMAN[i] || i + 1}</span>
          <span class="lq__q">${q}</span>
          <span class="lq__rule" aria-hidden="true"></span>
        </button>
      </li>`).join('');

    function show(i, silent) {
      if (i === active) return;
      const item = D.faq[i];
      if (!item) return;
      active = i;

      $$('.lq', index).forEach((b, k) => {
        const on = k === i;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });

      // turn the page: swing out, swap, swing in
      leaf.classList.add('turning');
      setTimeout(() => {
        leaf.innerHTML = `
          <span class="leaf__num">${ROMAN[i] || i + 1}</span>
          <h3>${item[0]}</h3>
          <p>${item[1]}</p>
          <div class="leaf__foot">
            <span>Still unclear?</span>
            <button type="button" class="leaf__ask" data-q="${item[0].replace(/"/g, '&quot;')}">Ask SYNC about this &#8594;</button>
          </div>`;
        leaf.classList.remove('turning');
      }, U.reduced ? 0 : 260);

      if (!silent) U.Sound.click();
    }

    index.addEventListener('click', e => {
      const b = e.target.closest('.lq');
      if (b) show(parseInt(b.dataset.i, 10));
    });

    // arrow keys walk the index, as a tablist should
    index.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const next = (active + (e.key === 'ArrowDown' ? 1 : -1) + D.faq.length) % D.faq.length;
      show(next);
      $$('.lq', index)[next].focus();
    });

    leaf.addEventListener('click', e => {
      const b = e.target.closest('.leaf__ask');
      if (b && window.RTAsk) window.RTAsk(b.dataset.q);
    });

    if (ask) ask.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#faqAskInput');
      const q = input.value.trim();
      if (!q) { input.focus(); return; }
      input.value = '';
      if (window.RTAsk) window.RTAsk(q);
    });

    show(0, true);
  }

  return { marquee, capabilities, work, process, orbit, globe, voices, plans, posts, faq };
})();
