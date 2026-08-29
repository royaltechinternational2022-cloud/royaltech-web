/* ============================================================
   RoyalTech — Bilingual layer (English default, Norwegian overlay)
   Markup carries English. `no` holds the Norwegian override per key.
   ============================================================ */
window.RTi18n = (function () {
  'use strict';

  const no = {
    'nav.cap':'Tjenester', 'nav.ai':'AI-studio', 'nav.work':'Arbeid', 'nav.platform':'Plattform',
    'nav.engage':'Samarbeid', 'nav.search':'Søk', 'nav.cta':'Start et prosjekt',

    'hero.eyebrow':'Oslo · Norge — teknologi for den intelligente virksomheten',
    'hero.sub':'RoyalTech er et norsk ingeniørstudio som bygger AI-plattformer, skyinfrastruktur, sikker programvare og digitale produkter — med bedriftskvalitet, levert i oppstartsfart.',
    'hero.cta1':'Design din løsning', 'hero.cta2':'Spør ROYA om alt',
    'hero.m1':'Systemer levert', 'hero.m2':'Oppetid', 'hero.m3':'Land betjent', 'hero.m4':'Kundevurdering',

    'trust.label':'Betrodd av team som bygger kritisk infrastruktur, regulerte plattformer og markedsledende produkter',

    'cap.title':'Tolv fagområder.<br>Én ansvarlig partner.',
    'cap.sub':'De fleste leverandører selger deg en bit. Vi eier hele systemet — strategi, design, utvikling, sikkerhet og vakttelefonen klokken tre om natten. Velg et fagområde for å se hvordan vi leverer.',

    'ai.title':'AI-studioet.<br><span class="grad">Møt ROYA™.</span>',
    'ai.sub':'Agentplattformen vår gjør dokumentene, dataene og arbeidsflytene dine om til en styrt AI-kollega. Prøv en live simulering under — så kobler vi den til de faktiske systemene dine.',

    'arch.title':'Løsningsarkitekten',
    'arch.sub':'Svar på fire spørsmål. Motoren vår setter sammen en leveranseplan — arkitektur, teamsammensetning, tidslinje og investeringsnivå — i sanntid. Ingen skjemaer, ingen venting.',

    'work.title':'Bevis, ikke løfter.',
    'work.sub':'Utvalgte oppdrag. Tallene er målt etter lansering mot en avtalt referanse.',

    'proc.title':'Slik løper et<br>RoyalTech-oppdrag.',
    'proc.sub':'En åpen arbeidsrytme. Du vet alltid hva som bygges, hva det koster, og hva som skjer videre.',

    'stack.title':'Ingeniørplattformen',
    'stack.sub':'Gjennomtenkte standardvalg som gjør leveransen rask og trygg. Hold musen over en node for å utforske laget.',

    'glob.title':'Norske røtter.<br>Global rekkevidde.',
    'glob.sub':'Leveransehuber og døgnkontinuerlig støtte på tre kontinenter, forankret i en ingeniørkjerne i Oslo.',

    'voice.title':'Hva partnerne sier',
    'eng.title':'Samarbeidsmodeller',
    'eng.sub':'Tydelige kommersielle rammer. Åpne priser. Ingen innlåsing og ingen overraskende endringsordrer.',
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
  }

  return {
    get current() { return cur; },
    apply,
    toggle() { const next = cur === 'en' ? 'no' : 'en'; apply(next); return next; }
  };
})();
