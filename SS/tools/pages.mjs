/* ============================================================
   SwiftSync — sub-page generator
   Emits careers / privacy / terms / cookies / accessibility / 404
   from one shared shell so header, footer and identity never drift.
   Run: node tools/pages.mjs   (from the repo root)
   ============================================================ */
import { writeFileSync } from 'node:fs';

const UPDATED = '30 August 2026';

/* Details only SwiftSync can supply. Every one of these renders as a
   gold highlight on the page so it cannot be published unnoticed. */
const F = s => `<mark class="fill">${s}</mark>`;
const ORG_NO   = F('[organisasjonsnummer]');
const ADDR_NO  = F('[Oslo street address]');
const DPO      = F('[named privacy contact]');

const LINKEDIN = '#';
const INSTAGRAM = '#';

const head = (p) => `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title} — SwiftSync</title>
<meta name="description" content="${p.desc}">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="light dark">
${p.noindex ? '<meta name="robots" content="noindex">\n' : `<link rel="canonical" href="https://swiftsync.no/${p.file}">\n`}<meta property="og:type" content="website">
<meta property="og:title" content="${p.title} — SwiftSync">
<meta property="og:description" content="${p.desc}">
<meta property="og:image" content="https://swiftsync.no/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/core.css">
<link rel="stylesheet" href="assets/css/components.css">
<link rel="stylesheet" href="assets/css/sections.css">
<link rel="stylesheet" href="assets/css/page.css">
</head>
<body>

<div class="fx-spot" id="spot" aria-hidden="true"></div>
<div class="cursor" id="cursor" aria-hidden="true"><i class="cursor__dot"></i><i class="cursor__ring"></i><span class="cursor__label"></span></div>
<div class="scrollbar" aria-hidden="true"><i id="scrollBar"></i></div>
<a href="#main" class="skip">Skip to content</a>

<header class="nav stuck" id="nav">
  <div class="nav__wrap">
    <a class="brand" href="index.html" data-cursor="Home" aria-label="SwiftSync home">
      <img class="brand__logo brand__logo--light" src="assets/img/logo-dark.png" alt="SwiftSync Digital" width="609" height="403">
      <img class="brand__logo brand__logo--dark" src="assets/img/logo.png" alt="" width="609" height="403" aria-hidden="true">
    </a>
    <nav class="nav__links" aria-label="Primary">
      <a href="index.html#capabilities" class="nlink"><span>Services</span></a>
      <a href="index.html#work" class="nlink"><span>Work</span></a>
      <a href="index.html#presence" class="nlink"><span>Presence</span></a>
      <a href="careers.html" class="nlink"><span>Careers</span></a>
    </nav>
    <div class="nav__tools">
      <button class="chip chip--icon" id="themeBtn" aria-label="Toggle theme">
        <svg viewBox="0 0 24 24" class="i i--sun"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
        <svg viewBox="0 0 24 24" class="i i--moon"><path d="M21 13.2A8.6 8.6 0 1 1 10.8 3a7 7 0 0 0 10.2 10.2z"/></svg>
      </button>
      <a href="index.html#contact" class="btn btn--primary btn--sm" data-cursor="Talk to us"><span>Start a project</span></a>
      <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
    </div>
  </div>
</header>

<main id="main">`;

const social = ``;

const foot = `</main>

<footer class="foot foot--page">
  <div class="wrap">
    <div class="foot__top">
      <div class="foot__brand">
        <img class="foot__logo foot__logo--light" src="assets/img/logo-dark.png" alt="SwiftSync Digital" width="609" height="403">
        <img class="foot__logo foot__logo--dark" src="assets/img/logo.png" alt="" width="609" height="403" aria-hidden="true">
        <p>An Oslo engineering studio delivering across Norway.</p>
        ${social}
      </div>
      <div class="foot__cols foot__cols--4">
        <div><h5>Services</h5>
          <a href="index.html#capabilities">Website Development</a><a href="index.html#capabilities">Custom Software</a>
          <a href="index.html#capabilities">SaaS Engineering</a><a href="index.html#capabilities">AI Engines</a>
          <a href="index.html#capabilities">ERP Implementation</a><a href="index.html#capabilities">Managed IT 24/7</a></div>
        <div><h5>Company</h5>
          <a href="index.html#work">Work</a><a href="index.html#process">Process</a>
          <a href="index.html#presence">Presence</a><a href="careers.html">Careers</a><a href="index.html#contact">Contact</a></div>
        <div><h5>Contact</h5>
          <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>
          <a href="index.html#contact">Start a project</a>
          <a href="careers.html">Work with us</a>
          <a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn</a></div>
        <div><h5>Legal</h5>
          <a href="privacy.html">Privacy policy</a><a href="cookies.html">Cookies &amp; storage</a>
          <a href="terms.html">Terms of service</a><a href="accessibility.html">Accessibility</a></div>
      </div>
    </div>
    <div class="foot__bot">
      <span>&copy; <span id="yr"></span> SwiftSync Digital · Oslo, Norway</span>
      <span class="foot__made">hei@swiftsync.no</span>
    </div>
  </div>
</footer>

<script src="assets/js/ui.js"></script>
<script src="assets/js/page.js"></script>
</body>
</html>
`;

