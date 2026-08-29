/* ============================================================
   RoyalTech — sub-page generator
   Emits careers / privacy / terms / accessibility / 404 from one
   shared shell so the header, footer and identity never drift.
   Run: node build/pages.mjs
   ============================================================ */
import { writeFileSync } from 'node:fs';

const UPDATED = 'Last updated 29 August 2026';

const head = (p) => `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${p.title} — RoyalTech</title>
<meta name="description" content="${p.desc}">
<meta name="theme-color" content="#050506">
<meta name="color-scheme" content="dark light">
${p.noindex ? '<meta name="robots" content="noindex">\n' : `<link rel="canonical" href="https://royaltech.no/${p.file}">\n`}<meta property="og:type" content="website">
<meta property="og:title" content="${p.title} — RoyalTech">
<meta property="og:description" content="${p.desc}">
<meta property="og:image" content="https://royaltech.no/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/icon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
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
    <a class="brand" href="index.html" data-cursor="Home" aria-label="RoyalTech home">
      <img class="brand__crest" src="assets/img/crest-128.png" alt="" width="128" height="141">
      <span class="brand__text">Royal<b>Tech</b></span>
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
      <button class="chip chip--icon" id="soundBtn" aria-label="Toggle interface sound" aria-pressed="false">
        <svg viewBox="0 0 24 24" class="i"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="wave" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>
      </button>
      <a href="index.html#contact" class="btn btn--primary btn--sm" data-cursor="Talk to us"><span>Start a project</span></a>
      <button class="burger" id="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
    </div>
  </div>
</header>

<main id="main">`;

