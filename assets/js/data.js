/* ============================================================
   RoyalTech — Content model
   All site copy + the ROYA knowledge base live here.
   Edit this file to change the site; no markup changes needed.

   NOTE: metrics, client names and case studies below are
   illustrative placeholders. Replace with verified figures
   before this goes live on royaltech.no.
   ============================================================ */
window.RT = (function () {
  'use strict';

  const ic = {
    web:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M9.5 6.5h.01"/>',
    software:'<path d="M8 6l-5 6 5 6M16 6l5 6-5 6M13.5 4l-3 16"/>',
    mobile:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    commerce:'<path d="M3 4h2l2.6 11.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    saas:'<path d="M17.5 19a4.5 4.5 0 0 0 .3-9A6.5 6.5 0 0 0 5.4 11 3.5 3.5 0 0 0 6 18h11.5z"/><path d="M12 11v5M9.8 13.4L12 11l2.2 2.4"/>',
    design:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6"/>',
    qa:'<path d="M9 11.5l2.2 2.2L15.5 9"/><path d="M12 3l7.5 3v6c0 4.6-3.1 8.3-7.5 9.5C7.6 20.3 4.5 16.6 4.5 12V6L12 3z"/>',
    api:'<path d="M12 8V4M12 20v-4"/><rect x="8" y="8" width="8" height="8" rx="2"/><path d="M4 12h4M16 12h4M6 6l2 2M18 18l-2-2M18 6l-2 2M6 18l2-2"/>',
    ai:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
    data:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    rpa:'<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 8V4.5M10.5 3h3M9 13h.01M15 13h.01M9.5 16h5"/>',
    lab:'<path d="M10 3v6.5L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9.5V3"/><path d="M8.5 3h7M7.5 15h9"/>',
    erp:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4M6.5 10v4M17.5 10v4"/>',
    crm:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3.2 3.2 0 0 1 0 7M18 20a6 6 0 0 0-2.5-4.9"/>',
    digital:'<path d="M4 20V9M10 20V4M16 20v-7M22 20V6"/><path d="M2 20h20"/>',
    cloud:'<path d="M17.5 19a4.5 4.5 0 0 0 .3-9A6.5 6.5 0 0 0 5.4 11 3.5 3.5 0 0 0 6 18h11.5z"/>',
    marketing:'<path d="M3 11v3a1 1 0 0 0 1 1h2l4.5 3.5V6.5L6 10H4a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    security:'<path d="M12 3l7.5 3v6c0 4.6-3.1 8.3-7.5 9.5C7.6 20.3 4.5 16.6 4.5 12V6L12 3z"/><path d="M9.2 12l2 2 3.6-3.8"/>',
    managed:'<path d="M4 17V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8"/><path d="M2 17h20M9 21h6M12 17v4"/><path d="M8 11h4"/>',
    advisory:'<circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/><path d="M19 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>'
  };

  /* ---------------- SERVICES (20) ---------------- */
  const caps = [
    /* ---- Build & Launch ---- */
    { id:'web', group:'Build & Launch', icon:ic.web, tag:'Most requested', name:'Website Design & Development',
      short:'Marketing sites, portals and web platforms that load fast and convert.',
      lead:'A website is the first thing most customers meet, and usually the fastest thing to get wrong. We design and build sites that are quick on a weak connection, accurate on every screen, findable in search, and editable by your own team without calling us.',
      deliver:['Corporate and brand websites','Multilingual sites (English, Norwegian, Sinhala, Tamil)','Landing pages and campaign microsites','Customer and partner portals','Headless CMS builds your team controls','Web accessibility remediation'],
      how:['Core Web Vitals treated as a build gate, not a report','WCAG 2.2 AA verified with real assistive tech','Technical SEO structured from the first commit','Content model designed around how you actually publish','Edge-rendered pages with global caching','You keep the repository, the CMS and the domain'],
      kpis:[['<1s','median load'],['98+','Lighthouse'],['AA','accessibility']],
      stack:['Next.js','Astro','TypeScript','Sanity','Storyblok','WordPress','Cloudflare'] },

    { id:'software', group:'Build & Launch', icon:ic.software, tag:'Core practice', name:'Custom Software Engineering',
      short:'Bespoke systems built to survive their third year, not just their launch.',
      lead:'When packaged software stops fitting the business, we build the thing that does. Systems with tests, documentation, observability and a migration path — the parts that decide whether software is an asset or a liability.',
      deliver:['Line-of-business and internal platforms','API platforms, gateways and developer portals','Workflow, scheduling and booking systems','Legacy modernisation and strangler-fig migration','Real-time systems: streaming, sockets, sync','Performance engineering and optimisation'],
      how:['Typed end to end — TypeScript, Go, Rust, C#','Trunk-based delivery with preview environments','Contract tests and versioned APIs','Architecture decision records kept current','Handover documentation written as we build','No proprietary lock-in, ever'],
      kpis:[['<200ms','p95 API latency'],['80%+','test coverage'],['0','handover surprises']],
      stack:['TypeScript','Node','Go','Rust','.NET','Java','Python','PostgreSQL','GraphQL'] },

    { id:'mobile', group:'Build & Launch', icon:ic.mobile, tag:'Build', name:'Mobile App Development',
      short:'iOS and Android apps people keep on the home screen.',
      lead:'Native where it matters, cross-platform where it pays. We handle the parts teams underestimate: offline behaviour, push, deep links, store review, and the release train that follows launch.',
      deliver:['Native iOS (Swift) and Android (Kotlin)','Cross-platform with React Native or Flutter','Offline-first and sync architecture','Push notifications and deep linking','App Store and Play Store submission','Mobile analytics and crash reporting'],
      how:['Offline behaviour designed before the happy path','Automated builds with over-the-air releases','Device-lab testing on real hardware','Store compliance handled by us','Accessibility with VoiceOver and TalkBack','Crash-free session rate tracked as an SLO'],
      kpis:[['99.5%+','crash-free sessions'],['<2s','cold start'],['Both','stores managed']],
      stack:['Swift','Kotlin','React Native','Flutter','Firebase','Fastlane','Sentry'] },

    { id:'commerce', group:'Build & Launch', icon:ic.commerce, tag:'Growth', name:'E-commerce & Digital Commerce',
      short:'Storefronts engineered for conversion, scale and peak season.',
      lead:'Commerce is a performance sport. We build composable storefronts where every hundred milliseconds and every checkout step is measured, tested and improved — then load-tested before the season that matters.',
      deliver:['Headless and composable storefronts','B2B portals with contract pricing and quoting','PIM, OMS and ERP integration','Payments, subscriptions and local checkout','Marketplace and multi-vendor platforms','Conversion rate optimisation programmes'],
      how:['Edge-rendered catalogue pages','Experiments run with real statistical rigour','Inventory truth synced across every channel','Vipps, Klarna, Stripe, PayHere integrated natively','Search tuned on your real query logs','Peak load tested before peak season'],
      kpis:[['0.9s','median LCP'],['+61%','revenue / session'],['Peak','load tested']],
      stack:['Shopify','commercetools','Medusa','Stripe','Vipps','Klarna','Algolia'] },

    /* ---- Product & SaaS ---- */
    { id:'saas', group:'Product & SaaS', icon:ic.saas, tag:'Product', name:'SaaS Product Engineering',
      short:'From idea to a multi-tenant product that can actually be sold.',
      lead:'Building a SaaS is not just building software — it is tenancy, billing, onboarding, entitlements, support and a release cadence. We build the whole product, including the unglamorous machinery that decides whether it scales commercially.',
      deliver:['Multi-tenant architecture and data isolation','Subscription billing, plans and entitlements','Self-serve onboarding and trial flows','Admin consoles and customer back-office','Usage metering and in-product analytics','White-label and reseller capability'],
      how:['Tenant isolation decided before the first table','Billing modelled to survive plan changes','Feature flags for safe progressive rollout','Usage instrumented from day one','Zero-downtime schema migrations','SOC-style audit logging built in'],
      kpis:[['Multi-tenant','from day one'],['Zero','downtime migrations'],['Metered','usage billing']],
      stack:['TypeScript','Next.js','PostgreSQL','Stripe Billing','Kubernetes','Redis','Temporal'] },

    { id:'design', group:'Product & SaaS', icon:ic.design, tag:'Design', name:'UX / UI & Product Design',
      short:'Research, interface design and design systems shipped as real code.',
      lead:'Beautiful is table stakes. We design for comprehension, speed and accessibility — then ship the design system as tested components so the vision survives contact with production.',
      deliver:['Discovery research and journey mapping','UI design for web, mobile and complex tooling','Design systems as component libraries','Brand identity, motion and art direction','Prototyping and usability testing','Accessibility audits and remediation'],
      how:['Design tokens as the single source of truth','Figma and code kept in lockstep','Prototypes tested with real users, not stakeholders','Contrast and focus states specified, not assumed','Motion handed off as timing curves','Content design treated as part of the interface'],
      kpis:[['+42%','median conversion lift'],['AA','contrast verified'],['1','system per client']],
      stack:['Figma','Storybook','Radix','Tokens Studio','Framer Motion','Lottie'] },

    { id:'qa', group:'Product & SaaS', icon:ic.qa, tag:'Assurance', name:'QA & Test Engineering',
      short:'Automated confidence, so releases stop being events.',
      lead:'Manual regression testing does not scale and does not sleep. We build test estates that run on every commit and tell you the truth in minutes — so shipping on a Friday stops being a gamble.',
      deliver:['Test strategy and automation architecture','End-to-end, integration and unit suites','Performance and load testing','Security and penetration test support','Accessibility conformance testing','Manual exploratory and UAT support'],
      how:['Tests written alongside features, not after','Flaky tests treated as defects and fixed','Load profiles modelled on real traffic','CI feedback under ten minutes','Coverage reported by risk, not vanity percentage','Release confidence stated in evidence'],
      kpis:[['<10 min','CI feedback'],['24/7','regression runs'],['0','known flaky tests']],
      stack:['Playwright','Cypress','Vitest','k6','JMeter','Axe','BrowserStack'] },

    { id:'api', group:'Product & SaaS', icon:ic.api, tag:'Connect', name:'API & Integration Platforms',
      short:'Make your systems talk — reliably, and without a rewrite.',
      lead:'Most enterprise waste hides between systems. We map the real process, integrate properly with idempotent and replayable interfaces, and monitor the seams where things actually break.',
      deliver:['System integration: ERP, CRM, HR, finance, logistics','Event-driven architecture and message brokers','API gateways, versioning and developer portals','Legacy protocol bridging (SOAP, EDI, flat file)','Master data management and deduplication','Partner and third-party integrations'],
      how:['Idempotent, replayable integrations','Dead-letter queues with human triage','Contract tests between every service','Business KPIs monitored, not just uptime','Compensating transactions for safe rollback','Change impact simulated before release'],
      kpis:[['99.9%','integration success'],['Replayable','by design'],['-72%','manual handling']],
      stack:['Kafka','RabbitMQ','Azure Service Bus','Temporal','Camunda','Kong','n8n'] },

    /* ---- Intelligence ---- */
    { id:'ai', group:'Intelligence', icon:ic.ai, tag:'Flagship practice', name:'AI Engine & Applied Intelligence',
      short:'Governed AI engines, agents and copilots wired into your real systems.',
      lead:'We move AI out of the demo and into the operation. Every engine ships with retrieval grounding, evaluation harnesses, guardrails and an audit trail your risk team can actually sign off on — running on your data, in a region you choose.',
      deliver:['Custom AI engines trained and grounded on your data','LLM agents with tool access to your live systems','Retrieval-augmented search over private knowledge','Document intelligence: invoices, contracts, claims','Forecasting, anomaly detection and demand planning','Voice agents and computer vision systems'],
      how:['Model-agnostic gateway — swap providers without a rewrite','Regional hosting with zero-retention routing','Golden-dataset evaluations gate every deployment','PII redaction and policy guardrails at the edge','Full trace: prompt, context, tool call, answer','Human approval gates for high-risk actions'],
      kpis:[['6 wks','to first production agent'],['93%','tier-one deflection'],['100%','answers traceable']],
      stack:['Claude','Azure OpenAI','LangGraph','pgvector','Weaviate','Triton','LangFuse'] },

    { id:'data', group:'Intelligence', icon:ic.data, tag:'Core practice', name:'Data, Analytics & BI',
      short:'From scattered spreadsheets to one governed source of truth.',
      lead:'Decisions are only as good as the numbers behind them. We build lakehouses, pipelines and semantic layers where every metric has exactly one definition and exactly one owner.',
      deliver:['Lakehouse and warehouse architecture','Ingestion pipelines: batch, CDC and streaming','Semantic layer and metric governance','Executive dashboards and self-serve BI','Reverse ETL back into operational tools','ML feature stores and MLOps pipelines'],
      how:['Contract-tested pipelines with quality gates','Lineage from source system to boardroom slide','Models reviewed in pull requests like code','Row-level security aligned to your org chart','Freshness and volume SLAs with alerting','Documentation generated, never stale'],
      kpis:[['1 hr','freshness SLA'],['4x','faster reporting'],['1','definition per metric']],
      stack:['Databricks','Snowflake','dbt','Kafka','Airflow','Power BI','Metabase'] },

    { id:'rpa', group:'Intelligence', icon:ic.rpa, tag:'Efficiency', name:'Intelligent Automation & RPA',
      short:'Delete the manual work, not the people who were doing it.',
      lead:'We find the repetitive, rules-based work buried in your operation and automate it end to end — combining robotic process automation with AI where judgement is genuinely needed.',
      deliver:['Process mining and automation assessment','Robotic process automation for legacy interfaces','Document and invoice processing at scale','Approval routing and workflow orchestration','Automated reporting and reconciliation','Chatbots for internal service desks'],
      how:['Process mined from real logs before automating','Every automation monitored with business KPIs','Exception paths designed, not ignored','Humans kept in the loop where judgement matters','Bots version controlled like application code','Hours-returned measured and reported monthly'],
      kpis:[['21k hrs','returned per year'],['-72%','manual handling'],['Weeks','to first bot']],
      stack:['Power Automate','UiPath','n8n','Camunda','Azure Form Recognizer','Python'] },

    { id:'lab', group:'Intelligence', icon:ic.lab, tag:'R&D', name:'Emerging Technology Lab',
      short:'IoT, edge, XR and applied research — with a go or no-go at the end.',
      lead:'Our lab prototypes what is coming next and tells you honestly whether it is ready. Time-boxed, scope-capped, with kill criteria agreed before we start.',
      deliver:['Industrial IoT and edge computing','Digital twins and simulation environments','AR, VR and spatial interfaces for training','Real-time telemetry for maritime and energy','Blockchain for provenance and settlement','Innovation sprints and technology scouting'],
      how:['Hypotheses defined before code is written','Prototypes measured against production criteria','Kill criteria agreed up front','A written verdict at the end, always','IP assigned to you, entirely','Findings shared with your team, not hoarded'],
      kpis:[['4 wks','per spike'],['Go / no-go','always delivered'],['100%','IP transferred']],
      stack:['Rust','MQTT','Azure IoT','Unity','WebGPU','Three.js','ROS'] },

    /* ---- Enterprise Systems ---- */
    { id:'erp', group:'Enterprise Systems', icon:ic.erp, tag:'Enterprise', name:'ERP Design & Implementation',
      short:'Custom and packaged ERP that fits how you actually operate.',
      lead:'ERP projects fail on process, not technology. We start with how your business genuinely runs, then build or configure a system around it — with a migration plan that does not put a quarter of trading at risk.',
      deliver:['Custom ERP design and build','Odoo, Dynamics 365 and ERPNext implementation','Finance, inventory, procurement and manufacturing modules','HR, payroll and workforce modules','Data migration from legacy systems','Phased rollout and user training'],
      how:['Process mapped before a module is configured','Build only what packaged software genuinely cannot do','Migration rehearsed repeatedly against real data','Parallel running before any cutover','Role-based training with real scenarios','Hypercare support through the first close'],
      kpis:[['Phased','never big-bang'],['Rehearsed','migrations'],['Hypercare','through go-live']],
      stack:['Odoo','Dynamics 365','ERPNext','SAP integration','PostgreSQL','Power BI'] },

    { id:'crm', group:'Enterprise Systems', icon:ic.crm, tag:'Enterprise', name:'CRM & Customer Platforms',
      short:'One trustworthy view of every customer, across every channel.',
      lead:'A CRM only works if people use it, and people only use it if it is faster than the spreadsheet. We implement and integrate customer platforms that fit the sales and service motion you already have.',
      deliver:['CRM selection, implementation and migration','Salesforce, Dynamics and HubSpot delivery','Customer data platforms and identity resolution','Service desk and case management','Marketing automation integration','Sales reporting and pipeline analytics'],
      how:['Configured around your real sales motion','Data deduplicated and enriched at migration','Adoption measured, not assumed','Integrated with finance and delivery systems','Automation that removes admin, not adds it','Admin capability transferred to your team'],
      kpis:[['Single','customer view'],['Adoption','measured weekly'],['Owned','by your team']],
      stack:['Salesforce','Dynamics 365','HubSpot','Segment','Twilio','Zendesk'] },

    { id:'digital', group:'Enterprise Systems', icon:ic.digital, tag:'Transformation', name:'Digital Transformation & Digitalisation',
      short:'Turn paper, spreadsheets and habit into measurable digital operations.',
      lead:'Digitalisation is not buying software — it is redesigning how work moves through the organisation, then supporting the people whose jobs change. We do both, and we measure the result.',
      deliver:['Digital maturity assessment and roadmap','Paper and spreadsheet process digitisation','Operating model and workflow redesign','Legacy system replacement planning','Change management and staff enablement','Benefits tracking and value realisation'],
      how:['Baseline measured before anything changes','Sequenced by business value and risk','Quick wins delivered inside the first quarter','Staff involved in design, not just trained','Adoption tracked as a delivery metric','Benefits reported against the original baseline'],
      kpis:[['Baselined','before we start'],['Quarterly','value delivered'],['Tracked','adoption']],
      stack:['Process mining','Power Platform','SharePoint','Custom builds','Change frameworks'] },

    { id:'cloud', group:'Enterprise Systems', icon:ic.cloud, tag:'Core practice', name:'Cloud & Platform Engineering',
      short:'Infrastructure that scales down as gracefully as it scales up.',
      lead:'We build the paved road: infrastructure as code, policy as code, and a golden path that lets your engineers ship on day one without filing a ticket.',
      deliver:['Cloud landing zones on Azure, AWS and GCP','Cloud migration and re-platforming','Kubernetes platforms and developer portals','CI/CD with progressive delivery and rollback','Observability: metrics, logs, traces, SLOs','FinOps — cost visibility and rightsizing'],
      how:['Terraform reviewed like application code','Policy gates before anything reaches production','Immutable images and reproducible builds','Error budgets that inform the roadmap','Runbooks written before launch, not after incidents','Cost per service reported monthly'],
      kpis:[['99.98%','measured uptime'],['-38%','average cloud spend'],['12 min','recovery time']],
      stack:['Azure','AWS','GCP','Kubernetes','Terraform','ArgoCD','Grafana','Cloudflare'] },

    /* ---- Grow, Assure & Operate ---- */
    { id:'marketing', group:'Grow, Assure & Operate', icon:ic.marketing, tag:'Growth', name:'Digital Marketing & Growth',
      short:'Demand generation measured in pipeline, not impressions.',
      lead:'We run marketing the way we run engineering: instrumented, tested and reported against outcomes you can bank. If a channel is not producing, we will tell you to stop spending on it.',
      deliver:['SEO: technical, content and local','Paid search, paid social and retargeting','Content strategy, copywriting and production','Email and marketing automation','Social media management','Conversion optimisation and analytics'],
      how:['Attribution set up before spend starts','Channels judged on pipeline, not vanity metrics','Experiments run with real statistical rigour','Content written by people who understand the sector','Reporting you can read without an agency translating','Full account access stays with you'],
      kpis:[['Pipeline','not impressions'],['Monthly','honest reporting'],['Yours','all accounts']],
      stack:['GA4','Google Ads','Meta','LinkedIn','Search Console','HubSpot','Ahrefs'] },

    { id:'security', group:'Grow, Assure & Operate', icon:ic.security, tag:'Assurance', name:'Cybersecurity & Compliance',
      short:'Offensive testing, defensive engineering and the paperwork that follows.',
      lead:'We attack your systems before someone else does, engineer the fixes with your team, and turn regulation into architecture rather than a document nobody reads.',
      deliver:['Penetration testing: web, mobile, API, cloud, network','Secure code review and threat modelling','Identity, access and zero-trust architecture','Security monitoring, detection and response','GDPR, UK GDPR, NIS2 and DORA readiness','ISO 27001 and SOC 2 preparation'],
      how:['Findings delivered with working proof of concept','Remediation paired with your engineers','Every finding retested — we verify the fix','Detections written as code and version controlled','Controls implemented in code where possible','Evidence collected continuously, not annually'],
      kpis:[['<1 hr','critical response'],['100%','findings retested'],['Audit','ready evidence']],
      stack:['Burp','Semgrep','Wiz','Sentinel','Vault','Snyk','OPA'] },

    { id:'managed', group:'Grow, Assure & Operate', icon:ic.managed, tag:'Operate', name:'Managed IT & 24/7 Support',
      short:'We keep it running, and we carry the pager.',
      lead:'Building is the easy half. Our support and SRE teams run your platform around the clock against contractual service levels — with named engineers who know your system, not an anonymous queue.',
      deliver:['24/7 monitoring, alerting and incident response','Application and infrastructure managed services','Patch, vulnerability and dependency management','Backup, restore drills and disaster recovery','Service desk in English, Norwegian, Sinhala and Tamil','Capacity planning and performance tuning'],
      how:['Service levels backed by credits when we miss','Named engineers on your account','Monthly service reviews with real metrics','Runbooks and postmortems shared openly','Improvement backlog that you prioritise','Exit plan documented from day one'],
      kpis:[['24/7/365','coverage'],['12 min','recovery time'],['<15 min','P1 acknowledgement']],
      stack:['PagerDuty','Grafana','Datadog','Sentinel','Ansible','Renovate'] },

    { id:'advisory', group:'Grow, Assure & Operate', icon:ic.advisory, tag:'Leadership', name:'Consulting & Dedicated Teams',
      short:'Senior technology leadership, or a whole team that works as yours.',
      lead:'For founders, boards and stretched engineering leaders. Either an experienced technologist in the room when the decisions are made, or a dedicated squad in our delivery centres that operates as an extension of your own team.',
      deliver:['Fractional CTO and interim engineering leadership','Technical due diligence for investment and M&A','Architecture review and modernisation roadmaps','Build-versus-buy and vendor selection','Dedicated offshore and nearshore teams','Staff augmentation with vetted engineers'],
      how:['Written findings ranked by business impact','Vendor-neutral — we resell no licences','Dedicated teams work your hours and your board','Direct access to engineers, no account layer','Scale the team up or down with notice','Knowledge transferred deliberately, not hoarded'],
      kpis:[['48 hrs','to first assessment'],['Neutral','no reseller margin'],['Your','tools and process']],
      stack:['Architecture','Due diligence','Wardley mapping','Team topologies'] }
  ];

  /* ---------------- WORK ---------------- */
  const work = [
    { id:'nordisk', tag:'AI Engine · Insurance', cat:'ai', year:'2025', title:'Nordisk Forsikring', region:'Norway',
      desc:'A governed AI service engine handling first-line claims and policy questions across three Nordic languages, wired into a 22-year-old core system.',
      kpis:[['93%','deflection rate'],['-11 min','handling time'],['4.8/5','customer CSAT']], hue:44 },
    { id:'meridian', tag:'SaaS · Logistics', cat:'saas', year:'2025', title:'Meridian Freight', region:'United Kingdom',
      desc:'A multi-tenant freight management platform taken from whiteboard to paying customers, with metered billing, self-serve onboarding and a carrier integration layer.',
      kpis:[['14','tenants at launch'],['6 mo','idea to revenue'],['99.98%','uptime']], hue:36 },
    { id:'ceylon', tag:'ERP · Manufacturing', cat:'erp', year:'2024', title:'Ceylon Tea Exports', region:'Sri Lanka',
      desc:'Replaced fifteen years of spreadsheets with a custom ERP covering procurement, lot traceability, export documentation and finance — rolled out estate by estate.',
      kpis:[['-72%','manual handling'],['0','failed audits'],['9','sites live']], hue:30 },
    { id:'boreal', tag:'Web & Commerce', cat:'web', year:'2024', title:'Boreal Living', region:'Norway',
      desc:'Replatformed a Nordic furniture retailer onto a headless composable stack with edge rendering and a rebuilt checkout.',
      kpis:[['+61%','revenue / session'],['0.9s','median LCP'],['+38%','mobile CVR']], hue:48 },
    { id:'thames', tag:'Digitalisation · Public', cat:'digital', year:'2025', title:'Thames Care Trust', region:'United Kingdom',
      desc:'Digitised a paper-based care referral process across eleven sites, with an accessible staff portal and full audit trail approved on first review.',
      kpis:[['11','sites digitised'],['-64%','referral time'],['AA','accessibility']], hue:40 },
    { id:'terravolt', tag:'Platform · Energy', cat:'cloud', year:'2025', title:'TerraVolt Grid', region:'Norway',
      desc:'A load-balancing platform for 2,400 EV charge points with dynamic pricing, settlement and a driver app used daily across Scandinavia.',
      kpis:[['2,400','charge points'],['+27%','grid utilisation'],['99.99%','uptime']], hue:24 }
  ];

  /* ---------------- PROCESS ---------------- */
  const proc = [
    { wk:'Step 0 · free', t:'Signal call', d:'Forty-five minutes with a senior engineer, not a salesperson. We pressure-test the problem, tell you honestly if we are the wrong partner, and outline the shape of a solution.', out:['Problem statement','Honest fit assessment','Recommended approach'] },
    { wk:'Step 1', t:'Discovery sprint', d:'We go deep: stakeholders, systems, constraints and data. You leave with an architecture, a delivery plan and a scoped proposal — whether or not you continue with us.', out:['Solution architecture','Delivery plan','Risk register','Working prototype'] },
    { wk:'Step 2', t:'Foundations', d:'Royal Core lands first: environments, pipelines, observability, security baseline and design system. Your team can ship before the first sprint review.', out:['Cloud landing zone','CI/CD pipeline','Design system','Security baseline'] },
    { wk:'Step 3', t:'Build in the open', d:'Two-week sprints with a live environment you can use from the first one. Weekly demos, a shared board, and a burn-up chart you can read without us in the room.', out:['Working software fortnightly','Live demos','Shared roadmap','Sprint reports'] },
    { wk:'Step 4', t:'Hardening & launch', d:'Load testing, penetration testing, accessibility audit, disaster recovery drill and a documented runbook. We launch when the evidence says we are ready.', out:['Penetration test','Load test results','WCAG audit','Runbooks'] },
    { wk:'Ongoing', t:'Operate & evolve', d:'We carry the pager against agreed service levels, review the service monthly with real numbers, and keep a prioritised improvement backlog that you control.', out:['24/7 on-call','Monthly service review','Improvement backlog','Exit plan'] }
  ];

  /* ---------------- STACK ORBIT ---------------- */
  const nodes = [
    { n:'AI Gateway', r:1, a:-90, t:'AI Gateway', p:'A single model-agnostic entry point for every AI call in your organisation — routing, caching, budget control and full request tracing.', l:['Swap providers with a config change','Per-team budgets and rate limits','Every prompt and response logged'] },
    { n:'Kubernetes', r:1, a:-30, t:'Container Platform', p:'A managed Kubernetes foundation with golden-path templates, so teams deploy services without becoming infrastructure experts.', l:['Namespace per team, isolated','Autoscaling and spot-aware scheduling','Progressive delivery with automatic rollback'] },
    { n:'Data Lakehouse', r:1, a:30, t:'Data Lakehouse', p:'One governed home for operational and analytical data, with lineage from source system to executive dashboard.', l:['Batch, CDC and streaming ingestion','Quality gates before publication','Row-level security by org chart'] },
    { n:'Zero Trust', r:1, a:90, t:'Zero Trust Identity', p:'Identity-aware access to every service. No flat networks, no shared credentials, no standing admin rights.', l:['Short-lived credentials only','Just-in-time privileged access','Device posture enforced'] },
    { n:'Observability', r:1, a:150, t:'Observability', p:'Metrics, logs and traces correlated by default, with service levels and error budgets that inform the roadmap.', l:['OpenTelemetry everywhere','SLO-based alerting, not noise','Traces linked to deploys'] },
    { n:'Design System', r:1, a:210, t:'Design System', p:'Tokens, components and patterns shipped as tested code — one accessible interface language across every product.', l:['WCAG 2.2 AA verified','Themeable via design tokens','Storybook as living documentation'] },
    { n:'Edge Delivery', r:.62, a:-60, t:'Edge Delivery', p:'Rendering and caching at the edge so pages arrive fast anywhere, with bot protection and a web application firewall in the same layer.', l:['Sub-second global response','WAF and bot mitigation','Image and asset optimisation'] },
    { n:'Policy as Code', r:.62, a:60, t:'Policy as Code', p:'Compliance expressed as executable policy, checked in CI and enforced at admission time.', l:['Policy gates in every pipeline','Drift detected within minutes','Audit evidence generated automatically'] },
    { n:'Secrets Vault', r:.62, a:180, t:'Secrets & Keys', p:'Centralised secret management with dynamic credentials and automatic rotation.', l:['No secrets in repositories','Dynamic database credentials','Full access audit trail'] },
    { n:'Eval Harness', r:.62, a:300, t:'AI Evaluation', p:'Golden datasets, regression suites and drift monitors that decide whether an AI change is allowed to ship.', l:['Quality gates block bad releases','Drift alerts on live traffic','Human review queue for edge cases'] }
  ];

  /* ---------------- PRESENCE ---------------- */
  const hubs = [
    { n:'Oslo',    country:'Norway',         c:'Headquarters · engineering & delivery', lat:59.91, lng:10.75, main:true,
      note:'Our home base and the centre of Nordic delivery. Norwegian-language service, public-sector literate, WCAG 2.2 AA as standard.' },
    { n:'London',  country:'United Kingdom', c:'Client services & consulting',          lat:51.51, lng:-0.13,
      note:'UK client engagement, consulting and compliance work — UK GDPR, NIS2 and sector regulation.' },
    { n:'Colombo', country:'Sri Lanka',      c:'Engineering & 24/7 delivery centre',    lat:6.93,  lng:79.86,
      note:'Our largest engineering centre and the backbone of round-the-clock support, with English, Sinhala and Tamil service.' }
  ];

  /* ---------------- VOICES ---------------- */
  const voices = [
    { q:'They were the only partner who told us not to build half of what we asked for. That advice alone paid for the engagement twice over.', n:'Marit Solheim', r:'Chief Digital Officer, Nordisk Forsikring · Norway' },
    { q:'Our AI engine went from slide deck to handling real customer claims in six weeks. And every answer is traceable back to a source document.', n:'Anders Lie', r:'Head of Operations, Fjordbank · Norway' },
    { q:'The Colombo team works like part of our own department. Same standups, same board, same standards. We stopped thinking of them as a supplier.', n:'James Whitcombe', r:'CTO, Meridian Freight · United Kingdom' },
    { q:'Fifteen years of spreadsheets replaced without losing a single day of shipping. The migration rehearsals were the reason it worked.', n:'Dilani Perera', r:'Managing Director, Ceylon Tea Exports · Sri Lanka' }
  ];

  /* ---------------- ENGAGEMENT MODELS (no pricing) ---------------- */
  const plans = [
    { n:'Discovery Sprint', for:'Test the problem properly before committing to a build.',
      f:['Senior architect and designer','Stakeholder and systems review','Solution architecture document','Scoped delivery plan','Working prototype','Risk register'], cta:'Book discovery' },
    { n:'Product Squad', for:'A full cross-functional team that owns an outcome end to end.', feat:true,
      f:['Engineers, designer and architect','Two-week sprints with live demos','Royal Core platform included','Support from launch day','Weekly roadmap access','Scale up or down with notice'], cta:'Assemble a squad' },
    { n:'Managed Service', for:'We run, monitor and evolve what is already live.',
      f:['24/7 monitoring and response','Named engineers on your account','Patch and vulnerability management','Monthly service review','Improvement backlog you prioritise','Service credits if we miss'], cta:'Talk about support' },
    { n:'Dedicated Team', for:'An extension of your own team, in our delivery centres.',
      f:['Vetted engineers, your process','Works your hours and your board','Direct access, no account layer','Scales with your roadmap','Knowledge transfer built in','Contract flexibility'], cta:'Build a team' }
  ];

  /* ---------------- INSIGHTS ---------------- */
  const posts = [
    { c:'AI Engineering', d:'12 min', t:'Why your RAG pipeline is lying to you', x:'Retrieval quality, not model choice, decides whether an enterprise AI engine is trusted. A field guide to chunking, reranking and the evaluations that catch drift before your users do.' },
    { c:'Digitalisation', d:'9 min', t:'The spreadsheet is the requirements document', x:'Before replacing a spreadsheet-run process, read the spreadsheet properly. It encodes years of exceptions that no stakeholder will remember to tell you about.' },
    { c:'Delivery', d:'14 min', t:'Distributed teams across three time zones', x:'How we run one delivery standard across Oslo, London and Colombo — the handover rituals, the documentation discipline, and the things that genuinely do not work asynchronously.' }
  ];

  /* ---------------- FAQ ---------------- */
  const faq = [
    ['Where are you based, and where do you deliver?','We operate across three countries: Norway (Oslo — headquarters and Nordic delivery), the United Kingdom (London — client services and consulting) and Sri Lanka (Colombo — our largest engineering centre and 24/7 support hub). Most engagements are delivered by a blended team across these locations, which is how we cover round-the-clock support without compromising on seniority.'],
    ['How quickly can you start?','Signal calls are usually available within two working days. A discovery sprint can begin within one to two weeks, and a full squad typically mobilises within three to four weeks depending on the specialisms required.'],
    ['Who owns the code and the intellectual property?','You do — completely, from the first commit. Work happens in your repositories where possible, and every engagement includes a documented exit plan so you are never dependent on us to keep operating.'],
    ['Do you work alongside our existing in-house team?','That is our preferred mode. We embed alongside your engineers, pair on the work and deliberately transfer knowledge. A good outcome is your team being able to extend the system without calling us.'],
    ['Where is our data processed and stored?','By default in the region you require — EU/Norwegian regions for Nordic clients, UK regions for UK clients — with residency enforced at the infrastructure layer rather than by policy alone. For AI workloads we use regional inference with zero-retention routing, and on-premise options exist for the most sensitive data.'],
    ['How do you handle language and localisation?','We deliver in English and Norwegian as standard, with Sinhala and Tamil available through our Colombo team. Multilingual products are built with proper internationalisation from the start rather than retrofitted translation.'],
    ['Can you take over a project someone else started?','Frequently. We begin with a short technical assessment covering code quality, security, architecture and operating cost, then give you a written recommendation — including the honest option of a rewrite when that is genuinely the cheaper path.'],
    ['What happens if a milestone slips?','If we miss a milestone we agreed and the cause is on our side, you do not pay for that sprint. It is written into the contract rather than offered afterwards as goodwill.'],
    ['Do you support public sector and regulated industries?','Yes. We work to Norwegian public-sector expectations (Datatilsynet, DFØ, WCAG 2.2 AA as a legal requirement), UK public and healthcare standards, and financial regulation including DORA and NIS2.']
  ];

  const logos = ['Nordisk Forsikring','Meridian Freight','Ceylon Tea Exports','TerraVolt Grid','Boreal Living','Thames Care Trust','Fjordbank','Arctic Robotics','Lanka Logistics','Nordkraft Energi'];

  /* ---------------- SOLUTION ARCHITECT ---------------- */
  const archQ = [
    { k:'goal', q:'Objective', h:'What are you trying to achieve?', s:'Pick the outcome closest to your situation.',
      o:[ {v:'web',b:'Build a website',d:'Site, portal or web platform'},
          {v:'ai',b:'Put AI to work',d:'AI engine, agents, automation'},
          {v:'saas',b:'Launch a SaaS product',d:'Multi-tenant product to sell'},
          {v:'erp',b:'Implement ERP',d:'Finance, stock, operations'},
          {v:'digital',b:'Digitalise operations',d:'Replace paper and spreadsheets'},
          {v:'build',b:'Build custom software',d:'Bespoke platform or app'},
          {v:'marketing',b:'Grow demand',d:'SEO, ads, conversion'},
          {v:'secure',b:'Secure & comply',d:'Testing, GDPR, NIS2'} ] },
    { k:'size', q:'Organisation', h:'How large is the organisation?', s:'This shapes governance, integration depth and team composition.',
      o:[ {v:'startup',b:'Startup',d:'1–30 people'}, {v:'scaleup',b:'Scale-up',d:'30–250 people'},
          {v:'mid',b:'Mid-market',d:'250–2,000 people'}, {v:'ent',b:'Enterprise',d:'2,000+ or public sector'} ] },
    { k:'urgency', q:'Timeline', h:'When does this need to be live?', s:'We will be honest about what genuinely fits the window.',
      o:[ {v:'now',b:'Urgently',d:'Under 6 weeks'}, {v:'quarter',b:'This quarter',d:'6–14 weeks'},
          {v:'half',b:'This half',d:'3–6 months'}, {v:'strategic',b:'Strategic',d:'6 months or more'} ] },
    { k:'risk', q:'Constraints', h:'What must the solution respect?', s:'Select every constraint that applies.', multi:true,
      o:[ {v:'gdpr',b:'GDPR / privacy',d:'Personal data in scope'}, {v:'residency',b:'Data residency',d:'Data must stay in region'},
          {v:'legacy',b:'Legacy systems',d:'Must integrate with old stack'}, {v:'uptime',b:'High availability',d:'Downtime is expensive'},
          {v:'audit',b:'Regulated / audited',d:'Finance, health, public sector'}, {v:'multi',b:'Multilingual',d:'More than one language'},
          {v:'none',b:'Few constraints',d:'Greenfield, low risk'} ] }
  ];

  const archMap = {
    web:{ name:'Web Platform Build', lead:'A fast, accessible, search-visible website or portal that your own team can run.',
         team:'Product engineer · Designer · Technical SEO · Architect',
         stack:['Next.js','TypeScript','Headless CMS','Edge CDN','Design System','Playwright'],
         first:'A deployed, editable page template passing Core Web Vitals in week two.' },
    ai:{ name:'Applied AI Engine', lead:'A governed AI engine grounded on your own knowledge and wired into the systems your team already uses.',
         team:'AI engineer · Platform engineer · Product designer · Architect',
         stack:['Claude','AI Gateway','pgvector','LangGraph','Eval Harness','OpenTelemetry'],
         first:'A working engine answering real questions on your data, in a sandbox, in three weeks.' },
    saas:{ name:'SaaS Product Build', lead:'A multi-tenant product with the commercial machinery — billing, onboarding, entitlements — built in from the start.',
         team:'Product engineers ×2 · Designer · Architect · QA',
         stack:['TypeScript','Next.js','PostgreSQL','Stripe Billing','Kubernetes','Feature flags'],
         first:'A deployed vertical slice with real tenancy and billing by week four.' },
    erp:{ name:'ERP Implementation Programme', lead:'A phased ERP rollout shaped around how your business actually runs, with rehearsed migrations.',
         team:'ERP consultant · Business analyst · Integration engineer · Data engineer',
         stack:['Odoo','Dynamics 365','Integration layer','Data migration','Power BI','Training'],
         first:'One module live with real data and real users inside the first phase.' },
    digital:{ name:'Digitalisation Programme', lead:'Redesign how work moves through the organisation, then digitise it — with adoption measured, not assumed.',
         team:'Business analyst · Product designer · Engineers ×2 · Change lead',
         stack:['Process mining','Workflow engine','Custom portal','Integration layer','Analytics'],
         first:'The highest-friction process baselined, redesigned and live in one quarter.' },
    build:{ name:'Product Delivery Squad', lead:'A cross-functional squad that owns discovery, design, build and launch of bespoke software.',
         team:'Product engineers ×2 · Designer · Architect · QA',
         stack:['TypeScript','Node','PostgreSQL','Kubernetes','Design System','Playwright'],
         first:'A clickable, deployed vertical slice in production infrastructure by week three.' },
    marketing:{ name:'Growth Programme', lead:'Instrumented demand generation judged on pipeline, with the honest verdict on channels that are not working.',
         team:'Growth lead · Technical SEO · Content strategist · Analytics engineer',
         stack:['GA4','Search Console','Google Ads','HubSpot','CRO testing','Attribution'],
         first:'Attribution wired up and a measured baseline before any spend increases.' },
    secure:{ name:'Security & Compliance Programme', lead:'Test the real attack surface, engineer the fixes, then prove the controls hold under audit.',
         team:'Offensive engineer · Security architect · Compliance lead · Detection engineer',
         stack:['Threat model','Penetration test','Zero Trust','Policy as Code','SIEM','Secrets Vault'],
         first:'A ranked findings report with working proof of concept inside three weeks.' }
  };

  /* ---------------- ROYA KNOWLEDGE BASE ---------------- */
  const brain = [
    { id:'services', k:['service','services','offer','do you do','capabilit','what can you','help with','solutions','everything'],
      t:'RoyalTech runs twenty services under one accountable contract, in five families:',
      l:['<b>Build &amp; Launch</b> — websites, custom software, mobile apps, e-commerce','<b>Product &amp; SaaS</b> — SaaS engineering, UX/UI design, QA, integration platforms','<b>Intelligence</b> — AI engines, data &amp; BI, intelligent automation, emerging tech','<b>Enterprise Systems</b> — ERP, CRM, digitalisation, cloud &amp; platform','<b>Grow, Assure &amp; Operate</b> — digital marketing, cybersecurity, 24/7 managed IT, consulting &amp; dedicated teams'],
      f:'Which one is closest to your problem? I can go deep on any of them.',
      a:[['Explore all services','#capabilities'],['Design my solution','#architect']] },

    { id:'web', k:['website','web site','webpage','web design','landing page','cms','wordpress','redesign','homepage'],
      t:'Website design and development is our most requested service:',
      l:['Corporate and brand websites, portals and web platforms','Multilingual builds — English, Norwegian, Sinhala, Tamil','Headless CMS so your team edits without developers','Core Web Vitals treated as a build gate, not a report','WCAG 2.2 AA accessibility verified with assistive tech','Technical SEO structured from the first commit'],
      f:'Typical result: sub-second median load and a Lighthouse score above 98.',
      a:[['Website service','#capabilities'],['Start a website project','#contact']] },

    { id:'ai', k:['ai','artificial','llm','agent','chatbot','gpt','claude','machine learning','ml','rag','ai engine','copilot','automation of support'],
      t:'The AI engine is our flagship practice. ROYA is our own agent platform:',
      l:['Grounded on <b>your</b> documents and data, not general internet knowledge','Tool calling into CRM, ERP, ticketing and calendars','Guardrails: PII redaction, policy enforcement, refusals','Evaluation harness with golden datasets gating every release','Regional hosting, zero-retention routing, on-premise option','Every answer traceable to its source for audit'],
      f:'Typical result: a production engine in about six weeks, deflecting 93% of tier-one requests.',
      a:[['Open the AI Studio','#ai'],['Discuss an AI engine','#contact']] },

    { id:'saas', k:['saas','software as a service','multi-tenant','multitenant','subscription','product','platform product','billing'],
      t:'SaaS product engineering — the whole product, not just the app:',
      l:['Multi-tenant architecture and data isolation','Subscription billing, plans and entitlements','Self-serve onboarding and trial flows','Usage metering and in-product analytics','Admin consoles and customer back-office','White-label and reseller capability'],
      f:'We decide tenancy before the first table and instrument usage from day one — the two things that are painful to retrofit.',
      a:[['SaaS service','#capabilities'],['Talk about a product','#contact']] },

    { id:'erp', k:['erp','odoo','sap','dynamics','netsuite','inventory','procurement','finance system','manufacturing','stock'],
      t:'ERP design and implementation, custom or packaged:',
      l:['Custom ERP build where packaged software genuinely does not fit','Odoo, Dynamics 365 and ERPNext implementation','Finance, inventory, procurement and manufacturing modules','Data migration from legacy systems and spreadsheets','Phased rollout — never big-bang','Hypercare support through the first financial close'],
      f:'ERP projects fail on process, not technology. We map how you actually operate before configuring anything.',
      a:[['ERP service','#capabilities'],['Discuss ERP','#contact']] },

    { id:'digital', k:['digitalis','digitaliz','digital transformation','transformation','paperless','paper','spreadsheet','modernis','moderniz','manual process'],
      t:'Digital transformation and digitalisation:',
      l:['Digital maturity assessment and a sequenced roadmap','Paper and spreadsheet process digitisation','Operating model and workflow redesign','Legacy system replacement planning','Change management and staff enablement','Benefits tracked against the original baseline'],
      f:'We measure a baseline before anything changes, so the value is provable rather than asserted.',
      a:[['Digitalisation service','#capabilities'],['Book an assessment','#contact']] },

    { id:'marketing', k:['marketing','seo','ads','google ads','ppc','social media','campaign','leads','traffic','ranking','growth','advertis'],
      t:'Digital marketing and growth, run like engineering:',
      l:['SEO — technical, content and local','Paid search, paid social and retargeting','Content strategy, copywriting and production','Email and marketing automation','Conversion optimisation and analytics','Reporting you can read without a translator'],
      f:'We set up attribution before spend starts, and judge channels on pipeline rather than impressions. If something is not working we will tell you to stop paying for it.',
      a:[['Marketing service','#capabilities'],['Talk about growth','#contact']] },

    { id:'security', k:['security','secure','pentest','pen test','hack','breach','soc','nis2','iso','threat','vulnerab','ciso','cyber'],
      t:'Cybersecurity runs as an engineering discipline here:',
      l:['Penetration testing across web, mobile, API, cloud and network','Secure code review and threat modelling','Identity, access and zero-trust architecture','Security monitoring, detection and response','GDPR, UK GDPR, NIS2 and DORA readiness','ISO 27001 and SOC 2 preparation'],
      f:'Findings arrive with a working proof of concept, and every one is retested after remediation — we verify the fix.',
      a:[['Security service','#capabilities'],['Request a test','#contact']] },

    { id:'privacy', k:['gdpr','privacy','data protection','residency','where is data','personal data','datatilsynet','compliance','eu ai act','dora','regulat'],
      t:'Compliance is treated as an architectural constraint:',
      l:['Processing in the region you require — EU/Norway or UK','Residency enforced at infrastructure level, not policy alone','GDPR and UK GDPR programmes, DPIAs, records of processing','EU AI Act classification, model cards and risk registers','NIS2 and DORA gap analysis with remediation','Audit evidence generated continuously, not annually'],
      f:'For AI workloads we route to regional inference with zero data retention. On-premise is available for the most sensitive workloads.',
      a:[['Compliance detail','#capabilities'],['Talk to our team','#contact']] },

    { id:'where', k:['where','location','country','countries','office','based','norway','uk','united kingdom','britain','london','oslo','sri lanka','colombo','offshore','onshore'],
      t:'We operate across three countries:',
      l:['<b>Norway — Oslo</b>: headquarters, Nordic delivery, Norwegian-language service','<b>United Kingdom — London</b>: client services, consulting and compliance','<b>Sri Lanka — Colombo</b>: our largest engineering centre and 24/7 support hub','Blended teams across all three give genuine round-the-clock coverage','Service in English, Norwegian, Sinhala and Tamil'],
      f:'Most engagements are delivered by a team spanning these locations — that is how we cover 24/7 without dropping seniority.',
      a:[['See our presence','#presence'],['Talk to a local team','#contact']] },

    { id:'time', k:['how long','timeline','deadline','when','fast','quick','duration','weeks','speed','urgent'],
      t:'Typical timelines, measured on real engagements:',
      l:['<b>Signal call</b> — within two working days','<b>Discovery sprint</b> — one to two weeks, ends with a scoped plan','<b>Platform foundations</b> — live within 48 hours of kickoff','<b>First production AI engine</b> — around six weeks','<b>Full product launch</b> — typically three to five months'],
      f:'If your deadline is genuinely impossible we will say so on the first call rather than after the invoice.',
      a:[['See our process','#process'],['Start now','#contact']] },

    { id:'work', k:['case','portfolio','client','example','proof','reference','worked with','who do you','result'],
      t:'Selected engagements, with numbers measured after launch:',
      l:['<b>Nordisk Forsikring</b> (Norway) — 93% AI deflection, handling time down 11 minutes','<b>Meridian Freight</b> (UK) — SaaS from idea to revenue in six months','<b>Ceylon Tea Exports</b> (Sri Lanka) — custom ERP, manual handling down 72%','<b>Thames Care Trust</b> (UK) — 11 sites digitised, referral time down 64%','<b>TerraVolt Grid</b> (Norway) — 2,400 charge points, 99.99% uptime'],
      f:'Every number is measured against a baseline agreed before we started.',
      a:[['See the work','#work'],['Ask for references','#contact']] },

    { id:'contact', k:['contact','call','meeting','talk','email','reach','speak','book','demo','get started','start','quote','proposal'],
      t:'The fastest route in:',
      l:['Email <b>info@royaltech.no</b> — answered within one working day','Use the brief below and you get a named engineer, not a queue','NDA signed before the first call if you need it','The first call is 45 minutes with a senior engineer, free'],
      f:'Tell me roughly what you are building and I can pre-fill the brief for you.',
      a:[['Open the brief','#contact'],['Design my solution','#architect']] },

    { id:'team', k:['team','who are you','about','company','people','engineers','history','staff','dedicated team','augmentation','hire'],
      t:'RoyalTech is an engineering group operating across Norway, the UK and Sri Lanka:',
      l:['Senior-led delivery teams — no pyramid staffing','Oslo headquarters, London client services, Colombo engineering centre','Follow-the-sun coverage across three time zones','Dedicated teams that work as an extension of yours','Vendor-neutral: we take no reseller margin on software'],
      f:'You always work with the engineers who write the code, not an account layer in front of them.',
      a:[['Our presence','#presence'],['Build a dedicated team','#contact']] },

    { id:'cloud', k:['cloud','azure','aws','kubernetes','devops','infrastructure','migration','hosting','sre','uptime','server'],
      t:'Cloud and platform engineering is the paved road that makes everything else fast:',
      l:['Landing zones on Azure, AWS and GCP','Cloud migration and re-platforming','Kubernetes platforms with golden-path templates','CI/CD with progressive delivery and automatic rollback','Observability: metrics, logs, traces and service levels','FinOps — average client cloud spend down 38%'],
      f:'Royal Core, our delivery baseline, is provisioned in under 48 hours.',
      a:[['The platform','#platform'],['Cloud service','#capabilities']] },

    { id:'support', k:['support','sla','maintenance','managed','on call','24/7','uptime guarantee','monitoring','operate','helpdesk','service desk'],
      t:'We carry the pager, contractually:',
      l:['24/7/365 monitoring with a 15-minute P1 acknowledgement','Named engineers who know your system','Measured mean time to recovery of 12 minutes','Service desk in English, Norwegian, Sinhala and Tamil','Monthly service review with real metrics','Service credits when we miss an agreed level'],
      f:'Round-the-clock coverage is real, not a rota fiction — it is genuinely staffed across our three time zones.',
      a:[['Managed IT service','#capabilities'],['Talk about support','#contact']] },

    { id:'guarantee', k:['guarantee','risk','what if','fail','refund','warranty','miss','late','contract','terms'],
      t:'How we take risk off your side of the table:',
      l:['If we miss an agreed milestone on our side, you do not pay for that sprint','You own the code and the IP from the first commit','Scale a squad up or down with notice','Exit plan documented before we start, not after you ask','Vendor-neutral — no reseller margin on anything we recommend'],
      f:'It is in the contract rather than offered as goodwill.',
      a:[['How we work','#engage'],['Ask about terms','#contact']] },

    { id:'tech', k:['stack','technology','tech','framework','language','react','node','rust','python','typescript','what do you use','.net','java'],
      t:'We are deliberately opinionated but not dogmatic:',
      l:['<b>Frontend</b> — TypeScript, React, Next.js, Astro, design tokens','<b>Backend</b> — Node, Go, Rust, .NET, Java, Python','<b>Mobile</b> — Swift, Kotlin, React Native, Flutter','<b>Data</b> — PostgreSQL, Databricks, Snowflake, dbt, Kafka','<b>AI</b> — Claude, Azure OpenAI, pgvector, LangGraph','<b>Infra</b> — Kubernetes, Terraform, ArgoCD, Cloudflare'],
      f:'We pick the boring, well-supported option unless there is a measured reason not to.',
      a:[['Explore the platform','#platform']] },

    { id:'price', k:['price','pricing','cost','budget','how much','rate','expensive','fee','cheap'],
      t:'We do not publish rates, because an honest number needs to follow an honest scope.',
      l:['The first call is free — 45 minutes with a senior engineer','A discovery sprint produces a scoped, fixed proposal','You get the architecture and plan whether or not you continue with us','No reseller margin on any software we recommend','Change requests are agreed before work starts, never after'],
      f:'Tell me what you are trying to build and I will point you at the right starting shape.',
      a:[['How we work','#engage'],['Book the first call','#contact']] }
  ];

  const fallback = {
    t:'I can help with that — here is what I can speak to directly:',
    l:['Any of our twenty services and which fits your problem','Where we operate: Norway, the UK and Sri Lanka','Security, GDPR, data residency and compliance','Typical timelines and how an engagement runs','Case studies with measured outcomes','Booking a call with a senior engineer'],
    f:'Ask me anything specific, or let me route you to a human — usually within one working day.',
    a:[['Design my solution','#architect'],['Talk to a human','#contact']]
  };

  const greet = {
    t:'I am <b>ROYA</b>, RoyalTech\'s assistant. I know our twenty services, where we deliver, our security posture and how an engagement runs.',
    f:'What are you trying to build?',
    a:[['What do you do?','q:services'],['Can you build a website?','q:web'],['Tell me about AI','q:ai']]
  };

  return { caps, work, proc, nodes, hubs, voices, plans, posts, faq, logos, archQ, archMap, brain, fallback, greet, ic };
})();