const hero = (p) => `
<section class="phero">
  <div class="wrap">
    <div class="phero__eyebrow">${p.eyebrow}</div>
    <h1>${p.h1}</h1>
    <p class="phero__sub">${p.sub}</p>
    ${p.meta ? `<div class="phero__meta">${p.meta.map(m => `<span>${m}</span>`).join('')}</div>` : ''}
  </div>
</section>`;

const prose = (body) => `
<section class="wrap"><div class="prose">${body}</div></section>`;

/* Shared block: who the controller is, in all three countries. */
const ENTITIES = `<div class="prose__wrap"><table>
  <thead><tr><th>Entity</th><th>Registration</th><th>Registered address</th><th>Regulator</th></tr></thead>
  <tbody>
    <tr><td><strong>SwiftSync Digital AS</strong></td><td>${ORG_NO}</td><td>${ADDR_NO}, Oslo</td><td>Datatilsynet</td></tr>
  </tbody>
</table></div>`;

const pages = [];

/* ---------------------------- CAREERS ---------------------------- */
const roles = [
  ['Senior Full-Stack Engineer', 'Oslo', 'Engineering', 'Full-time', 'TypeScript, Node, React, PostgreSQL. You will own features end to end across client platforms.'],
  ['AI Engineer', 'Oslo', 'Intelligence', 'Full-time', 'RAG pipelines, agent orchestration and evaluation harnesses. Strong Python and a healthy scepticism about model hype.'],
  ['Cloud &amp; Platform Engineer', 'Oslo · hybrid', 'Platform', 'Full-time', 'Kubernetes, Terraform and CI/CD. You will build the paved road other engineers ship on.'],
  ['Product Designer', 'Oslo · hybrid', 'Design', 'Full-time', 'Research through to a shipped component library. Accessibility is a legal requirement here, not a nice-to-have.'],
  ['ERP Consultant', 'Oslo · travel in Norway', 'Enterprise', 'Full-time', 'Odoo or Dynamics 365. You translate how a business actually runs into a system that fits it.'],
  ['Digital Marketing Lead', 'Oslo', 'Growth', 'Full-time', 'SEO, paid and analytics. You will be measured on pipeline, and trusted to say when a channel is not working.'],
  ['Support Engineer', 'Oslo · hybrid', 'Managed Services', 'Full-time', 'First and second line across client platforms. Norwegian and English both essential.'],
  ['Graduate Software Engineer', 'Oslo', 'Engineering', 'Graduate', 'Our structured entry route. Twelve months of mentoring, real projects from month one.']
];