const foot = `</main>

<footer class="foot foot--page">
  <div class="wrap">
    <div class="foot__top">
      <div class="foot__brand">
        <img class="foot__logo" src="assets/img/logo-full.png" alt="RoyalTech" width="620" height="547">
        <p>Engineering the intelligent enterprise from Oslo, London and Colombo.</p>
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
          <a href="mailto:vishaal@royaltech.no">vishaal@royaltech.no</a>
          <a href="mailto:info@royaltech.no">info@royaltech.no</a>
          <a href="index.html#contact">Start a project</a>
          <a href="careers.html">Work with us</a></div>
        <div><h5>Trust</h5>
          <a href="privacy.html">Privacy policy</a><a href="terms.html">Terms of service</a>
          <a href="accessibility.html">Accessibility statement</a><a href="index.html#faq">FAQ</a></div>
      </div>
    </div>
    <div class="foot__bot">
      <span>&copy; <span id="yr"></span> RoyalTech · Oslo, Norway &middot; London, United Kingdom &middot; Colombo, Sri Lanka</span>
      <span class="foot__made">info@royaltech.no</span>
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

/* ============================================================ */
const pages = [];

/* ---------------- CAREERS ---------------- */
const roles = [
  ['Senior Full-Stack Engineer', 'Colombo, Sri Lanka', 'Engineering', 'Full-time', 'TypeScript, Node, React, PostgreSQL. You will own features end to end across client platforms.'],
  ['AI Engineer', 'Oslo, Norway', 'Intelligence', 'Full-time', 'RAG pipelines, agent orchestration and evaluation harnesses. Strong Python and a healthy scepticism about model hype.'],
  ['Cloud & Platform Engineer', 'Colombo, Sri Lanka', 'Platform', 'Full-time', 'Kubernetes, Terraform and CI/CD. You will build the paved road other engineers ship on.'],
  ['Product Designer', 'London, United Kingdom', 'Design', 'Full-time', 'Research through to shipped component library. Accessibility is a requirement, not a nice-to-have.'],
  ['ERP Consultant', 'Colombo, Sri Lanka', 'Enterprise', 'Full-time', 'Odoo or Dynamics 365. You translate how a business actually runs into a system that fits it.'],
  ['Digital Marketing Lead', 'London, United Kingdom', 'Growth', 'Full-time', 'SEO, paid and analytics. You will be measured on pipeline, and trusted to say when a channel is not working.'],
  ['Support Engineer (24/7 rota)', 'Colombo, Sri Lanka', 'Managed Services', 'Full-time', 'First and second line across client platforms. English essential; Sinhala or Tamil valuable.'],
  ['Graduate Software Engineer', 'Colombo, Sri Lanka', 'Engineering', 'Graduate', 'Our structured entry route. Twelve months of mentoring, real projects from month one.']
];

pages.push({
  file: 'careers.html',
  title: 'Careers',
  desc: 'Open roles at RoyalTech across Norway, the United Kingdom and Sri Lanka — engineering, AI, design, ERP, growth and support.',
  eyebrow: 'Join us',
  h1: 'Build things that<br>outlive the project.',
  sub: 'We are a senior-led engineering group across three countries. We hire people who care about the craft, argue about the details, and would rather tell a client the truth than sell them a phase two.',
  meta: ['3 countries', '8 open roles', 'Hybrid & remote-friendly'],
  body: `
    <h2>Why people stay</h2>
    <div class="values">
      <div class="value"><h3>Senior-led, not pyramid</h3><p>We do not sell junior time at senior rates. Everyone works on real problems with real ownership from the start.</p></div>
      <div class="value"><h3>One standard, three countries</h3><p>Oslo, London and Colombo run the same board, the same review bar and the same definition of done.</p></div>
      <div class="value"><h3>Honesty is billable</h3><p>Telling a client not to build something is a valued contribution here, not an awkward conversation to avoid.</p></div>
      <div class="value"><h3>Time to do it properly</h3><p>Tests, documentation and accessibility are inside the estimate. They are not what you sacrifice when the date moves.</p></div>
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
        <a class="btn btn--ghost btn--sm" href="mailto:info@royaltech.no?subject=${encodeURIComponent('Application: ' + t)}">Apply &#8594;</a>
      </article>`).join('')}
    </div>

    <h2>How we hire</h2>
    <p>Four steps, roughly three weeks, and we tell you where you stand at every one.</p>
    <ul>
      <li><strong>Intro call (30 min)</strong> — with the person who would actually work alongside you, not a recruiter reading a script.</li>
      <li><strong>Practical exercise</strong> — a small, realistic problem. Timeboxed to about three hours, and we pay for your time.</li>
      <li><strong>Technical conversation (90 min)</strong> — we walk through your exercise and a system you have built before.</li>
      <li><strong>Team and values conversation</strong> — how you handle disagreement, ambiguity and being wrong.</li>
    </ul>
    <div class="prose__note">
      <p><strong>Nothing quite fits?</strong> Send us what you are good at and why RoyalTech interests you, to <a href="mailto:info@royaltech.no">info@royaltech.no</a>. We keep genuinely interesting applications on file and come back to them.</p>
    </div>`
});

