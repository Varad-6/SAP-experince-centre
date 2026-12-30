const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const REPO_ROOT = process.cwd();
const APPS_DIR = path.join(REPO_ROOT, 'content', 'apps');
const ASSETS_DIR = path.join(REPO_ROOT, 'public', 'assets', 'apps');

async function processImages() {
  console.log('1. Processing high-resolution images from source documents...');

  // MRO Images
  const mroSrc = path.join(REPO_ROOT, 'temp_inspect', 'Asset_Reliability_MRO_Dashboard_Documentation', 'word', 'media');
  const mroDst = path.join(ASSETS_DIR, 'asset-reliability-mro');
  if (fs.existsSync(mroSrc)) {
    if (fs.existsSync(path.join(mroSrc, 'image1.jpg'))) {
      await sharp(path.join(mroSrc, 'image1.jpg')).webp({ quality: 85 }).toFile(path.join(mroDst, 'c1_1.webp'));
      await sharp(path.join(mroSrc, 'image1.jpg')).resize(600).webp({ quality: 80 }).toFile(path.join(mroDst, 'thumb.webp'));
    }
    if (fs.existsSync(path.join(mroSrc, 'image2.jpg'))) {
      await sharp(path.join(mroSrc, 'image2.jpg')).webp({ quality: 85 }).toFile(path.join(mroDst, 'c2_1.webp'));
    }
    if (fs.existsSync(path.join(mroSrc, 'image3.jpg'))) {
      await sharp(path.join(mroSrc, 'image3.jpg')).webp({ quality: 85 }).toFile(path.join(mroDst, 'c3_1.webp'));
    }
    console.log('  Processed Asset Reliability MRO images.');
  }

  // O2C Images
  const o2cSrc = path.join(REPO_ROOT, 'temp_inspect', 'O2C_Receivables_Intelligence_Dashboard_Documentation (2)', 'word', 'media');
  const o2cDst = path.join(ASSETS_DIR, 'o2c-receivables');
  if (fs.existsSync(o2cSrc)) {
    // 40c0...jpg is Executive Overview
    const img1 = path.join(o2cSrc, '40c07dbeb6247ce63c7852546871f1b4944b0ea9.jpg');
    const img2 = path.join(o2cSrc, '617af6b028f103335816e04b21151470cb7e67b1.jpg');
    const img3 = path.join(o2cSrc, 'c98e101e6726e02144718434d70a7f1ea3b8780e.jpg');
    if (fs.existsSync(img1)) {
      await sharp(img1).webp({ quality: 85 }).toFile(path.join(o2cDst, 'c1_1.webp'));
      await sharp(img1).resize(600).webp({ quality: 80 }).toFile(path.join(o2cDst, 'thumb.webp'));
    }
    if (fs.existsSync(img2)) {
      await sharp(img2).webp({ quality: 85 }).toFile(path.join(o2cDst, 'c2_1.webp'));
    }
    if (fs.existsSync(img3)) {
      await sharp(img3).webp({ quality: 85 }).toFile(path.join(o2cDst, 'c3_1.webp'));
    }
    console.log('  Processed O2C Receivables images.');
  }

  // P2P Images
  const p2pSrc = path.join(REPO_ROOT, 'temp_inspect', 'Procure_to_Pay_Documentation', 'word', 'media');
  const p2pDst = path.join(ASSETS_DIR, 'procure-to-pay');
  if (fs.existsSync(p2pSrc)) {
    if (fs.existsSync(path.join(p2pSrc, 'image1.png'))) {
      await sharp(path.join(p2pSrc, 'image1.png')).webp({ quality: 85 }).toFile(path.join(p2pDst, 'c1_1.webp'));
      await sharp(path.join(p2pSrc, 'image1.png')).resize(600).webp({ quality: 80 }).toFile(path.join(p2pDst, 'thumb.webp'));
    }
    if (fs.existsSync(path.join(p2pSrc, 'image2.png'))) {
      await sharp(path.join(p2pSrc, 'image2.png')).webp({ quality: 85 }).toFile(path.join(p2pDst, 'c2_1.webp'));
    }
    if (fs.existsSync(path.join(p2pSrc, 'image3.png'))) {
      await sharp(path.join(p2pSrc, 'image3.png')).webp({ quality: 85 }).toFile(path.join(p2pDst, 'c3_1.webp'));
    }
    console.log('  Processed Procure to Pay images.');
  }
}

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