pages.push({
  file: 'careers.html', title: 'Careers',
  desc: 'Open roles at SwiftSync Digital in Oslo — engineering, AI, design, ERP, growth and support.',
  eyebrow: 'Join us',
  h1: 'Build things that<br>outlive the project.',
  sub: 'We are a senior-led engineering studio in Oslo. We hire people who care about the craft, argue about the details, and would rather tell a client the truth than sell them a phase two.',
  meta: ['Oslo', `${roles.length} open roles`, 'Hybrid &amp; flexible'],
  body: `
    <h2>Why people stay</h2>
    <div class="values">
      <div class="value"><h3>Senior-led, not pyramid</h3><p>We do not sell junior time at senior rates. Everyone works on real problems with real ownership from the start.</p></div>
      <div class="value"><h3>One team, one board</h3><p>Small enough that everyone knows what everyone else is shipping, and why it matters to the client.</p></div>
      <div class="value"><h3>Honesty is billable</h3><p>Telling a client not to build something is a valued contribution here, not an awkward conversation to avoid.</p></div>
      <div class="value"><h3>Time to do it properly</h3><p>Tests, documentation and accessibility sit inside the estimate. They are not what gets sacrificed when the date moves.</p></div>
    </div>

    <h2>Open roles</h2>
    <div class="roles">
      ${roles.map(([t, loc, team, type, d]) => `
      <article class="role">
        <div>
          <h3>${t}</h3>
          <p style="font-size:13.6px;color:var(--muted);margin:0 0 10px;font-weight:300">${d}</p>
          <div class="role__meta"><span class="loc">${loc}</span><span>${team}</span><span>${type}</span></div>
        </div>
        <a class="btn btn--ghost btn--sm" href="mailto:hei@swiftsync.no?subject=${encodeURIComponent('Application: ' + t.replace(/&amp;/g, '&'))}">Apply &#8594;</a>
      </article>`).join('')}
    </div>

    <h2>How we hire</h2>
    <p>Four steps, roughly three weeks, and we tell you where you stand at every one.</p>
    <ul>
      <li><strong>Intro call (30 min)</strong> — with the person who would actually work alongside you, not a recruiter reading a script.</li>
      <li><strong>Practical exercise</strong> — a small, realistic problem, timeboxed to about three hours. We pay for your time.</li>
      <li><strong>Technical conversation (90 min)</strong> — we walk through your exercise and a system you have built before.</li>
      <li><strong>Team and values conversation</strong> — how you handle disagreement, ambiguity and being wrong.</li>
    </ul>
    <div class="prose__note">
      <p><strong>Nothing quite fits?</strong> Send us what you are good at and why SwiftSync interests you, to <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. We keep genuinely interesting applications on file and come back to them.</p>
    </div>

    <h2>How we handle your application</h2>
    <p>Recruitment data is processed under our <a href="privacy.html">privacy policy</a>. We keep unsuccessful applications for twelve months so we can come back to you when something fits, and you can ask us to delete them sooner at any time.</p>`
});