/* ---------------- PRIVACY ---------------- */
pages.push({
  file: 'privacy.html',
  title: 'Privacy Policy',
  desc: 'How RoyalTech collects, uses, stores and protects personal data across Norway, the United Kingdom and Sri Lanka.',
  eyebrow: 'Legal',
  h1: 'Privacy policy',
  sub: 'What we collect, why we collect it, how long we keep it, and how you exercise your rights. Written to be read, not to be survived.',
  body: `
    <p class="prose__updated">${UPDATED} &middot; Applies to royaltech.no and all RoyalTech services</p>

    <div class="prose__note">
      <p><strong>Template notice.</strong> This policy is a structurally complete starting point, not legal advice. Before publishing, have it reviewed against your actual processing activities and confirm the controller entity, registration numbers and supervisory authority details.</p>
    </div>

    <h2>1. Who we are</h2>
    <p>RoyalTech ("we", "us") provides technology consulting, software engineering and managed services. We operate from Oslo (Norway), London (United Kingdom) and Colombo (Sri Lanka). For the purposes of the EU/EEA General Data Protection Regulation and the UK GDPR, RoyalTech is the <strong>data controller</strong> for the personal data described in this policy.</p>
    <p>Questions, requests or complaints: <a href="mailto:info@royaltech.no">info@royaltech.no</a>.</p>

    <h2>2. What we collect</h2>
    <div class="prose__wrap"><table>
      <thead><tr><th>Category</th><th>Examples</th><th>Why</th></tr></thead>
      <tbody>
        <tr><td>Contact details</td><td>Name, work email, company, region</td><td>To respond to your enquiry and manage the relationship</td></tr>
        <tr><td>Enquiry content</td><td>What you type into our brief form or the ROYA assistant</td><td>To understand and scope your request</td></tr>
        <tr><td>Technical data</td><td>IP address, browser type, pages viewed</td><td>Security, fraud prevention and aggregate analytics</td></tr>
        <tr><td>Preferences</td><td>Theme, language, sound setting</td><td>Stored in your browser only, to remember your choices</td></tr>
        <tr><td>Recruitment data</td><td>CV, application correspondence</td><td>To assess your application</td></tr>
      </tbody>
    </table></div>
    <p>We do not knowingly collect special category data, and we ask that you do not include it in free-text fields.</p>

    <h2>3. Our lawful bases</h2>
    <ul>
      <li><strong>Legitimate interests</strong> — responding to business enquiries, securing our systems, and understanding aggregate site usage.</li>
      <li><strong>Contract</strong> — where we are delivering services to you or taking steps at your request before entering a contract.</li>
      <li><strong>Consent</strong> — for optional marketing communications. You may withdraw consent at any time.</li>
      <li><strong>Legal obligation</strong> — where retention or disclosure is required by law.</li>
    </ul>

    <h2>4. Browser storage and analytics</h2>
    <p>This website stores a small number of preferences (theme, language, interface sound, and whether you have seen the intro animation) in your browser's local and session storage. These never leave your device and are not used to track you across sites.</p>
    <p>Where analytics are enabled, they are configured to be privacy-preserving: no cross-site tracking, no advertising identifiers, and IP addresses truncated before storage.</p>

    <h2>5. The ROYA assistant</h2>
    <p>Messages you send to the ROYA assistant are processed to generate a response. Where a language model is used, we route requests to providers under agreements that prohibit training on your inputs, and we do not send more of your conversation than is necessary to answer the current question. Please do not enter confidential or personal information into the assistant — use the brief form or email instead.</p>

    <h2>6. Sharing and international transfers</h2>
    <p>We share personal data only with processors who help us operate: hosting and content delivery, email, CRM, and AI inference providers. Each is bound by a written data processing agreement.</p>
    <p>Because we operate in Norway, the United Kingdom and Sri Lanka, personal data may be accessed by our staff in those countries. Transfers outside the EEA or the UK are made under an adequacy decision where one exists, or otherwise under Standard Contractual Clauses together with a transfer risk assessment. A current list of sub-processors is available on request.</p>

    <h2>7. Retention</h2>
    <ul>
      <li><strong>Enquiries that do not become projects</strong> — 24 months, then deleted.</li>
      <li><strong>Client records</strong> — for the contract term plus the period required by accounting and tax law.</li>
      <li><strong>Unsuccessful applications</strong> — 12 months, unless you ask us to keep them longer.</li>
      <li><strong>Server and security logs</strong> — 90 days.</li>
    </ul>

    <h2>8. Your rights</h2>
    <p>Under the GDPR and UK GDPR you have the right to access your data, correct it, erase it, restrict or object to processing, receive it in a portable format, and withdraw consent. Email <a href="mailto:info@royaltech.no">info@royaltech.no</a> and we will respond within one month.</p>
    <p>You may also complain to a supervisory authority: <strong>Datatilsynet</strong> in Norway, or the <strong>Information Commissioner's Office</strong> in the United Kingdom.</p>

    <h2>9. Security</h2>
    <p>We apply encryption in transit and at rest, least-privilege access with multi-factor authentication, short-lived credentials, continuous dependency and vulnerability monitoring, and regular penetration testing. No system is perfectly secure, but we treat security as an engineering discipline rather than a policy document.</p>

    <h2>10. Changes</h2>
    <p>We will update this page when our processing changes and revise the date above. Material changes affecting you will be communicated directly where we hold your contact details.</p>`
});

