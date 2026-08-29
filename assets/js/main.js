/* ============================================================
   RoyalTech — Application entry
   Boot, solution architect, brief wizard, assistants, wiring.
   ============================================================ */
(function () {
  'use strict';

  const D = window.RT, U = window.RTUI, S = window.RTSections;
  const { $, $$ } = U;
  let GL = null;

  /* ============ BOOT SEQUENCE ============ */
  function boot() {
    const el = $('#boot'), bar = $('#bootBar'), pct = $('#bootPct'), log = $('#bootLog').firstElementChild;
    const lines = [
      'initialising royal core',
      'linking oslo · london · colombo',
      'loading service graph',
      'warming roya inference',
      'verifying integrity',
      'ready'
    ];
    let p = 0, i = 0;

    // full sequence once per session; returning visitors go straight in
    let seen = false;
    try { seen = sessionStorage.getItem('rt-booted') === '1'; sessionStorage.setItem('rt-booted', '1'); } catch (e) {}
    if (seen || U.reduced) {
      el.classList.add('done');
      document.documentElement.classList.remove('is-locked');
      U.split();
      $$('[data-split]').forEach((s, k) => setTimeout(() => s.classList.add('in'), 60 + k * 90));
      $$('.hero .reveal').forEach(r => r.classList.add('in'));
      return;
    }

    const step = setInterval(() => {
      p = Math.min(100, p + 11 + Math.random() * 18);
      bar.style.width = p + '%';
      pct.textContent = Math.round(p) + '%';
      const idx = Math.min(lines.length - 1, Math.floor(p / 100 * lines.length));
      if (idx !== i) { i = idx; log.textContent = lines[i]; }
      if (p >= 100) {
        clearInterval(step);
        log.textContent = lines[lines.length - 1];
        setTimeout(() => {
          el.classList.add('done');
          document.documentElement.classList.remove('is-locked');
          U.split();
          $$('[data-split]').forEach((s, k) => setTimeout(() => s.classList.add('in'), 120 + k * 130));
          $$('.hero .reveal').forEach(r => r.classList.add('in'));
        }, 260);
      }
    }, 78);
  }

  /* ============ SOLUTION ARCHITECT ============ */
  function architect() {
    const stage = $('#archStage'), out = $('#archOut'), prog = $('#archProg'),
          countEl = $('#archCount'), next = $('#archNext'), back = $('#archBack');
    if (!stage) return;

    const state = { goal: null, size: null, urgency: null, risk: [] };
    let step = 0;

    const WEEKS = { web: 7, ai: 8, saas: 14, erp: 20, digital: 12, build: 16, marketing: 6, secure: 6 };
    const SIZE = { startup: 0.72, scaleup: 0.9, mid: 1.15, ent: 1.45 };
    const SQUAD = { startup: '3–4', scaleup: '4–5', mid: '5–7', ent: '7–10' };
    const RISK_STACK = {
      gdpr: ['DPIA', 'Consent ledger'], residency: ['In-region hosting', 'Residency policy'],
      legacy: ['Anti-corruption layer', 'Contract tests'], uptime: ['Multi-region', 'Failover drills'],
      audit: ['Policy as Code', 'Audit evidence pipeline'], multi: ['i18n framework', 'Translation workflow'],
      none: []
    };
    // where the work is most naturally led from, given the constraints
    const BASE_HUB = { secure: 'London', marketing: 'London', erp: 'Colombo', saas: 'Colombo' };

    function renderStep() {
      const q = D.archQ[step];
      const val = state[q.k];
      stage.innerHTML = `
        <span class="arch__q">${q.q}</span>
        <h3>${q.h}</h3>
        <p>${q.s}</p>
        <div class="opts">${q.o.map(o => {
          const on = q.multi ? state.risk.includes(o.v) : val === o.v;
          return `<button class="opt${on ? ' on' : ''}" data-v="${o.v}"><b>${o.b}</b><span>${o.d}</span></button>`;
        }).join('')}</div>`;
      prog.style.width = ((step + 1) / D.archQ.length * 100) + '%';
      countEl.textContent = `Step ${step + 1} of ${D.archQ.length}`;
      back.disabled = step === 0;
      next.textContent = step === D.archQ.length - 1 ? 'Generate blueprint' : 'Next →';
      next.disabled = !valid();
    }

    function valid() {
      const q = D.archQ[step];
      return q.multi ? state.risk.length > 0 : !!state[q.k];
    }

    function blueprint() {
      const m = D.archMap[state.goal];

      let weeks = Math.round(WEEKS[state.goal] * (SIZE[state.size] * 0.55 + 0.55));
      if (state.urgency === 'now') weeks = Math.max(3, Math.round(weeks * 0.72));
      if (state.urgency === 'strategic') weeks = Math.round(weeks * 1.15);

      const extras = state.risk.flatMap(r => RISK_STACK[r] || []);
      const stack = [...new Set([...m.stack, ...extras])];

      // residency and audit constraints keep delivery in-region
      const inRegion = state.risk.includes('residency') || state.risk.includes('audit');
      const lead = inRegion ? 'Oslo or London' : (BASE_HUB[state.goal] || 'Oslo');
      const blend = inRegion
        ? 'In-region team, Colombo support during overlap hours'
        : 'Blended across Oslo, London and Colombo';

      const tight = state.urgency === 'now' && weeks > 8;

      out.innerHTML = `
        <div class="blue">
          <div class="blue__head"><i></i>Generated blueprint · live</div>
          <h3>${m.name}</h3>
          <p class="blue__lead">${m.lead}</p>
          <div class="blue__rows">
            <div class="blue__row"><span>First release</span><b>~${weeks} weeks</b></div>
            <div class="blue__row"><span>Squad shape</span><b>${SQUAD[state.size]} specialists</b></div>
            <div class="blue__row"><span>Core roles</span><b>${m.team}</b></div>
            <div class="blue__row"><span>Led from</span><b>${lead}</b></div>
            <div class="blue__row"><span>Delivery model</span><b>${blend}</b></div>
            <div class="blue__row"><span>Constraints handled</span><b>${state.risk.filter(r => r !== 'none').length || 'Minimal'}</b></div>
          </div>
          <div class="blue__stack">${stack.map((s, i) => `<span style="animation-delay:${i * 34}ms">${s}</span>`).join('')}</div>
          <div class="blue__next">
            <small>First milestone</small>
            <b>${m.first}</b>
            ${tight
              ? '<em>Your timeline is tight for this scope. We would cut scope rather than add people — and we will say so on the first call.</em>'
              : '<em>Scope is agreed in writing after a discovery sprint, before any build starts.</em>'}
          </div>
          <a href="#contact" class="btn btn--primary btn--sm" id="archSend">Send this blueprint to an engineer &#8594;</a>
        </div>`;

      const send = $('#archSend');
      if (send) send.addEventListener('click', () => {
        window.RTPrefill && window.RTPrefill(state, m);
        U.toast('Blueprint attached to your brief below.', 3400);
      });
      U.Sound.ok();
    }

    function empty() {
      out.innerHTML = `<div class="blue__empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M3 20l6-16 6 16M6 14h6"/><path d="M15 8h6v12h-6z"/></svg>
        <div>Answer the questions and your blueprint<br>assembles here in real time.</div></div>`;
    }

    stage.addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const q = D.archQ[step], v = b.dataset.v;
      if (q.multi) {
        if (v === 'none') state.risk = ['none'];
        else {
          state.risk = state.risk.filter(x => x !== 'none');
          state.risk.includes(v) ? state.risk = state.risk.filter(x => x !== v) : state.risk.push(v);
        }
      } else {
        state[q.k] = v;
      }
      renderStep();
      U.Sound.tick();
    });

    next.addEventListener('click', () => {
      if (!valid()) return;
      if (step < D.archQ.length - 1) { step++; renderStep(); U.Sound.click(); }
      else blueprint();
    });
    back.addEventListener('click', () => { if (step > 0) { step--; renderStep(); U.Sound.click(); } });

    renderStep();
    empty();
  }

  /* ============ BRIEF WIZARD ============ */
  function brief() {
    const wrap = $('#formSteps'), prog = $('#formProg'), next = $('#formNext'), back = $('#formBack');
    if (!wrap) return;

    const data = { needs: [], name: '', company: '', email: '', region: '', when: '', msg: '', blueprint: null };
    let step = 0;

    const NEEDS = [['web', 'Website'], ['software', 'Custom software'], ['mobile', 'Mobile app'],
                   ['saas', 'SaaS product'], ['ai', 'AI engine'], ['erp', 'ERP'],
                   ['digital', 'Digitalisation'], ['marketing', 'Marketing'], ['commerce', 'E-commerce'],
                   ['cloud', 'Cloud'], ['security', 'Security'], ['managed', 'Managed IT']];

    const STEPS = [
      () => `<span class="fstep__t">Step 1 · Scope</span><h3>What do you need?</h3>
        <div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(128px,1fr))">
          ${NEEDS.map(n => `<button type="button" class="opt${data.needs.includes(n[0]) ? ' on' : ''}" data-need="${n[0]}"><b>${n[1]}</b></button>`).join('')}
        </div>
        <div class="field" style="margin-top:20px"><label for="fMsg">Tell us the problem</label>
          <textarea id="fMsg" placeholder="What are you trying to achieve, and what is in the way?">${data.msg}</textarea></div>`,

      () => `<span class="fstep__t">Step 2 · Shape</span><h3>Region and timing</h3>
        <div class="field"><label for="fRegion">Where are you based?</label>
          <select id="fRegion">
            <option value="">Select a region</option>
            ${['Norway', 'United Kingdom', 'Sri Lanka', 'Elsewhere in Europe', 'Rest of world']
              .map(v => `<option${data.region === v ? ' selected' : ''}>${v}</option>`).join('')}
          </select></div>
        <div class="field"><label for="fWhen">When should it be live?</label>
          <select id="fWhen">
            <option value="">Select a timeline</option>
            ${['As soon as possible', 'Within this quarter', 'Within 6 months', 'Exploring options'].map(v => `<option${data.when === v ? ' selected' : ''}>${v}</option>`).join('')}
          </select></div>
        ${data.blueprint ? `<div class="form__summary"><div><span>Attached blueprint</span><b>${data.blueprint.name}</b></div></div>` : ''}`,

      () => `<span class="fstep__t">Step 3 · You</span><h3>Where do we reply?</h3>
        <div class="field"><label for="fName">Full name</label><input id="fName" value="${data.name}" placeholder="Ola Nordmann" autocomplete="name">
          <span class="field__err">Please tell us your name.</span></div>
        <div class="field"><label for="fCompany">Company</label><input id="fCompany" value="${data.company}" placeholder="Company AS" autocomplete="organization"></div>
        <div class="field"><label for="fEmail">Work email</label><input id="fEmail" type="email" value="${data.email}" placeholder="you@company.no" autocomplete="email">
          <span class="field__err">A valid work email, please.</span></div>`
    ];

    function render() {
      wrap.innerHTML = STEPS[step]();
      prog.style.width = ((step + 1) / STEPS.length * 100) + '%';
      back.style.visibility = step === 0 ? 'hidden' : 'visible';
      next.textContent = step === STEPS.length - 1 ? 'Send the brief →' : 'Continue →';
    }

    function collect() {
      const m = $('#fMsg'); if (m) data.msg = m.value;
      const b = $('#fRegion'); if (b) data.region = b.value;
      const w = $('#fWhen'); if (w) data.when = w.value;
      const n = $('#fName'); if (n) data.name = n.value.trim();
      const c = $('#fCompany'); if (c) data.company = c.value.trim();
      const e = $('#fEmail'); if (e) data.email = e.value.trim();
    }

    function validate() {
      collect();
      if (step === 2) {
        let ok = true;
        const n = $('#fName'), e = $('#fEmail');
        if (!data.name) { n.closest('.field').classList.add('err'); ok = false; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { e.closest('.field').classList.add('err'); ok = false; }
        return ok;
      }
      return true;
    }

    async function submit() {
      const summary = [
        ['Name', data.name], ['Company', data.company || '—'], ['Email', data.email],
        ['Needs', data.needs.length ? data.needs.join(', ') : '—'],
        ['Region', data.region || '—'], ['Timeline', data.when || '—']
      ];
      if (data.blueprint) summary.push(['Blueprint', data.blueprint.name]);

      // POST when an endpoint is configured; otherwise offer an email handoff.
      let sent = false;
      if (window.RT_FORM_ENDPOINT) {
        try {
          const r = await fetch(window.RT_FORM_ENDPOINT, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
          });
          sent = r.ok;
        } catch (e) { sent = false; }
      }

      const body = encodeURIComponent(
        `Name: ${data.name}\nCompany: ${data.company}\nEmail: ${data.email}\n` +
        `Needs: ${data.needs.join(', ')}\nRegion: ${data.region}\nTimeline: ${data.when}\n` +
        (data.blueprint ? `Blueprint: ${data.blueprint.name}\n` : '') +
        `\n${data.msg}`);

      wrap.innerHTML = `
        <div class="form__done">
          <div class="tick"><svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 7"/></svg></div>
          <h3>Brief received${data.name ? ', ' + data.name.split(' ')[0] : ''}.</h3>
          <p>${sent ? 'A senior engineer will reply within one working day.'
                    : 'Confirm by sending it from your own mail client — that way you have a copy of the thread too.'}</p>
          <div class="form__summary">${summary.map(s => `<div><span>${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>
          ${sent ? '' : `<a class="btn btn--primary btn--sm" href="mailto:info@royaltech.no?subject=${encodeURIComponent('Project brief — ' + (data.company || data.name))}&body=${body}">Send from my email client &#8594;</a>`}
        </div>`;
      prog.style.width = '100%';
      $('.form__foot').style.display = 'none';
      U.Sound.ok();
      U.toast('Brief captured. Thank you.', 3600);
    }

    wrap.addEventListener('click', e => {
      const b = e.target.closest('[data-need]'); if (!b) return;
      const v = b.dataset.need;
      data.needs.includes(v) ? data.needs = data.needs.filter(x => x !== v) : data.needs.push(v);
      b.classList.toggle('on');
      U.Sound.tick();
    });
    wrap.addEventListener('input', e => {
      const f = e.target.closest('.field'); if (f) f.classList.remove('err');
    });

    next.addEventListener('click', () => {
      if (!validate()) { U.toast('A couple of fields still need you.', 2600); return; }
      if (step < STEPS.length - 1) { step++; render(); U.Sound.click(); }
      else submit();
    });
    back.addEventListener('click', () => { collect(); if (step > 0) { step--; render(); U.Sound.click(); } });

    // called by the architect
    window.RTPrefill = function (state, model) {
      data.blueprint = model;
      const map = { web: 'web', ai: 'ai', saas: 'saas', erp: 'erp', digital: 'digital', build: 'software', marketing: 'marketing', secure: 'security' };
      const need = map[state.goal];
      if (need && !data.needs.includes(need)) data.needs.push(need);
      const whenMap = { now: 'As soon as possible', quarter: 'Within this quarter', half: 'Within 6 months', strategic: 'Exploring options' };
      data.when = whenMap[state.urgency] || data.when;
      if (!data.msg) {
        data.msg = `Generated blueprint: ${model.name}. ${model.lead} Constraints: ${state.risk.join(', ') || 'none stated'}.`;
      }
      render();
    };

    render();
  }

  /* ============ AI STUDIO + DOCK ============ */
  function assistants() {
    // studio sandbox
    const studio = window.RTRoya.create({
      log: $('#studioLog'), form: $('#studioForm'), input: $('#studioText'), quick: $('#studioSuggest')
    });

    const io = new IntersectionObserver(en => {
      en.forEach(e => { if (e.isIntersecting) { studio.greet(); io.disconnect(); } });
    }, { threshold: 0.25 });
    io.observe($('#ai'));

    // capability toggles adjust the live meters
    const caps = $$('.acap');
    const mGround = $('#mGround'), mLat = $('#mLat'), mCost = $('#mCost');
    function meters() {
      const on = caps.filter(c => c.classList.contains('is-on')).map(c => c.dataset.cap);
      const ground = 52 + (on.includes('rag') ? 32 : 0) + (on.includes('audit') ? 9 : 0) + (on.includes('guard') ? 6 : 0);
      const lat = 34 + on.length * 11 + (on.includes('voice') ? 14 : 0) + (on.includes('vision') ? 12 : 0);
      const cost = 14 + on.length * 8 + (on.includes('vision') ? 16 : 0) + (on.includes('voice') ? 12 : 0);
      mGround.style.width = Math.min(99, ground) + '%';
      mLat.style.width = Math.min(96, lat) + '%';
      mCost.style.width = Math.min(96, cost) + '%';
      mGround.parentElement.nextElementSibling.textContent = Math.min(99, ground) + '%';
      mLat.parentElement.nextElementSibling.textContent = Math.round(180 + lat * 3.4) + 'ms';
      mCost.parentElement.nextElementSibling.textContent = '$' + (0.12 + cost * 0.009).toFixed(2);
    }
    caps.forEach(c => c.addEventListener('click', () => { c.classList.toggle('is-on'); meters(); U.Sound.tick(); }));
    meters();

    // floating dock
    const dock = window.RTRoya.create({
      log: $('#assistLog'), form: $('#assistForm'), input: $('#assistText'), quick: $('#assistQuick')
    });

    const panel = $('#assist'), btn = $('#dock');
    function open(q) {
      panel.hidden = false; btn.classList.add('hide');
      dock.greet();
      setTimeout(() => $('#assistText').focus(), 120);
      if (q) setTimeout(() => dock.ask(q), 480);
      U.Sound.click();
    }
    function close() { panel.hidden = true; btn.classList.remove('hide'); }

    btn.addEventListener('click', () => open());
    $('#assistClose').addEventListener('click', close);
    $('#heroAsk').addEventListener('click', () => open());
    addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) close(); });

    window.RTAsk = open;

    // nudge the dock once, if the visitor has been reading a while
    setTimeout(() => {
      if (panel.hidden && scrollY > innerHeight * 1.4) {
        U.toast('Question about scope, price or security? ROYA answers instantly.', 5200);
      }
    }, 42000);
  }

  /* ============ HERO HUD ============ */
  /* Real local time in each delivery hub, and which of them is
     currently inside working hours. Nothing here is invented. */
  function hud() {
    const spark = $('#hudSpark');
    const zones = [
      ['tzOslo', 'Europe/Oslo'],
      ['tzLondon', 'Europe/London'],
      ['tzColombo', 'Asia/Colombo']
    ];

    function hourIn(tz) {
      try {
        return parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hour12: false }).format(new Date()), 10);
      } catch (e) { return null; }
    }

    function tick() {
      let open = 0;
      zones.forEach(([id, tz]) => {
        const el = $('#' + id); if (!el) return;
        try {
          el.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
        } catch (e) { el.textContent = '--:--'; }
        const h = hourIn(tz);
        const working = h !== null && h >= 8 && h < 18;
        el.classList.toggle('ok', working);
        if (working) open++;
      });
      const cover = $('#tzCover');
      if (cover) cover.textContent = open > 0 ? open + ' HUB' + (open > 1 ? 'S' : '') + ' IN HOURS' : 'ON-CALL COVER';
    }

    // the sparkline traces the page's own frame timing
    const pts = new Array(24).fill(14);
    let last = performance.now();
    function frame(now) {
      const dt = now - last; last = now;
      pts.push(Math.max(2, Math.min(26, 28 - dt)));
      pts.shift();
      if (spark) spark.setAttribute('points', pts.map((v, i) => (i * (120 / (pts.length - 1))) + ',' + (28 - v)).join(' '));
      setTimeout(() => requestAnimationFrame(frame), 260);
    }
    tick();
    setInterval(tick, 20000);
    if (!U.reduced) requestAnimationFrame(frame);
  }

  /* ============ COMMAND PALETTE INDEX ============ */
  function paletteIndex(cap) {
    const idx = [];
    [['Home', '#home'], ['Capabilities', '#capabilities'], ['AI Studio', '#ai'], ['Solution Architect', '#architect'],
     ['Work', '#work'], ['Process', '#process'], ['Platform', '#platform'], ['Global presence', '#presence'],
     ['Testimonials', '#voices'], ['Engagement models', '#engage'], ['Field notes', '#insights'],
     ['FAQ', '#faq'], ['Contact', '#contact']]
      .forEach(([t, href]) => idx.push({ type: 'section', group: 'Navigate', t, s: 'Jump to section', href }));

    D.caps.forEach(c => idx.push({
      type: 'cap', group: 'Capabilities', t: c.name, s: c.short, kw: c.stack.join(' '),
      href: '#capabilities', after: () => cap && cap.show(c.id)
    }));

    D.work.forEach(w => idx.push({ type: 'work', group: 'Case studies', t: w.title, s: w.desc.slice(0, 78) + '…', kw: w.tag, href: '#work' }));

    idx.push(
      { type: 'action', group: 'Actions', t: 'Open ROYA assistant', s: 'Ask about services, price, security', hint: 'run', run: () => window.RTAsk && window.RTAsk() },
      { type: 'action', group: 'Actions', t: 'Toggle theme', s: 'Switch midnight / daylight', hint: 'run', run: () => $('#themeBtn').click() },
      { type: 'action', group: 'Actions', t: 'Switch language', s: 'English / Norsk', hint: 'run', run: () => $('#langBtn').click() },
      { type: 'action', group: 'Actions', t: 'Toggle interface sound', s: 'Subtle audio feedback', hint: 'run', run: () => $('#soundBtn').click() },
      { type: 'action', group: 'Actions', t: 'Copy contact email', s: 'info@royaltech.no', hint: 'copy',
        run: () => { navigator.clipboard && navigator.clipboard.writeText('info@royaltech.no'); U.toast('info@royaltech.no copied.'); } }
    );
    return idx;
  }

  /* ============ INIT ============ */
  function init() {
    document.documentElement.classList.add('is-locked');
    $('#yr').textContent = new Date().getFullYear();

    // ambient field
    GL = window.RTGL.init($('#gl'));
    if (!GL) document.documentElement.classList.add('no-fx');

    // sections
    S.marquee();
    const cap = S.capabilities();
    S.work(); S.process(); S.orbit(); S.globe(); S.voices(); S.plans(); S.posts(); S.faq();
    architect(); brief(); assistants(); hud();

    // ui kernel
    U.cursor(); U.magnetic(); U.nav(); U.anchors(); U.spy(); U.ambience(GL);
    U.tilt(document); U.observe(document);
    U.theme(t => GL && GL.theme(t === 'light'));
    U.scroller(p => GL && GL.scroll(p));
    U.palette(paletteIndex(cap), q => { window.RTAsk && window.RTAsk(q); });

    // language
    let savedLang = null;
    try { savedLang = localStorage.getItem('rt-lang'); } catch (e) {}
    if (savedLang === 'no') window.RTi18n.apply('no');
    $('#langBtn').addEventListener('click', () => {
      const l = window.RTi18n.toggle();
      try { localStorage.setItem('rt-lang', l); } catch (e) {}
      U.Sound.click();
      U.toast(l === 'no' ? 'Språk: Norsk' : 'Language: English', 1800);
    });

    // sound
    $('#soundBtn').addEventListener('click', e => {
      const on = U.Sound.toggle();
      e.currentTarget.setAttribute('aria-pressed', String(on));
      U.toast(on ? 'Interface sound on' : 'Interface sound off', 1600);
    });

    // honest performance readout
    addEventListener('load', () => {
      const nav = performance.getEntriesByType('navigation')[0];
      const ms = nav ? Math.round(nav.domContentLoadedEventEnd) : Math.round(performance.now());
      const tag = $('#perfTag');
      if (tag) tag.textContent = ms + 'ms to interactive';
    });

    boot();

    // failsafe: nothing may leave the document scroll-locked
    setTimeout(() => {
      document.documentElement.classList.remove('is-locked');
      const b = $('#boot');
      if (b) b.classList.add('done');
    }, 6000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
