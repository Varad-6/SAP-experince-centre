const fs = require('fs');
const path = require('path');

const APPS_DIR = path.join(process.cwd(), 'content', 'apps');

function updateAppCards(slug, newCards) {
  const filePath = path.join(APPS_DIR, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const total = newCards.length;

  data.cards = newCards.map((c, i) => {
    const cardIndex = i;
    const cardId = `card-${i + 1}`;
    const badge = `${i + 1} of ${total}`;

    let descObj;
    if (typeof c.description === 'string') {
      const cleanDesc = c.description.replace(/—/g, ': ').replace(/–/g, '-');
      const paras = cleanDesc.split('\n\n').filter(Boolean);
      descObj = {
        plain: cleanDesc,
        blocks: paras.map(p => ({ type: 'p', text: p })),
        source: `content/curated/${slug}.json`,
        words: cleanDesc.split(/\s+/).length,
      };
    } else {
      descObj = c.description;
    }

    const cleanTitle = c.title.replace(/—/g, ': ').replace(/–/g, '-');
    const cleanDialogue = c.botDialogue.replace(/—/g, ': ').replace(/–/g, '-');
    const cleanBullets = (c.bullets || []).map(b => b.replace(/—/g, ': ').replace(/–/g, '-'));

    return {
      index: cardIndex,
      id: cardId,
      type: c.type || 'live-ui',
      title: cleanTitle,
      subtitle: c.subtitle || data.title,
      description: descObj,
      bullets: cleanBullets,
      botDialogue: cleanDialogue,
      botPose: c.botPose || 'present',
      badge: badge,
      caption: c.caption || `Enterprise workflow step ${i + 1} for ${data.title}.`,
      imageUrl: c.imageUrl,
      screenshot: c.imageUrl,
      hotspots: c.hotspots || [],
      ...(c.metrics ? { metrics: c.metrics } : {}),
    };
  });

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`Updated ${slug}: now ${data.cards.length} cards`);
}