/* ---------------- TERMS ---------------- */
pages.push({
  file: 'terms.html',
  title: 'Terms of Service',
  desc: 'The terms governing use of the RoyalTech website and the basis on which we provide professional services.',
  eyebrow: 'Legal',
  h1: 'Terms of service',
  sub: 'The terms covering this website, and the principles that govern how we contract for professional work.',
  body: `
    <p class="prose__updated">${UPDATED}</p>

    <div class="prose__note">
      <p><strong>Template notice.</strong> These terms are a structurally complete starting point, not legal advice. Have them reviewed by a qualified adviser and align the governing-law clause with your contracting entity before publishing.</p>
    </div>

    <h2>1. These terms</h2>
    <p>These terms govern your use of royaltech.no. Professional services are governed separately by a signed statement of work and master services agreement; where those conflict with this page, the signed agreement prevails.</p>

    <h2>2. Using this website</h2>
    <p>You may use this site for lawful purposes only. You must not attempt to gain unauthorised access, probe or scan our infrastructure without written permission, introduce malicious code, or scrape content at a volume that degrades service for others.</p>
    <p>If you believe you have found a security vulnerability, please report it to <a href="mailto:info@royaltech.no">info@royaltech.no</a>. We will not pursue action against good-faith research that respects user privacy and avoids service disruption.</p>

    <h2>3. Content and intellectual property</h2>
    <p>All content on this site — text, design, code, the RoyalTech name and crest — is owned by RoyalTech or licensed to us, and protected by copyright and trade mark law. You may not reproduce it commercially without written permission.</p>
    <p><strong>Work we deliver to you is different.</strong> Intellectual property in deliverables created for a client transfers to that client on the terms of the relevant statement of work. Our standard position is that you own the code and the IP from the first commit.</p>

    <h2>4. The ROYA assistant and interactive tools</h2>
    <p>The ROYA assistant and the Solution Architect are informational tools. Their output is indicative, generated automatically, and does not constitute a quotation, a commitment, professional advice, or an offer capable of acceptance. Nothing produced by these tools forms part of a contract unless confirmed in writing by a RoyalTech representative.</p>

    <h2>5. Illustrative figures</h2>
    <p>Statistics, case study metrics and performance figures on this site describe past engagements under specific conditions. They are not a prediction or guarantee of results in your context.</p>

    <h2>6. Service commitments</h2>
    <p>Where we agree a delivery milestone in a statement of work and fail to meet it for reasons attributable to us, the remedy is set out in that agreement — our standard position being that you do not pay for the affected sprint. Service levels for managed services, including response times and service credits, are defined in the relevant service schedule.</p>

    <h2>7. Availability</h2>
    <p>We aim to keep this website available but do not guarantee uninterrupted access. We may change, suspend or withdraw any part of it without notice.</p>

    <h2>8. Liability</h2>
    <p>Nothing in these terms limits liability for death or personal injury caused by negligence, for fraud, or for any liability that cannot lawfully be limited. Subject to that, we exclude liability for indirect or consequential loss, loss of profit, revenue, business or data arising from use of this website. Liability arising from professional services is governed by the limits in the applicable signed agreement.</p>

    <h2>9. Third-party links</h2>
    <p>Links to third-party sites are provided for convenience. We do not control and are not responsible for their content, security or privacy practices.</p>

    <h2>10. Governing law</h2>
    <p>These terms are governed by Norwegian law, and the courts of Oslo have exclusive jurisdiction, unless the contracting entity for your engagement is our UK or Sri Lankan entity — in which case the governing law and jurisdiction stated in your signed agreement applies.</p>

    <h2>11. Contact</h2>
    <p>Questions about these terms: <a href="mailto:info@royaltech.no">info@royaltech.no</a>.</p>`
});