/* ---------------------------- PRIVACY ---------------------------- */
pages.push({
  file: 'privacy.html', title: 'Privacy Policy',
  desc: 'How SwiftSync Digital collects, uses, stores and protects personal data under the GDPR and the Norwegian Personal Data Act.',
  eyebrow: 'Legal',
  h1: 'Privacy policy',
  sub: 'What we collect, why, how long we keep it, where it goes, and how you exercise your rights — under Norwegian and EU law.',
  meta: [`Version 1.0`, `Updated ${UPDATED}`, 'GDPR · personopplysningsloven'],
  body: `
    <h2>1. Who is responsible for your data</h2>
    <p>SwiftSync Digital is an Oslo-based technology company. We are the <strong>data controller</strong> for the personal data described below.</p>
    ${ENTITIES}
    <p>For general privacy questions, and to exercise any of the rights described below, contact ${DPO} at <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. We answer privacy requests within one month.</p>
    <p>Where you engage one of our entities as a client, that entity acts as controller for the relationship. Where we process personal data <em>inside a system we build or operate for you</em>, you are the controller and we act as your <strong>processor</strong> under a separate data processing agreement.</p>

    <h2>2. Which law applies</h2>
    <p>We are a Norwegian company and Norwegian law governs. In practice that means:</p>
    <ul>
      <li>The <strong>EU General Data Protection Regulation</strong>, which applies in Norway through the EEA Agreement.</li>
      <li>The <strong>Norwegian Personal Data Act</strong> (<em>personopplysningsloven</em>), which implements it.</li>
      <li>The <strong>Norwegian Electronic Communications Act</strong> (<em>ekomloven</em>) for cookies and similar storage.</li>
      <li>The <strong>Marketing Control Act</strong> (<em>markedsføringsloven</em>) for electronic marketing.</li>
    </ul>
    <p>Our supervisory authority is <strong>Datatilsynet</strong>. Where a client is established elsewhere in the EEA, their own supervisory authority may also be competent.</p>

    <h2>3. What we collect</h2>
    <div class="prose__wrap"><table>
      <thead><tr><th>Category</th><th>Examples</th><th>Why we hold it</th><th>Lawful basis</th></tr></thead>
      <tbody>
        <tr><td>Contact details</td><td>Name, work email, company, region</td><td>To answer your enquiry and manage the relationship</td><td>Legitimate interests / contract</td></tr>
        <tr><td>Enquiry content</td><td>What you type into the brief form or the SYNC assistant</td><td>To understand and scope your request</td><td>Legitimate interests</td></tr>
        <tr><td>Technical data</td><td>IP address, browser type, pages viewed</td><td>Security, abuse prevention, aggregate statistics</td><td>Legitimate interests</td></tr>
        <tr><td>Preferences</td><td>Theme, language, interface sound</td><td>To remember your choices — held in your browser only</td><td>Strictly necessary</td></tr>
        <tr><td>Recruitment data</td><td>CV, application correspondence</td><td>To assess your application</td><td>Steps prior to a contract</td></tr>
        <tr><td>Client records</td><td>Contracts, invoices, project correspondence</td><td>To deliver and account for our services</td><td>Contract / legal obligation</td></tr>
      </tbody>
    </table></div>
    <p>We do not knowingly collect special category data — health, biometrics, political opinions, religious beliefs, trade union membership, sexual orientation — and we ask that you do not put it in free-text fields.</p>
    <p><strong>We do not sell personal data, and we do not use it for automated decision-making that produces legal or similarly significant effects.</strong></p>

    <h2>4. Legitimate interests, explained</h2>
    <p>Where we rely on legitimate interests, we have balanced our interest against your rights. Our interest is in responding to business enquiries, keeping our systems secure, and understanding in aggregate how the site is used. We consider this proportionate because the data is minimal, it is what you chose to send us, we do not profile or track you across other websites, and you can object at any time.</p>

    <h2>5. The SYNC assistant</h2>
    <p>SYNC answers questions about our services. By default it runs entirely in your browser against a fixed set of answers, and nothing you type leaves your device.</p>
    <p>Where the live model is enabled, your message and the recent conversation are sent to our server and on to a language model provider under an agreement that <strong>prohibits training on your input</strong> and applies zero data retention. We send only what is needed to answer the current question.</p>
    <p>Please do not enter confidential, commercially sensitive or personal information into the assistant. Use the brief form or email instead.</p>

    <h2>6. Cookies and browser storage</h2>
    <p>This website sets <strong>no advertising or tracking cookies</strong>. It stores a small number of preferences in your browser's local and session storage — theme, language, interface sound, and whether you have seen the intro animation. These never leave your device and cannot identify you.</p>
    <p>Full detail is on our <a href="cookies.html">cookies and storage page</a>.</p>

    <h2>7. Who we share it with</h2>
    <p>We share personal data only with processors who help us operate, each bound by a written data processing agreement and permitted to act only on our instructions:</p>
    <ul>
      <li><strong>Hosting and content delivery</strong> — to serve this website</li>
      <li><strong>Email delivery</strong> — to route enquiries to our team</li>
      <li><strong>Model inference</strong> — where the live SYNC assistant is enabled</li>
      <li><strong>Accounting and professional advisers</strong> — where legally required</li>
    </ul>
    <p>A current list of sub-processors is available on request. We disclose data to public authorities only where legally compelled, and we will tell you unless prohibited from doing so.</p>

    <h2>8. Where your data is processed</h2>
    <p>We keep personal data inside Norway and the EU/EEA. Our team works from Norway, and our hosting, email and inference providers are configured to Norwegian or EU regions.</p>
    <ul>
      <li><strong>No routine transfers outside the EEA.</strong> Where a specific sub-processor would involve one, we rely on an adequacy decision, or on Standard Contractual Clauses supported by a documented transfer risk assessment.</li>
      <li><strong>AI workloads</strong> run through EU-hosted inference with zero-retention routing.</li>
      <li><strong>Client-controlled data.</strong> If your sector requires processing to stay in Norway specifically, say so at the start and it is enforced at the infrastructure layer and written into the contract.</li>
    </ul>
    <p>You may request a copy of the safeguards we rely on by emailing <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>.</p>

    <h2>9. How long we keep it</h2>
    <div class="prose__wrap"><table>
      <thead><tr><th>Data</th><th>Retention</th></tr></thead>
      <tbody>
        <tr><td>Enquiries that do not become projects</td><td>24 months, then deleted</td></tr>
        <tr><td>Client contracts and correspondence</td><td>Contract term plus the period required by accounting and tax law in the relevant country</td></tr>
        <tr><td>Accounting records (Norway)</td><td>5 years, per the Bookkeeping Act</td></tr>
        <tr><td>Unsuccessful job applications</td><td>12 months, unless you ask us to keep them longer</td></tr>
        <tr><td>Server and security logs</td><td>90 days</td></tr>
        <tr><td>Assistant conversations</td><td>Not stored server-side beyond the request</td></tr>
      </tbody>
    </table></div>

    <h2>10. Your rights</h2>
    <p>Under the GDPR you have the right to be informed, to access your data, to have inaccurate data corrected, to have it erased, to restrict processing, to object to processing based on legitimate interests, to data portability, and to withdraw consent where consent is the basis.</p>
    <p>To exercise any of these, email <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. We will respond within one month and will not charge you unless a request is manifestly unfounded or excessive. We may ask you to verify your identity before acting.</p>
    <p>You also have the right to complain to a supervisory authority:</p>
    <ul>
      <li><strong>Datatilsynet</strong> — <a href="https://www.datatilsynet.no" target="_blank" rel="noopener">datatilsynet.no</a>, Postboks 458 Sentrum, 0105 Oslo</li>
    </ul>
    <p>We would rather you came to us first, but you do not have to.</p>

    <h2>11. Marketing</h2>
    <p>We send marketing email only where you have asked for it, or where you are an existing client and the message concerns similar services. Every message carries an unsubscribe link that works immediately. This reflects the Norwegian Marketing Control Act (<em>markedsføringsloven</em> § 15).</p>

    <h2>12. Security</h2>
    <p>We apply encryption in transit and at rest, least-privilege access with multi-factor authentication, short-lived credentials, continuous dependency and vulnerability monitoring, segregated environments, and regular penetration testing. Access to client data is logged and reviewed.</p>
    <p>In the event of a personal data breach likely to result in a risk to your rights, we will notify the relevant supervisory authority within 72 hours and inform affected individuals without undue delay where the risk is high.</p>
    <p>No system is perfectly secure. We treat security as an engineering discipline with evidence, not a policy document.</p>

    <h2>13. Children</h2>
    <p>Our services are directed at organisations, not children. We do not knowingly collect data from anyone under 16. If you believe a child has given us personal data, contact us and we will delete it.</p>

    <h2>14. Changes</h2>
    <p>We will update this page when our processing changes, and revise the version and date above. Material changes affecting you will be communicated directly where we hold your contact details. Previous versions are available on request.</p>`
});

