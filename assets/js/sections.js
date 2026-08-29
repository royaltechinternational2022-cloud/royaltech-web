/* ============================================================
   RoyalTech — Section renderers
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
      if (card) U.toast('Full case study available under NDA — ask ROYA or the team for the detailed write-up.', 4200);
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

  /* ============ GLOBE ============ */
  function globe() {
    const c = $('#globeC'), legend = $('#globeLegend');
    if (!c) return;
    const ctx = c.getContext('2d');

    legend.innerHTML = D.hubs.map(h =>
      `<div class="hub${h.main ? ' hub--main' : ''}" data-cursor="${h.n}"><i></i>
         <div><b>${h.n}<em>${h.country}</em></b><span>${h.c}</span><p>${h.note}</p></div>
       </div>`).join('');

    let W = 0, H = 0, R = 0, cx = 0, cy = 0, rot = 0, hover = -1;
    let targetRot = null, focusIdx = -1, focusUntil = 0;
    const dpr = () => Math.min(devicePixelRatio || 1, 2);

    function size() {
      const r = c.getBoundingClientRect();
      W = r.width; H = r.height;
      c.width = W * dpr(); c.height = H * dpr();
      ctx.setTransform(dpr(), 0, 0, dpr(), 0, 0);
      R = Math.min(W, H) * 0.44;
      cx = W / 2; cy = H / 2;
    }

    // lat/lng -> rotated 3D -> orthographic screen point
    function project(lat, lng) {
      const p = (90 - lat) * Math.PI / 180;
      const t = (lng + rot) * Math.PI / 180;
      const x = R * Math.sin(p) * Math.cos(t);
      const y = R * Math.cos(p);
      const z = R * Math.sin(p) * Math.sin(t);
      return { x: cx + x, y: cy - y, z, vis: z > 0 };
    }

    function css(v) {
      return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    }

    function arc(a, b, t) {
      // interpolate along the great circle, lifted off the surface
      const steps = 44;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const lat = a.lat + (b.lat - a.lat) * f;
        let dl = b.lng - a.lng;
        if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
        const lng = a.lng + dl * f;
        const lift = 1 + Math.sin(f * Math.PI) * 0.22;
        const p = (90 - lat) * Math.PI / 180;
        const th = (lng + rot) * Math.PI / 180;
        const x = cx + R * lift * Math.sin(p) * Math.cos(th);
        const y = cy - R * lift * Math.cos(p);
        const z = R * Math.sin(p) * Math.sin(th);
        if (z < -R * 0.35) { started = false; continue; }
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // travelling pulse
      const f = t % 1;
      const lat = a.lat + (b.lat - a.lat) * f;
      let dl = b.lng - a.lng;
      if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
      const lng = a.lng + dl * f;
      const lift = 1 + Math.sin(f * Math.PI) * 0.22;
      const p = (90 - lat) * Math.PI / 180;
      const th = (lng + rot) * Math.PI / 180;
      const x = cx + R * lift * Math.sin(p) * Math.cos(th);
      const y = cy - R * lift * Math.cos(p);
      const z = R * Math.sin(p) * Math.sin(th);
      if (z > -R * 0.35) {
        ctx.save();
        ctx.fillStyle = css('--ice');
        ctx.shadowColor = css('--ice'); ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill();
        ctx.restore();
      }
    }

    let raf, t0 = performance.now();
    function draw(now) {
      const dt = (now - t0) / 1000; t0 = now;
      if (targetRot !== null) {
        // shortest way round to the requested longitude
        let delta = ((targetRot - rot + 540) % 360) - 180;
        rot += delta * Math.min(1, dt * 2.6);
        if (Math.abs(delta) < 0.4) { rot = targetRot; targetRot = null; }
      } else if (!U.reduced) {
        rot += dt * 5.5;
      }
      if (focusUntil && now > focusUntil) { focusIdx = -1; focusUntil = 0; }
      ctx.clearRect(0, 0, W, H);

      const line = css('--line-2') || 'rgba(255,255,255,.16)';
      const royal = css('--au') || '#6E5BFF';

      // halo
      const g = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.5);
      g.addColorStop(0, 'rgba(201,162,39,.16)');
      g.addColorStop(1, 'rgba(201,162,39,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.5, 0, 7); ctx.fill();

      // sphere edge
      ctx.strokeStyle = line; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();

      // graticule
      ctx.globalAlpha = 0.34;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lng = -180; lng <= 180; lng += 4) {
          const p = project(lat, lng);
          if (!p.vis) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      for (let lng = -180; lng < 180; lng += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += 4) {
          const p = project(lat, lng);
          if (!p.vis) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // routes from the Oslo core
      const core = D.hubs[0];
      ctx.strokeStyle = 'rgba(201,162,39,.42)'; ctx.lineWidth = 1.1;
      D.hubs.slice(1).forEach((h, i) => arc(core, h, (now / 4200) + i * 0.17));

      // hubs
      D.hubs.forEach((h, i) => {
        const p = project(h.lat, h.lng);
        if (!p.vis) return;
        const depth = 0.45 + 0.55 * (p.z / R);
        const active = hover === i || focusIdx === i;
        ctx.save();
        ctx.globalAlpha = depth;
        ctx.fillStyle = h.main ? css('--au-lit') : royal;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = active ? 20 : 10;
        ctx.beginPath(); ctx.arc(p.x, p.y, h.main ? 4.6 : 3.2, 0, 7); ctx.fill();
        ctx.restore();

        if (active || h.main) {
          ctx.save();
          ctx.globalAlpha = depth;
          ctx.fillStyle = css('--text');
          ctx.font = '500 11px Inter, sans-serif';
          ctx.fillText(h.n, p.x + 9, p.y + 4);
          ctx.restore();
        }
      });

      raf = requestAnimationFrame(draw);
    }

    legend.addEventListener('mouseover', e => {
      const el = e.target.closest('.hub');
      hover = el ? Array.from(legend.children).indexOf(el) : -1;
    });
    legend.addEventListener('mouseleave', () => { hover = -1; });

    size();
    addEventListener('resize', size, { passive: true });

    // pause when off-screen
    const io = new IntersectionObserver(en => {
      en.forEach(e => {
        if (e.isIntersecting) { if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(draw); } }
        else { cancelAnimationFrame(raf); raf = null; }
      });
    }, { threshold: 0.05 });
    io.observe(c);

    /* Bring a hub to the front of the globe. Called when someone
       picks that office in the hero clock panel. */
    window.RTGlobe = {
      focus(i) {
        const h = D.hubs[i];
        if (!h) return;
        targetRot = ((90 - h.lng) % 360 + 360) % 360;
        focusIdx = i;
        focusUntil = performance.now() + 6000;
        if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(draw); }
      }
    };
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
            <button type="button" class="leaf__ask" data-q="${item[0].replace(/"/g, '&quot;')}">Ask ROYA about this &#8594;</button>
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