/* ---------------- ACCESSIBILITY ---------------- */
pages.push({
  file: 'accessibility.html',
  title: 'Accessibility Statement',
  desc: 'RoyalTech\'s commitment to WCAG 2.2 AA, what we have implemented, known limitations, and how to report a barrier.',
  eyebrow: 'Trust',
  h1: 'Accessibility<br>statement',
  sub: 'We build to WCAG 2.2 level AA for our clients, so we hold this site to the same standard — including being honest about where it falls short.',
  body: `
    <p class="prose__updated">${UPDATED} &middot; Target standard: WCAG 2.2 level AA</p>

    <h2>Our commitment</h2>
    <p>Accessibility is a legal requirement for digital services in Norway and a procurement requirement across the UK public sector. More to the point, an interface that excludes people is simply badly built. We treat conformance as a build gate rather than an audit performed after launch.</p>

    <h2>What this site does</h2>
    <ul>
      <li><strong>Keyboard operable throughout</strong> — every control, including the command palette, service tabs, accordions and the assistant, is reachable and operable without a mouse.</li>
      <li><strong>Visible focus</strong> — a clear gold focus ring is applied to every interactive element and is never suppressed.</li>
      <li><strong>Skip link</strong> — a "skip to content" link is the first focusable element on every page.</li>
      <li><strong>Reduced motion respected</strong> — with <code>prefers-reduced-motion</code> enabled, the intro sequence is skipped, ambient animation stops, scroll behaviour becomes instant and all content is shown immediately.</li>
      <li><strong>Semantic structure</strong> — landmarks, a single logical heading order, and native elements used in preference to ARIA wherever possible.</li>
      <li><strong>Live regions</strong> — the assistant, the generated blueprint and status messages announce updates to screen readers.</li>
      <li><strong>Both themes tested</strong> — the light and dark palettes are each checked for contrast independently rather than assumed from an inversion.</li>
      <li><strong>Decorative imagery hidden</strong> — the ambient background, crest watermarks and custom cursor are marked <code>aria-hidden</code> and carry no meaning.</li>
      <li><strong>Zoom and reflow</strong> — content reflows to 320px and remains usable at 200% zoom without horizontal scrolling.</li>
    </ul>

    <h2>Known limitations</h2>
    <p>We would rather list these than imply perfection:</p>
    <ul>
      <li><strong>The rotating globe</strong> on the presence section is a canvas visualisation. It is decorative and hidden from assistive technology; the same information is available as a text list beside it. It does not currently stop when reduced motion is requested at the operating-system level after page load.</li>
      <li><strong>The ROYA assistant</strong> is a demonstration engine. Its responses are announced correctly, but long responses may be verbose for screen-reader users compared with reading the equivalent page section.</li>
      <li><strong>Third-party fonts</strong> are loaded from Google Fonts. If they fail to load, the site falls back to system fonts, which changes the visual rhythm but not readability.</li>
      <li><strong>No formal audit yet.</strong> This statement reflects our own testing with keyboard navigation, VoiceOver, NVDA and automated tooling. An independent audit has not yet been commissioned for this site.</li>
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
    <p>If something on this site prevents you from doing what you came to do, please tell us at <a href="mailto:info@royaltech.no">info@royaltech.no</a>. Describe the page and what happened, and we will acknowledge within two working days and tell you our plan and timescale.</p>
    <p>If you are dissatisfied with our response, you may contact the relevant supervisory body — <strong>Digitaliseringsdirektoratet</strong> in Norway, or the <strong>Equality Advisory and Support Service</strong> in the United Kingdom.</p>

    <div class="prose__note">
      <p><strong>Need this for your own service?</strong> Accessibility audits and remediation are part of our design and QA practice. <a href="index.html#contact">Talk to us</a>.</p>
    </div>`
});

/* ---------------- 404 ---------------- */
const notFound = head({ title: 'Page not found', desc: 'That page does not exist.', file: '404.html', noindex: true })
  + `
<section class="oops">
  <div>
    <img class="oops__crest" src="assets/img/crest-256.png" alt="" width="256" height="282">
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

for (const p of pages) {
  writeFileSync(p.file, head(p) + hero(p) + prose(p.body) + foot);
}

console.log('pages written:', pages.map(p => p.file).join(', '), '404.html');
