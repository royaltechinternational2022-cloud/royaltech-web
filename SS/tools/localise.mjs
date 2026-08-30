/* Rewrite the multi-jurisdiction legal passages for a single
   Norwegian entity. Run from repo root once:
     node SS/tools/localise.mjs                                   */
import { readFileSync, writeFileSync } from 'node:fs';
const p = 'SS/tools/pages.mjs';
let s = readFileSync(p, 'utf8');
const swap = (from, to, label) => {
  if (!s.includes(from)) { console.warn('  not found:', label); return; }
  s = s.split(from).join(to);
};

/* ---- careers: Norwegian roles ---- */
const rolesStart = s.indexOf('const roles = [');
const rolesEnd = s.indexOf('];', rolesStart) + 2;
s = s.slice(0, rolesStart) + `const roles = [
  ['Senior Full-Stack Engineer', 'Oslo', 'Engineering', 'Full-time', 'TypeScript, Node, React, PostgreSQL. You will own features end to end across client platforms.'],
  ['AI Engineer', 'Oslo', 'Intelligence', 'Full-time', 'RAG pipelines, agent orchestration and evaluation harnesses. Strong Python and a healthy scepticism about model hype.'],
  ['Cloud &amp; Platform Engineer', 'Oslo · hybrid', 'Platform', 'Full-time', 'Kubernetes, Terraform and CI/CD. You will build the paved road other engineers ship on.'],
  ['Product Designer', 'Oslo · hybrid', 'Design', 'Full-time', 'Research through to a shipped component library. Accessibility is a legal requirement here, not a nice-to-have.'],
  ['ERP Consultant', 'Oslo · travel in Norway', 'Enterprise', 'Full-time', 'Odoo or Dynamics 365. You translate how a business actually runs into a system that fits it.'],
  ['Digital Marketing Lead', 'Oslo', 'Growth', 'Full-time', 'SEO, paid and analytics. You will be measured on pipeline, and trusted to say when a channel is not working.'],
  ['Support Engineer', 'Oslo · hybrid', 'Managed Services', 'Full-time', 'First and second line across client platforms. Norwegian and English both essential.'],
  ['Graduate Software Engineer', 'Oslo', 'Engineering', 'Graduate', 'Our structured entry route. Twelve months of mentoring, real projects from month one.']
];` + s.slice(rolesEnd);

swap('Open roles at SwiftSync across Norway, the United Kingdom and Sri Lanka — engineering, AI, design, ERP, growth and support.',
     'Open roles at SwiftSync Digital in Oslo — engineering, AI, design, ERP, growth and support.', 'careers desc');
swap('We are a senior-led engineering group across three countries. We hire people who care about the craft, argue about the details, and would rather tell a client the truth than sell them a phase two.',
     'We are a senior-led engineering studio in Oslo. We hire people who care about the craft, argue about the details, and would rather tell a client the truth than sell them a phase two.', 'careers sub');
swap("meta: ['3 countries', `${roles.length} open roles`, 'Hybrid &amp; remote-friendly'],",
     "meta: ['Oslo', `${roles.length} open roles`, 'Hybrid &amp; flexible'],", 'careers meta');
swap('<div class="value"><h3>One standard, three countries</h3><p>Oslo, London and Colombo run the same board, the same review bar and the same definition of done.</p></div>',
     '<div class="value"><h3>One team, one board</h3><p>Small enough that everyone knows what everyone else is shipping, and why it matters to the client.</p></div>', 'careers value');

/* ---- privacy ---- */
swap("How SwiftSync collects, uses, stores and protects personal data under the GDPR in Norway, the UK GDPR, and Sri Lanka\\'s Personal Data Protection Act.",
     'How SwiftSync Digital collects, uses, stores and protects personal data under the GDPR and the Norwegian Personal Data Act.', 'privacy desc');
swap('What we collect, why, how long we keep it, where it goes, and how you exercise your rights — under Norwegian, UK and Sri Lankan law.',
     'What we collect, why, how long we keep it, where it goes, and how you exercise your rights — under Norwegian and EU law.', 'privacy sub');
swap("meta: [`Version 1.0`, `Updated ${UPDATED}`, 'GDPR · UK GDPR · PDPA'],",
     "meta: [`Version 1.0`, `Updated ${UPDATED}`, 'GDPR · personopplysningsloven'],", 'privacy meta');

const lawStart = s.indexOf('    <h2>2. Which laws apply</h2>');
const lawEnd = s.indexOf('    <h2>3. What we collect</h2>');
s = s.slice(0, lawStart) + `    <h2>2. Which law applies</h2>
    <p>We are a Norwegian company and Norwegian law governs. In practice that means:</p>
    <ul>
      <li>The <strong>EU General Data Protection Regulation</strong>, which applies in Norway through the EEA Agreement.</li>
      <li>The <strong>Norwegian Personal Data Act</strong> (<em>personopplysningsloven</em>), which implements it.</li>
      <li>The <strong>Norwegian Electronic Communications Act</strong> (<em>ekomloven</em>) for cookies and similar storage.</li>
      <li>The <strong>Marketing Control Act</strong> (<em>markedsføringsloven</em>) for electronic marketing.</li>
    </ul>
    <p>Our supervisory authority is <strong>Datatilsynet</strong>. Where a client is established elsewhere in the EEA, their own supervisory authority may also be competent.</p>

` + s.slice(lawEnd);

