/* RoyalTech Arbeidsrom — små forbedringer. Alt fungerer også uten JavaScript. */
(function () {
  'use strict';

  // Mobilmeny
  var toggle = document.querySelector('[data-toggle-nav]');
  var nav = document.getElementById('sidebar');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Hindrer dobbeltinnsending (serveren har i tillegg idempotens for delegering).
  document.querySelectorAll('form[data-once]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      if (form.dataset.sent === '1') { ev.preventDefault(); return; }
      form.dataset.sent = '1';
      form.querySelectorAll('button[type="submit"]').forEach(function (b) {
        b.setAttribute('aria-busy', 'true');
        if (b.dataset.busy) b.textContent = b.dataset.busy;
        setTimeout(function () { b.disabled = true; }, 0);
      });
    });
  });

  // Bekreftelse før irreversible handlinger
  document.querySelectorAll('form[data-confirm]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      if (!window.confirm(form.dataset.confirm)) ev.preventDefault();
    });
  });

  // Prosjektvalg filtreres etter valgt kunde
  document.querySelectorAll('select[data-project-filter]').forEach(function (cust) {
    var proj = document.getElementById(cust.dataset.projectFilter);
    if (!proj) return;
    function apply() {
      var c = cust.value;
      Array.prototype.forEach.call(proj.options, function (o) {
        if (!o.value) return;
        var match = !c || o.dataset.customer === c;
        o.hidden = !match;
        o.disabled = !match;
        if (!match && o.selected) proj.value = '';
      });
    }
    cust.addEventListener('change', apply);
    apply();
  });

  // «Vis eldre kommentarer»: henter neste side som JSON og bygger DOM med textContent (aldri HTML).
  var box = document.querySelector('[data-comments]');
  if (box) {
    var list = box.querySelector('[data-comment-list]');
    var older = box.querySelector('[data-older]');
    if (older && list) {
      older.addEventListener('click', function (ev) {
        ev.preventDefault();
        if (older.getAttribute('aria-busy') === 'true') return;
        older.setAttribute('aria-busy', 'true');
        var label = older.textContent;
        older.textContent = 'Henter …';
        fetch(box.dataset.comments + '?before=' + encodeURIComponent(older.dataset.before), { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Feil'); return j; }); })
          .then(function (data) {
            data.comments.forEach(function (c) { list.appendChild(renderComment(c)); });
            if (data.has_more && data.oldest_id) {
              older.dataset.before = data.oldest_id;
              older.href = older.href.replace(/eldre=[^&]*/, 'eldre=' + data.oldest_id);
              older.textContent = label;
              older.removeAttribute('aria-busy');
            } else {
              older.remove();
            }
          })
          .catch(function (err) {
            older.textContent = label;
            older.removeAttribute('aria-busy');
            var p = document.createElement('p');
            p.className = 'alert alert-warn';
            p.textContent = 'Kunne ikke hente eldre kommentarer: ' + err.message;
            older.before(p);
          });
      });
    }
  }

  function renderComment(c) {
    var li = document.createElement('li');
    li.className = 'comment';
    var av = document.createElement('span');
    av.className = 'avatar';
    av.setAttribute('aria-hidden', 'true');
    av.textContent = c.initials;
    var wrap = document.createElement('div');
    var head = document.createElement('p');
    head.className = 'c-head';
    var strong = document.createElement('strong');
    strong.textContent = c.author;
    var time = document.createElement('time');
    time.dateTime = (c.date_utc || '') + 'Z';
    time.textContent = c.date_label;
    head.append(strong, ' ', time);
    var body = document.createElement('div');
    body.className = 'c-body';
    String(c.text).split('\n').forEach(function (line, i) {
      if (i) body.appendChild(document.createElement('br'));
      body.appendChild(document.createTextNode(line));
    });
    wrap.append(head, body);
    li.append(av, wrap);
    return li;
  }
})();
