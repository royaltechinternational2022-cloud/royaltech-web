/* ============================================================
   SwiftSync Digital — Language layer
   Norwegian and English only. English lives in the markup;
   Norwegian is an overlay keyed by data-i18n.
   ============================================================ */
window.RTi18n = (function () {
  'use strict';

  const ALL = [
    { code: 'en', label: 'EN', name: 'English', html: 'en', live: true },
    { code: 'no', label: 'NO', name: 'Norsk',   html: 'nb', live: true }
  ];
  const LANGS = ALL.filter(l => l.live);

  const dict = {
    no: {
      'nav.cap':'Tjenester', 'nav.ai':'AI-studio', 'nav.work':'Arbeid', 'nav.presence':'Dekning',
      'nav.engage':'Slik jobber vi', 'nav.search':'Søk', 'nav.cta':'Start et prosjekt',

      'hero.eyebrow':'Oslo · leverer i hele Norge',
      'hero.sub':'Nettsider, skreddersydd programvare, SaaS, ERP, AI-motorer, sky, sikkerhet og vekst — tjue tjenester hos én ansvarlig partner. Norsk språk, norsk kontekst, norsk arbeidstid.',
      'hero.cta1':'Design løsningen din', 'hero.cta2':'Spør SYNC om alt',
      'hero.m1':'Tjenester under ett tak', 'hero.m2':'Byer vi dekker',
      'hero.m3':'Svar innen én virkedag', 'hero.m4':'Språk',
      'hero.device':'Denne siden, akkurat nå',

      'trust.label':'Betrodd av norske team som bygger kritisk infrastruktur, regulerte plattformer og markedsledende produkter',

      'cap.title':'Tjue tjenester.<br>Én ansvarlig partner.',
      'cap.sub':'De fleste leverandører selger deg en bit, og peker på noen andre når det ryker. Vi tar ansvar for hele systemet — strategi, design, utvikling, vekst, sikkerhet og vakttelefonen. Velg en familie, deretter en tjeneste.',

      'ai.title':'AI-studioet.<br><span class="grad">Møt SYNC.</span>',
      'ai.sub':'AI-motoren vår gjør dokumentene, dataene og arbeidsflytene dine om til en styrt digital kollega. Prøv en live simulering under — så kobler vi den til de faktiske systemene dine.',

      'arch.title':'Løsningsarkitekten',
      'arch.sub':'Svar på fire spørsmål. Motoren setter sammen en leveranseplan — arkitektur, teamsammensetning, tidslinje og første milepæl — i sanntid. Ingen skjemaer, ingen venting.',

      'work.title':'Bevis, ikke løfter.',
      'work.sub':'Utvalgte oppdrag fra hele Norge. Tallene måles etter lansering mot en avtalt referanse.',

      'proc.title':'Slik løper et<br>SwiftSync-oppdrag.',
      'proc.sub':'En åpen arbeidsrytme. Du vet alltid hva som bygges, hva som skjer videre, og hvem du skal ringe.',

      'stack.title':'Ingeniørplattformen',
      'stack.sub':'Gjennomtenkte standardvalg som gjør leveransen rask og trygg. Hold musen over en node for å utforske laget.',

      'glob.title':'Ett land.<br>Hele landet.',
      'glob.sub':'Vi sitter i Oslo og leverer i hele Norge — på stedet der det betyr noe, og digitalt der det ikke gjør det.',

      'voice.title':'Hva kundene sier',
      'eng.title':'Slik jobber vi med deg',
      'eng.sub':'Fire måter å samarbeide på. Velg formen som passer problemet — du kan bytte underveis når arbeidet endrer seg.',
      'ins.title':'Feltnotater', 'ins.sub':'Hva vi lærer, bygger og krangler om.',
      'faq.title':'Spørsmål, besvart',

      'ct.title':'La oss bygge noe<br><span class="grad">som varer</span>.',
      'ct.sub':'Fortell oss problemet. Innen én virkedag får du en navngitt ingeniør, en ærlig vurdering og en vei til en beslutning.'
    }
  };

  let cur = 'en';
  const snap = new Map();

  function apply(lang) {
    const def = ALL.find(l => l.code === lang && l.live) || LANGS[0];
    cur = def.code;
    document.documentElement.setAttribute('lang', def.html);
    document.documentElement.setAttribute('data-lang', cur);

    const table = dict[cur];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!snap.has(key)) snap.set(key, el.innerHTML);
      const val = table ? table[key] : snap.get(key);
      el.innerHTML = val != null ? val : snap.get(key);
    });

    const label = document.getElementById('langLabel');
    if (label) label.textContent = def.label;
    document.querySelectorAll('[data-lang-opt]').forEach(b => {
      const on = b.dataset.langOpt === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', String(on));
    });
    document.dispatchEvent(new CustomEvent('rt:lang', { detail: { lang: cur } }));
  }

  return {
    LANGS,
    get current() { return cur; },
    apply,
    next() {
      const i = LANGS.findIndex(l => l.code === cur);
      const n = LANGS[(i + 1) % LANGS.length].code;
      apply(n);
      return n;
    }
  };
})();