const trStart = s.indexOf('    <h2>8. International transfers</h2>');
const trEnd = s.indexOf('    <h2>9. How long we keep it</h2>');
s = s.slice(0, trStart) + `    <h2>8. Where your data is processed</h2>
    <p>We keep personal data inside Norway and the EU/EEA. Our team works from Norway, and our hosting, email and inference providers are configured to Norwegian or EU regions.</p>
    <ul>
      <li><strong>No routine transfers outside the EEA.</strong> Where a specific sub-processor would involve one, we rely on an adequacy decision, or on Standard Contractual Clauses supported by a documented transfer risk assessment.</li>
      <li><strong>AI workloads</strong> run through EU-hosted inference with zero-retention routing.</li>
      <li><strong>Client-controlled data.</strong> If your sector requires processing to stay in Norway specifically, say so at the start and it is enforced at the infrastructure layer and written into the contract.</li>
    </ul>
    <p>You may request a copy of the safeguards we rely on by emailing <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>.</p>

` + s.slice(trEnd);

swap('<p>Under the GDPR and UK GDPR you have the right to be informed, to access your data, to have inaccurate data corrected, to have it erased, to restrict processing, to object to processing based on legitimate interests, to data portability, and to withdraw consent where consent is the basis. Sri Lanka\'s Personal Data Protection Act grants equivalent rights of access, correction, erasure, objection and withdrawal.</p>',
     '<p>Under the GDPR you have the right to be informed, to access your data, to have inaccurate data corrected, to have it erased, to restrict processing, to object to processing based on legitimate interests, to data portability, and to withdraw consent where consent is the basis.</p>', 'rights');
swap(`      <li><strong>Norway</strong> — Datatilsynet, <a href="https://www.datatilsynet.no" target="_blank" rel="noopener">datatilsynet.no</a></li>
      <li><strong>United Kingdom</strong> — Information Commissioner's Office, <a href="https://ico.org.uk" target="_blank" rel="noopener">ico.org.uk</a></li>
      <li><strong>Sri Lanka</strong> — Data Protection Authority of Sri Lanka</li>`,
     `      <li><strong>Datatilsynet</strong> — <a href="https://www.datatilsynet.no" target="_blank" rel="noopener">datatilsynet.no</a>, Postboks 458 Sentrum, 0105 Oslo</li>`, 'authorities');
swap('This reflects the Norwegian Marketing Control Act, the UK Privacy and Electronic Communications Regulations, and the direct marketing provisions of Sri Lanka\'s PDPA.',
     'This reflects the Norwegian Marketing Control Act (<em>markedsføringsloven</em> § 15).', 'marketing');
swap('<p>Because we operate in three countries, personal data may be accessed by our staff in Norway, the United Kingdom and Sri Lanka.',
     '<p>Personal data is accessed by our team in Norway.', 'staff access');

/* ---- terms ---- */
swap('The terms governing use of the SwiftSync website and the basis on which we provide professional services in Norway, the UK and Sri Lanka.',
     'The terms governing use of the SwiftSync Digital website and the basis on which we provide professional services in Norway.', 'terms desc');
swap('The terms covering this website, and the principles that govern how we contract for professional work across our three countries.',
     'The terms covering this website, and the principles that govern how we contract for professional work.', 'terms sub');
swap(`        <tr><td>SwiftSync AS (Norway)</td><td>Norwegian law</td><td>Oslo District Court</td></tr>
        <tr><td>SwiftSync Ltd (United Kingdom)</td><td>Law of England and Wales</td><td>Courts of England and Wales</td></tr>
        <tr><td>SwiftSync (Pvt) Ltd (Sri Lanka)</td><td>Law of Sri Lanka</td><td>Courts of Colombo</td></tr>`,
     `        <tr><td>SwiftSync Digital AS</td><td>Norwegian law</td><td>Oslo District Court (Oslo tingrett)</td></tr>`, 'governing law');
swap('<p>Your statement of work names the contracting entity. If it does not, ask before signing.</p>',
     '<p>All work is contracted through SwiftSync Digital AS in Oslo and governed by Norwegian law.</p>', 'entity note');

/* ---- accessibility ---- */
swap('and a procurement requirement across the UK public sector under the Public Sector Bodies Accessibility Regulations',
     'and mandatory for Norwegian public sector digital services under forskrift om universell utforming av IKT', 'a11y law');
swap('<p>If you are dissatisfied with our response you may contact the relevant body — <strong>Digitaliseringsdirektoratet</strong> (uu-tilsynet) in Norway, or the <strong>Equality Advisory and Support Service</strong> in the United Kingdom.</p>',
     '<p>If you are dissatisfied with our response you may contact <strong>Digitaliseringsdirektoratet</strong> (uu-tilsynet), the Norwegian authority for universal design of ICT.</p>', 'a11y authority');

/* ---- cookies ---- */
swap('Under the EU ePrivacy Directive, the Norwegian Electronic Communications Act and the UK Privacy and Electronic Communications Regulations, consent is required',
     'Under the EU ePrivacy Directive and the Norwegian Electronic Communications Act (<em>ekomloven</em> § 2-7b), consent is required', 'cookie law');
swap('<li>No social media tracking — our LinkedIn and Instagram links are plain links, not embedded widgets</li>',
     '<li>No social media tracking or embedded widgets</li>', 'cookie social');

/* social links removed from the footer while SwiftSync has no profiles */
const socStart = s.indexOf('const social = `<div class="foot__social">');
const socEnd = s.indexOf('`;', socStart) + 2;
s = s.slice(0, socStart) + 'const social = ``;' + s.slice(socEnd);
s = s.replace(/\s*<a href="\$\{LINKEDIN\}"[^\n]*LinkedIn<\/a>\n/g, '\n');

writeFileSync(p, s);
const left = (s.match(/Sri Lanka|Colombo|United Kingdom|London,|UK GDPR|PDPA|Sinhala|Tamil|England and Wales|ico\.org/g) || []);
console.log('localised. remaining references:', left.length, left.length ? [...new Set(left)].join(', ') : '');