/* ---------------------------- COOKIES ---------------------------- */
pages.push({
  file: 'cookies.html', title: 'Cookies & Storage',
  desc: 'SwiftSync sets no advertising or tracking cookies. Exactly what this website stores in your browser, and why.',
  eyebrow: 'Legal',
  h1: 'Cookies and<br>browser storage',
  sub: 'The short version: this site sets no advertising cookies, no tracking cookies, and no third-party profiling. Here is precisely what it does store.',
  meta: ['No tracking cookies', 'No consent banner needed', `Updated ${UPDATED}`],
  body: `
    <h2>Why there is no cookie banner</h2>
    <p>Under the EU ePrivacy Directive and the Norwegian Electronic Communications Act (<em>ekomloven</em> § 2-7b), consent is required for storage that is <em>not</em> strictly necessary for a service you have requested. This site stores only preferences you set yourself, so a banner would be theatre rather than protection.</p>
    <p>If we later add analytics or any non-essential storage, a genuine consent mechanism will appear here first — one that works when you decline it.</p>

    <h2>What is stored</h2>
    <div class="prose__wrap"><table>
      <thead><tr><th>Key</th><th>Type</th><th>Purpose</th><th>Lifetime</th></tr></thead>
      <tbody>
        <tr><td><code>rt-theme</code></td><td>localStorage</td><td>Remembers whether you chose the dark or light palette</td><td>Until you clear site data</td></tr>
        <tr><td><code>rt-lang</code></td><td>localStorage</td><td>Remembers your chosen language</td><td>Until you clear site data</td></tr>
        <tr><td><code>rt-booted</code></td><td>sessionStorage</td><td>Skips the intro animation on repeat visits</td><td>Until you close the tab</td></tr>
      </tbody>
    </table></div>
    <p>These values never leave your device, are not sent to our servers, contain no identifier, and cannot be used to recognise you on any other website.</p>

    <h2>What is not stored</h2>
    <ul>
      <li>No advertising or retargeting cookies</li>
      <li>No third-party analytics or tracking pixels</li>
      <li>No social media tracking or embedded widgets</li>
      <li>No cross-site identifiers, fingerprinting or device profiling</li>
      <li>No session recording or heatmapping</li>
    </ul>

    <h2>Third-party requests</h2>
    <p>The site loads typefaces from <strong>Google Fonts</strong>, which means your browser makes a request to <code>fonts.googleapis.com</code> and <code>fonts.gstatic.com</code>. Google receives your IP address as part of that request. No cookie is set by this. If you would prefer the fonts self-hosted, tell us — it is a change we are happy to make.</p>

    <h2>Clearing what is stored</h2>
    <p>Every browser lets you clear site data for a single site — usually under Settings &rarr; Privacy, or by opening the padlock icon in the address bar and choosing to clear cookies and site data. Doing so simply resets this site to its defaults.</p>

    <h2>Server logs</h2>
    <p>Our hosting keeps standard access logs — IP address, timestamp, requested page, user agent — for 90 days, for security and abuse prevention. These are not cookies and not used for analytics or marketing.</p>

    <div class="prose__note">
      <p>Questions about anything on this page: <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. See also our <a href="privacy.html">privacy policy</a>.</p>
    </div>`
});

