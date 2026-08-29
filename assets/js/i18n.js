/* ============================================================
   RoyalTech — Bilingual layer (English default, Norwegian overlay)
   Markup carries English. `no` holds the Norwegian override per key.
   Dynamic sections translate via RT.no in data.js where provided.
   ============================================================ */
window.RTi18n = (function () {
  'use strict';

  const no = {
    'nav.cap':'Tjenester', 'nav.ai':'AI-studio', 'nav.work':'Arbeid', 'nav.presence':'Tilstedeværelse',
    'nav.engage':'Slik jobber vi', 'nav.search':'Søk', 'nav.cta':'Start et prosjekt',

    'hero.eyebrow':'Norge · Storbritannia · Sri Lanka',
    'hero.sub':'Nettsider, skreddersydd programvare, SaaS-produkter, ERP, AI-motorer, sky, sikkerhet og vekst — tjue tjenester hos én ansvarlig partner, levert i tre land og tre tidssoner.',
    'hero.cta1':'Design din løsning', 'hero.cta2':'Spør ROYA om alt',
    'hero.m1':'Tjenester under ett tak', 'hero.m2':'Land, tre tidssoner',
    'hero.m3':'Reelt bemannet støtte', 'hero.m4':'Servicespråk',

    'trust.label':'Betrodd av team som bygger kritisk infrastruktur, regulerte plattformer og markedsledende produkter',

    'cap.title':'Tjue tjenester.<br>Én ansvarlig partner.',
    'cap.sub':'De fleste leverandører selger deg en bit, og peker på noen andre når det ryker. Vi eier hele systemet — strategi, design, utvikling, vekst, sikkerhet og vakttelefonen klokken tre om natten. Velg en familie, deretter en tjeneste.',

    'ai.title':'AI-studioet.<br><span class="grad">Møt ROYA™.</span>',
    'ai.sub':'AI-motoren vår gjør dokumentene, dataene og arbeidsflytene dine om til en styrt digital kollega. Prøv en live simulering under — så kobler vi den til de faktiske systemene dine.',

    'arch.title':'Løsningsarkitekten',
    'arch.sub':'Svar på fire spørsmål. Motoren vår setter sammen en leveranseplan — arkitektur, teamsammensetning, tidslinje og første milepæl — i sanntid. Ingen skjemaer, ingen venting.',

    'work.title':'Bevis, ikke løfter.',
    'work.sub':'Utvalgte oppdrag fra våre tre regioner. Tallene måles etter lansering mot en avtalt referanse.',

    'proc.title':'Slik løper et<br>RoyalTech-oppdrag.',
    'proc.sub':'En åpen arbeidsrytme. Du vet alltid hva som bygges, hva som skjer videre, og hvem du skal ringe.',

    'stack.title':'Ingeniørplattformen',
    'stack.sub':'Gjennomtenkte standardvalg som gjør leveransen rask og trygg. Hold musen over en node for å utforske laget.',

    'glob.title':'Tre land.<br>Én leveransestandard.',
    'glob.sub':'Oslo, London og Colombo opererer som ett team på én felles tavle, med reell døgnkontinuerlig dekning i tre tidssoner.',

    'voice.title':'Hva partnerne sier',
    'eng.title':'Slik jobber vi med deg',
    'eng.sub':'Fire måter å samarbeide på. Velg formen som passer problemet — du kan bytte underveis når arbeidet endrer seg.',
    'ins.title':'Feltnotater', 'ins.sub':'Hva vi lærer, bygger og krangler om.',
    'faq.title':'Spørsmål, besvart',

    'ct.title':'La oss bygge noe<br><span class="grad">uunngåelig</span>.',
    'ct.sub':'Fortell oss problemet. Innen én virkedag får du en navngitt ingeniør, en ærlig vurdering og en vei til en beslutning.'
  };

  let cur = 'en';
  const snap = new Map();

  function apply(lang) {
    cur = lang;
    document.documentElement.setAttribute('lang', lang === 'no' ? 'nb' : 'en');
    document.documentElement.setAttribute('data-lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!snap.has(key)) snap.set(key, el.innerHTML);
      const val = lang === 'no' ? no[key] : snap.get(key);
      if (val != null) el.innerHTML = val;
    });
    const label = document.getElementById('langLabel');
    if (label) label.textContent = lang === 'no' ? 'NO' : 'EN';
    document.dispatchEvent(new CustomEvent('rt:lang', { detail: { lang } }));
  }

  return {
    get current() { return cur; },
    apply,
    toggle() { const next = cur === 'en' ? 'no' : 'en'; apply(next); return next; }
  };
})();
