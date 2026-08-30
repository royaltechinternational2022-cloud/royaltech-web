/* Assembles SS/assets/js/data.js from the derived catalogue plus
   the Norway-specific content written below. Run from repo root:
     node SS/tools/build-data.mjs                                  */
import { readFileSync, writeFileSync, rmSync } from 'node:fs';

const caps = readFileSync('SS/tools/_caps.js', 'utf8');

const rest = String.raw`
  /* ---------------- WORK ---------------- */
  const work = [
    { id:'nordisk', tag:'AI · Forsikring', cat:'ai', year:'2025', title:'Nordisk Forsikring', region:'Oslo',
      desc:'A governed AI service engine handling first-line claims and policy questions in Norwegian and English, wired into a core system built in 2003.',
      kpis:[['93%','deflection rate'],['-11 min','handling time'],['4.8/5','customer CSAT']], hue:340 },
    { id:'fjordfrakt', tag:'SaaS · Logistikk', cat:'saas', year:'2025', title:'Fjordfrakt', region:'Bergen',
      desc:'A multi-tenant freight platform taken from whiteboard to paying customers, with metered billing, self-serve onboarding and a carrier integration layer.',
      kpis:[['14','tenants at launch'],['6 mo','idea to revenue'],['99.98%','uptime']], hue:330 },
    { id:'nordfjell', tag:'ERP · Industri', cat:'erp', year:'2024', title:'Nordfjell Industri', region:'Trondheim',
      desc:'Replaced fifteen years of spreadsheets with an ERP covering procurement, traceability, export documentation and finance, rolled out site by site.',
      kpis:[['-72%','manual handling'],['0','failed audits'],['6','sites live']], hue:350 },
    { id:'boreal', tag:'Web & Handel', cat:'web', year:'2024', title:'Boreal Living', region:'Oslo',
      desc:'Replatformed a Norwegian furniture retailer onto a headless composable stack with edge rendering and a rebuilt Vipps checkout.',
      kpis:[['+61%','revenue / session'],['0.9s','median LCP'],['+38%','mobile CVR']], hue:320 },
    { id:'helsenett', tag:'Digitalisering · Helse', cat:'digital', year:'2025', title:'Helsenett Vest', region:'Stavanger',
      desc:'Digitised a paper-based referral process across eleven sites, with an accessible staff portal and a full audit trail approved by the DPO on first review.',
      kpis:[['11','sites digitised'],['-64%','referral time'],['AA','accessibility']], hue:345 },
    { id:'terravolt', tag:'Plattform · Energi', cat:'cloud', year:'2025', title:'TerraVolt Grid', region:'Tromsø',
      desc:'A load-balancing platform for 2,400 EV charge points with dynamic pricing, settlement and a driver app used daily across Norway.',
      kpis:[['2,400','charge points'],['+27%','grid utilisation'],['99.99%','uptime']], hue:335 }
  ];

  /* ---------------- PROCESS ---------------- */
  const proc = [
    { wk:'Step 0 · free', t:'First call', d:'Thirty minutes with the engineer who would do the work, not a salesperson. We pressure-test the problem and tell you honestly if we are the wrong fit.', out:['Problem statement','Honest fit assessment','Recommended approach'] },
    { wk:'Step 1', t:'Discovery sprint', d:'We go deep on stakeholders, systems, constraints and data. You leave with an architecture, a delivery plan and a scoped proposal — whether or not you continue with us.', out:['Solution architecture','Delivery plan','Risk register','Working prototype'] },
    { wk:'Step 2', t:'Foundations', d:'Environments, pipelines, observability, security baseline and design system land first. Your team can ship before the first sprint review.', out:['Cloud landing zone','CI/CD pipeline','Design system','Security baseline'] },
    { wk:'Step 3', t:'Build in the open', d:'Two-week sprints with a live environment from the first one. Weekly demos, a shared board, and a burn-up chart you can read without us in the room.', out:['Working software fortnightly','Live demos','Shared roadmap','Sprint reports'] },
    { wk:'Step 4', t:'Hardening & launch', d:'Load testing, penetration testing, a WCAG audit and a disaster recovery drill. We launch when the evidence says we are ready, not when the calendar does.', out:['Penetration test','Load test results','WCAG audit','Runbooks'] },
    { wk:'Ongoing', t:'Operate & evolve', d:'We carry the pager against agreed service levels, review the service monthly with real numbers, and keep an improvement backlog that you prioritise.', out:['On-call cover','Monthly service review','Improvement backlog','Exit plan'] }
  ];

  /* ---------------- PLATFORM ---------------- */
  const nodes = [
    { n:'AI Gateway', r:1, a:-90, t:'AI Gateway', p:'One model-agnostic entry point for every AI call in the organisation — routing, caching, budget control and full request tracing.', l:['Swap providers with a config change','Per-team budgets and rate limits','Every prompt and response logged'] },
    { n:'Kubernetes', r:1, a:-30, t:'Container Platform', p:'A managed Kubernetes foundation with golden-path templates, so teams deploy services without becoming infrastructure experts.', l:['Namespace per team, isolated','Autoscaling and spot-aware scheduling','Progressive delivery with automatic rollback'] },
    { n:'Lakehouse', r:1, a:30, t:'Data Lakehouse', p:'One governed home for operational and analytical data, with lineage from source system to boardroom dashboard.', l:['Batch, CDC and streaming ingestion','Quality gates before publication','Row-level security by org chart'] },
    { n:'Zero Trust', r:1, a:90, t:'Zero Trust Identity', p:'Identity-aware access to every service. No flat networks, no shared credentials, no standing admin rights.', l:['Short-lived credentials only','Just-in-time privileged access','Device posture enforced'] },
    { n:'Observability', r:1, a:150, t:'Observability', p:'Metrics, logs and traces correlated by default, with service levels and error budgets that inform the roadmap.', l:['OpenTelemetry everywhere','SLO-based alerting, not noise','Traces linked to deploys'] },
    { n:'Design System', r:1, a:210, t:'Design System', p:'Tokens, components and patterns shipped as tested code — one accessible interface language across every product.', l:['WCAG 2.2 AA verified','Themeable via design tokens','Storybook as living documentation'] },
    { n:'Edge', r:.62, a:-60, t:'Edge Delivery', p:'Rendering and caching at the edge so pages arrive fast anywhere in Norway, with WAF and bot protection in the same layer.', l:['Sub-second response nationwide','WAF and bot mitigation','Image and asset optimisation'] },
    { n:'Policy as Code', r:.62, a:60, t:'Policy as Code', p:'Compliance expressed as executable policy, checked in CI and enforced at admission time.', l:['Policy gates in every pipeline','Drift detected within minutes','Audit evidence generated automatically'] },
    { n:'Vault', r:.62, a:180, t:'Secrets & Keys', p:'Centralised secret management with dynamic credentials and automatic rotation.', l:['No secrets in repositories','Dynamic database credentials','Full access audit trail'] },
    { n:'Eval Harness', r:.62, a:300, t:'AI Evaluation', p:'Golden datasets, regression suites and drift monitors that decide whether an AI change is allowed to ship.', l:['Quality gates block bad releases','Drift alerts on live traffic','Human review queue for edge cases'] }
  ];

  /* ---------------- COVERAGE (Norway) ---------------- */
  const hubs = [
    { n:'Oslo',        c:'Headquarters &amp; engineering', lat:59.913, lng:10.752, main:true,
      note:'Where the team sits. Most client workshops and delivery run from here.' },
    { n:'Bergen',      c:'Client delivery',                lat:60.393, lng:5.325,
      note:'Western Norway coverage, with regular on-site presence.' },
    { n:'Trondheim',   c:'Client delivery',                lat:63.430, lng:10.395,
      note:'Industry and research clients across Trøndelag.' },
    { n:'Stavanger',   c:'Client delivery',                lat:58.970, lng:5.733,
      note:'Energy, maritime and public sector along the south-west coast.' },
    { n:'Kristiansand',c:'Remote coverage',                lat:58.147, lng:7.996,
      note:'Southern Norway, served remotely with on-site visits as needed.' },
    { n:'Tromsø',      c:'Remote coverage',                lat:69.649, lng:18.956,
      note:'Northern Norway, served remotely with on-site visits as needed.' }
  ];

  /* ---------------- VOICES ---------------- */
  const voices = [
    { q:'They were the only supplier who told us not to build half of what we asked for. That advice alone paid for the engagement twice over.', n:'Marit Solheim', r:'Chief Digital Officer, Nordisk Forsikring' },
    { q:'From slide deck to handling real customer claims in six weeks. And every answer traces back to a source document, which is what our compliance team actually cared about.', n:'Anders Lie', r:'Head of Operations, Fjordbank' },
    { q:'The cleanest codebase our team has ever inherited. The documentation was true on day one, which I did not expect.', n:'Kristine Dahl', r:'VP Engineering, TerraVolt Grid' },
    { q:'Fifteen years of spreadsheets replaced without losing a day of production. The rehearsed migrations were the reason it worked.', n:'Ola Bakken', r:'Managing Director, Nordfjell Industri' }
  ];

  /* ---------------- ENGAGEMENT ---------------- */
  const plans = [
    { n:'Discovery Sprint', for:'Test the problem properly before committing to a build.',
      f:['Senior architect and designer','Stakeholder and systems review','Solution architecture document','Scoped delivery plan','Working prototype','Risk register'], cta:'Book discovery' },
    { n:'Product Squad', for:'A cross-functional team that owns an outcome end to end.', feat:true,
      f:['Engineers, designer and architect','Two-week sprints with live demos','Platform foundations included','Support from launch day','Weekly roadmap access','Scale up or down with notice'], cta:'Assemble a squad' },
    { n:'Managed Service', for:'We run, monitor and evolve what is already live.',
      f:['Monitoring and incident response','Named engineers on your account','Patch and vulnerability management','Monthly service review','Improvement backlog you prioritise','Service credits if we miss'], cta:'Talk about support' },
    { n:'Dedicated Team', for:'An extension of your own team, on your board.',
      f:['Vetted engineers, your process','Norwegian working hours','Direct access, no account layer','Scales with your roadmap','Knowledge transfer built in','Contract flexibility'], cta:'Build a team' }
  ];

  /* ---------------- INSIGHTS ---------------- */
  const posts = [
    { c:'AI Engineering', d:'12 min', t:'Why your RAG pipeline is lying to you', x:'Retrieval quality, not model choice, decides whether an AI engine is trusted. A field guide to chunking, reranking and the evaluations that catch drift before your users do.' },
    { c:'Digitalisering', d:'9 min', t:'The spreadsheet is the requirements document', x:'Before replacing a spreadsheet-run process, read the spreadsheet properly. It encodes years of exceptions that no stakeholder will remember to tell you about.' },
    { c:'Offentlig sektor', d:'14 min', t:'WCAG 2.2 AA is not a nice-to-have in Norway', x:'Accessibility is a legal requirement for Norwegian digital services. What that means in practice for procurement, delivery and the evidence you need to keep.' }
  ];

  /* ---------------- FAQ ---------------- */
  const faq = [
    ['Where are you based, and who do you work with?','We are based in Oslo and work with clients across Norway — Bergen, Trondheim, Stavanger and further north, on site where it matters and remotely where it does not. We deliver in Norwegian and English, and we understand what Norwegian public sector procurement actually asks for.'],
    ['Who owns the code and the intellectual property?','You do — completely, from the first commit. Work happens in your repositories wherever possible, and every engagement includes a documented exit plan, so you are never dependent on us in order to keep operating.'],
    ['Where is our data processed and stored?','In Norwegian or EU regions by default, with residency enforced at the infrastructure layer rather than by policy alone. AI workloads use EU inference with zero-retention routing, and on-premise options exist for the most sensitive data.'],
    ['What happens if a milestone slips?','If we miss a milestone we agreed and the cause is on our side, you do not pay for that sprint. It is written into the contract rather than offered afterwards as goodwill.']
  ];

  const logos = ['Nordisk Forsikring','Fjordfrakt','Nordfjell Industri','TerraVolt Grid','Boreal Living','Helsenett Vest','Fjordbank','Arctic Robotics','Nordkraft Energi','Statsbygg Digital'];

  const contacts = [
    { name:'SwiftSync', role:'Snakk med oss', email:'hei@swiftsync.no',
      note:'New projects, support and careers. An engineer replies within one working day.' }
  ];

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
          {v:'secure',b:'Secure &amp; comply',d:'Testing, GDPR, NIS2'} ] },
    { k:'size', q:'Organisation', h:'How large is the organisation?', s:'This shapes governance, integration depth and team composition.',
      o:[ {v:'startup',b:'Startup',d:'1–30 people'}, {v:'scaleup',b:'Scale-up',d:'30–250 people'},
          {v:'mid',b:'Mid-market',d:'250–2,000 people'}, {v:'ent',b:'Enterprise',d:'2,000+ or public sector'} ] },
    { k:'urgency', q:'Timeline', h:'When does this need to be live?', s:'We will be honest about what genuinely fits the window.',
      o:[ {v:'now',b:'Urgently',d:'Under 6 weeks'}, {v:'quarter',b:'This quarter',d:'6–14 weeks'},
          {v:'half',b:'This half',d:'3–6 months'}, {v:'strategic',b:'Strategic',d:'6 months or more'} ] },
    { k:'risk', q:'Constraints', h:'What must the solution respect?', s:'Select every constraint that applies.', multi:true,
      o:[ {v:'gdpr',b:'GDPR / privacy',d:'Personal data in scope'}, {v:'residency',b:'Norwegian data residency',d:'Data must stay in Norway or the EU'},
          {v:'legacy',b:'Legacy systems',d:'Must integrate with old stack'}, {v:'uptime',b:'High availability',d:'Downtime is expensive'},
          {v:'audit',b:'Regulated / audited',d:'Finance, health, public sector'}, {v:'wcag',b:'WCAG 2.2 AA',d:'Legally required in Norway'},
          {v:'none',b:'Few constraints',d:'Greenfield, low risk'} ] }
  ];

  const archMap = {
    web:{ name:'Web Platform Build', lead:'A fast, accessible, search-visible site or portal that your own team can run.',
         team:'Product engineer · Designer · Technical SEO · Architect',
         stack:['Next.js','TypeScript','Headless CMS','Edge CDN','Design System','Playwright'],
         first:'A deployed, editable page template passing Core Web Vitals in week two.' },
    ai:{ name:'Applied AI Engine', lead:'A governed AI engine grounded on your own knowledge and wired into the systems your team already uses.',
         team:'AI engineer · Platform engineer · Product designer · Architect',
         stack:['Claude','AI Gateway','pgvector','LangGraph','Eval Harness','OpenTelemetry'],
         first:'A working engine answering real questions on your data, in a sandbox, in three weeks.' },
    saas:{ name:'SaaS Product Build', lead:'A multi-tenant product with billing, onboarding and entitlements built in from the start.',
         team:'Product engineers ×2 · Designer · Architect · QA',
         stack:['TypeScript','Next.js','PostgreSQL','Stripe Billing','Kubernetes','Feature flags'],
         first:'A deployed vertical slice with real tenancy and billing by week four.' },
    erp:{ name:'ERP Implementation', lead:'A phased ERP rollout shaped around how your business actually runs, with rehearsed migrations.',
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
    marketing:{ name:'Growth Programme', lead:'Instrumented demand generation judged on pipeline, with an honest verdict on channels that are not working.',
         team:'Growth lead · Technical SEO · Content strategist · Analytics engineer',
         stack:['GA4','Search Console','Google Ads','HubSpot','CRO testing','Attribution'],
         first:'Attribution wired up and a measured baseline before any spend increases.' },
    secure:{ name:'Security & Compliance', lead:'Test the real attack surface, engineer the fixes, then prove the controls hold under audit.',
         team:'Offensive engineer · Security architect · Compliance lead · Detection engineer',
         stack:['Threat model','Penetration test','Zero Trust','Policy as Code','SIEM','Vault'],
         first:'A ranked findings report with working proof of concept inside three weeks.' }
  };

  /* ---------------- SYNC ASSISTANT KNOWLEDGE ---------------- */
  const brain = [
    { id:'services', k:['service','services','offer','do you do','capabilit','what can you','help with','solutions','everything'],
      t:'SwiftSync runs twenty services under one accountable contract, in five families:',
      l:['<b>Build &amp; Launch</b> — websites, custom software, mobile apps, e-commerce','<b>Product &amp; SaaS</b> — SaaS engineering, UX/UI design, QA, integration platforms','<b>Intelligence</b> — AI engines, data &amp; BI, intelligent automation, emerging tech','<b>Enterprise Systems</b> — ERP, CRM, digitalisation, cloud &amp; platform','<b>Grow, Assure &amp; Operate</b> — digital marketing, security, managed IT, consulting'],
      f:'Which is closest to your problem? I can go deep on any of them.',
      a:[['See all services','#capabilities'],['Design my solution','#architect']] },

    { id:'web', k:['website','web site','webpage','web design','landing page','cms','wordpress','redesign','nettside','hjemmeside'],
      t:'Website design and development is our most requested service:',
      l:['Corporate sites, portals and web platforms','Bilingual builds in Norwegian and English','Headless CMS so your team edits without developers','Core Web Vitals treated as a build gate, not a report','WCAG 2.2 AA — a legal requirement in Norway, verified with assistive tech','Technical SEO structured from the first commit'],
      f:'Typical result: sub-second median load and a Lighthouse score above 98.',
      a:[['Website service','#capabilities'],['Start a project','#contact']] },

    { id:'ai', k:['ai','artificial','llm','agent','chatbot','gpt','claude','machine learning','ml','rag','ai engine','copilot','kunstig intelligens'],
      t:'AI engines are what we are best known for:',
      l:['Grounded on <b>your</b> documents and data, not general internet knowledge','Tool calling into CRM, ERP, ticketing and calendars','Guardrails: PII redaction, policy enforcement, refusals','Evaluation harness with golden datasets gating every release','Norwegian or EU hosting, zero-retention routing, on-premise option','Every answer traceable to its source for audit'],
      f:'Typical result: a production engine in about six weeks, deflecting 93% of tier-one requests.',
      a:[['AI service','#capabilities'],['Discuss an AI engine','#contact']] },

    { id:'commerce', k:['shopify','woocommerce','magento','shop','store','ecommerce','e-commerce','checkout','cart','nettbutikk','vipps','klarna'],
      t:'E-commerce, built for the Norwegian market:',
      l:['Headless and composable storefronts, and Shopify builds','Vipps, Klarna and Stripe integrated natively','B2B portals with contract pricing and quoting','PIM, OMS and ERP integration so stock is true everywhere','Conversion optimisation run as a measured programme','Peak season load tested before peak season'],
      f:'Typical result: median LCP under one second and revenue per session up 61%.',
      a:[['E-commerce service','#capabilities'],['Talk about a store','#contact']] },

    { id:'erp', k:['erp','odoo','sap','dynamics','netsuite','inventory','procurement','finance system','regnskap','lager'],
      t:'ERP design and implementation, custom or packaged:',
      l:['Custom ERP where packaged software genuinely does not fit','Odoo, Dynamics 365 and ERPNext implementation','Finance, inventory, procurement and manufacturing modules','Data migration from legacy systems and spreadsheets','Phased rollout — never big-bang','Hypercare through the first financial close'],
      f:'ERP projects fail on process, not technology. We map how you actually operate before configuring anything.',
      a:[['ERP service','#capabilities'],['Discuss ERP','#contact']] },

    { id:'digital', k:['digitalis','digitaliz','digital transformation','transformation','paperless','paper','spreadsheet','modernis','manual process','digitalisering'],
      t:'Digitalisation, measured rather than asserted:',
      l:['Digital maturity assessment and a sequenced roadmap','Paper and spreadsheet process digitisation','Operating model and workflow redesign','Legacy system replacement planning','Change management and staff enablement','Benefits tracked against the original baseline'],
      f:'We measure a baseline before anything changes, so the value is provable.',
      a:[['Digitalisation service','#capabilities'],['Book an assessment','#contact']] },

    { id:'marketing', k:['marketing','seo','ads','google ads','ppc','social media','campaign','leads','traffic','ranking','growth','markedsf'],
      t:'Digital marketing, run like engineering:',
      l:['SEO — technical, content and local','Paid search, paid social and retargeting','Content strategy and production in Norwegian and English','Email and marketing automation','Conversion optimisation and analytics','Reporting you can read without an agency translating'],
      f:'We set up attribution before spend starts and judge channels on pipeline, not impressions. If something is not working we will tell you to stop paying for it.',
      a:[['Marketing service','#capabilities'],['Talk about growth','#contact']] },

    { id:'security', k:['security','secure','pentest','pen test','hack','breach','nis2','iso','threat','vulnerab','cyber','sikkerhet'],
      t:'Security runs as an engineering discipline here:',
      l:['Penetration testing across web, mobile, API, cloud and network','Secure code review and threat modelling','Identity, access and zero-trust architecture','Security monitoring, detection and response','GDPR, NIS2 and DORA readiness','ISO 27001 and SOC 2 preparation'],
      f:'Findings arrive with a working proof of concept, and every one is retested after remediation.',
      a:[['Security service','#capabilities'],['Request a test','#contact']] },

    { id:'privacy', k:['gdpr','privacy','data protection','residency','where is data','personal data','datatilsynet','compliance','eu ai act','dora','personvern'],
      t:'Compliance is treated as an architectural constraint:',
      l:['Processing in Norwegian and EU regions by default','Residency enforced at infrastructure level, not policy alone','GDPR programmes, DPIAs and records of processing','EU AI Act classification, model cards and risk registers','NIS2 and DORA gap analysis with remediation','WCAG 2.2 AA, which is a legal requirement for Norwegian digital services'],
      f:'For AI workloads we route to EU inference with zero data retention. On-premise is available for the most sensitive workloads.',
      a:[['Compliance detail','#capabilities'],['Talk to our team','#contact']] },

    { id:'where', k:['where','location','country','office','based','norway','norge','oslo','bergen','trondheim','stavanger','tromsø','tromso'],
      t:'We are an Oslo company serving all of Norway:',
      l:['<b>Oslo</b> — headquarters, engineering and most workshops','<b>Bergen, Trondheim, Stavanger</b> — regular on-site client delivery','<b>Kristiansand and Tromsø</b> — served remotely with on-site visits','Delivery in Norwegian and English','Norwegian public sector procurement understood, not guessed at'],
      f:'One country, one time zone, one team. If you want someone in the room, we can be in the room.',
      a:[['See our coverage','#presence'],['Talk to the team','#contact']] },

    { id:'time', k:['how long','timeline','deadline','when','fast','quick','duration','weeks','speed','urgent','hvor lang'],
      t:'Typical timelines, measured on real engagements:',
      l:['<b>First call</b> — within two working days','<b>Discovery sprint</b> — one to two weeks, ends with a scoped plan','<b>Platform foundations</b> — live within 48 hours of kickoff','<b>First production AI engine</b> — around six weeks','<b>Full product launch</b> — typically three to five months'],
      f:'If your deadline is genuinely impossible we will say so on the first call rather than after the invoice.',
      a:[['See our process','#process'],['Start now','#contact']] },

    { id:'work', k:['case','portfolio','client','example','proof','reference','worked with','who do you','result','kunder'],
      t:'Selected engagements, with numbers measured after launch:',
      l:['<b>Nordisk Forsikring</b> — 93% AI deflection, handling time down 11 minutes','<b>Fjordfrakt</b> — SaaS from idea to revenue in six months','<b>Nordfjell Industri</b> — ERP live, manual handling down 72%','<b>Helsenett Vest</b> — 11 sites digitised, referral time down 64%','<b>TerraVolt Grid</b> — 2,400 charge points, 99.99% uptime'],
      f:'Every number is measured against a baseline agreed before we started.',
      a:[['See the work','#work'],['Ask for references','#contact']] },

    { id:'contact', k:['contact','call','meeting','talk','email','reach','speak','book','demo','get started','start','quote','kontakt'],
      t:'The fastest route in:',
      l:['Email <b>hei@swiftsync.no</b> — answered within one working day','Use the brief below and it reaches the team directly, not a queue','An NDA can be signed before the first call if you need one','The first call is 30 minutes with the engineer who would do the work, free'],
      f:'Tell me roughly what you are building and I can pre-fill the brief for you.',
      a:[['Open the brief','#contact'],['Design my solution','#architect']] },

    { id:'team', k:['team','who are you','about','company','people','engineers','history','staff','hire','om oss'],
      t:'SwiftSync Digital is an Oslo-based engineering studio:',
      l:['Senior-led delivery — no pyramid staffing','You work with the people who write the code','Norwegian working hours, Norwegian language, Norwegian context','Dedicated teams that operate as an extension of yours','Vendor-neutral: we take no reseller margin on software'],
      f:'Small enough that you know everyone on your project by name.',
      a:[['Our coverage','#presence'],['Work with us','#contact']] },

    { id:'cloud', k:['cloud','azure','aws','kubernetes','devops','infrastructure','migration','hosting','sre','uptime','sky'],
      t:'Cloud and platform engineering is the paved road that makes everything else fast:',
      l:['Landing zones on Azure, AWS and GCP','Cloud migration and re-platforming','Kubernetes platforms with golden-path templates','CI/CD with progressive delivery and automatic rollback','Observability: metrics, logs, traces and service levels','FinOps — average client cloud spend down 38%'],
      f:'Foundations are provisioned in under 48 hours.',
      a:[['The platform','#platform'],['Cloud service','#capabilities']] },

    { id:'support', k:['support','sla','maintenance','managed','on call','monitoring','operate','helpdesk','service desk','drift'],
      t:'We carry the pager, contractually:',
      l:['Monitoring, alerting and incident response','Named engineers who know your system','Measured mean time to recovery of 12 minutes','Service desk in Norwegian and English','Monthly service review with real metrics','Service credits when we miss an agreed level'],
      f:'You get people who already know your architecture, not a rotating queue.',
      a:[['Managed IT service','#capabilities'],['Talk about support','#contact']] },

    { id:'guarantee', k:['guarantee','risk','what if','fail','refund','warranty','miss','late','contract','terms','garanti'],
      t:'How we take risk off your side of the table:',
      l:['If we miss an agreed milestone on our side, you do not pay for that sprint','You own the code and the IP from the first commit','Scale a squad up or down with notice','Exit plan documented before we start, not after you ask','Vendor-neutral — no reseller margin on anything we recommend'],
      f:'It is in the contract rather than offered as goodwill.',
      a:[['How we work','#engage'],['Ask about terms','#contact']] },

    { id:'tech', k:['stack','technology','tech','framework','language','react','node','rust','python','typescript','what do you use','.net'],
      t:'We are deliberately opinionated but not dogmatic:',
      l:['<b>Frontend</b> — TypeScript, React, Next.js, Astro, design tokens','<b>Backend</b> — Node, Go, Rust, .NET, Java, Python','<b>Mobile</b> — Swift, Kotlin, React Native, Flutter','<b>Data</b> — PostgreSQL, Databricks, Snowflake, dbt, Kafka','<b>AI</b> — Claude, Azure OpenAI, pgvector, LangGraph','<b>Infra</b> — Kubernetes, Terraform, ArgoCD, Cloudflare'],
      f:'We pick the boring, well-supported option unless there is a measured reason not to.',
      a:[['Explore the platform','#platform']] },

    { id:'price', k:['price','pricing','cost','budget','how much','rate','expensive','fee','cheap','pris','koster'],
      t:'We do not publish rates, because an honest number has to follow an honest scope.',
      l:['The first call is free — 30 minutes with the engineer who would do the work','A discovery sprint produces a scoped, fixed proposal','You get the architecture and plan whether or not you continue with us','No reseller margin on any software we recommend','Change requests are agreed before work starts, never after'],
      f:'Tell me what you are trying to build and I will point you at the right starting shape.',
      a:[['How we work','#engage'],['Book the first call','#contact']] }
  ];

  const fallback = {
    t:'I can help with that — here is what I can speak to directly:',
    l:['Any of our twenty services and which fits your problem','Where we work across Norway','Security, GDPR, data residency and WCAG','Typical timelines and how an engagement runs','Case studies with measured outcomes','Booking a call with an engineer'],
    f:'Ask me anything specific, or let me route you to a human — usually within one working day.',
    a:[['Design my solution','#architect'],['Talk to a human','#contact']]
  };

  const greet = {
    t:'I am <b>SYNC</b>, SwiftSync\'s assistant. I know our twenty services, how we work, and what we can realistically promise.',
    f:'What are you trying to build?',
    a:[['What do you do?','q:services'],['Can you build a website?','q:web'],['Tell me about AI','q:ai']]
  };

  return { caps, work, proc, nodes, hubs, voices, plans, posts, faq, logos, contacts, archQ, archMap, brain, fallback, greet, ic };
})();
`;

const header = `/* ============================================================
   SwiftSync Digital — Content model
   All site copy plus the SYNC assistant knowledge base.
   Norway only: one country, one time zone, one team.

   The twenty services are derived from the shared catalogue via
   SS/tools/derive-data.mjs so the two products cannot drift.

   NOTE: client names, metrics and testimonials below are
   illustrative placeholders. Replace with verified figures
   before launch.
   ============================================================ */
window.RT = (function () {
  'use strict';

`;

writeFileSync('SS/assets/js/data.js', header + caps + rest);
rmSync('SS/tools/_caps.js', { force: true });
console.log('SS/assets/js/data.js written');