/* ---------------------------- TERMS ---------------------------- */
pages.push({
  file: 'terms.html', title: 'Terms of Service',
  desc: 'The terms governing use of the SwiftSync Digital website and the basis on which we provide professional services in Norway.',
  eyebrow: 'Legal',
  h1: 'Terms of service',
  sub: 'The terms covering this website, and the principles that govern how we contract for professional work.',
  meta: [`Version 1.0`, `Updated ${UPDATED}`],
  body: `
    <h2>1. Scope of these terms</h2>
    <p>These terms govern your use of swiftsync.no. Professional services are governed separately by a signed statement of work and master services agreement. <strong>Where a signed agreement conflicts with this page, the signed agreement prevails.</strong></p>

    <h2>2. Which entity you contract with</h2>
    <p>You contract with our Norwegian entity, and Norwegian law governs:</p>
    ${ENTITIES}
    <p>All work is contracted through SwiftSync Digital AS in Oslo and governed by Norwegian law.</p>

    <h2>3. Using this website</h2>
    <p>You may use this site for lawful purposes only. You must not attempt to gain unauthorised access, probe or scan our infrastructure without written permission, introduce malicious code, or scrape content at a volume that degrades service for others.</p>
    <p><strong>Security researchers:</strong> if you believe you have found a vulnerability, report it to <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. We will not pursue action against good-faith research that respects user privacy, avoids service disruption, and gives us reasonable time to fix the issue before disclosure.</p>

    <h2>4. Intellectual property</h2>
    <p>All content on this site — text, design, code, the SwiftSync name and crest — is owned by SwiftSync or licensed to us, and protected by copyright and trade mark law. You may not reproduce it commercially without written permission.</p>
    <p><strong>Work we deliver to you is different.</strong> Intellectual property in deliverables created for a client transfers to that client on the terms of the relevant statement of work. Our standard position is that you own the code and the IP from the first commit, and that every engagement includes a documented exit plan.</p>
    <p>We retain ownership of pre-existing tools, libraries and know-how we bring to an engagement, and grant you a perpetual, irrevocable licence to use them as part of your deliverable.</p>

    <h2>5. The SYNC assistant and interactive tools</h2>
    <p>The SYNC assistant and the Solution Architect are informational tools. Their output is indicative, generated automatically, and does <strong>not</strong> constitute a quotation, a commitment, professional advice, or an offer capable of acceptance. Nothing produced by these tools forms part of a contract unless confirmed in writing by an authorised SwiftSync representative.</p>

    <h2>6. Illustrative figures</h2>
    <p>Statistics, case study metrics and performance figures on this site describe past engagements under specific conditions. They are not a prediction, warranty or guarantee of results in your context.</p>

    <h2>7. Service commitments</h2>
    <p>Where we agree a delivery milestone in a statement of work and fail to meet it for reasons attributable to us, the remedy is set out in that agreement — our standard position being that you do not pay for the affected sprint. Service levels for managed services, including response times and service credits, are defined in the relevant service schedule.</p>
    <p>We are not liable for delay caused by matters outside our reasonable control, including your delay in providing access, decisions or content that we have reasonably requested.</p>

    <h2>8. Fees and payment</h2>
    <p>Fees, payment terms and currency are set out in your statement of work. Unless stated otherwise, invoices are payable within 30 days, and amounts are exclusive of VAT and any other applicable tax. Late payment may attract statutory interest under the law of the contracting entity's country.</p>

    <h2>9. Confidentiality</h2>
    <p>Each party will keep the other's confidential information in confidence and use it only for the purposes of the engagement. This survives termination. We will sign your NDA before a first call if you ask.</p>

    <h2>10. Availability of this website</h2>
    <p>We aim to keep this website available but do not guarantee uninterrupted access. We may change, suspend or withdraw any part of it without notice.</p>

    <h2>11. Liability</h2>
    <p>Nothing in these terms limits or excludes liability for death or personal injury caused by negligence, for fraud or fraudulent misrepresentation, or for any liability that cannot lawfully be limited under applicable law.</p>
    <p>Subject to that, in relation to <strong>this website</strong> we exclude liability for indirect or consequential loss, and for loss of profit, revenue, business, goodwill or data. Liability arising from <strong>professional services</strong> is governed by the limits set out in the applicable signed agreement.</p>
    <p>If you are a consumer rather than a business, your statutory rights are unaffected by these terms.</p>

    <h2>12. Third-party links</h2>
    <p>Links to third-party sites, including our LinkedIn and Instagram profiles, are provided for convenience. We do not control and are not responsible for their content, security or privacy practices.</p>

    <h2>13. Data protection</h2>
    <p>Our handling of personal data is described in our <a href="privacy.html">privacy policy</a>. Where we process personal data on your behalf as part of a service, a separate data processing agreement applies and takes precedence on data protection matters.</p>

    <h2>14. Governing law and jurisdiction</h2>
    <div class="prose__wrap"><table>
      <thead><tr><th>Contracting entity</th><th>Governing law</th><th>Courts</th></tr></thead>
      <tbody>
        <tr><td>SwiftSync Digital AS</td><td>Norwegian law</td><td>Oslo District Court (Oslo tingrett)</td></tr>
      </tbody>
    </table></div>
    <p>Use of this website alone, absent a signed agreement, is governed by Norwegian law with the Oslo District Court as venue.</p>

    <h2>15. Changes to these terms</h2>
    <p>We may update these terms and will revise the version and date above. Continued use of the site after a change constitutes acceptance. Changes do not affect any statement of work already signed.</p>

    <h2>16. Contact</h2>
    <p>Questions about these terms: <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>.</p>`
});

