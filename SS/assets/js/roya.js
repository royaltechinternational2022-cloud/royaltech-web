/* ============================================================
   SwiftSync — SYNC assistant engine
   ------------------------------------------------------------
   Two surfaces (site dock + AI Studio sandbox) share one brain.

   LIVE MODEL:  set window.RT_AI = { endpoint, headers } before
   this script runs and every question is POSTed there as
   { message, history } expecting { reply } or a text/plain
   stream. If the call fails we fall back to the local engine,
   so the page is never dead.
   ============================================================ */
window.RTRoya = (function () {
  'use strict';

  const D = window.RT;
  const S = window.RTUI.Sound;

  /* ---------- intent scoring ---------- */
  function score(q, entry) {
    const s = q.toLowerCase();
    let n = 0;
    entry.k.forEach(k => {
      if (s.includes(k)) n += k.length > 5 ? 3 : 2;
      else {
        // token overlap for near-misses ("securing" -> "secur")
        const stem = k.slice(0, Math.max(4, k.length - 2));
        if (stem.length >= 4 && s.includes(stem)) n += 1;
      }
    });
    return n;
  }

  function resolve(q) {
    if (!q || !q.trim()) return D.fallback;
    if (/^q:/.test(q)) {
      const id = q.slice(2);
      return D.brain.find(b => b.id === id) || D.fallback;
    }
    let best = null, bestN = 0;
    D.brain.forEach(b => {
      const n = score(q, b);
      if (n > bestN) { bestN = n; best = b; }
    });
    if (bestN >= 2) return best;

    // greeting / courtesy handling
    if (/^(hi|hei|hey|hello|hallo|god dag|yo)\b/i.test(q.trim())) return D.greet;
    if (/(thank|takk|cheers)/i.test(q)) {
      return { t:'Any time.', f:'If you want a human in the loop, the brief below reaches a senior engineer directly.', a:[['Open the brief','#contact']] };
    }
    return D.fallback;
  }

  /* ---------- rendering ---------- */
  function esc(s) { return String(s).replace(/[<>&]/g, c => ({ '<':'&lt;', '>':'&gt;', '&':'&amp;' }[c])); }

  function bubble(cls) {
    const el = document.createElement('div');
    el.className = 'msg ' + cls;
    return el;
  }

  function actionsHTML(list) {
    if (!list || !list.length) return '';
    return '<div class="msg__acts">' + list.map(a =>
      `<button data-act="${a[1]}">${a[0]}</button>`).join('') + '</div>';
  }

  /* ---------- typewriter ---------- */
  function type(el, html, speed, done) {
    if (window.RTUI.reduced) { el.innerHTML = html; done && done(); return; }
    // type only plain text; inject markup at the end
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const plain = tmp.textContent;
    let i = 0;
    (function step() {
      i += Math.max(1, Math.round(plain.length / 55));
      el.textContent = plain.slice(0, i);
      if (i < plain.length) setTimeout(step, speed);
      else { el.innerHTML = html; done && done(); }
    })();
  }

  /* ---------- remote model (optional) ----------
     Talks to YOUR backend, never to Anthropic directly — an API key
     in front-end JavaScript is readable by every visitor. Point
     window.RT_AI.endpoint at a small server function that holds the
     key and calls the Claude Messages API. A reference implementation
     ships in this repo at api/roya.js.

     The endpoint may answer either shape:
       { "reply": "..." }         JSON
       text/plain streamed body   progressive text

     Any failure falls through to the local engine below, so the
     assistant is never dead on the page.                            */
  async function remote(text, history, onChunk) {
    const cfg = window.RT_AI;
    if (!cfg || !cfg.endpoint) return null;

    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), cfg.timeoutMs || 20000);

    try {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, cfg.headers || {}),
        body: JSON.stringify({
          message: text,
          history: history.slice(-8),
          locale: (window.RTi18n && window.RTi18n.current) || 'en'
        }),
        signal: ctrl.signal
      });
      if (!res.ok) return null;

      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const j = await res.json();
        return j.reply || j.text || j.content || null;
      }

      // stream plain text through as it arrives
      if (res.body && res.body.getReader) {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let out = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          out += dec.decode(value, { stream: true });
          if (onChunk) onChunk(out);
        }
        return out.trim() || null;
      }
      return (await res.text()).trim() || null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  /* ---------- surface factory ---------- */
  function create(opts) {
    const log = opts.log, form = opts.form, input = opts.input, quick = opts.quick;
    const history = [];
    let busy = false;

    function scroll() { log.scrollTop = log.scrollHeight; }

    function say(text) {
      const el = bubble('msg--me');
      el.textContent = text;
      log.appendChild(el); scroll();
      history.push({ role: 'user', content: text });
    }

    function thinking() {
      const el = document.createElement('div');
      el.className = 'typing';
      el.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(el); scroll();
      return el;
    }

    function reply(entry, rawText) {
      const el = bubble('msg--bot');
      log.appendChild(el);

      let html;
      if (rawText) {
        html = esc(rawText).replace(/\n/g, '<br>');
      } else {
        html = entry.t || '';
        if (entry.l) html += '<ul>' + entry.l.map(x => `<li>${x}</li>`).join('') + '</ul>';
        if (entry.f) html += `<div style="margin-top:10px">${entry.f}</div>`;
      }

      const meta = `<div class="msg__meta"><i></i><span>SYNC · grounded on swiftsync.no</span></div>`;
      const acts = rawText ? '' : actionsHTML(entry.a);

      type(el, html, 12, () => {
        el.innerHTML = html + acts + meta;
        scroll();
        history.push({ role: 'assistant', content: el.textContent });
        S.recv();
      });
      scroll();
    }

    async function ask(text) {
      if (busy) return;
      const clean = String(text || '').trim();
      if (!clean) return;
      busy = true;
      if (!/^q:/.test(clean)) say(clean); else say(labelFor(clean));
      S.send();
      if (input) input.value = '';

      const t = thinking();
      const entry = resolve(clean);

      // quick-action chips always use the local engine; free text tries the model
      let streamEl = null;
      const onChunk = partial => {
        if (!streamEl) {
          t.remove();
          streamEl = bubble('msg--bot');
          log.appendChild(streamEl);
        }
        streamEl.textContent = partial;
        scroll();
      };

      const live = /^q:/.test(clean) ? null : await remote(clean, history, onChunk);

      if (streamEl) {
        // the stream already painted the answer; just finish it off
        streamEl.innerHTML = esc(live || streamEl.textContent).replace(/\n/g, '<br>') +
          '<div class="msg__meta"><i></i><span>SYNC · live model</span></div>';
        history.push({ role: 'assistant', content: streamEl.textContent });
        S.recv();
        busy = false;
        refreshQuick(entry);
        scroll();
        return;
      }

      const wait = live ? 120 : 480 + Math.random() * 620;
      setTimeout(() => {
        if (t.isConnected) t.remove();
        reply(entry, live);
        busy = false;
        refreshQuick(entry);
      }, wait);
    }

    function labelFor(q) {
      const id = q.slice(2);
      const b = D.brain.find(x => x.id === id);
      const map = { services:'What do you do?', price:'What does it cost?', ai:'Can you do AI?' };
      return map[id] || (b ? b.id : q);
    }

    /* quick chips adapt to the last answer */
    const POOL = [
      ['What do you do?', 'q:services'], ['What does it cost?', 'q:price'],
      ['Tell me about AI', 'q:ai'], ['Is it secure?', 'q:security'],
      ['GDPR & data residency', 'q:privacy'], ['How long does it take?', 'q:time'],
      ['Show me proof', 'q:work'], ['Your tech stack', 'q:tech'],
      ['Support & SLA', 'q:support'], ['What is guaranteed?', 'q:guarantee'],
      ['Who are you?', 'q:team'], ['Book a call', 'q:contact']
    ];
    function refreshQuick(last) {
      if (!quick) return;
      const skip = last && last.id ? 'q:' + last.id : '';
      const pick = POOL.filter(p => p[1] !== skip).sort(() => Math.random() - 0.5).slice(0, 4);
      quick.innerHTML = pick.map(p => `<button class="qbtn" data-q="${p[1]}">${p[0]}</button>`).join('');
    }

    /* events */
    if (form) form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
    if (quick) quick.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (b) ask(b.dataset.q);
    });
    log.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      const v = b.dataset.act;
      if (v.startsWith('q:')) { ask(v); return; }
      const target = document.querySelector(v);
      if (target) {
        target.scrollIntoView({ behavior: window.RTUI.reduced ? 'auto' : 'smooth', block: 'start' });
        if (opts.onNavigate) opts.onNavigate(v);
      }
    });

    /* boot greeting */
    function greet() {
      if (log.dataset.greeted) return;
      log.dataset.greeted = '1';
      reply(D.greet);
      refreshQuick(D.greet);
    }

    return { ask, greet, history };
  }

  return { create, resolve };
})();