// 1. HANAMORPH (Pillar 2)
const hanamorphCards = [
  {
    type: 'live-ui',
    title: 'Calculation View Entrapment & Migration Lock-in',
    imageUrl: '/assets/apps/hanamorph/c1_1.webp',
    description: 'Enterprise data architectures are trapped inside hundreds of classic SAP HANA calculation views. Migrating to SAP Datasphere manually requires tedious SQL redesign, re-implementing graphical joins, and rebuilding data lineage from scratch, taking months of expert consulting time.',
    bullets: [
      'Hundreds of legacy calculation views block modernization to SAP Datasphere.',
      'Manual SQL rewrite introduces calculation discrepancies and reporting downtime.',
      'Complex graphical joins and scripted calculation views are difficult to translate.',
      'Data architects lack automated lineage verification between HANA and Datasphere.'
    ],
    botDialogue: 'Legacy calculation views lock your analytics into on-premise HANA. HanaMorph automates the migration.',
    botPose: 'present',
    hotspots: [
      { x: 26, y: 32, label: 'Legacy Calculation Views', tooltip: 'Scans legacy HANA Studio and Web IDE calculation view packages.' },
      { x: 74, y: 58, label: 'Migration Effort Bottleneck', tooltip: 'Manual translation costs hundreds of consulting days.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Scenario Artifact Discovery & Model Classification',
    imageUrl: '/assets/apps/hanamorph/c4_1.webp',
    description: 'Scans existing SAP HANA packages and automatically classifies modeling artifacts into analytical, attribute, and graphical calculation views. Highlights dependencies, calculated columns, input parameters, and currency conversion variables.',
    bullets: [
      'Scans legacy SAP HANA repository packages and Web IDE projects automatically.',
      'Classifies artifacts across dimensions, analytical views, and calculation views.',
      'Maps nested dependencies and underlying database tables across schemas.',
      'Prepares a comprehensive migration inventory with complexity risk scoring.'
    ],
    botDialogue: 'Scan existing HANA packages and classify calculation views with automated complexity scoring.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 34, label: 'Artifact Discovery', tooltip: 'Identifies all calculation views, tables, and views across schemas.' },
      { x: 72, y: 60, label: 'Complexity Classification', tooltip: 'Scores models by join depth, calculation rules, and script complexity.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Automated CSN 2.0 Translation & ANSI SQL Compilation',
    imageUrl: '/assets/apps/hanamorph/c5_1.webp',
    description: 'Translates legacy calculation view XML definitions into 100% native SAP Datasphere CSN 2.0 (Core Schema Notation) entities. The built-in compiler refactors proprietary CE functions into pure ANSI SQL-2016 for optimal cloud execution.',
    bullets: [
      'Converts calculation view XML directly into valid SAP Datasphere CSN 2.0 definitions.',
      'Refactors proprietary CE calculation engine functions into standard ANSI SQL.',
      'Preserves input parameters, aggregation rules, and currency conversion semantics.',
      'Generates deployment-ready Datasphere analytic models with zero manual coding.'
    ],
    botDialogue: 'Translate calculation views into native Datasphere CSN 2.0 with automated SQL refactoring.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 35, label: 'CSN 2.0 Schema Output', tooltip: 'Generates deployment-ready Core Schema Notation for Datasphere.' },
      { x: 70, y: 62, label: 'ANSI SQL Compiler', tooltip: 'Replaces obsolete CE functions with high-performance SQL.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Datasphere Pre-Import Validation & Readiness Check',
    imageUrl: '/assets/apps/hanamorph/c6_1.webp',
    description: 'Validates translated CSN 2.0 entities against target SAP Datasphere space schemas. Performs automated structural checks on data types, association keys, and semantic types (Dimension, Fact, Analytical Dataset) before deployment.',
    bullets: [
      'Pre-validates translated entities against target SAP Datasphere space constraints.',
      'Checks foreign key associations, semantic tags, and measure definitions.',
      'Flags syntax errors, missing source tables, and circular dependencies.',
      'Provides a 1-click deployment authorization gate for verified models.'
    ],
    botDialogue: 'Verify all entities against target Datasphere spaces before initiating cloud import.',
    botPose: 'point',
    hotspots: [
      { x: 32, y: 36, label: 'Validation Readiness Matrix', tooltip: 'Confirms all 9 entities are 100% validated and ready to import.' },
      { x: 68, y: 64, label: 'Datasphere Space Verification', tooltip: 'Ensures target space permissions and schema bindings are correct.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Full-Stack Datasphere Lineage & Impact Graph',
    imageUrl: '/assets/apps/hanamorph/c7_1.webp',
    description: 'Interactive graphical visualization mapping end-to-end data lineage from raw S/4HANA source tables through Datasphere business entities to SAC analytical stories. Enables data architects to perform instant impact analysis for schema changes.',
    bullets: [
      'Visualizes complete end-to-end lineage from source ERP tables to SAC stories.',
      'Tracks multi-level transformations and business semantic layer mappings.',
      'Provides instant impact analysis showing affected downstream analytics.',
      'Exports audit-ready architecture documentation for data governance teams.'
    ],
    botDialogue: 'Explore full-stack data lineage from S/4HANA source tables to Datasphere analytic models.',
    botPose: 'point',
    hotspots: [
      { x: 28, y: 35, label: 'Source Lineage Mapping', tooltip: 'Traces data flow from S/4HANA tables through calculation views.' },
      { x: 72, y: 60, label: 'Downstream Impact Analysis', tooltip: 'Highlights all SAC dashboards consuming the selected entity.' }
    ]
  },
  {
    type: 'impact',
    title: 'Quantified Migration Velocity & Clean Core ROI',
    imageUrl: '/assets/apps/hanamorph/c1_1.webp',
    description: 'Accelerates calculation view migration to SAP Datasphere by 85%, slashes manual consulting hours by 95%, and guarantees 100% calculation consistency with zero ERP ledger drift.',
    bullets: [
      '85% Migration Acceleration: Cuts migration timelines from 6 months to 3 weeks.',
      '95% Faster View Delivery: Delivers validated CSN models in minutes instead of days.',
      'Zero Calculation Discrepancies: 100% mathematical parity with legacy HANA reports.',
      'Clean Core Compliant: Decouples analytical logic into SAP Datasphere cloud foundation.'
    ],
    botDialogue: 'Accelerate your Datasphere migration by 85% with automated CSN 2.0 translation.',
    botPose: 'present',
    metrics: [
      { value: '85%', label: 'Migration Time Saved', delta: '+85%' },
      { value: '95%', label: 'View Delivery Speed', delta: 'Instant' },
      { value: 'Zero', label: 'Calculation Drift', delta: '100% Parity' },
      { value: '100%', label: 'CSN 2.0 Compliant', delta: 'Datasphere' }
    ]
  }
];

// 2. MANUFACTURING YIELD & SCRAP (Pillar 3)
const mfgCards = [
  {
    type: 'live-ui',
    title: 'Manufacturing Output vs Scrap Inefficiency',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c1_1.webp',
    description: 'Manufacturing operations must balance production throughput against raw material yield, scrap losses, and rework expenses. Without real-time plant visibility, defect spikes go unnoticed until end-of-shift reconciliations, causing wasted materials and delayed customer deliveries.',
    bullets: [
      'End-of-shift reporting delays discovery of machine calibration drifts and defects.',
      'High scrap percentages erode manufacturing margins on high-volume production lines.',
      'Unscheduled rework creates bottlenecks at downstream assembly and packaging stations.',
      'Plant managers lack real-time correlation between machine sensor alarms and scrap rates.'
    ],
    botDialogue: 'Unnoticed machine drift inflates scrap losses. Our SAC cockpit provides real-time yield steering.',
    botPose: 'present',
    hotspots: [
      { x: 26, y: 32, label: 'Scrap Volume Spike', tooltip: 'Monitors real-time scrap quantity against production order thresholds.' },
      { x: 74, y: 56, label: 'Yield Variance Risk', tooltip: 'Tracks direct margin erosion from unrecovered material losses.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Plant Production, Quality & Yield Executive Overview',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c1_1.webp',
    description: 'Executive overview cockpit tracking 48.7 Lakh kg total production order volume, overall plant yield percentages, scrap rates, and rework trends. Provides instant multi-plant comparisons across stamping, welding, machining, and final assembly lines.',
    bullets: [
      'Real-time tracking of 48.7 Lakh kg production order execution volume.',
      'Monitors First-Pass Yield (FPY) across all operating manufacturing lines.',
      'Evaluates scrap percentage trends against certified quality tolerance targets.',
      'Compares plant performance benchmarks across regional manufacturing facilities.'
    ],
    botDialogue: 'Monitor plant output, yield rates, and scrap volume across all facilities in real time.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 30, label: 'Production Volume (48.7L kg)', tooltip: 'Total scheduled and confirmed manufacturing volume in S/4HANA.' },
      { x: 72, y: 58, label: 'First-Pass Yield %', tooltip: 'Percentage of units passing quality inspection on initial run.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Defect Root-Cause & Scrap Category Distribution',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c4_1.webp',
    description: 'Isolates scrap and defect root causes by machine work center, raw material batch, and operator shift. Distinguishes dimensional tolerances, surface defects, and metallurgical impurities to guide targeted preventative maintenance.',
    bullets: [
      'Classifies scrap losses by mechanical wear, temperature drift, and raw material defects.',
      'Pinpoints work centers with recurring quality variances in SAP QM.',
      'Correlates raw material supplier batches with downstream defect rates.',
      'Enables quality engineers to trigger automated non-conformance reports.'
    ],
    botDialogue: 'Isolate scrap root causes by work center, tooling age, and raw material batch.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 34, label: 'Defect Category Pareto', tooltip: 'Ranks defect types by financial loss and frequency of occurrence.' },
      { x: 70, y: 62, label: 'Work Center Breakdown', tooltip: 'Highlights specific machines exceeding acceptable scrap thresholds.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'S/4HANA PP & QM Datasphere Medallion Architecture',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c4_1.webp',
    description: 'Integrates SAP S/4HANA Production Planning (AFKO/AFPO), Quality Management (QALS/QAVE), and Material Documents (MATDOC) via clean core CDS views into SAP Datasphere. Delivers single-truth operational models to SAP Analytics Cloud.',
    bullets: [
      'Extracts live production confirmations and inspection lots from S/4HANA.',
      'Datasphere semantic modeling unifies PP order history with QM defect records.',
      'Maintains complete traceability from raw material batch to finished product serial.',
      'Zero ERP performance impact through governed analytical data products.'
    ],
    botDialogue: 'Harmonize S/4HANA PP order confirmations and QM inspection lots inside Datasphere.',
    botPose: 'laptop',
    hotspots: [
      { x: 32, y: 36, label: 'PP & QM Integration', tooltip: 'Extracts AFKO and QALS data directly via certified CDS views.' },
      { x: 68, y: 64, label: 'Datasphere Data Product', tooltip: 'Governed analytical model powering real-time SAC dashboards.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Work Center Yield Steering & Action Triage',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c1_1.webp',
    description: 'Enables plant supervisors to drill down from plant-level scrap trends to individual work centers, tool assemblies, and active shifts. Supports immediate recalibration work orders and material hold actions to contain quality spills.',
    bullets: [
      'Drill down from plant-wide scrap to specific stamping presses and CNC milling cells.',
      'Compares shift-to-shift operator quality consistency and scrap generation.',
      'Triggers automated calibration maintenance alerts directly into SAP PM.',
      'Restricts defective material lots to prevent shipment of non-conforming goods.'
    ],
    botDialogue: 'Drill down to specific CNC work centers and trigger instant recalibration maintenance.',
    botPose: 'point',
    hotspots: [
      { x: 28, y: 35, label: 'Work Center Drill-Down', tooltip: 'Navigates from plant summary directly to machine-level yield.' },
      { x: 72, y: 60, label: 'Shift Performance Matrix', tooltip: 'Evaluates production efficiency across morning, evening, and night shifts.' }
    ]
  },
  {
    type: 'impact',
    title: 'Quantified Scrap Reduction & Plant Margin ROI',
    imageUrl: '/assets/apps/manufacturing-yield-scrap/c1_1.webp',
    description: 'Delivers an 18% reduction in production scrap, saves over $280,000 annually in recovered raw materials, and boosts overall plant First-Pass Yield by 4.5% with zero custom ERP modifications.',
    bullets: [
      '18% Scrap Reduction: Recovers valuable raw materials through early defect detection.',
      '4.5% First-Pass Yield Increase: Minimizes expensive rework and production delays.',
      '$280,000+ Annual Savings: Direct bottom-line margin expansion per manufacturing facility.',
      '100% Clean Core: Seamless integration with SAP S/4HANA PP and QM modules.'
    ],
    botDialogue: 'Cut production scrap by 18% and save over $280,000 annually with real-time SAC steering.',
    botPose: 'present',
    metrics: [
      { value: '18%', label: 'Scrap Reduction', delta: '+18%' },
      { value: '4.5%', label: 'First-Pass Yield Boost', delta: '+4.5%' },
      { value: '$280K+', label: 'Annual Material Saved', delta: 'Net Profit' },
      { value: 'Zero', label: 'Core ERP Drift', delta: 'Clean Core' }
    ]
  }
];

updateAppCards('hanamorph', hanamorphCards);
updateAppCards('manufacturing-yield-scrap', mfgCards);

console.log('All remaining apps curated successfully!');