async function main() {
  await processImages();

  // 1. ASSET RELIABILITY MRO (from SAC/Asset_Reliability_MRO_Dashboard_Documentation.docx)
  const mroCards = [
    {
      type: 'live-ui',
      title: 'Cement Plant Downtime & Unplanned Outage Risk',
      imageUrl: '/assets/apps/asset-reliability-mro/c1_1.webp',
      description: 'ABC Cement operates heavy rotary kilns, raw mills, and ball mills where unscheduled downtime costs thousands of dollars per hour. Plant maintenance teams struggle to correlate Mean Time Between Failures (MTBF) with critical MRO spare parts stock, leading to delayed repairs and inflated emergency courier costs.',
      bullets: [
        'Unscheduled equipment failure on critical kiln lines costs $14,000 per hour of downtime.',
        'Maintenance supervisors lack real-time correlation between work orders and warehouse spares.',
        'Emergency part stockouts inflate procurement costs by up to 35% through expedited freight.',
        'Decentralized maintenance spreadsheets prevent predictive failure analysis across plants.'
      ],
      botDialogue: 'Unplanned kiln downtime costs thousands per hour. Our SAC cockpit correlates MTBF with MRO spares in real time.',
      botPose: 'present',
      hotspots: [
        { x: 26, y: 32, label: 'Plant Availability Monitor', tooltip: 'Monitors overall plant availability against the 95% target.' },
        { x: 74, y: 58, label: 'Unscheduled Downtime Cost', tooltip: 'Tracks direct production loss per hour of kiln outage.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Maintenance Head Operational Cockpit (MTBF & MTTR)',
      imageUrl: '/assets/apps/asset-reliability-mro/c1_1.webp',
      description: 'The Maintenance Head Cockpit provides executive visibility into Mean Time Between Failures (MTBF 184 hrs vs 200 hrs target), Mean Time to Repair (MTTR 4.2 hrs vs 4.0 hrs target), and overall Plant Availability (94.8%). Enables immediate drill-down by production unit, equipment classification, and failure symptom.',
      bullets: [
        'Live tracking of MTBF at 184 hours against the 200-hour enterprise benchmark.',
        'Monitors MTTR at 4.2 hours with breakdown of mechanical, electrical, and hydraulic causes.',
        'Highlights top 5 critical assets at risk of imminent breakdown based on vibration sensor thresholds.',
        'Tracks open corrective vs preventative work order ratios across maintenance crews.'
      ],
      botDialogue: 'Track live MTBF and MTTR metrics with instant drill-down to failing equipment components.',
      botPose: 'tablet',
      hotspots: [
        { x: 28, y: 30, label: 'MTBF Metric (184h)', tooltip: 'Mean Time Between Failures across primary production kilns.' },
        { x: 72, y: 55, label: 'MTTR Metric (4.2h)', tooltip: 'Mean Time to Repair tracking maintenance crew response velocity.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Store Head MRO Inventory & Stockout Risk Analysis',
      imageUrl: '/assets/apps/asset-reliability-mro/c2_1.webp',
      description: 'The Store Head Cockpit balances MRO carrying costs with operational continuity. Identifies critical spare parts at risk of stockout, monitors inventory turnover ratios (3.4x), and highlights non-moving MRO inventory to prevent working capital entrapment.',
      bullets: [
        'Correlates high-wear spare parts with scheduled maintenance work orders in SAP PM.',
        'Flags critical stockout risks for ball mill liners, crusher bearings, and conveyor belts.',
        'Evaluates MRO inventory turnover at 3.4x against target carrying cost benchmarks.',
        'Identifies dead and non-moving spare parts aged over 365 days to free up working capital.'
      ],
      botDialogue: 'Prevent emergency spare part stockouts while eliminating non-moving MRO inventory.',
      botPose: 'point',
      hotspots: [
        { x: 30, y: 34, label: 'Critical Spares Stockout Risk', tooltip: 'Highlights wear components below minimum safety stock levels.' },
        { x: 70, y: 60, label: 'Inventory Turnover (3.4x)', tooltip: 'Measures MRO inventory utilization across maintenance cycles.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'S/4HANA PM & MM Clean Core Medallion Architecture',
      imageUrl: '/assets/apps/asset-reliability-mro/c3_1.webp',
      description: 'Extracts maintenance notifications (QMEL), maintenance work orders (AFIH/AFKO), equipment master records (EQUZ/IFLOT), and material documents (MSEG) from SAP S/4HANA via CDS Views. Harmonizes data inside SAP Datasphere Data Products for governed SAC consumption.',
      bullets: [
        'Direct CDS view extraction from SAP S/4HANA Plant Maintenance and Materials Management.',
        'Replaces batch ETL with continuous semantic modeling inside SAP Datasphere.',
        'Eliminates duplicate master data through automated equipment-to-material lineage mapping.',
        'Complies strictly with SAP Clean Core guidelines with zero core ERP modification.'
      ],
      botDialogue: 'Datasphere unifies S/4HANA PM work orders and MM spares into clean analytical data products.',
      botPose: 'laptop',
      hotspots: [
        { x: 32, y: 36, label: 'S/4HANA PM Extraction', tooltip: 'Extracts live notifications and work orders via CDS views.' },
        { x: 68, y: 62, label: 'Datasphere Data Product', tooltip: 'Provides governed semantic models directly to SAP Analytics Cloud.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Component Failure Drill-Down & Root-Cause Audit',
      imageUrl: '/assets/apps/asset-reliability-mro/c3_1.webp',
      description: 'Enables engineers to drill down from plant-wide availability to individual machinery assemblies, sub-assemblies, and failure codes. Evaluates failure patterns, technician response times, and part replacement histories to prevent recurring outages.',
      bullets: [
        'Drill down from plant level to individual crusher motors, gearboxes, and kiln drives.',
        'Analyzes failure patterns across ISO 14224 standardized maintenance failure codes.',
        'Inspects historical repair quality and technician certification records.',
        'Automatically triggers preventative maintenance schedule adjustments in SAP PM.'
      ],
      botDialogue: 'Drill down from plant-level availability to individual component failure codes in seconds.',
      botPose: 'point',
      hotspots: [
        { x: 28, y: 35, label: 'Equipment Drill-Down', tooltip: 'Navigates from plant hierarchy directly to equipment serial numbers.' },
        { x: 72, y: 65, label: 'Root Cause Codes', tooltip: 'Classifies failure root causes by mechanical, electrical, and operator error.' }
      ]
    },
    {
      type: 'impact',
      title: 'Quantified Reliability & Maintenance ROI',
      imageUrl: '/assets/apps/asset-reliability-mro/c1_1.webp',
      description: 'Delivers a 22% improvement in MTBF, reduces emergency maintenance overtime by 18%, and optimizes MRO spare parts inventory by 15%, saving over $420,000 annually per production facility.',
      bullets: [
        '22% MTBF Boost: Extends runtime between unplanned equipment stoppages.',
        '18% Overtime Cut: Reduces emergency weekend repairs through predictive scheduling.',
        '15% MRO Working Capital Saved: Eliminates redundant spare parts stock holdings.',
        'Zero Data Lag: Replaces weekly Excel extracts with real-time SAC analytical steering.'
      ],
      botDialogue: 'Boost equipment MTBF by 22% and cut emergency maintenance spend with real-time SAC steering.',
      botPose: 'present',
      metrics: [
        { value: '22%', label: 'MTBF Improvement', delta: '+22%' },
        { value: '18%', label: 'Overtime Cost Cut', delta: '+18%' },
        { value: '15%', label: 'MRO Inventory Savings', delta: '+15%' },
        { value: '94.8%', label: 'Plant Availability', delta: 'Target 95%' }
      ]
    }
  ];

  // 2. O2C RECEIVABLES INTELLIGENCE (from SAC/O2C_Receivables_Intelligence_Dashboard_Documentation (2).docx)
  const o2cCards = [
    {
      type: 'live-ui',
      title: 'Working Capital Squeeze & Fragmented O2C Reporting',
      imageUrl: '/assets/apps/o2c-receivables/c1_1.webp',
      description: 'A Tier-1 auto-component manufacturer with 3 company codes (India 1000, Europe 2000, Americas 3000) sells to OEMs on 45-90 day terms while paying raw material suppliers on 30 days. Weekly Excel extracts between SD order books and FI-AR ledgers create blind spots, causing disputes to surface late and DSO to drift upward.',
      bullets: [
        'OEM payment terms (45-90 days) vs supplier terms (30 days) create working capital squeeze.',
        'Weekly Excel extracts fragment sales order visibility from accounts receivable ledgers.',
        'Credit limit blocks are reactive, halting high-margin shipments unexpectedly.',
        'DSO drifts upward to 136 days due to delayed billing dispute investigations.'
      ],
      botDialogue: 'Fragmented SD and FI extracts squeeze working capital. O2C Intelligence unifies receivables in real time.',
      botPose: 'present',
      hotspots: [
        { x: 26, y: 30, label: 'DSO Monitor (136 Days)', tooltip: 'Days Sales Outstanding tracking cash collection lag.' },
        { x: 74, y: 55, label: 'Revenue at Risk (177.7 Cr)', tooltip: 'Identifies open receivables exceeding approved credit limits.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Executive Receivables & Credit Utilization Overview',
      imageUrl: '/assets/apps/o2c-receivables/c1_1.webp',
      description: 'One-screen command center monitoring Total Revenue (75.40 Cr), Open Receivables (9.19 Cr), DSO (136 days), Credit Utilization (63.04%), and Revenue at Risk (177.76 Cr). Filters dynamically across Company Code, Customer Group, City, and AR Status.',
      bullets: [
        'Consolidated executive view across Indian domestic and European/American export operations.',
        'Real-time tracking of 75.40 Cr revenue and 9.19 Cr open accounts receivable.',
        'Credit utilization gauge monitors enterprise credit exposure at 63.04%.',
        'Dynamic multi-dimensional slicing by customer credit rating, region, and payment terms.'
      ],
      botDialogue: 'Monitor company-wide receivables, credit exposure, and DSO in a unified executive view.',
      botPose: 'tablet',
      hotspots: [
        { x: 28, y: 32, label: 'Total Revenue (75.4 Cr)', tooltip: 'Gross billed revenue across all operating company codes.' },
        { x: 72, y: 58, label: 'Credit Utilization (63%)', tooltip: 'Measures total drawn credit lines against approved limits.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Customer Aging Buckets & Dispute Triage',
      imageUrl: '/assets/apps/o2c-receivables/c2_1.webp',
      description: 'Segment receivables into standard aging intervals (0-30, 31-60, 61-90, and >90 days). Pinpoints chronic delinquent accounts, distinguishes commercial pricing disputes from logistics delivery delays, and triggers automated dunning workflows.',
      bullets: [
        'Categorizes open invoices into granular aging buckets from 0 to over 90 days.',
        'Isolates commercial invoice disputes from missing proof-of-delivery delays.',
        'Evaluates Collection Effectiveness Index (CEI) across key customer accounts.',
        'Prioritizes collection follow-ups based on invoice value and aging severity.'
      ],
      botDialogue: 'Segment open receivables by aging buckets to prioritize high-value collection actions.',
      botPose: 'point',
      hotspots: [
        { x: 30, y: 35, label: 'Aging Buckets (>90 Days)', tooltip: 'Highlights overdue receivables requiring immediate legal or executive intervention.' },
        { x: 70, y: 62, label: 'Dispute Classification', tooltip: 'Categorizes disputed invoices by pricing mismatch, quality rejection, or billing error.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Datasphere Medallion Lineage & S/4HANA CDS Views',
      imageUrl: '/assets/apps/o2c-receivables/c3_1.webp',
      description: 'Architected on SAP Datasphere with a 3-tier medallion data model. Integrates billing documents (VBRK/VBRP), open customer items (BSID/BSAD), and customer master data (KNA1) from S/4HANA via clean core CDS views into governed SAC Data Products.',
      bullets: [
        'Harmonizes SD billing lines with FI-AR open and cleared customer accounting items.',
        'Bronze, Silver, and Gold Datasphere modeling enforces single measure definitions.',
        'Eliminates duplicate calculated measures inside SAC stories for strict governance.',
        'Real-time delta refresh captures payments and credit memo clearances automatically.'
      ],
      botDialogue: 'Datasphere models S/4HANA SD and FI-AR data products for single-truth financial reporting.',
      botPose: 'laptop',
      hotspots: [
        { x: 32, y: 36, label: 'S/4HANA CDS Lineage', tooltip: 'Maps BSID, BSAD, and VBRK tables directly to Datasphere entities.' },
        { x: 68, y: 64, label: 'Medallion Architecture', tooltip: 'Governed data modeling ensures audit consistency across all reports.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Credit Limit Steering & OEM Contract Performance',
      imageUrl: '/assets/apps/o2c-receivables/c2_1.webp',
      description: 'Proactively evaluates customer credit health before releasing high-volume deliveries. Tracks credit limit breaches, early payment discount capture rates, and customer-specific payment behavior patterns to safeguard working capital.',
      bullets: [
        'Dynamic credit checks evaluate real-time exposure before sales order confirmation.',
        'Identifies customers exceeding approved credit limits to prevent bad debt write-offs.',
        'Tracks payment performance trends by product line and customer industry vertical.',
        'Automates credit review workflows between sales directors and credit controllers.'
      ],
      botDialogue: 'Safeguard working capital by steering credit limits and evaluating OEM payment discipline.',
      botPose: 'point',
      hotspots: [
        { x: 28, y: 34, label: 'Credit Limit Thresholds', tooltip: 'Automated warnings when customer receivables reach 90% of credit capacity.' },
        { x: 72, y: 60, label: 'Payment Behavior Trend', tooltip: 'Analyzes historical payment velocity to predict quarterly cash inflows.' }
      ]
    },
    {
      type: 'impact',
      title: 'Quantified Working Capital Acceleration & ROI',
      imageUrl: '/assets/apps/o2c-receivables/c1_1.webp',
      description: 'Cuts DSO by 14 days, recovers over 25% of aged overdue receivables within the first quarter, and delivers 99.4% predictability in quarterly cash flow forecasting.',
      bullets: [
        '14-Day DSO Reduction: Accelerates operating cash inflow by millions per quarter.',
        '25% Overdue Recovery: Recovers chronically aged receivables through structured triage.',
        '99.4% Cash Flow Precision: Replaces guesswork with predictive payment modeling.',
        '100% Clean Core: Seamless integration across SD and FI-AR without core ERP drift.'
      ],
      botDialogue: 'Compress DSO by 14 days and recover aged receivables with unified O2C intelligence.',
      botPose: 'present',
      metrics: [
        { value: '14-Day', label: 'DSO Reduction', delta: '+14 Days' },
        { value: '25%', label: 'Overdue Recovery', delta: '+25%' },
        { value: '99.4%', label: 'Cash Flow Precision', delta: 'Predictive' },
        { value: '63%', label: 'Credit Utilization', delta: 'Controlled' }
      ]
    }
  ];

  // 3. PROCURE TO PAY (from SAC/Procure_to_Pay_Documentation.docx)
  const p2pCards = [
    {
      type: 'live-ui',
      title: 'Procure-to-Pay Visibility Gap & Spend Leakage',
      imageUrl: '/assets/apps/procure-to-pay/c1_1.webp',
      description: 'Procurement, receiving dock, and accounts payable teams operate in separate functional silos. Without a consolidated thread from purchase order commitment to goods receipt and vendor payment, enterprises suffer from off-contract spend, late payment penalties, and uncaptured early-payment discounts.',
      bullets: [
        'Procurement, warehouse receiving, and accounts payable work in disconnected views.',
        'Lack of commitment visibility leads to unmanaged budget overruns across cost centers.',
        'Unmatched delivery receipts delay invoice processing and trigger supplier disputes.',
        'Finance teams miss lucrative early-payment discounts due to slow approval cycles.'
      ],
      botDialogue: 'Connect procurement commitments, warehouse receiving, and invoice processing into a single cockpit.',
      botPose: 'present',
      hotspots: [
        { x: 26, y: 32, label: 'Procurement Spend Commitment', tooltip: 'Monitors total purchase order commitments across all company divisions.' },
        { x: 74, y: 56, label: 'Delivered vs Invoiced Gap', tooltip: 'Highlights goods receipts pending supplier invoice submission.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Executive Procurement & Financial Spend Overview',
      imageUrl: '/assets/apps/procure-to-pay/c1_1.webp',
      description: 'The Executive Overview cockpit provides C-level visibility into total purchase order spend, goods receipt execution rates, supplier invoice matching status, and open accounts payable liabilities across all operating plants.',
      bullets: [
        'Comprehensive executive view of global purchasing commitments and cash outflows.',
        'Tracks spend under management and contract compliance rates across supplier categories.',
        'Monitors average PR-to-PO conversion cycle times to optimize procurement velocity.',
        'Highlights top 10 vendor exposures and strategic supplier dependencies.'
      ],
      botDialogue: 'Gain complete executive command over enterprise spend, supplier delivery rates, and AP liabilities.',
      botPose: 'tablet',
      hotspots: [
        { x: 28, y: 30, label: 'Spend Under Management', tooltip: 'Tracks contracted vs non-contracted procurement spend.' },
        { x: 72, y: 58, label: 'Open AP Position', tooltip: 'Current accounts payable liabilities categorized by payment due dates.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Supplier Delivery Performance & On-Time In-Full (OTIF)',
      imageUrl: '/assets/apps/procure-to-pay/c2_1.webp',
      description: 'The Procurement & Delivery Performance page evaluates supplier reliability using On-Time In-Full (OTIF) metrics. Identifies chronic shipment delays, partial delivery bottlenecks, and quality rejections at receiving docks before they impact production lines.',
      bullets: [
        'Calculates real-time supplier OTIF percentages against contractual delivery milestones.',
        'Identifies suppliers with recurring lead-time variance and stockout risks.',
        'Monitors warehouse goods receipt processing turnaround times in SAP MM.',
        'Provides objective vendor scorecard data to support strategic contract negotiations.'
      ],
      botDialogue: 'Evaluate supplier delivery reliability with real-time OTIF tracking and lead-time analytics.',
      botPose: 'point',
      hotspots: [
        { x: 30, y: 34, label: 'Supplier OTIF Scorecard', tooltip: 'Measures On-Time In-Full delivery compliance across key vendors.' },
        { x: 70, y: 62, label: 'Receiving Dock Turnaround', tooltip: 'Tracks warehouse intake speed from truck arrival to MIGO posting.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Invoice Processing Velocity & Accounts Payable Aging',
      imageUrl: '/assets/apps/procure-to-pay/c3_1.webp',
      description: 'The Invoice & Accounts Payable Review cockpit monitors invoice verification cycles, GR/IR clearing balances, and accounts payable aging. Ensures compliant payment prioritization while capturing available dynamic vendor discounts.',
      bullets: [
        'Tracks invoice verification cycle times from intake to final SAP MIRO posting.',
        'Monitors open GR/IR clearing balances to identify unbilled goods receipts.',
        'Enforces payment priority rules including statutory compliance windows.',
        'Maximizes early-payment cash discounts through accelerated invoice clearance.'
      ],
      botDialogue: 'Accelerate invoice approvals to capture early-payment discounts and eliminate AP bottlenecks.',
      botPose: 'laptop',
      hotspots: [
        { x: 32, y: 36, label: 'GR/IR Clearing Balance', tooltip: 'Reconciles open goods receipts against incoming supplier invoices.' },
        { x: 68, y: 64, label: 'Early Discount Capture', tooltip: 'Tracks financial savings captured through prompt payment settlement.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Data Sources & Model Structure (MM, FI-AP & Datasphere)',
      imageUrl: '/assets/apps/procure-to-pay/c2_1.webp',
      description: 'Unified analytical data pipeline extracting Purchase Orders (EKKO/EKPO), Purchase Order History (EKBE), Invoice Documents (RBKP/RSEG), and Vendor Accounting Items (BSIK/BSAK) from SAP S/4HANA via clean core CDS views into SAP Datasphere.',
      bullets: [
        'Direct extraction from SAP S/4HANA MM and FI-AP modules using verified CDS views.',
        'Eliminates custom ABAP staging tables by leveraging SAP Datasphere semantic models.',
        'Maintains full document chain traceability from Purchase Requisition to Bank Clearing.',
        'Ensures single-source financial truth across procurement and accounts payable teams.'
      ],
      botDialogue: 'Harmonize MM purchasing, MIGO receipts, and FI-AP invoices through Datasphere semantic models.',
      botPose: 'point',
      hotspots: [
        { x: 28, y: 35, label: 'S/4HANA MM & FI Extraction', tooltip: 'Extracts EKKO, EKPO, EKBE, and RBKP data via standardized CDS views.' },
        { x: 72, y: 60, label: 'Document Chain Lineage', tooltip: 'Maintains complete audit linkage from PR to PO to GR to Invoice.' }
      ]
    },
    {
      type: 'impact',
      title: 'Quantified Procure-to-Pay Efficiency & ROI',
      imageUrl: '/assets/apps/procure-to-pay/c1_1.webp',
      description: 'Compresses end-to-end P2P cycle times by 35%, reduces off-contract spend by 12%, and captures 100% of available supplier early-payment cash discounts.',
      bullets: [
        '35% Faster Cycle Times: Accelerates the entire procure-to-pay workflow across plants.',
        '12% Off-Contract Spend Cut: Drives purchasing volume to approved corporate agreements.',
        '100% Discount Capture: Eliminates late-processing penalties and captures terms savings.',
        'Complete Transparency: Single-pane visibility across procurement, logistics, and finance.'
      ],
      botDialogue: 'Compress P2P cycle times by 35% and capture 100% of supplier cash discounts with unified analytics.',
      botPose: 'present',
      metrics: [
        { value: '35%', label: 'P2P Cycle Velocity', delta: '+35%' },
        { value: '12%', label: 'Spend Under Management', delta: '+12%' },
        { value: '100%', label: 'Early Discount Capture', delta: 'Optimized' },
        { value: 'Zero', label: 'Ledger Variance', delta: 'Clean Core' }
      ]
    }
  ];

  // 4. REVENUE ANALYTICS (from SAC/Revenue Analytics.docx)
  const revAnalyticsCards = [
    {
      type: 'live-ui',
      title: 'Fragmented Sales Visibility & Margin Blind Spots',
      imageUrl: '/assets/apps/revenue-analytics/c1_1.webp',
      description: 'Enterprises struggle to gain a clear and consolidated view of revenue and profitability across customers, products, sales organizations, and geographic regions. Sales and financial data distributed across disparate systems delays strategic decision-making and obscures true margin drivers.',
      bullets: [
        'Sales and financial data scattered across separate operational systems.',
        'Delayed visibility into Gross Margin performance across business divisions.',
        'Difficulty isolating high-profit customer segments from margin-eroding accounts.',
        'Manual reporting effort delays executive revenue reviews by days or weeks.'
      ],
      botDialogue: 'Fragmented sales and financial data creates margin blind spots. Our SAC solution provides single-truth clarity.',
      botPose: 'present',
      hotspots: [
        { x: 26, y: 30, label: 'Gross Margin Visibility', tooltip: 'Real-time tracking of gross margin percentage across all operating divisions.' },
        { x: 74, y: 55, label: 'Reporting Velocity Lag', tooltip: 'Replaces delayed manual spreadsheets with continuous analytical updates.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Executive Revenue & Gross Margin Performance Cockpit',
      imageUrl: '/assets/apps/revenue-analytics/c1_1.webp',
      description: 'Provides executive leadership with a single, trusted dashboard monitoring Net Revenue, Gross Margin, Gross Margin %, and Average Selling Price (ASP). Enables dynamic filtering by Company Code, Sales Organization, Customer Group, and Region.',
      bullets: [
        'Comprehensive executive view of global revenue and gross margin trends.',
        'Monitors Gross Margin % in real time against strategic profitability targets.',
        'Evaluates Average Selling Price (ASP) trends across volume and product categories.',
        'Dynamic multi-dimensional slicing across operating sales divisions and territories.'
      ],
      botDialogue: 'Track revenue, gross margin %, and ASP trends across all sales organizations in real time.',
      botPose: 'tablet',
      hotspots: [
        { x: 28, y: 32, label: 'Net Revenue KPI', tooltip: 'Measures total value generated from sales transactions.' },
        { x: 72, y: 58, label: 'Gross Margin %', tooltip: 'Indicates real-time profitability after direct product costs.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Customer Profitability & Contribution Analysis',
      imageUrl: '/assets/apps/revenue-analytics/c3_1.webp',
      description: 'Identifies key customer accounts driving the highest revenue and net contribution margin. Pinpoints high-volume but low-margin clients, enabling commercial directors to negotiate optimized pricing and payment terms.',
      bullets: [
        'Ranks customer accounts by net revenue contribution and gross margin yield.',
        'Exposes customer accounts operating below target profitability thresholds.',
        'Monitors average revenue per customer across commercial market segments.',
        'Supports data-driven contract renewal and pricing tier negotiations.'
      ],
      botDialogue: 'Identify top customer revenue contributors and pinpoint accounts with margin expansion potential.',
      botPose: 'point',
      hotspots: [
        { x: 30, y: 34, label: 'Customer Contribution', tooltip: 'Measures revenue and margin contribution by individual customer accounts.' },
        { x: 70, y: 60, label: 'Margin Expansion Potential', tooltip: 'Identifies accounts with pricing improvement opportunities.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Product Portfolio Performance & Material Group Profitability',
      imageUrl: '/assets/apps/revenue-analytics/c4_1.webp',
      description: 'Evaluates product portfolio velocity across material groups and individual SKUs. Analyzes quantity sold against unit gross margins to optimize product mix, retire unprofitable items, and focus sales teams on high-return offerings.',
      bullets: [
        'Analyzes product sales performance across material groups and finished goods.',
        'Correlates quantity sold with unit production costs to evaluate true profitability.',
        'Highlights top-performing product lines driving operating cash flow.',
        'Identifies margin-diluting SKUs requiring price restructuring or phase-out.'
      ],
      botDialogue: 'Optimize your product mix by evaluating SKU volume, unit cost, and realized gross margin.',
      botPose: 'laptop',
      hotspots: [
        { x: 32, y: 36, label: 'Product Revenue Breakdown', tooltip: 'Measures revenue contribution across products and material groups.' },
        { x: 68, y: 62, label: 'Unit Margin Analytics', tooltip: 'Calculates net profit margin per unit sold across product tiers.' }
      ]
    },
    {
      type: 'live-ui',
      title: 'Datasphere Semantic Architecture & Data Product Governance',
      imageUrl: '/assets/apps/revenue-analytics/architecture.webp',
      description: 'Revenue and profitability data is extracted directly from SAP S/4HANA Private Cloud via CDS Views and continuously integrated into SAP Datasphere. Datasphere organizes information into governed, reusable Data Products consumed directly by SAP Analytics Cloud.',
      bullets: [
        'Continuous data integration from SAP S/4HANA Private Cloud CDS views into Datasphere.',
        'Enriches and harmonizes data across customers, materials, company codes, and geographies.',
        'Packages curated analytical models into reusable, governed Data Products.',
        'Ensures high-performance, enterprise-grade reporting with strict Clean Core compliance.'
      ],
      botDialogue: 'Datasphere transforms S/4HANA CDS views into governed Data Products for seamless SAC reporting.',
      botPose: 'point',
      hotspots: [
        { x: 28, y: 35, label: 'S/4HANA CDS Extraction', tooltip: 'Direct extraction from S/4HANA billing and ledger CDS views.' },
        { x: 72, y: 64, label: 'Datasphere Data Products', tooltip: 'Reusable analytical models delivered with zero data redundancy.' }
      ]
    },
    {
      type: 'impact',
      title: 'Quantified Revenue Optimization & Reporting ROI',
      imageUrl: '/assets/apps/revenue-analytics/c1_1.webp',
      description: 'Delivers 99.4% gross margin forecast accuracy, reduces manual monthly reporting effort by 40%, and accelerates executive performance insights from weeks to seconds.',
      bullets: [
        '99.4% Margin Precision: Eliminates reconciliation discrepancies between sales and financial ledgers.',
        '40% Reporting Effort Cut: Replaces manual spreadsheet consolidation with automated analytics.',
        'Faster Business Decisions: Delivers instant KPI-driven insights to executive steering committees.',
        'Scalable Foundation: Unified Datasphere data architecture ready for predictive AI forecasting.'
      ],
      botDialogue: 'Achieve 99.4% margin precision and slash manual reporting effort with SAP Datasphere and SAC.',
      botPose: 'present',
      metrics: [
        { value: '99.4%', label: 'Margin Accuracy', delta: 'Precision' },
        { value: '40%', label: 'Reporting Effort Cut', delta: '+40%' },
        { value: 'Real-Time', label: 'Insight Velocity', delta: 'Instant' },
        { value: '100%', label: 'Clean Core Compliant', delta: 'Datasphere' }
      ]
    }
  ];

  updateAppCards('asset-reliability-mro', mroCards);
  updateAppCards('o2c-receivables', o2cCards);
  updateAppCards('procure-to-pay', p2pCards);
  updateAppCards('revenue-analytics', revAnalyticsCards);

  console.log('\nAll source-aligned updates applied successfully!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