/* ---------------------------- ACCESSIBILITY ---------------------------- */
pages.push({
  file: 'accessibility.html', title: 'Accessibility Statement',
  desc: 'SwiftSync\'s commitment to WCAG 2.2 AA, what we have implemented, known limitations, and how to report a barrier.',
  eyebrow: 'Trust',
  h1: 'Accessibility<br>statement',
  sub: 'We build to WCAG 2.2 level AA for our clients, so we hold this site to the same standard — including being honest about where it falls short.',
  meta: ['Target: WCAG 2.2 AA', 'Partial conformance', `Updated ${UPDATED}`],
  body: `
    <h2>Our commitment</h2>
    <p>Accessibility is a legal requirement for digital services in Norway under the Equality and Anti-Discrimination Act, and mandatory for Norwegian public sector digital services under forskrift om universell utforming av IKT. More to the point, an interface that excludes people is simply badly built. We treat conformance as a build gate rather than an audit performed after launch.</p>
    <p><strong>Conformance status: partially conformant with WCAG 2.2 level AA.</strong> "Partially conformant" means most of the content meets the standard, and the exceptions are listed below rather than hidden.</p>

    <h2>What this site does</h2>
    <ul>
      <li><strong>Keyboard operable throughout</strong> — every control, including the command palette, service tabs, the question ledger and the assistant, is reachable and operable without a mouse.</li>
      <li><strong>Visible focus</strong> — a clear gold focus ring is applied to every interactive element and is never suppressed.</li>
      <li><strong>Skip link</strong> — a "skip to content" link is the first focusable element on every page.</li>
      <li><strong>Reduced motion respected</strong> — with <code>prefers-reduced-motion</code> enabled, the intro is skipped, ambient animation stops, the 3D effects are disabled, scrolling becomes instant and all content shows immediately.</li>
      <li><strong>Semantic structure</strong> — landmarks, a single logical heading order, and native elements in preference to ARIA wherever possible.</li>
      <li><strong>Live regions</strong> — the assistant, the generated blueprint and status messages announce updates to screen readers.</li>
      <li><strong>Both themes tested</strong> — the light and dark palettes are each checked for contrast independently rather than assumed from an inversion.</li>
      <li><strong>Decorative imagery hidden</strong> — the ambient background, crest watermarks and custom cursor are marked <code>aria-hidden</code> and carry no meaning.</li>
      <li><strong>Zoom and reflow</strong> — content reflows to 320px and remains usable at 200% zoom without horizontal scrolling.</li>
      <li><strong>Answers keep their place</strong> — the FAQ deliberately avoids an accordion, so opening one answer never displaces the questions below it.</li>
    </ul>

    <h2>Known limitations</h2>
    <p>We would rather list these than imply perfection:</p>
    <ul>
      <li><strong>The rotating globe</strong> on the presence section is a canvas visualisation. It is decorative and hidden from assistive technology, and the same information is available as a text list beside it. It does not currently stop if reduced-motion is switched on at the operating-system level after the page has loaded.</li>
      <li><strong>The SYNC assistant</strong> is a demonstration engine. Its responses are announced correctly, but long answers can be verbose for screen-reader users compared with reading the equivalent page section.</li>
      <li><strong>Third-party fonts</strong> load from Google Fonts. If they fail, the site falls back to system fonts — the visual rhythm changes but readability does not.</li>
      <li><strong>No independent audit yet.</strong> This statement reflects our own testing. A third-party audit has not been commissioned for this site.</li>
    </ul>

    <h2>How we test</h2>
    <ul>
      <li>Automated checks with axe and Lighthouse in the delivery pipeline</li>
      <li>Manual keyboard-only navigation of every flow</li>
      <li>Screen reader passes with VoiceOver (macOS, iOS) and NVDA (Windows)</li>
      <li>Contrast verification against both palettes</li>
      <li>Reflow and zoom testing to 320px and 200%</li>
    </ul>

    <h2>Reporting a barrier</h2>
    <p>If something on this site prevents you from doing what you came to do, tell us at <a href="mailto:hei@swiftsync.no">hei@swiftsync.no</a>. Describe the page and what happened. We will acknowledge within two working days and tell you our plan and timescale.</p>
    <p>If you are dissatisfied with our response you may contact <strong>Digitaliseringsdirektoratet</strong> (uu-tilsynet), the Norwegian authority for universal design of ICT.</p>

    <div class="prose__note">
      <p><strong>Need this for your own service?</strong> Accessibility audits and remediation are part of our design and QA practice. <a href="index.html#contact">Talk to us</a>.</p>
    </div>`
});

/* ---------------------------- 404 ---------------------------- */
const notFound = head({ title: 'Page not found', desc: 'That page does not exist.', file: '404.html', noindex: true })
  + `
<section class="oops">
  <div>
    <img class="oops__crest" src="assets/img/logo-dark.png" alt="" width="609" height="403">
    <div class="oops__code">ERROR 404</div>
    <h1>This page went<br>somewhere else.</h1>
    <p>The link may be old, or we may have moved something. Either way, the crest is still here and so are we.</p>
    <div class="oops__links">
      <a class="btn btn--primary magnetic" href="index.html">Back to home</a>
      <a class="btn btn--ghost magnetic" href="index.html#capabilities">Browse services</a>
      <a class="btn btn--ghost magnetic" href="index.html#contact">Contact us</a>
    </div>
  </div>
</section>` + foot;

writeFileSync('404.html', notFound);
for (const p of pages) writeFileSync(p.file, head(p) + hero(p) + prose(p.body) + foot);

console.log('pages written:', pages.map(p => p.file).join(', '), '404.html');
