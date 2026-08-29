/* ============================================================
   RoyalTech — Language layer
   English is in the markup; every other language is an overlay
   keyed by data-i18n. Tamil and Sinhala serve our Sri Lankan
   delivery centre and clients.

   Tamil and Sinhala strings should be reviewed by a native
   speaker on the Colombo team before launch.
   ============================================================ */
window.RTi18n = (function () {
  'use strict';

  /* Tamil and Sinhala are written and working, but held back from the
     menu until the Colombo team has proofread them. Flip `live` to true
     to publish either one — nothing else needs changing. */
  const ALL = [
    { code: 'en', label: 'EN', name: 'English',  html: 'en', live: true },
    { code: 'no', label: 'NO', name: 'Norsk',    html: 'nb', live: true },
    { code: 'ta', label: 'TA', name: 'தமிழ்',     html: 'ta', font: 'Noto+Sans+Tamil:wght@300;400;500;600', live: false },
    { code: 'si', label: 'SI', name: 'සිංහල',    html: 'si', font: 'Noto+Sans+Sinhala:wght@300;400;500;600', live: false }
  ];
  const LANGS = ALL.filter(l => l.live);

  const dict = {
    /* ------------------------------- NORSK ------------------------------- */
    no: {
      'nav.cap':'Tjenester', 'nav.ai':'AI-studio', 'nav.work':'Arbeid', 'nav.presence':'Tilstedeværelse',
      'nav.engage':'Slik jobber vi', 'nav.search':'Søk', 'nav.cta':'Start et prosjekt',

      'hero.eyebrow':'Norge · Storbritannia · Sri Lanka',
      'hero.sub':'Nettsider, skreddersydd programvare, SaaS-produkter, ERP, AI-motorer, sky, sikkerhet og vekst — tjue tjenester hos én ansvarlig partner, levert i tre land og tre tidssoner.',
      'hero.cta1':'Design løsningen din', 'hero.cta2':'Spør ROYA om alt',
      'hero.m1':'Tjenester under ett tak', 'hero.m2':'Land, tre tidssoner',
      'hero.m3':'Reelt bemannet støtte', 'hero.m4':'Servicespråk',
      'hero.hubs':'Våre kontorer akkurat nå',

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
    },

    /* ------------------------------- தமிழ் ------------------------------- */
    ta: {
      'nav.cap':'சேவைகள்', 'nav.ai':'AI ஸ்டுடியோ', 'nav.work':'எங்கள் பணிகள்', 'nav.presence':'இருப்பிடங்கள்',
      'nav.engage':'நாங்கள் இயங்கும் விதம்', 'nav.search':'தேடு', 'nav.cta':'திட்டத்தைத் தொடங்குங்கள்',

      'hero.eyebrow':'நோர்வே · ஐக்கிய இராச்சியம் · இலங்கை',
      'hero.sub':'இணையதளங்கள், தனிப்பயன் மென்பொருள், SaaS தயாரிப்புகள், ERP, AI இயந்திரங்கள், கிளவுட், பாதுகாப்பு மற்றும் வளர்ச்சி — ஒரே பொறுப்புள்ள கூட்டாளரிடம் இருபது சேவைகள், மூன்று நாடுகளிலும் மூன்று நேர மண்டலங்களிலும் வழங்கப்படுகின்றன.',
      'hero.cta1':'உங்கள் தீர்வை வடிவமையுங்கள்', 'hero.cta2':'ROYA விடம் எதையும் கேளுங்கள்',
      'hero.m1':'ஒரே கூரையின் கீழ் சேவைகள்', 'hero.m2':'நாடுகள், மூன்று நேர மண்டலங்கள்',
      'hero.m3':'உண்மையாகவே ஆட்கள் கொண்ட ஆதரவு', 'hero.m4':'சேவை மொழிகள்',
      'hero.hubs':'எங்கள் அலுவலகங்கள், இப்போது',

      'trust.label':'முக்கியமான உள்கட்டமைப்பு, ஒழுங்குமுறைக்கு உட்பட்ட தளங்கள் மற்றும் முன்னணித் தயாரிப்புகளை உருவாக்கும் குழுக்களால் நம்பப்படுகிறோம்',

      'cap.title':'இருபது சேவைகள்.<br>ஒரே பொறுப்புள்ள கூட்டாளர்.',
      'cap.sub':'பெரும்பாலான நிறுவனங்கள் ஒரு பகுதியை மட்டும் விற்று, பிரச்சினை வரும்போது வேறொருவரைச் சுட்டிக்காட்டுகின்றன. நாங்கள் முழு அமைப்பையும் சொந்தமாக ஏற்கிறோம் — உத்தி, வடிவமைப்பு, உருவாக்கம், வளர்ச்சி, பாதுகாப்பு, அத்துடன் அதிகாலை மூன்று மணிக்கு ஒலிக்கும் அழைப்பும். ஒரு குழுவைத் தேர்ந்தெடுத்து, பின்னர் ஒரு சேவையைத் தேர்வு செய்யுங்கள்.',

      'ai.title':'AI ஸ்டுடியோ.<br><span class="grad">ROYA™ ஐச் சந்தியுங்கள்.</span>',
      'ai.sub':'எங்கள் AI இயந்திரம் உங்கள் ஆவணங்களையும், தரவுகளையும், பணிப்பாய்வுகளையும் நெறிப்படுத்தப்பட்ட ஒரு டிஜிட்டல் சகாவாக மாற்றுகிறது. கீழே ஒரு நேரடி உருவகப்படுத்தலை முயற்சியுங்கள் — பிறகு அதை உங்கள் உண்மையான அமைப்புகளுடன் நாங்கள் இணைக்கிறோம்.',

      'arch.title':'தீர்வு வடிவமைப்பாளர்',
      'arch.sub':'நான்கு கேள்விகளுக்குப் பதிலளியுங்கள். எங்கள் இயந்திரம் ஒரு வழங்கல் வரைபடத்தை — கட்டமைப்பு, குழு அமைப்பு, கால அட்டவணை, முதல் மைல்கல் — நிகழ்நேரத்தில் உருவாக்கும். படிவங்கள் இல்லை, காத்திருப்பும் இல்லை.',

      'work.title':'வாக்குறுதிகள் அல்ல, சான்றுகள்.',
      'work.sub':'எங்கள் மூன்று பகுதிகளிலிருந்தும் தேர்ந்தெடுக்கப்பட்ட பணிகள். எண்கள் அனைத்தும் வெளியீட்டுக்குப் பின், முன்பே ஒப்புக்கொள்ளப்பட்ட அளவுகோலுடன் ஒப்பிட்டு அளக்கப்பட்டவை.',

      'proc.title':'ஒரு RoyalTech பணி<br>இயங்கும் விதம்.',
      'proc.sub':'ஒரு வெளிப்படையான பணி ஒழுங்கு. என்ன உருவாக்கப்படுகிறது, அடுத்து என்ன நடக்கும், யாரை அழைப்பது — எப்போதும் உங்களுக்குத் தெரியும்.',

      'stack.title':'பொறியியல் தளம்',
      'stack.sub':'வழங்கலை வேகமாகவும் பாதுகாப்பாகவும் ஆக்கும் தெளிவான இயல்புநிலைத் தேர்வுகள். ஒரு அடுக்கை ஆராய முனையின் மேல் சுட்டியை வையுங்கள்.',

      'glob.title':'மூன்று நாடுகள்.<br>ஒரே வழங்கல் தரம்.',
      'glob.sub':'ஒஸ்லோ, லண்டன், கொழும்பு ஆகியவை ஒரே குழுவாக, ஒரே பலகையில் இயங்குகின்றன — மூன்று நேர மண்டலங்களில் உண்மையான இரவு பகல் பாதுகாப்புடன்.',

      'voice.title':'கூட்டாளர்கள் சொல்வது',
      'eng.title':'உங்களுடன் நாங்கள் இணைந்து பணியாற்றும் விதம்',
      'eng.sub':'இணைந்து பணியாற்ற நான்கு வழிகள். பிரச்சினைக்குப் பொருந்தும் வடிவத்தைத் தேர்ந்தெடுங்கள் — பணி மாறும்போது நீங்கள் ஒன்றிலிருந்து இன்னொன்றுக்கு மாறலாம்.',
      'ins.title':'கள குறிப்புகள்', 'ins.sub':'நாங்கள் கற்பது, கட்டமைப்பது, விவாதிப்பது.',
      'faq.title':'கேள்விகளும் பதில்களும்',

      'ct.title':'தவிர்க்க முடியாத ஒன்றை<br><span class="grad">உருவாக்குவோம்</span>.',
      'ct.sub':'பிரச்சினையை எங்களிடம் சொல்லுங்கள். ஒரு வேலை நாளுக்குள் உங்களுக்கு ஒரு குறிப்பிட்ட பொறியாளர், ஒரு நேர்மையான கருத்து, மற்றும் ஒரு முடிவை நோக்கிய வழி கிடைக்கும்.'
    },

    /* ------------------------------- සිංහල ------------------------------- */
    si: {
      'nav.cap':'සේවාවන්', 'nav.ai':'AI චිත්‍රාගාරය', 'nav.work':'අපගේ වැඩ', 'nav.presence':'ස්ථාන',
      'nav.engage':'අපි වැඩ කරන ආකාරය', 'nav.search':'සොයන්න', 'nav.cta':'ව්‍යාපෘතියක් අරඹන්න',

      'hero.eyebrow':'නෝර්වේ · එක්සත් රාජධානිය · ශ්‍රී ලංකාව',
      'hero.sub':'වෙබ් අඩවි, අභිරුචි මෘදුකාංග, SaaS නිෂ්පාදන, ERP, AI එන්ජින්, ක්ලවුඩ්, ආරක්ෂාව සහ වර්ධනය — වගකිව යුතු එකම හවුල්කරුවෙකු යටතේ සේවා විස්සක්, රටවල් තුනක සහ කාල කලාප තුනක සපයනු ලැබේ.',
      'hero.cta1':'ඔබේ විසඳුම නිර්මාණය කරන්න', 'hero.cta2':'ROYA ගෙන් ඕනෑම දෙයක් අසන්න',
      'hero.m1':'එකම වහලක් යටතේ සේවා', 'hero.m2':'රටවල්, කාල කලාප තුනක්',
      'hero.m3':'සැබවින්ම කාර්ය මණ්ඩලය සහිත සහාය', 'hero.m4':'සේවා භාෂා',
      'hero.hubs':'අපගේ කාර්යාල, මේ මොහොතේ',

      'trust.label':'තීරණාත්මක යටිතල පහසුකම්, නියාමන වේදිකා සහ ප්‍රමුඛ නිෂ්පාදන ගොඩනඟන කණ්ඩායම් අප විශ්වාස කරයි',

      'cap.title':'සේවා විස්සක්.<br>වගකිව යුතු එකම හවුල්කරුවෙක්.',
      'cap.sub':'බොහෝ සැපයුම්කරුවන් ඔබට කොටසක් පමණක් විකුණා, දෙයක් වැරදුණු විට වෙනත් අයෙකුට ඇඟිල්ල දිගු කරයි. අපි සම්පූර්ණ පද්ධතියම භාරගනිමු — උපාය මාර්ගය, නිර්මාණය, ගොඩනැගීම, වර්ධනය, ආරක්ෂාව සහ අලුයම තුනට එන ඇමතුමද. පළමුව පවුලක්, පසුව සේවාවක් තෝරන්න.',

      'ai.title':'AI චිත්‍රාගාරය.<br><span class="grad">ROYA™ හමුවන්න.</span>',
      'ai.sub':'අපගේ AI එන්ජිම ඔබේ ලේඛන, දත්ත සහ කාර්ය ප්‍රවාහ පාලනය කළ ඩිජිටල් සගයෙකු බවට පත් කරයි. පහත සජීවී අනුකරණය අත්හදා බලන්න — පසුව අපි එය ඔබේ සැබෑ පද්ධති සමඟ සම්බන්ධ කරමු.',

      'arch.title':'විසඳුම් නිර්මාණකරු',
      'arch.sub':'ප්‍රශ්න හතරකට පිළිතුරු දෙන්න. අපගේ එන්ජිම සැපයුම් සැලැස්මක් — ගෘහ නිර්මාණය, කණ්ඩායම් හැඩය, කාල රාමුව සහ පළමු සන්ධිස්ථානය — තත්‍ය කාලීනව සකසයි. පෝරම නැත, බලා සිටීමක් නැත.',

      'work.title':'පොරොන්දු නොව, සාක්ෂි.',
      'work.sub':'අපගේ කලාප තුනෙන්ම තෝරාගත් ව්‍යාපෘති. සියලු සංඛ්‍යා දියත් කිරීමෙන් පසු, කලින් එකඟ වූ මිම්මකට එරෙහිව මනිනු ලැබේ.',

      'proc.title':'RoyalTech ව්‍යාපෘතියක්<br>ක්‍රියාත්මක වන ආකාරය.',
      'proc.sub':'විනිවිද පෙනෙන වැඩ රිද්මයක්. ගොඩනඟන්නේ කුමක්ද, ඊළඟට වන්නේ කුමක්ද, කාට කතා කළ යුතුද — ඔබ සැමවිටම දනී.',

      'stack.title':'ඉංජිනේරු වේදිකාව',
      'stack.sub':'සැපයුම වේගවත් හා ආරක්ෂිත කරන පැහැදිලි පෙරනිමි තේරීම්. ස්තරයක් පරීක්ෂා කිරීමට නෝඩයක් මතට එන්න.',

      'glob.title':'රටවල් තුනක්.<br>එකම සැපයුම් ප්‍රමිතිය.',
      'glob.sub':'ඔස්ලෝ, ලන්ඩන් සහ කොළඹ එකම කණ්ඩායමක් ලෙස, එකම පුවරුවක ක්‍රියා කරයි — කාල කලාප තුනක සැබෑ දිවා රාත්‍රී ආවරණයක් සමඟ.',

      'voice.title':'හවුල්කරුවන් කියන දේ',
      'eng.title':'අපි ඔබ සමඟ වැඩ කරන ආකාරය',
      'eng.sub':'එකට වැඩ කිරීමට ක්‍රම හතරක්. ප්‍රශ්නයට ගැළපෙන හැඩය තෝරන්න — වැඩ වෙනස් වන විට ඔබට ඒවා අතර මාරු විය හැක.',
      'ins.title':'ක්ෂේත්‍ර සටහන්', 'ins.sub':'අප ඉගෙන ගන්නා, ගොඩනඟන සහ තර්ක කරන දේ.',
      'faq.title':'ප්‍රශ්න සහ පිළිතුරු',

      'ct.title':'නොවැළැක්විය හැකි යමක්<br><span class="grad">ගොඩනඟමු</span>.',
      'ct.sub':'ප්‍රශ්නය අපට කියන්න. එක් වැඩ කරන දිනක් ඇතුළත ඔබට නම් කළ ඉංජිනේරුවෙක්, අවංක අදහසක් සහ තීරණයකට යන මාවතක් ලැබෙනු ඇත.'
    }
  };

  let cur = 'en';
  const snap = new Map();
  const loadedFonts = new Set();

  /* Non-Latin scripts need their own face. Fetch it only when the
     language is actually chosen, so English visitors never pay for it. */
  function ensureFont(lang) {
    const def = LANGS.find(l => l.code === lang);
    if (!def || !def.font || loadedFonts.has(lang)) return;
    loadedFonts.add(lang);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + def.font + '&display=swap';
    document.head.appendChild(link);
  }

  function apply(lang) {
    const def = ALL.find(l => l.code === lang && l.live) || LANGS[0];
    cur = def.code;
    ensureFont(cur);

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
