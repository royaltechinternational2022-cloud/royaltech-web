/* ============================================================
   RoyalTech — Content model
   All site copy + the ROYA knowledge base live here.
   Edit this file to change the site; no markup changes needed.
   ============================================================ */
window.RT = (function () {
  'use strict';

  const ic = {
    ai:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
    software:'<path d="M8 6l-5 6 5 6M16 6l5 6-5 6M13.5 4l-3 16"/>',
    cloud:'<path d="M17.5 19a4.5 4.5 0 0 0 .3-9A6.5 6.5 0 0 0 5.4 11 3.5 3.5 0 0 0 6 18h11.5z"/>',
    data:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    security:'<path d="M12 3l7.5 3v6c0 4.6-3.1 8.3-7.5 9.5C7.6 20.3 4.5 16.6 4.5 12V6L12 3z"/><path d="M9.2 12l2 2 3.6-3.8"/>',
    product:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
    commerce:'<path d="M3 4h2l2.6 11.4a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    automation:'<path d="M12 8V4M12 20v-4"/><rect x="8" y="8" width="8" height="8" rx="2"/><path d="M4 12h4M16 12h4M6 6l2 2M18 18l-2-2M18 6l-2 2M6 18l2-2"/>',
    managed:'<path d="M4 17V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8"/><path d="M2 17h20M9 21h6M12 17v4"/><path d="M8 11h4"/>',
    compliance:'<path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M9.5 9h5M9.5 13h5M9.5 17h3"/>',
    advisory:'<circle cx="12" cy="8" r="3.4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/><path d="M19 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/>',
    emerging:'<path d="M12 2l2.4 6.2L21 9.4l-4.8 4.3 1.4 6.3L12 16.8 6.4 20l1.4-6.3L3 9.4l6.6-1.2z"/>'
  };

  /* ---------------- CAPABILITIES ---------------- */
  const caps = [
    { id:'ai', icon:ic.ai, tag:'Flagship practice', name:'AI & Applied Intelligence',
      short:'Agents, RAG, forecasting, vision — governed and production-grade.',
      lead:'We move AI out of the demo and into the P&L. Every system ships with retrieval grounding, evaluation harnesses, guardrails and an audit trail your risk team can actually sign off on.',
      deliver:['LLM agents with tool access to your real systems','Retrieval-augmented search over private knowledge','Document intelligence: invoices, contracts, claims','Forecasting, anomaly detection, demand planning','Computer vision for inspection and quality control','Voice agents for inbound and outbound telephony'],
      how:['Model-agnostic gateway — swap providers without a rewrite','EU-hosted inference with zero-retention routing','Golden-dataset evals gate every deployment','PII redaction and policy guardrails at the edge','Full trace: prompt, context, tool call, answer','Human-in-the-loop approval for high-risk actions'],
      kpis:[['6 wks','to first production agent'],['93%','tier-1 deflection'],['100%','answers traceable']],
      stack:['Claude','Azure OpenAI','LangGraph','pgvector','Weaviate','Ray','ONNX','Triton','LangFuse'] },

    { id:'software', icon:ic.software, tag:'Core practice', name:'Software Engineering',
      short:'Web, mobile and platform engineering built to last a decade.',
      lead:'Product teams that own outcomes, not tickets. We build systems with tests, docs, observability and a migration path — the boring parts that decide whether software survives its third year.',
      deliver:['Web applications and customer portals','Native and cross-platform mobile apps','API platforms, gateways and developer portals','Legacy modernisation and strangler-fig migration','Real-time systems: streaming, sockets, sync','Performance engineering and Core Web Vitals'],
      how:['Typed end to end — TypeScript, Rust, Go, Kotlin','Trunk-based delivery with preview environments','Contract tests and consumer-driven API versioning','Accessibility to WCAG 2.2 AA as a build gate','Architecture decision records, always current','You own the repo, the keys and the roadmap'],
      kpis:[['<200ms','p95 API latency'],['98+','Lighthouse median'],['0','handover surprises']],
      stack:['TypeScript','React','Next.js','Node','Rust','Go','.NET','Kotlin','Swift','GraphQL','Postgres'] },

    { id:'cloud', icon:ic.cloud, tag:'Core practice', name:'Cloud & Platform Engineering',
      short:'Infrastructure that scales down as gracefully as it scales up.',
      lead:'We build the paved road: infrastructure as code, policy as code, and a golden path that lets your engineers ship on day one without filing a ticket.',
      deliver:['Cloud landing zones on Azure, AWS and GCP','Kubernetes platforms and internal developer portals','CI/CD with progressive delivery and rollback','Observability: metrics, logs, traces, SLOs','FinOps — cost visibility and rightsizing','Disaster recovery and multi-region failover'],
      how:['Terraform and Bicep, reviewed like application code','Policy gates with OPA before anything reaches prod','Immutable images and reproducible builds','Error budgets that inform roadmap decisions','Runbooks written before launch, not after incidents','Cost per feature reported monthly'],
      kpis:[['99.98%','measured uptime'],['-38%','average cloud spend'],['12 min','mean time to recovery']],
      stack:['Azure','AWS','Kubernetes','Terraform','ArgoCD','Grafana','OpenTelemetry','Cloudflare'] },

    { id:'data', icon:ic.data, tag:'Core practice', name:'Data & Analytics',
      short:'From scattered spreadsheets to a trusted, governed data product.',
      lead:'Decisions are only as good as the numbers behind them. We build lakehouses, pipelines and semantic layers where every metric has one definition and one owner.',
      deliver:['Lakehouse and warehouse architecture','Ingestion pipelines: batch, CDC and streaming','Semantic layer and metric governance','Executive dashboards and self-serve BI','Reverse ETL back into operational tools','ML feature stores and MLOps pipelines'],
      how:['Contract-tested pipelines with data quality gates','Lineage from source system to boardroom slide','dbt models reviewed in pull requests','Row-level security aligned to your org chart','Freshness and volume SLAs with alerting','Documentation generated, never stale'],
      kpis:[['1 hr','data freshness SLA'],['4x','faster reporting cycle'],['1','definition per metric']],
      stack:['Databricks','Snowflake','dbt','Kafka','Airflow','DuckDB','Power BI','Metabase'] },

    { id:'security', icon:ic.security, tag:'Assurance', name:'Cybersecurity',
      short:'Offensive testing, defensive engineering and 24/7 monitoring.',
      lead:'We attack your systems before someone else does, then engineer the fixes and watch the perimeter. Security as an engineering discipline, not a PDF.',
      deliver:['Penetration testing: web, mobile, API, cloud, network','Red team and social engineering exercises','Secure code review and threat modelling','Identity and access architecture, zero trust','SOC monitoring, detection engineering, response','Incident response retainer with 1-hour SLA'],
      how:['Findings delivered with working proof of concept','Remediation pairing with your engineers','Attack surface monitored continuously','Detections written as code and version controlled','Tabletop exercises with your leadership team','Retest included — we verify the fix'],
      kpis:[['<1 hr','critical incident response'],['24/7','monitored coverage'],['100%','findings retested']],
      stack:['Burp','Metasploit','Semgrep','Wiz','CrowdStrike','Sentinel','Vault','Snyk'] },

    { id:'product', icon:ic.product, tag:'Design', name:'Product & Experience Design',
      short:'Research, interface design and design systems that engineers love.',
      lead:'Beautiful is table stakes. We design for comprehension, speed and accessibility — then ship the design system as real, tested code so the vision survives contact with production.',
      deliver:['Discovery research and jobs-to-be-done mapping','Service design and journey orchestration','UI design for web, mobile and complex tooling','Design systems shipped as component libraries','Brand identity, motion and 3D direction','Usability testing and accessibility audits'],
      how:['Design tokens as the single source of truth','Figma and code kept in lockstep','Prototypes tested with real users, not stakeholders','WCAG 2.2 AA verified with assistive tech','Motion specs handed off as timing curves','Content design treated as part of the interface'],
      kpis:[['+42%','median conversion lift'],['AA','accessibility standard'],['1 system','across all products']],
      stack:['Figma','Storybook','Radix','Framer Motion','Three.js','Lottie','Tokens Studio'] },

    { id:'commerce', icon:ic.commerce, tag:'Growth', name:'Digital Commerce',
      short:'Headless storefronts engineered for conversion and scale.',
      lead:'Commerce is a performance sport. We build composable storefronts where every hundred milliseconds and every checkout step is measured, tested and improved.',
      deliver:['Headless storefronts and composable commerce','B2B portals with contract pricing and quoting','PIM, OMS and ERP integration','Payments, subscriptions and Nordic checkout flows','Marketplace and multi-vendor platforms','Conversion rate optimisation programmes'],
      how:['Edge-rendered catalogue pages, sub-second','Structured experimentation with statistical rigour','Inventory truth synced across every channel','Vipps, Klarna, Stripe and Adyen integrated natively','Search tuned on real query logs','Peak-season load tested before peak season'],
      kpis:[['+61%','revenue per session'],['0.9s','median LCP'],['Black Friday','load tested']],
      stack:['Shopify','commercetools','Medusa','Stripe','Vipps','Algolia','Contentful'] },

    { id:'automation', icon:ic.automation, tag:'Efficiency', name:'Automation & Integration',
      short:'Connect everything. Then delete the manual work.',
      lead:'Most enterprise waste hides between systems. We map the real process, integrate the systems properly, and automate the handoffs no one wants to own.',
      deliver:['System integration: ERP, CRM, HR, finance','Event-driven architecture and message brokers','Robotic process automation for legacy interfaces','Workflow orchestration and approval routing','Document and invoice processing at scale','Master data management and deduplication'],
      how:['Process mined from real logs before automating','Idempotent, replayable integrations','Dead-letter queues with human triage','Every automation monitored with business KPIs','Compensating transactions for safe rollback','Change impact simulated before release'],
      kpis:[['21k hrs','returned per year'],['-72%','manual handling'],['99.9%','integration success']],
      stack:['Kafka','Azure Service Bus','Temporal','n8n','Camunda','Power Automate','SAP','Dynamics'] },

    { id:'managed', icon:ic.managed, tag:'Operate', name:'Managed Services · 24/7',
      short:'We keep it running, and we carry the pager.',
      lead:'Building is the easy half. Our SRE, NOC and SOC teams run your platform around the clock against contractual SLAs — with a named engineer who knows your system.',
      deliver:['24/7 monitoring, alerting and on-call response','Application and infrastructure managed services','Patch, vulnerability and dependency management','Backup, restore drills and DR verification','Capacity planning and performance tuning','Service desk with Norwegian and English support'],
      how:['SLA-backed with credits when we miss','Named engineers, no anonymous ticket queues','Monthly service reviews with real metrics','Runbooks and postmortems shared openly','Continuous improvement backlog you can prioritise','Exit plan documented from day one'],
      kpis:[['24/7/365','coverage'],['12 min','MTTR'],['<15 min','P1 acknowledgement']],
      stack:['PagerDuty','Grafana','Datadog','Sentinel','Ansible','Renovate','StatusPage'] },

    { id:'compliance', icon:ic.compliance, tag:'Assurance', name:'Compliance & Trust',
      short:'GDPR, EU AI Act, NIS2, DORA and ISO 27001 — engineered in.',
      lead:'Regulation is a design constraint, not a document. We translate legal requirements into architecture, controls and evidence that survives an actual audit.',
      deliver:['GDPR programmes, DPIAs and records of processing','EU AI Act readiness and system classification','NIS2 and DORA gap analysis and remediation','ISO 27001 and SOC 2 readiness support','Vendor and sub-processor risk assessment','Board-level reporting and audit evidence packs'],
      how:['Controls implemented in code where possible','Evidence collected automatically, not annually','Data residency enforced at infrastructure level','Retention and deletion actually executed','Model cards and risk registers for AI systems','Plain-language documentation for non-engineers'],
      kpis:[['EU-only','data residency option'],['Audit-ready','evidence pipeline'],['0','findings on re-audit']],
      stack:['OneTrust','Vanta','OPA','Azure Policy','Terraform Sentinel'] },

    { id:'advisory', icon:ic.advisory, tag:'Leadership', name:'Fractional CTO & Advisory',
      short:'Senior technology leadership, without the permanent headcount.',
      lead:'For founders, boards and investors who need an experienced technologist in the room. We give you the honest read — including when the answer is do not build it.',
      deliver:['Fractional CTO and interim engineering leadership','Technical due diligence for M&A and investment','Architecture review and modernisation roadmaps','Build-versus-buy and vendor selection','Engineering org design and hiring support','Cost, risk and technical debt assessment'],
      how:['Written findings, ranked by business impact','Cost of inaction quantified in kroner','Vendor-neutral — we sell no licences','Roadmaps sequenced by risk and dependency','Board-ready narratives, engineer-ready detail','Available weekly or on retainer'],
      kpis:[['48 hrs','to first assessment'],['Neutral','no reseller margins'],['Board','ready reporting']],
      stack:['Architecture','Due diligence','TOGAF','Wardley mapping','Cost modelling'] },

    { id:'emerging', icon:ic.emerging, tag:'R&D', name:'Emerging Tech Lab',
      short:'IoT, edge, spatial and applied research with a business case.',
      lead:'Our lab prototypes what is coming next — and tells you honestly whether it is ready. Time-boxed, budget-capped, with a go or no-go decision at the end.',
      deliver:['Industrial IoT and edge computing deployments','Digital twins and simulation environments','AR, VR and spatial interfaces for training','Real-time telemetry for maritime and energy','Blockchain for provenance and settlement','Innovation sprints and technology scouting'],
      how:['Fixed-budget spikes with a written verdict','Hypotheses defined before code is written','Prototypes measured against production criteria','Kill criteria agreed up front','IP assigned to you, entirely','Findings published internally for your team'],
      kpis:[['4 wks','per innovation spike'],['Go / no-go','always delivered'],['100%','IP transferred']],
      stack:['Rust','MQTT','Azure IoT','Unity','WebGPU','Three.js','ROS'] }
  ];

  /* ---------------- WORK ---------------- */
  const work = [
    { id:'nordisk', tag:'AI · Support', cat:'ai', year:'2025', title:'Nordisk Forsikring',
      desc:'A governed AI service agent handling first-line claims and policy questions across three Nordic languages, wired into a 22-year-old core system.',
      kpis:[['93%','deflection rate'],['-11 min','handling time'],['4.8/5','customer CSAT']], hue:262 },
    { id:'havfront', tag:'Platform · IoT', cat:'cloud', year:'2025', title:'Havfront Maritime',
      desc:'Real-time vessel telemetry from 140 ships streamed to an edge-tolerant lakehouse, with predictive maintenance alerts that reach engineers before failure.',
      kpis:[['140','connected vessels'],['-31%','unplanned downtime'],['1.2s','telemetry lag']], hue:190 },
    { id:'boreal', tag:'Commerce', cat:'commerce', year:'2024', title:'Boreal Living',
      desc:'Replatformed a Nordic furniture retailer onto a headless composable stack with edge rendering and a rebuilt checkout.',
      kpis:[['+61%','revenue / session'],['0.9s','median LCP'],['+38%','mobile CVR']], hue:38 },
    { id:'helsedata', tag:'Data · Health', cat:'data', year:'2025', title:'Helsedata Norge',
      desc:'A privacy-preserving analytics platform for regional health trusts — pseudonymised at ingest, fully auditable, and approved by the data protection officer on the first review.',
      kpis:[['9','health trusts'],['1 hr','data freshness'],['0','privacy findings']], hue:150 },
    { id:'fjordbank', tag:'Security · Finance', cat:'security', year:'2024', title:'Fjordbank',
      desc:'Red team engagement followed by a twelve-month secure engineering programme covering identity, supply chain and detection.',
      kpis:[['-84%','exploitable surface'],['DORA','compliant'],['<1 hr','P1 response']], hue:0 },
    { id:'terravolt', tag:'Software · Energy', cat:'software', year:'2025', title:'TerraVolt Grid',
      desc:'A load-balancing platform for 2,400 EV charge points with dynamic pricing, settlement and a driver app used daily across Scandinavia.',
      kpis:[['2,400','charge points'],['+27%','grid utilisation'],['99.99%','uptime']], hue:220 }
  ];

  /* ---------------- PROCESS ---------------- */
  const proc = [
    { wk:'Week 0 · free', t:'Signal call', d:'Forty-five minutes with a senior engineer, not a salesperson. We pressure-test the problem, tell you if we are the wrong partner, and outline the shape of a solution.', out:['Problem statement','Honest fit assessment','Indicative range'] },
    { wk:'Week 1–2 · paid, credited', t:'Discovery sprint', d:'We go deep: stakeholders, systems, constraints and data. You leave with an architecture, a delivery plan and a fixed price — whether or not you continue with us.', out:['Solution architecture','Fixed-price plan','Risk register','Working prototype'] },
    { wk:'Week 3', t:'Foundations', d:'Royal Core lands on day one: environments, pipelines, observability, security baseline and design system. Your team can ship before the first sprint review.', out:['Cloud landing zone','CI/CD pipeline','Design system','Security baseline'] },
    { wk:'Week 4–N', t:'Build in the open', d:'Two-week sprints with a live environment you can use from the first one. Weekly demos, a shared board, and a burn-up chart you can read without us.', out:['Working software fortnightly','Live demos','Shared roadmap','Sprint reports'] },
    { wk:'Launch', t:'Hardening & launch', d:'Load testing, penetration testing, accessibility audit, disaster recovery drill and a documented runbook. We launch when the evidence says we are ready.', out:['Pen test report','Load test results','WCAG audit','Runbooks'] },
    { wk:'Ongoing', t:'Operate & evolve', d:'We carry the pager against an SLA, review the service monthly with real numbers, and keep a prioritised improvement backlog that you control.', out:['24/7 on-call','Monthly service review','Improvement backlog','Exit plan'] }
  ];

  /* ---------------- STACK ORBIT ---------------- */
  const nodes = [
    { n:'AI Gateway', r:1, a:-90, t:'AI Gateway', p:'A single model-agnostic entry point for every AI call in your organisation — routing, caching, budget control and full request tracing.', l:['Swap providers with a config change','Per-team budgets and rate limits','Every prompt and response logged'] },
    { n:'Kubernetes', r:1, a:-30, t:'Container Platform', p:'A managed Kubernetes foundation with golden-path templates, so teams deploy services without becoming infrastructure experts.', l:['Namespace per team, isolated','Autoscaling and spot-aware scheduling','Progressive delivery with automatic rollback'] },
    { n:'Data Lakehouse', r:1, a:30, t:'Data Lakehouse', p:'One governed home for operational and analytical data, with lineage from source system to executive dashboard.', l:['Batch, CDC and streaming ingestion','Quality gates before publication','Row-level security by org chart'] },
    { n:'Zero Trust', r:1, a:90, t:'Zero Trust Identity', p:'Identity-aware access to every service. No flat networks, no shared credentials, no standing admin rights.', l:['Short-lived credentials only','Just-in-time privileged access','Device posture enforced'] },
    { n:'Observability', r:1, a:150, t:'Observability', p:'Metrics, logs and traces correlated by default, with SLOs and error budgets that inform the roadmap.', l:['OpenTelemetry everywhere','SLO-based alerting, not noise','Traces linked to deploys'] },
    { n:'Design System', r:1, a:210, t:'Design System', p:'Tokens, components and patterns shipped as tested code — one accessible interface language across every product.', l:['WCAG 2.2 AA verified','Themeable via design tokens','Storybook as living documentation'] },
    { n:'Edge CDN', r:.62, a:-60, t:'Edge Delivery', p:'Rendering and caching at the edge so pages arrive fast anywhere, with bot protection and WAF in the same layer.', l:['Sub-second global TTFB','WAF and bot mitigation','Image and asset optimisation'] },
    { n:'Policy as Code', r:.62, a:60, t:'Policy as Code', p:'Compliance expressed as executable policy, checked in CI and enforced at admission time.', l:['OPA gates in every pipeline','Drift detected within minutes','Audit evidence generated automatically'] },
    { n:'Secrets Vault', r:.62, a:180, t:'Secrets & Keys', p:'Centralised secret management with dynamic credentials and automatic rotation.', l:['No secrets in repositories','Dynamic database credentials','Full access audit trail'] },
    { n:'Eval Harness', r:.62, a:300, t:'AI Evaluation', p:'Golden datasets, regression suites and drift monitors that decide whether an AI change is allowed to ship.', l:['Quality gates block bad releases','Drift alerts on live traffic','Human review queue for edge cases'] }
  ];

  /* ---------------- HUBS ---------------- */
  const hubs = [
    { n:'Oslo',       c:'Norway · Headquarters',    lat:59.91, lng:10.75, main:true },
    { n:'Bergen',     c:'Norway · Engineering',     lat:60.39, lng:5.32 },
    { n:'Stockholm',  c:'Sweden · Delivery',        lat:59.33, lng:18.07 },
    { n:'London',     c:'UK · Client services',     lat:51.51, lng:-0.13 },
    { n:'Amsterdam',  c:'Netherlands · Cloud',      lat:52.37, lng:4.90 },
    { n:'Dubai',      c:'UAE · Middle East desk',   lat:25.20, lng:55.27 },
    { n:'Bengaluru',  c:'India · Follow-the-sun',   lat:12.97, lng:77.59 },
    { n:'Singapore',  c:'APAC · Support',           lat:1.35,  lng:103.82 },
    { n:'New York',   c:'USA · Americas desk',      lat:40.71, lng:-74.01 }
  ];

  /* ---------------- VOICES ---------------- */
  const voices = [
    { q:'They were the only partner who told us not to build half of what we asked for. That advice alone paid for the engagement twice over.', n:'Marit Solheim', r:'Chief Digital Officer, Nordisk Forsikring' },
    { q:'Our AI agent went from slide deck to handling real customer claims in six weeks. Six. And every answer is traceable back to a source document.', n:'Anders Lie', r:'Head of Operations, Fjordbank' },
    { q:'The platform they handed over is the cleanest codebase our team has ever inherited. Documentation that was actually true on day one.', n:'Priya Raghavan', r:'VP Engineering, TerraVolt Grid' },
    { q:'They found things in our infrastructure that two previous audits missed, then stayed and fixed them with our own engineers.', n:'Tom Berg', r:'CISO, Havfront Maritime' }
  ];

  /* ---------------- PLANS ---------------- */
  const plans = [
    { n:'Discovery Sprint', for:'Test the problem before committing budget.', p:'85 000', u:'NOK · 2 weeks · credited against delivery',
      f:['Senior architect and designer','Stakeholder and systems review','Solution architecture document','Fixed-price delivery plan','Working prototype','Risk register'], cta:'Book discovery' },
    { n:'Product Squad', for:'A full delivery team that owns an outcome.', p:'from 340 000', u:'NOK / month · 4–6 specialists', feat:true,
      f:['Product engineer, designer, architect','Two-week sprints, live demos','Royal Core platform included','24/7 on-call from launch','Weekly roadmap access','Scale up or down monthly'], cta:'Assemble a squad' },
    { n:'Managed Platform', for:'We run and evolve what is already live.', p:'from 48 000', u:'NOK / month · SLA-backed',
      f:['24/7 monitoring and response','Named engineers on your account','Patch and vulnerability management','Monthly service review','Improvement backlog you prioritise','Service credits if we miss'], cta:'Get an SLA' },
    { n:'Advisory Retainer', for:'Senior judgement on tap for boards and founders.', p:'from 32 000', u:'NOK / month · fractional CTO',
      f:['Weekly leadership sessions','Architecture and vendor review','Technical due diligence','Hiring and org design support','Board-ready reporting','Vendor-neutral, no reseller margin'], cta:'Talk to a CTO' }
  ];

  /* ---------------- POSTS ---------------- */
  const posts = [
    { c:'AI Engineering', d:'12 min', t:'Why your RAG pipeline is lying to you', x:'Retrieval quality, not model choice, decides whether an enterprise assistant is trusted. A field guide to chunking, reranking and the evaluations that catch drift before your users do.' },
    { c:'Platform', d:'9 min', t:'The 48-hour landing zone', x:'How we provision a production-ready cloud foundation — network, identity, pipelines, observability and policy — in two days instead of two quarters.' },
    { c:'Regulation', d:'14 min', t:'The EU AI Act, for engineers', x:'A practical translation of the regulation into architecture decisions: classification, documentation, human oversight and what actually has to be in your repository.' }
  ];

  /* ---------------- FAQ ---------------- */
  const faq = [
    ['How quickly can you start?','Signal calls are usually available within two working days. A discovery sprint can start within one to two weeks, and a full squad typically mobilises within three to four weeks depending on the specialisms required.'],
    ['Who owns the code and the intellectual property?','You do — completely, from the first commit. Work happens in your repositories where possible, and every engagement includes a documented exit plan so you are never dependent on us to keep operating.'],
    ['Do you work with our existing in-house team?','That is our preferred mode. We embed alongside your engineers, pair on the work and deliberately transfer knowledge. A good outcome is your team being able to extend the system without calling us.'],
    ['Where is our data processed and stored?','By default in EU and Norwegian regions, with data residency enforced at the infrastructure layer rather than by policy alone. For AI workloads we use EU-hosted inference with zero-retention routing, and on-premise options exist for regulated data.'],
    ['How do you price work?','Discovery sprints are fixed price. Delivery is either a fixed-price scope agreed after discovery, or a monthly squad rate. Rates are published in the proposal, there is no reseller margin on any software we recommend, and change requests are agreed before work starts.'],
    ['What happens if a milestone slips?','If we miss a milestone we agreed and the cause is on our side, you do not pay for that sprint. It is written into the contract, not offered as goodwill.'],
    ['Can you take over a project someone else started?','Frequently. We begin with a short technical assessment covering code quality, security, architecture and cost, then give you a written recommendation — including the honest option of a rewrite when that is genuinely cheaper.'],
    ['Do you support Norwegian language and public sector requirements?','Yes. We deliver in Norwegian and English, understand Nkom, Datatilsynet and DFØ expectations, and build to WCAG 2.2 AA which is a legal requirement for Norwegian digital services.']
  ];

  const logos = ['Nordisk Forsikring','Havfront Maritime','TerraVolt Grid','Boreal Living','Fjordbank','Helsedata Norge','Arctic Robotics','Nordkraft Energi','Statsbygg Digital','Kvantum Labs'];

  /* ---------------- ARCHITECT ENGINE ---------------- */
  const archQ = [
    { k:'goal', q:'Objective', h:'What are you trying to achieve?', s:'Pick the outcome closest to your situation.',
      o:[ {v:'ai',b:'Put AI to work',d:'Agents, automation, document intelligence'},
          {v:'build',b:'Build a product',d:'New platform, app or customer portal'},
          {v:'modernise',b:'Modernise legacy',d:'Replatform, migrate, reduce risk'},
          {v:'scale',b:'Scale what exists',d:'Performance, reliability, cost'},
          {v:'secure',b:'Secure & comply',d:'Pen test, NIS2, GDPR, EU AI Act'},
          {v:'data',b:'Fix our data',d:'Pipelines, warehouse, reporting'} ] },
    { k:'size', q:'Organisation', h:'How large is the organisation?', s:'This shapes governance, integration depth and team composition.',
      o:[ {v:'startup',b:'Startup',d:'1–30 people'}, {v:'scaleup',b:'Scale-up',d:'30–250 people'},
          {v:'mid',b:'Mid-market',d:'250–2,000 people'}, {v:'ent',b:'Enterprise',d:'2,000+ or public sector'} ] },
    { k:'urgency', q:'Timeline', h:'When does this need to be live?', s:'We will be honest about what fits the window.',
      o:[ {v:'now',b:'Yesterday',d:'Under 6 weeks'}, {v:'quarter',b:'This quarter',d:'6–14 weeks'},
          {v:'half',b:'This half',d:'3–6 months'}, {v:'strategic',b:'Strategic',d:'6 months or more'} ] },
    { k:'risk', q:'Constraints', h:'What must the solution respect?', s:'Select every constraint that applies.', multi:true,
      o:[ {v:'gdpr',b:'GDPR / privacy',d:'Personal data in scope'}, {v:'residency',b:'EU data residency',d:'No data leaves the EU'},
          {v:'legacy',b:'Legacy systems',d:'Must integrate with old stack'}, {v:'uptime',b:'High availability',d:'Downtime is expensive'},
          {v:'audit',b:'Regulated / audited',d:'Finance, health, public sector'}, {v:'none',b:'Few constraints',d:'Greenfield, low risk'} ] }
  ];

  const archMap = {
    ai:{ name:'Applied AI Platform', lead:'A governed agent platform grounded on your own knowledge, wired into the systems your team already uses.',
         team:'AI engineer · Platform engineer · Product designer · Architect',
         stack:['Claude','AI Gateway','pgvector','LangGraph','Eval Harness','OpenTelemetry','Terraform'],
         first:'A working agent answering real questions on your data, in a sandbox, in three weeks.' },
    build:{ name:'Product Delivery Squad', lead:'A cross-functional squad that owns discovery, design, build and launch of a new digital product.',
         team:'Product engineer ×2 · Designer · Architect · QA',
         stack:['TypeScript','Next.js','Postgres','Kubernetes','Design System','Playwright','ArgoCD'],
         first:'A clickable, deployed vertical slice in production infrastructure by week three.' },
    modernise:{ name:'Modernisation Programme', lead:'A strangler-fig migration that delivers value continuously instead of a risky big-bang cutover.',
         team:'Architect · Backend engineers ×2 · SRE · Business analyst',
         stack:['Domain mapping','API gateway','Kafka','Terraform','Contract tests','Feature flags'],
         first:'First domain carved out and serving live traffic within eight weeks.' },
    scale:{ name:'Reliability & Performance Programme', lead:'Find the ceiling, raise it, and make the cost of running the system predictable.',
         team:'SRE ×2 · Performance engineer · FinOps analyst',
         stack:['Kubernetes','OpenTelemetry','Grafana','k6','Edge CDN','Autoscaling','Cost models'],
         first:'A load-tested baseline with the top three bottlenecks quantified in week two.' },
    secure:{ name:'Security & Compliance Programme', lead:'Test the real attack surface, engineer the fixes, then prove the controls hold under audit.',
         team:'Offensive engineer · Security architect · Compliance lead · Detection engineer',
         stack:['Threat model','Pen test','Zero Trust','Policy as Code','SIEM','Secrets Vault'],
         first:'A ranked findings report with working proof of concept inside three weeks.' },
    data:{ name:'Data Platform Build', lead:'One governed lakehouse with trusted metrics, lineage and freshness guarantees.',
         team:'Data architect · Analytics engineers ×2 · Platform engineer',
         stack:['Databricks','dbt','Kafka','Airflow','Semantic layer','Great Expectations'],
         first:'First trusted domain modelled and live on a dashboard in four weeks.' }
  };

  /* ---------------- ROYA KNOWLEDGE BASE ---------------- */
  /* Each entry: keyword weights + a structured answer.
     `api` in main.js can be pointed at a real LLM endpoint; this
     local engine is the offline fallback and the demo brain.      */
  const brain = [
    { id:'services', k:['service','services','offer','do you do','capabilit','what can you','help with','solutions'],
      t:'RoyalTech runs twelve capabilities under one accountable contract:',
      l:['<b>AI &amp; Applied Intelligence</b> — agents, RAG, vision, forecasting','<b>Software Engineering</b> — web, mobile, APIs, platforms','<b>Cloud &amp; Platform</b> — Azure, AWS, Kubernetes, IaC','<b>Data &amp; Analytics</b> — lakehouse, pipelines, BI','<b>Cybersecurity</b> — pen testing, SOC, incident response','<b>Product &amp; Experience Design</b> — research, UI, design systems','<b>Digital Commerce</b>, <b>Automation &amp; Integration</b>, <b>Managed Services 24/7</b>','<b>Compliance &amp; Trust</b>, <b>Fractional CTO</b>, <b>Emerging Tech Lab</b>'],
      f:'Which one is closest to your problem? I can go deep on any of them.',
      a:[['Explore capabilities','#capabilities'],['Design my solution','#architect']] },

    { id:'ai', k:['ai','artificial','llm','agent','chatbot','gpt','claude','machine learning','ml','rag','automation of support','copilot'],
      t:'AI is our flagship practice. ROYA is our enterprise agent platform:',
      l:['Grounded on <b>your</b> documents and data, not general internet knowledge','Tool calling into CRM, ERP, ticketing and calendars','Guardrails: PII redaction, policy enforcement, refusals','Evaluation harness with golden datasets gating every release','EU-hosted inference, zero-retention routing, on-prem option','Every answer traceable to its source for audit'],
      f:'Typical result: a production agent in about six weeks, deflecting 93% of tier-one requests.',
      a:[['Open the AI Studio','#ai'],['Book an AI discovery','#contact']] },

    { id:'price', k:['price','pricing','cost','budget','how much','rate','expensive','quote','nok','kr','fee'],
      t:'We publish our commercial shapes rather than hiding them:',
      l:['<b>Discovery Sprint</b> — 85,000 NOK, two weeks, credited against delivery','<b>Product Squad</b> — from 340,000 NOK / month for 4–6 specialists','<b>Managed Platform</b> — from 48,000 NOK / month, SLA-backed','<b>Advisory Retainer</b> — from 32,000 NOK / month, fractional CTO'],
      f:'Every figure excludes VAT. After discovery you get a fixed price, and change requests are agreed before any work starts.',
      a:[['See engagement models','#engage'],['Estimate my project','#architect']] },

    { id:'security', k:['security','secure','pentest','pen test','hack','breach','soc','nis2','iso','threat','vulnerab','ciso'],
      t:'Security runs as an engineering discipline here, not a document exercise:',
      l:['Penetration testing across web, mobile, API, cloud and network','Red team and social engineering exercises','24/7 SOC monitoring with detection engineering','Incident response retainer with a one-hour SLA','NIS2, DORA and ISO 27001 readiness programmes','Every finding retested after remediation — we verify the fix'],
      f:'Findings arrive with a working proof of concept and a remediation plan, ranked by real business impact.',
      a:[['Security capability','#capabilities'],['Request a pen test','#contact']] },

    { id:'privacy', k:['gdpr','privacy','data protection','residency','where is data','personal data','datatilsynet','compliance','eu ai act','dora','regulat'],
      t:'Compliance is treated as an architectural constraint:',
      l:['Default processing in EU and Norwegian regions','Residency enforced at infrastructure level, not policy alone','GDPR programmes, DPIAs and records of processing','EU AI Act classification, model cards and risk registers','NIS2 and DORA gap analysis with remediation','Audit evidence generated automatically, not annually'],
      f:'For AI workloads we route to EU-hosted inference with zero data retention. On-premise is available for the most sensitive workloads.',
      a:[['Compliance capability','#capabilities'],['Talk to our DPO','#contact']] },

    { id:'time', k:['how long','timeline','deadline','when','fast','quick','duration','weeks','speed','urgent'],
      t:'Typical timelines, measured on real engagements:',
      l:['<b>Signal call</b> — within two working days','<b>Discovery sprint</b> — two weeks, ends with a fixed price','<b>Platform foundations</b> — live within 48 hours of kickoff','<b>First production AI agent</b> — around six weeks','<b>Full product launch</b> — typically three to five months'],
      f:'If your deadline is genuinely impossible we will say so on the first call rather than after the invoice.',
      a:[['See our process','#process'],['Start now','#contact']] },

    { id:'work', k:['case','portfolio','client','example','proof','reference','worked with','who do you','result'],
      t:'Selected engagements, with numbers measured after launch:',
      l:['<b>Nordisk Forsikring</b> — 93% AI deflection, handling time down 11 minutes','<b>Havfront Maritime</b> — 140 vessels streaming, downtime down 31%','<b>Boreal Living</b> — revenue per session up 61%, LCP 0.9s','<b>TerraVolt Grid</b> — 2,400 charge points, 99.99% uptime','<b>Fjordbank</b> — exploitable surface reduced 84%, DORA compliant'],
      f:'Every number is measured against a baseline we agreed before starting.',
      a:[['See the work','#work'],['Ask for references','#contact']] },

    { id:'contact', k:['contact','call','meeting','talk','email','reach','speak','book','demo','get started','start'],
      t:'The fastest route in:',
      l:['Email <b>info@royaltech.no</b> — answered within one working day','Use the form below and you get a named engineer, not a queue','NDA signed before the first call if you need it','First call is 45 minutes with a senior engineer, free'],
      f:'Tell me roughly what you are building and I can pre-fill the brief for you.',
      a:[['Open the brief','#contact'],['Design my solution','#architect']] },

    { id:'team', k:['team','who are you','about','company','people','engineers','history','norway','oslo','norwegian'],
      t:'RoyalTech is a Norwegian engineering studio headquartered in Oslo:',
      l:['Senior-only delivery teams — no pyramid staffing','Delivery hubs across Europe, the Middle East and Asia','Follow-the-sun support across nine locations','Norwegian and English delivery, Nordic public sector literate','Vendor-neutral: we take no reseller margin on software'],
      f:'You always work with the engineers who wrote the code, not an account layer in front of them.',
      a:[['Our global presence','#presence'],['Meet the team','#contact']] },

    { id:'cloud', k:['cloud','azure','aws','kubernetes','devops','infrastructure','migration','hosting','sre','uptime'],
      t:'Platform engineering is the paved road that makes everything else fast:',
      l:['Landing zones on Azure, AWS and GCP','Kubernetes platforms with golden-path templates','CI/CD with progressive delivery and automatic rollback','Observability: metrics, logs, traces and SLOs','FinOps — average client cloud spend down 38%','Disaster recovery drills, not just DR documents'],
      f:'Royal Core, our delivery baseline, is provisioned in under 48 hours.',
      a:[['The platform','#platform'],['Cloud capability','#capabilities']] },

    { id:'support', k:['support','sla','maintenance','managed','on call','24/7','uptime guarantee','monitoring','operate'],
      t:'We carry the pager, contractually:',
      l:['24/7/365 monitoring with a 15-minute P1 acknowledgement','Named engineers who know your system by name','Measured mean time to recovery of 12 minutes','Monthly service review with real metrics, not a status colour','Service credits when we miss an SLA','A documented exit plan from day one'],
      f:'Managed platform engagements start from 48,000 NOK per month.',
      a:[['Managed services','#capabilities'],['Get an SLA','#contact']] },

    { id:'guarantee', k:['guarantee','risk','what if','fail','refund','warranty','miss','late'],
      t:'How we take risk off your side of the table:',
      l:['Discovery is fixed price and credited against delivery','If we miss an agreed milestone on our side, you do not pay for that sprint','You own the code and the IP from the first commit','Scale a squad up or down with one month of notice','Exit plan documented before we start, not after you ask'],
      f:'It is in the contract rather than offered as goodwill.',
      a:[['Engagement models','#engage'],['Ask about terms','#contact']] },

    { id:'tech', k:['stack','technology','tech','framework','language','react','node','rust','python','typescript','what do you use'],
      t:'We are deliberately opinionated but not dogmatic:',
      l:['<b>Frontend</b> — TypeScript, React, Next.js, design tokens','<b>Backend</b> — Node, Go, Rust, .NET, Python, Kotlin','<b>Data</b> — Postgres, Databricks, Snowflake, dbt, Kafka','<b>AI</b> — Claude, Azure OpenAI, pgvector, LangGraph','<b>Infra</b> — Kubernetes, Terraform, ArgoCD, Cloudflare'],
      f:'We pick the boring, well-supported option unless there is a measured reason not to.',
      a:[['Explore the platform','#platform']] }
  ];

  const fallback = {
    t:'I can help with that — here is what I can speak to directly:',
    l:['Our twelve capabilities and which fits your problem','Pricing, engagement models and typical timelines','Security, GDPR, EU AI Act and data residency','Case studies with measured outcomes','Booking a call with a senior engineer'],
    f:'Ask me anything specific, or let me route you to a human — usually within one working day.',
    a:[['Design my solution','#architect'],['Talk to a human','#contact']]
  };

  const greet = {
    t:'I am <b>ROYA</b>, RoyalTech\'s assistant. I know our capabilities, pricing, security posture and delivery process.',
    f:'What are you trying to build?',
    a:[['What do you do?','q:services'],['What does it cost?','q:price'],['Can you do AI?','q:ai']]
  };

  return { caps, work, proc, nodes, hubs, voices, plans, posts, faq, logos, archQ, archMap, brain, fallback, greet, ic };
})();
