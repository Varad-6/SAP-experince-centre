const fs = require('fs');
const path = require('path');

const APPS_DIR = path.join(process.cwd(), 'content', 'apps');

function updateAppCards(slug, newCards) {
  const filePath = path.join(APPS_DIR, `${slug}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  // Format each card to adhere strictly to CardSchema
  const total = newCards.length;
  data.cards = newCards.map((c, i) => {
    const cardIndex = i;
    const cardId = `card-${i + 1}`;
    const badge = `${i + 1} of ${total}`;
    
    // Build description blocks
    let descObj;
    if (typeof c.description === 'string') {
      const paras = c.description.split('\n\n').filter(Boolean);
      descObj = {
        plain: c.description,
        blocks: paras.map(p => ({ type: 'p', text: p })),
        source: `content/curated/${slug}.json`,
        words: c.description.split(/\s+/).length,
      };
    } else {
      descObj = c.description;
    }

    return {
      index: cardIndex,
      id: cardId,
      type: c.type || 'live-ui',
      title: c.title,
      subtitle: c.subtitle || data.title,
      description: descObj,
      bullets: c.bullets || [],
      botDialogue: c.botDialogue,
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

// 1. PODZO
const podzoCards = [
  {
    type: 'live-ui',
    title: 'Paper Billing Delays & Scale Shrinkage',
    imageUrl: '/assets/apps/podzo/c1_1.webp',
    description: 'Manual logistics execution relies on paper bilties and physical courier receipts, causing 14-day billing delays. Unreconciled weighbridge scale discrepancies create unrecovered transit shrinkage. Manual invoice entry in SAP MIRO leads to costly error rates and audit exposure.',
    bullets: [
      '14-day paper courier lag freezes carrier cash flows.',
      'Weighbridge scale discrepancies cause unrecovered transit shrinkage.',
      'Manual paper invoice entry causes frequent SAP MIRO posting exceptions.',
      'Physical bilties and WhatsApp dispatches create severe audit exposure.'
    ],
    botDialogue: 'Paper bilties and weighbridge shrinkage freeze cash flow. PODZO turns freight settlement touchless.',
    botPose: 'present',
    hotspots: [
      { x: 25, y: 24, label: 'Courier Billing Lag', tooltip: '14-day paper courier delay freezes carrier payments.' },
      { x: 75, y: 30, label: 'Scale Discrepancies', tooltip: 'Weighbridge scale discrepancies cause unrecovered transit shrinkage.' },
      { x: 38, y: 56, label: 'Manual Entry Errors', tooltip: 'Manual paper invoice entry causes frequent SAP errors.' },
      { x: 76, y: 76, label: 'Audit Exposure', tooltip: 'Paper bilties and WhatsApp create severe audit risks.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'S/4HANA Order Intake & Carrier Quotas',
    imageUrl: '/assets/apps/podzo/c4_1.webp',
    description: 'Inspects live SAP line items and outbound deliveries in real time. Validates cargo specifications and assigns complete Sales Orders directly to certified logistics partners, balancing payload capacities across approved transporter contracts.',
    bullets: [
      'Syncs live Sales Orders directly from SAP S/4HANA with zero ERP core drift.',
      'Inspects open delivery line items and validates cargo quantities.',
      'Distributes delivery quotas to contracted transporter partners automatically.',
      'Instantly notifies carriers to accept allocated dispatch jobs.'
    ],
    botDialogue: 'Sync live S/4HANA Sales Orders and allocate carrier tonnages automatically.',
    botPose: 'point',
    hotspots: [
      { x: 25, y: 24, label: 'SAP Delivery Inspection', tooltip: 'Inspects live SAP line items and outbound deliveries.' },
      { x: 75, y: 30, label: 'Quota Allocation', tooltip: 'Validates cargo quantities before assigning carrier quotas.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Origin Weighbridge Dispatch & Security Gate',
    imageUrl: '/assets/apps/podzo/c6_1.webp',
    description: 'Transporters assign licensed fleet drivers and matched vehicles. Siding supervisors capture certified origin gross and tare weights, validate driver OTP security credentials, and authorize gate entry for secure loading.',
    bullets: [
      'Transporters assign licensed drivers and matched vehicle capacities.',
      'Validates driver OTP code and mobile identity credentials.',
      'Completes mandatory vehicle roadworthiness checklist before gate entry.',
      'Captures certified origin weighbridge gross and tare payload weights.'
    ],
    botDialogue: 'Authorize driver gate entry and capture certified origin scale weights.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 34, label: 'Driver OTP Validation', tooltip: 'Validates driver OTP code and identity credentials.' },
      { x: 72, y: 58, label: 'Origin Tare Weight', tooltip: 'Captures certified origin weighbridge gross and tare weights.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Dual Scale Net Payload & Shrinkage Check',
    imageUrl: '/assets/apps/podzo/c7_1.webp',
    description: 'Captures destination yard gross and tare weights upon arrival. Automatically cross-reconciles origin dispatch weights against received payload, computing real-time weight variance and transit shrinkage percentages to flag out-of-tolerance trips.',
    bullets: [
      'Captures destination yard gross and tare scale weights in real time.',
      'Reconciles origin dispatch payload against received destination weight.',
      'Calculates weight variance and transit shrinkage percentage instantly.',
      'Automatically flags out-of-tolerance deliveries before cargo unloading.'
    ],
    botDialogue: 'Reconcile origin and destination weights instantly to prevent unrecovered transit loss.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 32, label: 'Destination Scale Weight', tooltip: 'Captures destination yard gross and tare weights.' },
      { x: 70, y: 64, label: 'Shrinkage Variance', tooltip: 'Calculates real-time weight variance and shrinkage percentage.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Multimodal Bilty OCR & Receiver Stamp Verification',
    imageUrl: '/assets/apps/podzo/c8_1.webp',
    description: 'Multimodal computer vision audits physical scanned bilties, paper delivery challans, and customer receiving stamps. Detects discrepancies between physical delivery acknowledgments and SAP delivery records before invoice generation.',
    bullets: [
      'Audits multimodal AI extraction against SAP delivery line items.',
      'Detects physical receiver stamps and signatures using computer vision.',
      'Automatically blocks SAP MIRO posting when discrepancies exceed tolerances.',
      'Enables logistics auditors to review exceptions before payment release.'
    ],
    botDialogue: 'Computer vision verifies physical receiver stamps and signed delivery receipts.',
    botPose: 'point',
    hotspots: [
      { x: 32, y: 30, label: 'Receiver Stamp Detection', tooltip: 'Detects physical receiver stamps using computer vision.' },
      { x: 68, y: 65, label: 'Audit Exception Lock', tooltip: 'Automatically blocks SAP MIRO for flagged discrepancies.' }
    ]
  },
  {
    type: 'impact',
    title: 'Touchless SAP MIRO Settlement & ROI',
    imageUrl: '/assets/apps/podzo/c9_1.webp',
    description: 'Queues verified delivery trips and posts automated MIRO invoices directly to SAP S/4HANA in under 30 seconds. Slashes carrier billing turnaround from 14 days down to 4 hours while recovering $180,000+ in transit shrinkage.',
    bullets: [
      'Before: 14-day courier lag -> After: 4-hour settlement.',
      'Before: 85% manual typing -> After: 98% touchless AP entry.',
      'Before: Costly transit shrinkage -> After: Zero unrecovered leakage.',
      'Before: 22% carrier disputes -> After: Under 1.5% dispute rate.'
    ],
    botDialogue: 'Execute touchless SAP MIRO settlement in under 30 seconds with zero ERP ledger drift.',
    botPose: 'present',
    metrics: [
      { value: '4-Hour Settlement', label: 'Settlement Speed', delta: '+85%' },
      { value: '89%', label: 'Billing Delay Cut', delta: '+35%' },
      { value: '98% Touchless', label: 'Invoice Automation', delta: '+50%' },
      { value: '97%', label: 'Manual Entry Reduction', delta: '+65%' }
    ]
  }
];

// 2. RECONLY
const reconlyCards = [
  {
    type: 'live-ui',
    title: 'Accounts Payable Ledger Drift & Discrepancies',
    imageUrl: '/assets/apps/reconly/c2_1.webp',
    description: 'Finance teams struggle to reconcile high-volume vendor statements against SAP S/4HANA General Ledger records. Unrecorded price differences, missing goods receipts, and overbilling disputes create significant financial exposure and delay month-end close.',
    bullets: [
      'Unmatched vendor statements create severe general ledger drift.',
      'Manual 3-way matching across POs, GRs, and invoices takes weeks.',
      'Overbilling and duplicate supplier invoices cause payment leakage.',
      'Finance teams lack unified visibility into vendor reconciliation status.'
    ],
    botDialogue: 'Unmatched vendor statements create severe ledger drift. Reconly automates 3-way reconciliation.',
    botPose: 'present',
    hotspots: [
      { x: 26, y: 32, label: 'Reconciliation Health', tooltip: 'Tracks automated matches, pending records and identified exceptions.' },
      { x: 74, y: 55, label: 'Financial Exposure', tooltip: 'Highlights financial exposure and reconciliation discrepancies.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Vendor Statement Intake & AI Line Extraction',
    imageUrl: '/assets/apps/reconly/c4_1.webp',
    description: 'Ingests vendor invoice statements in PDF, Excel, and scan formats. AI document extraction identifies invoice numbers, transaction dates, supplier GST/VAT details, and itemized line values with 99.8% precision.',
    bullets: [
      'Uploads complex vendor statements and supporting financial documents.',
      'AI document extraction structures invoice numbers, dates, and amounts.',
      'Validates supplier tax numbers and currency headers automatically.',
      'Prepares extracted line items for cognitive 3-way cross-matching.'
    ],
    botDialogue: 'Ingest vendor statements and extract structured line items automatically.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 35, label: 'Document Intake', tooltip: 'Uploads vendor invoices and supporting financial documents.' },
      { x: 72, y: 60, label: 'Line Item Extraction', tooltip: 'Extracts invoice numbers, dates, vendor details and amounts.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Cognitive 3-Way Cross-Match Engine',
    imageUrl: '/assets/apps/reconly/c5_1.webp',
    description: 'Automatically matches vendor statement lines against live SAP S/4HANA Purchase Orders (PO) and Warehouse Goods Receipts (GR/IR). Validates unit pricing, quantities received, and payment terms in real time.',
    bullets: [
      'Cross-checks vendor lines against SAP S/4HANA PO and GR/IR ledgers.',
      'Validates line-item quantities received at warehouse docks.',
      'Flags unit price variances exceeding contracted purchase order rates.',
      'Automatically reconciles 100% matched transactions without human touch.'
    ],
    botDialogue: 'Match Purchase Orders, Goods Receipts, and vendor statements against live S/4HANA ledgers.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 34, label: 'SAP PO Matching', tooltip: 'Matches invoice transactions against SAP S/4HANA ledger entries.' },
      { x: 70, y: 58, label: 'GR Validation', tooltip: 'Validates goods receipts and associated invoice line details.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Discrepancy Investigation & Action Queue',
    imageUrl: '/assets/apps/reconly/c6_1.webp',
    description: 'Consolidates reconciliation exceptions into a centralized action queue. Categorizes price variances, quantity discrepancies, and duplicate billings with direct line-item root-cause insights for fast resolution.',
    bullets: [
      'Consolidates reconciliation exceptions into a prioritized action queue.',
      'Highlights unmatched transactions and exact tolerance variances.',
      'Investigates price differences between vendor bills and SAP contracts.',
      'Enables finance controllers to flag disputed lines with supplier memos.'
    ],
    botDialogue: 'Identify price variances and unrecorded short-shipments before money leaves the bank.',
    botPose: 'point',
    hotspots: [
      { x: 32, y: 36, label: 'Exception Priority Queue', tooltip: 'Consolidates reconciliation exceptions into a centralized action queue.' },
      { x: 68, y: 62, label: 'Tolerance Variance', tooltip: 'Highlights unmatched transactions and outstanding discrepancies.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Resolution Workbench & 1-Click MIRO Posting',
    imageUrl: '/assets/apps/reconly/c8_1.webp',
    description: 'Finance controllers review cleared matches, initiate debit memos for shortages, and approve final settlement batches. Executes 1-click MIRO posting directly to SAP S/4HANA ledgers with full audit trails.',
    bullets: [
      'Centralized workspace for exception resolution and controller approvals.',
      'Supports controlled approval, rejection, and debit memo generation.',
      'Executes 1-click MIRO settlement directly into SAP S/4HANA.',
      'Maintains complete audit lineage across every reconciled transaction.'
    ],
    botDialogue: 'Approve cleared batches and execute 1-click MIRO settlement directly to SAP ledgers.',
    botPose: 'present',
    hotspots: [
      { x: 30, y: 38, label: 'Controller Workspace', tooltip: 'Provides a centralized workspace for reconciliation activities.' },
      { x: 70, y: 65, label: '1-Click MIRO Sync', tooltip: 'Facilitates exception resolution and streamlined MIRO settlement.' }
    ]
  },
  {
    type: 'impact',
    title: 'Quantified Financial Control & ROI Impact',
    imageUrl: '/assets/apps/reconly/c1_1.webp',
    description: 'Eliminates overbilling leakage, cuts manual invoice verification effort by 70%, and boosts automated 3-way match rates to 80.9% across thousands of vendor lines with zero ERP ledger drift.',
    bullets: [
      'Reduced Processing Costs: Minimizes operational expenses by automating repetitive 3-way match verification.',
      'Lower Financial Leakage: Catches overbilling and duplicate invoices before cash disbursement.',
      'Improved Team Productivity: Frees finance staff to focus on strategic supplier negotiations.',
      'Faster Close Cycles: Compresses vendor reconciliation from weeks to hours.'
    ],
    botDialogue: 'Accelerate month-end closing with 80.9% auto-matching and zero ledger drift.',
    botPose: 'present',
    metrics: [
      { value: '80.9%', label: 'Auto-Match Rate', delta: '+45%' },
      { value: '70%', label: 'Cost Reduction', delta: '+30%' },
      { value: 'Zero', label: 'Financial Leakage', delta: '100%' },
      { value: '3-Day', label: 'Faster Posting', delta: '+60%' }
    ]
  }
];

// 3. PRODUCT COST SIMULATOR
const costSimulatorCards = [
  {
    type: 'live-ui',
    title: 'Manufacturing BOM Complexity & Margin Volatility',
    imageUrl: '/assets/apps/product-cost-simulator/c7_1.webp',
    description: 'Industrial manufacturers face multi-tier Bill of Materials (BOM) complexity with hundreds of sub-assemblies. Fluctuating raw material commodity rates, energy tariffs, and currency shifts threaten contract gross margins.',
    bullets: [
      'Grounds costing in live SAP S/4HANA product master and plant data.',
      'Navigates multi-tier BOM structures with work center machine routings.',
      'Replaces slow, error-prone manual spreadsheets with dynamic cloud costing.',
      'Provides instant visibility into material, labor, machine, and energy components.'
    ],
    botDialogue: 'Live multi-tier BOM explosion replaces slow, error-prone spreadsheet costing.',
    botPose: 'present',
    hotspots: [
      { x: 28, y: 30, label: 'S/4HANA Master Data', tooltip: 'Grounds the proposal in live SAP S/4HANA master data.' },
      { x: 72, y: 56, label: 'Cost Component Structure', tooltip: 'Summarizes unit cost across material, labor, machine and energy.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Multi-Tier BOM Explosion & Machine Routing',
    imageUrl: '/assets/apps/product-cost-simulator/c9_1.webp',
    description: 'Dynamically explodes multi-tier BOM structures from SAP S/4HANA. Itemizes raw material line items, labor operations, machine work center runtimes, and energy tariffs with complete calculation traceability.',
    bullets: [
      'Explodes multi-tier BOM sub-assemblies down to raw commodity inputs.',
      'Itemizes unit rate, machine run hours, and batch totals per component.',
      'Tags every cost value with live data provenance from SAP CO-PC.',
      'Maintains transparent calculation basis across all production work centers.'
    ],
    botDialogue: 'Explode multi-tier BOM sub-assemblies and track itemized manufacturing cost drivers.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 32, label: 'Itemized 3M Breakdown', tooltip: 'Displays the itemized 3M manufacturing costing breakdown.' },
      { x: 70, y: 60, label: 'Data Provenance', tooltip: 'Tags each value with its data provenance from SAP master records.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Cost of Goods Manufactured (COGM) Rollup',
    imageUrl: '/assets/apps/product-cost-simulator/c10_1.webp',
    description: 'Aggregates direct material costs, tooling setups, direct labor, and plant overheads. Calculates unit COGM and commercial batch totals aligned with SAP CO-PC costing keys and tariff rules.',
    bullets: [
      'Rolls up all six cost components from raw materials to eco-packaging.',
      'Computes Cost of Goods Manufactured (COGM) per unit and per batch.',
      'Incorporates factory overheads and setup costs from work center rates.',
      'Applies SAP QM inspection rules and verified tariffs to the cost rollup.'
    ],
    botDialogue: 'Aggregate direct material, machine run-hours, and overheads into certified COGM.',
    botPose: 'laptop',
    hotspots: [
      { x: 26, y: 35, label: 'COGM Rollup', tooltip: 'Shows Cost of Goods Manufactured per unit and per commercial batch.' },
      { x: 74, y: 62, label: 'Cost Driver Origin', tooltip: 'Identifies the source of each cost, such as SAP QM rules and tariffs.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Batch Volume Scaling & Overhead Simulation',
    imageUrl: '/assets/apps/product-cost-simulator/c8_1.webp',
    description: 'Simulates economies of scale across variable production batch quantities. Dynamically adjusts factory overhead absorption percentages and tests margin sensitivity against volume commitments in real time.',
    bullets: [
      'Scales unit costs dynamically across variable commercial batch volumes.',
      'Simulates factory overhead absorption as a flexible percentage of COGM.',
      'Evaluates break-even thresholds and gross margin sensitivity.',
      'Calculates target commercial selling prices and total batch revenues.'
    ],
    botDialogue: 'Simulate batch volume scaling and dynamic factory overhead absorption.',
    botPose: 'tablet',
    hotspots: [
      { x: 32, y: 34, label: 'Batch Volume Scaling', tooltip: 'Sets the batch quantity to scale unit cost to commercial volume.' },
      { x: 68, y: 58, label: 'Overhead Absorption', tooltip: 'Applies factory overhead as a percentage of COGM.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'S/4HANA Stock Availability & Net ATP Check',
    imageUrl: '/assets/apps/product-cost-simulator/c11_1.webp',
    description: 'Cross-validates batch material requirements against live SAP S/4HANA inventory and open purchase orders. Evaluates Available-to-Promise (ATP) lead times and flags critical component shortages before bid commitment.',
    bullets: [
      'Checks batch material requirements against S/4HANA stock and open POs.',
      'Generates feasibility scores, cleared BOM lines, and flagged shortages.',
      'Estimates production start windows from in-transit vendor supply.',
      'Highlights net ATP, component lead times, and sourcing risks in real time.'
    ],
    botDialogue: 'Verify stock availability and component lead times against live S/4HANA purchase orders.',
    botPose: 'point',
    hotspots: [
      { x: 28, y: 36, label: 'ATP Feasibility Score', tooltip: 'Shows feasibility score, cleared BOM lines and flagged shortages.' },
      { x: 72, y: 64, label: 'Sourcing Risk Indicators', tooltip: 'Lists net ATP, lead time and sourcing risk per component.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Selling Price Optimization & Margin Sensitivity',
    imageUrl: '/assets/apps/product-cost-simulator/c13_1.webp',
    description: 'Computes target commercial unit selling prices and batch revenues against target gross margins. Simulates raw material cost spikes to ensure profitability thresholds remain protected across market conditions.',
    bullets: [
      'Summarizes total bid price, manufacturing cost, and realized gross margin.',
      'Compares simulated margin against executive target thresholds.',
      'Isolates material price fluctuations from machine routing overheads.',
      'Derives certified selling prices ready for executive bid approval.'
    ],
    botDialogue: 'Simulate price sensitivity and lock in target gross margins before contract approval.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 34, label: 'Target Margin Verification', tooltip: 'Compares actual margin against the target margin.' },
      { x: 70, y: 62, label: 'Commercial Price Derivation', tooltip: 'Derives the target selling price from the cost rollup.' }
    ]
  },
  {
    type: 'impact',
    title: 'Quantified Costing Velocity & Margin ROI',
    imageUrl: '/assets/apps/product-cost-simulator/c10_1.webp',
    description: 'Compresses industrial BOM costing cycles from 5 days down to 15 minutes. Protects contract gross margins against raw material commodity shifts while delivering 100% target pricing precision.',
    bullets: [
      '100% Target Precision: Eliminates manual spreadsheet calculation errors in complex BOMs.',
      '85% Costing Velocity Cut: Generates multi-tier costing breakdowns in minutes instead of days.',
      '4.2% Margin Protection: Simulates commodity spikes to protect contract profitability.',
      'Zero Core Drift: Direct Clean Core integration with SAP S/4HANA manufacturing master data.'
    ],
    botDialogue: 'Achieve 100% target pricing precision and compress costing cycles from days to minutes.',
    botPose: 'present',
    metrics: [
      { value: '100%', label: 'Target Precision', delta: 'Certified' },
      { value: '85%', label: 'Costing Cycle Cut', delta: '+50%' },
      { value: '4.2%', label: 'Margin Protected', delta: '+15%' },
      { value: 'Zero', label: 'BOM Ledger Drift', delta: 'Clean Core' }
    ]
  }
];

// 4. AIS DEBUG STUDIO
const debugStudioCards = [
  {
    type: 'live-ui',
    title: 'Cryptic ST22 Short Dumps & Developer Downtime',
    imageUrl: '/assets/apps/ais-debug-studio/c1_1.webp',
    description: 'Production ABAP ST22 runtime crashes require scarce senior consultants to decipher. Switching between SAP GUI, ST22 dumps, and Eclipse ADT creates massive developer friction and prolongs business downtime.',
    bullets: [
      'Cryptic ST22 short dumps take hours to decipher manually.',
      'Pinpointing the failing code line depends on scarce senior ABAP experts.',
      'CDS view activation errors are difficult to trace and resolve.',
      'Switching between SAP GUI and Eclipse ADT slows every production hotfix.'
    ],
    botDialogue: 'Cryptic ST22 dumps delay critical fixes. AIS Debug Studio diagnoses crashes in plain English.',
    botPose: 'present',
    hotspots: [
      { x: 26, y: 32, label: 'ST22 Runtime Crash', tooltip: 'Cryptic ST22 short dumps take long to understand.' },
      { x: 74, y: 58, label: 'Expert Bottleneck', tooltip: 'Finding the failing line depends on scarce ABAP experts.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Live ADT Dump Ingestion & Root Cause Analysis',
    imageUrl: '/assets/apps/ais-debug-studio/c3_1.webp',
    description: 'Reads live ST22 runtime dumps directly via SAP ADT REST services. AI explains the crash in plain English, identifies the exact failing line in the program, and provides the underlying root cause with corrective actions.',
    bullets: [
      'Reads live ST22 dumps via SAP ADT REST services without GUI access.',
      'Explains what happened in plain English under the executive summary.',
      'Pinpoints the exact failing program line and call stack under Root Cause.',
      'Recommends Clean Core compliant code repairs under How to Fix.'
    ],
    botDialogue: 'Inspect live ST22 dumps via ADT and understand root causes in plain English.',
    botPose: 'tablet',
    hotspots: [
      { x: 30, y: 34, label: 'ADT Dump Ingestion', tooltip: 'Reads live ST22 dumps via ADT and explains the selected one.' },
      { x: 70, y: 60, label: 'Plain-English Diagnosis', tooltip: 'Describes the crash in simple terms under What Happened.' }
    ]
  },
  {
    type: 'live-ui',
    title: '1-Click AI Code Repair & Diff Inspection',
    imageUrl: '/assets/apps/ais-debug-studio/c4_1.webp',
    description: 'Generates repaired ABAP Cloud compliant code with automated boundary and null checks. Presents an interactive diff comparison between failing source and proposed fix for developer review before commit.',
    bullets: [
      'Generates repaired ABAP Cloud code via the 1-Click AI Auto-Fix button.',
      'Displays the proposed code repair patch in an interactive diff viewer.',
      'Adds automated zero-checks and exception handlers before the crash point.',
      'Provides Copy Patch and Apply Live to SAP actions for verified fixes.'
    ],
    botDialogue: 'Review the proposed 1-click AI repair patch before approving any changes.',
    botPose: 'laptop',
    hotspots: [
      { x: 32, y: 36, label: '1-Click Auto-Fix', tooltip: 'Generates repaired ABAP with the 1-Click AI Auto-Fix button.' },
      { x: 68, y: 64, label: 'Interactive Diff Viewer', tooltip: 'Displays the proposed AI code repair patch for review.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Transport Request & Package Confirmation Gate',
    imageUrl: '/assets/apps/ais-debug-studio/c5_1.webp',
    description: 'Enforces strict enterprise governance before code reaches SAP. Captures the target development package (DevClass) and Transport Request (TR) before activating changes in S/4HANA.',
    bullets: [
      'Opens a Confirm SAP Code Push dialog before any source changes.',
      'Captures target development package and CTS transport request.',
      'Pushes and activates the fix in SAP only after developer confirmation.',
      'Maintains complete developer control and audit governance.'
    ],
    botDialogue: 'Confirm transport request and package assignments before committing changes to SAP.',
    botPose: 'point',
    hotspots: [
      { x: 28, y: 35, label: 'Transport Request Confirmation', tooltip: 'Opens a Confirm SAP Code Push dialog before any change.' },
      { x: 72, y: 62, label: 'Governance Gate', tooltip: 'Captures the target package and transport request.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Natural Language CDS Generation & Auto-Repair',
    imageUrl: '/assets/apps/ais-debug-studio/c7_1.webp',
    description: 'Transforms plain-English business prompts into verified Core Data Services (CDS) DDL. Automatically detects activation errors, missing association keys, and bare joins, providing 1-click repairs.',
    bullets: [
      'Converts plain-English business requirements into verified CDS DDL.',
      'Builds multi-table joins and associations across S/4HANA entities.',
      'Diagnoses CDS activation syntax errors such as missing keys or bare joins.',
      'Generates auto-repaired DDL ready for deployment to SAP via ADT.'
    ],
    botDialogue: 'Generate verified CDS views from plain English and auto-repair activation syntax.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 34, label: 'Natural Language CDS', tooltip: 'Turns a plain-English prompt into CDS DDL.' },
      { x: 70, y: 60, label: 'Auto-Repair Engine', tooltip: 'Builds joins and associations across SAP tables.' }
    ]
  },
  {
    type: 'impact',
    title: 'Developer Productivity & Clean Core ROI',
    imageUrl: '/assets/apps/ais-debug-studio/c10_1.webp',
    description: 'Slashes ST22 crash turnaround times by 60%, eliminates GUI-to-ADT context switching, and accelerates ABAP Cloud and CDS adoption across enterprise development teams.',
    bullets: [
      'Before: Cryptic ST22 dumps -> After: Plain-English diagnosis in seconds.',
      'Before: Hand-written fixes -> After: 1-click AI repair patches.',
      'Before: Switching between SAP GUI and ADT -> After: One unified web studio.',
      'Zero Core Drift: Secure BTP architecture reaching SAP via Cloud Connector.'
    ],
    botDialogue: 'Accelerate ABAP and CDS development by 60% with AI-assisted Clean Core tooling.',
    botPose: 'present',
    metrics: [
      { value: '60%', label: 'Faster Bug Fixes', delta: '+40%' },
      { value: 'Plain-English', label: 'Root-Cause Accuracy', delta: 'Instant' },
      { value: '1-Click', label: 'AI Code Patch', delta: 'Verified' },
      { value: '100%', label: 'Clean Core Compliant', delta: 'Zero Drift' }
    ]
  }
];

// 5. INVOICE DECISION INTELLIGENCE
const invoiceCards = [
  {
    type: 'live-ui',
    title: 'AP Ingestion Fragmentation & Exception Bottleneck',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c3_1.webp',
    description: 'Invoices arrive across fragmented channels: physical scans, vendor emails, and government e-invoices. Manual data entry and decentralized approval workflows slow processing and increase audit risk.',
    bullets: [
      'Fragmented intake channels cause invoice backlogs across accounts payable.',
      'Manual keying of multi-page invoices leads to pricing and tax errors.',
      'Lack of automated risk scoring delays payments to key suppliers.',
      'Decentralized email approvals create compliance and audit vulnerabilities.'
    ],
    botDialogue: 'Centralize multi-channel invoice intake and automate exception approvals.',
    botPose: 'present',
    hotspots: [
      { x: 28, y: 32, label: 'Multi-Channel Ingestion', tooltip: 'Centralizes physical invoice scanning, vendor AP mailbox, and government e-invoices.' },
      { x: 72, y: 58, label: 'Exception Backlog', tooltip: 'Consolidates incoming invoices into a prioritized processing stream.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Unified Multi-Channel Intake & Pre-Validation',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c4_1.webp',
    description: 'Consolidates vendor email attachments, scanned documents, and statutory e-invoices into a single standardized ledger. Validates supplier GSTIN, tax codes, and currency structures automatically.',
    bullets: [
      'Ingests physical scans, vendor PDF emails, and government e-invoices.',
      'Pre-validates vendor tax numbers, bank credentials, and PO references.',
      'Standardizes disparate invoice structures into normalized line items.',
      'Eliminates duplicate submissions before ledger ingestion.'
    ],
    botDialogue: 'Standardize physical, email, and e-invoices into a single unified queue.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 34, label: 'Unified Intake', tooltip: 'Consolidates physical scans, vendor email invoices, and statutory e-invoices.' },
      { x: 70, y: 62, label: 'Pre-Validation Checks', tooltip: 'Validates supplier credentials and currency headers automatically.' }
    ]
  },
  {
    type: 'live-ui',
    title: '4-Tier Explainable AI Risk & Fraud Scoring',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c5_1.webp',
    description: 'AI evaluates line-item authenticity, historical price compliance, vendor bank account changes, and duplicate billing risk. Assigns explainable confidence scores to guide touchless routing.',
    bullets: [
      'Evaluates invoice risk across pricing consistency, duplicate patterns, and vendor history.',
      'Assigns 4-tier explainable risk scores: Clean, Low, Moderate, and High Risk.',
      'Generates natural language reasoning summaries for flagged anomalies.',
      'Prioritizes invoice queues by commercial impact and payment due dates.'
    ],
    botDialogue: 'Evaluate invoice risk across pricing consistency, duplicate patterns, and vendor history.',
    botPose: 'laptop',
    hotspots: [
      { x: 32, y: 36, label: '4-Tier Risk Score', tooltip: 'Provides a centralized decision queue prioritizing invoices by commercial impact.' },
      { x: 68, y: 60, label: 'Explainable Reasoning', tooltip: 'Presents AI-generated validation summaries and risk drivers.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'S/4HANA PO & Goods Receipt Line Reconciliation',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c7_1.webp',
    description: 'Reconciles extracted line items against SAP S/4HANA Purchase Orders and Goods Receipts. Detects quantity over-deliveries and unit rate discrepancies with automated tolerance checks.',
    bullets: [
      'Cross-checks line items against SAP S/4HANA POs and Goods Receipts.',
      'Validates unit prices against negotiated contract price schedules.',
      'Calculates quantity variances against delivered warehouse quantities.',
      'Identifies partial shipments and splits line items automatically.'
    ],
    botDialogue: 'Reconcile purchase orders, goods receipts, and vendor charges with tolerance checks.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 35, label: 'PO Reconciliation', tooltip: 'Reconciles purchase orders, goods receipts, and supplier invoices.' },
      { x: 72, y: 64, label: 'Tolerance Check', tooltip: 'Flags line items exceeding pre-approved contract variances.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Autonomous Approval & Touchless S/4HANA Posting',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c8_1.webp',
    description: 'Low-risk matched invoices are approved touchlessly. Flagged exceptions route directly to cost-center owners with AI explanation summaries. Cleared invoices post directly to S/4HANA accounts payable.',
    bullets: [
      'Touchlessly approves clean, low-risk invoices matching S/4HANA rules.',
      'Routes exceptions to cost-center owners with AI explanation summaries.',
      'Supports 1-click approvals, dispute holds, and vendor debit requests.',
      'Posts cleared invoices directly to SAP S/4HANA accounts payable ledgers.'
    ],
    botDialogue: 'Approve low-risk invoices touchlessly and route exceptions with clear AI context.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 38, label: 'Cost Center Approvals', tooltip: 'Dedicated workbench for departmental requisitioners and cost center owners.' },
      { x: 70, y: 65, label: 'Direct S/4HANA Posting', tooltip: 'Posts cleared invoices directly to SAP S/4HANA accounts payable.' }
    ]
  },
  {
    type: 'impact',
    title: 'Touchless AP Velocity & Accuracy ROI',
    imageUrl: '/assets/apps/invoice-decision-intelligence/c10_1.webp',
    description: 'Achieves 92% touchless processing across standard procurement invoices, cuts cycle times from days to hours, and prevents payment leakage with complete Clean Core compliance.',
    bullets: [
      '92% Touchless Processing: Slashes manual invoice review across standard procurement.',
      '85% Faster Turnaround: Accelerates invoice approval from 7 days to under 6 hours.',
      'Zero Duplicate Payments: Catches billing discrepancies before payment release.',
      '100% S/4HANA Compliance: Direct integration with SAP ERP ledgers with zero core drift.'
    ],
    botDialogue: 'Achieve 92% touchless accounts payable processing with zero ERP core drift.',
    botPose: 'present',
    metrics: [
      { value: '92%', label: 'Touchless AP', delta: '+55%' },
      { value: '85%', label: 'Faster Turnaround', delta: '+40%' },
      { value: 'Zero', label: 'Payment Leakage', delta: '100%' },
      { value: '100%', label: 'S/4HANA Compliance', delta: 'Clean Core' }
    ]
  }
];

// 6. MDR
const mdrCards = [
  {
    type: 'live-ui',
    title: 'ERP Master Data Fragmentation & Rot',
    imageUrl: '/assets/apps/mdr/c1_1.webp',
    description: 'Inconsistent master data across Customer, Vendor, and Material domains causes billing errors, delivery failures, and compliance issues in S/4HANA. Decentralized spreadsheets lack validation controls.',
    bullets: [
      'Inconsistent master data cripples S/4HANA billing and logistics execution.',
      'Decentralized Excel templates lack mandatory SAP schema validations.',
      'Manual master data onboarding takes weeks per business entity.',
      'Duplicate customer and vendor records create severe compliance risk.'
    ],
    botDialogue: 'Inconsistent master data cripples S/4HANA operations. MDR automates governance.',
    botPose: 'present',
    hotspots: [
      { x: 26, y: 32, label: 'Master Data Hub', tooltip: 'Provides centralized access to master data management applications.' },
      { x: 74, y: 56, label: 'Domain Fragmentation', tooltip: 'Organizes master data into functional business areas.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Unified Master Data Domain Catalog',
    imageUrl: '/assets/apps/mdr/c2_1.webp',
    description: 'Provides centralized access to Customer, Vendor, and Material master records. Search, filter, and inspect existing records with complete attribute visibility across enterprise business units.',
    bullets: [
      'Organizes master records across Customer, Vendor, and Material domains.',
      'Search and filter master data with full attribute visibility.',
      'Displays active S/4HANA records in a unified repository.',
      'Prevents duplicate creation through live database lookups.'
    ],
    botDialogue: 'Organize master records across functional business domains in a single catalog.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 34, label: 'Domain Catalog', tooltip: 'Provides access to Customer, Vendor, and Material master records.' },
      { x: 70, y: 60, label: 'Attribute Repository', tooltip: 'Displays existing material master records in a centralized repository.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Controlled Dynamic Creation Forms',
    imageUrl: '/assets/apps/mdr/c4_1.webp',
    description: 'Enforces required SAP master data fields with dynamic schema validation. Restricts invalid field entries, validates tax IDs and address formats, and prevents duplicate records before submission.',
    bullets: [
      'Structured forms enforce required SAP fields and dynamic business rules.',
      'Pre-validates tax numbers, bank IBANs, and postal address formats.',
      'Restricts invalid entries with real-time field-level validation.',
      'Generates clean, schema-compliant onboarding requests.'
    ],
    botDialogue: 'Enforce required SAP fields and dynamic business rules directly at entry.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 36, label: 'Dynamic Schema Forms', tooltip: 'Provides structured forms for creating master data records.' },
      { x: 72, y: 62, label: 'Real-Time Validation', tooltip: 'Captures essential master data attributes with field validation.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Bulk Remediation & AI Pre-Validation',
    imageUrl: '/assets/apps/mdr/c7_1.webp',
    description: 'Supports bulk uploads using standardized Excel templates. The pre-validation engine checks thousands of records against live S/4HANA rules, flagging syntax errors and duplicate entries before commit.',
    bullets: [
      'Uploads thousands of master records using standardized Excel templates.',
      'Pre-validates records against live S/4HANA business constraints.',
      'Identifies duplicate tax IDs, missing fields, and formatting errors.',
      'Provides downloadable remediation reports for rejected lines.'
    ],
    botDialogue: 'Upload and pre-validate thousands of master records in seconds.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 35, label: 'Bulk Template Upload', tooltip: 'Supports bulk master data uploads using predefined Excel templates.' },
      { x: 70, y: 64, label: 'AI Error Detection', tooltip: 'Enables users to review and resolve data validation errors before submission.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Dual-Control Approvals & Clean Core S/4HANA Sync',
    imageUrl: '/assets/apps/mdr/c6_1.webp',
    description: 'Consolidated governance inbox enables data stewards to review, approve, or reject remediation requests. Approved records synchronize directly to S/4HANA MDG via Clean Core APIs.',
    bullets: [
      'Consolidates pending master data requests into a dual-control inbox.',
      'Provides complete before-and-after attribute diffs for reviewers.',
      'Enforces role segregation between data requestors and approvers.',
      'Synchronizes approved records directly to S/4HANA MDG with full audit logs.'
    ],
    botDialogue: 'Review change requests in a dual-control inbox and synchronize directly to S/4HANA.',
    botPose: 'point',
    hotspots: [
      { x: 32, y: 38, label: 'Dual-Control Inbox', tooltip: 'Consolidates pending master data approval tasks in one inbox.' },
      { x: 68, y: 66, label: 'S/4HANA MDG Sync', tooltip: 'Synchronizes approved master records directly to S/4HANA ledgers.' }
    ]
  },
  {
    type: 'impact',
    title: 'Quantified Master Data Governance ROI',
    imageUrl: '/assets/apps/mdr/c8_1.webp',
    description: 'Slashes master data onboarding cycles by 75%, eliminates downstream order entry errors, and establishes complete audit traceability with zero ERP core modification.',
    bullets: [
      'Reduced Operational Costs: Minimizes repetitive administrative work through centralized workflows.',
      'Improved Data Accuracy: Validates records before submission to prevent downstream errors.',
      'Faster Onboarding: Accelerates master data creation and updates across enterprise domains.',
      'Audit Traceability: Tracks every change request from submission to S/4HANA synchronization.'
    ],
    botDialogue: 'Compress master data onboarding cycles by 75% with zero ERP core drift.',
    botPose: 'present',
    metrics: [
      { value: '75%', label: 'Cycle Time Cut', delta: '+50%' },
      { value: '98%', label: 'Data Precision', delta: '+35%' },
      { value: '80%', label: 'Admin Overhead Cut', delta: '+45%' },
      { value: '100%', label: 'S/4HANA Sync', delta: 'Clean Core' }
    ]
  }
];

// 7. SAP BTP VIBE CODING
const vibeCodingCards = [
  {
    type: 'live-ui',
    title: 'Enterprise AI Vibe Coding & Clean Core Mandate',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c1_1.webp',
    description: 'Enterprise vibe coding empowers developers to build production-grade SAP BTP applications rapidly using autonomous AI agents while strictly preserving the SAP Clean Core standard.',
    bullets: [
      'Builds production-grade SAP BTP applications at 10x development velocity.',
      'Enforces SAP Clean Core principles with zero standard ERP modification.',
      'Combines generative AI coding agents with verified enterprise schemas.',
      'Provides a modern developer experience tailored for cloud native SAP extensions.'
    ],
    botDialogue: 'Build production BTP applications at 10x speed with AI-assisted vibe coding.',
    botPose: 'present',
    hotspots: [
      { x: 28, y: 32, label: 'Vibe Coding Studio', tooltip: 'Launch Visual Studio Code and activate autonomous AI agents.' },
      { x: 72, y: 58, label: 'Clean Core Principles', tooltip: 'Enforce SAP Clean Core standards with decoupled extensions.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Global Account Entitlements & Service Catalog',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c7_1.webp',
    description: 'Configures enterprise entitlements across the SAP BTP Global Account. Allocates memory quotas, establishes Cloud Foundry subaccounts, and provisions runtime foundations.',
    bullets: [
      'Navigates SAP BTP Global Account structures and enterprise directory paths.',
      'Allocates runtime memory quotas for Cloud Foundry and Kyma runtimes.',
      'Provisions SAP HANA Cloud and Datasphere service entitlements.',
      'Establishes isolated subaccounts for development, staging, and production.'
    ],
    botDialogue: 'Allocate Cloud Foundry and enterprise service entitlements across your BTP global account.',
    botPose: 'point',
    hotspots: [
      { x: 30, y: 34, label: 'Account Explorer', tooltip: 'Navigate to Account Explorer to view the global account structure.' },
      { x: 70, y: 60, label: 'Quota Allocation', tooltip: 'Allocate memory and runtime entitlements across subaccounts.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Cloud Foundry Space & Secure Runtime Auth',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c8_1.webp',
    description: 'Establishes dedicated development spaces within Cloud Foundry. Configures secure CLI authentication and role-based developer access for single-command deployments.',
    bullets: [
      'Creates dedicated developer spaces within target SAP BTP subaccounts.',
      'Authenticates secure Cloud Foundry CLI connections to regional API endpoints.',
      'Configures Single Sign-On (SSO) and role-based developer permissions.',
      'Enables rapid application deployment via automated manifest configurations.'
    ],
    botDialogue: 'Authenticate with Cloud Foundry and configure isolated developer spaces.',
    botPose: 'tablet',
    hotspots: [
      { x: 28, y: 36, label: 'CF Space Configuration', tooltip: 'Navigate to Cloud Foundry and open target development spaces.' },
      { x: 72, y: 62, label: 'Runtime Authentication', tooltip: 'Authenticate with the regional Cloud Foundry API endpoint.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'SAP AI Core & Generative AI Hub Provisioning',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c11_1.webp',
    description: 'Provisions SAP AI Core service instances and activates Generative AI Hub access. Sets up LLM foundation model orchestrations and Joule copilot integration endpoints.',
    bullets: [
      'Provisions SAP AI Core service instances from the BTP Service Marketplace.',
      'Activates Generative AI Hub access for commercial LLM foundation models.',
      'Configures service keys and secure API destination credentials.',
      'Connects generative AI models to enterprise SAP business context.'
    ],
    botDialogue: 'Provision SAP AI Core and unlock enterprise foundation models via Generative AI Hub.',
    botPose: 'laptop',
    hotspots: [
      { x: 30, y: 35, label: 'Service Marketplace', tooltip: 'Navigate to the SAP BTP Service Marketplace to provision AI services.' },
      { x: 70, y: 64, label: 'Generative AI Hub', tooltip: 'Activate Generative AI Hub access for LLM foundation models.' }
    ]
  },
  {
    type: 'live-ui',
    title: 'Autonomous Agent Workbench & BTP Integration',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c2_1.webp',
    description: 'Pairs modern developer environments with autonomous coding agents. Connects agents to SAP Business Accelerator Hub APIs for real-time schema generation and rapid testing.',
    bullets: [
      'Configures autonomous AI coding agents with SAP BTP API tools.',
      'Connects agents to SAP Business Accelerator Hub for live API schemas.',
      'Generates verified UI5, CAP, and Python services from natural language prompts.',
      'Automates unit testing, linting, and Clean Core architectural compliance checks.'
    ],
    botDialogue: 'Connect autonomous coding agents directly to SAP APIs and schema models.',
    botPose: 'point',
    hotspots: [
      { x: 32, y: 38, label: 'Agent Configuration', tooltip: 'Access the extensions marketplace to configure autonomous AI agents.' },
      { x: 68, y: 65, label: 'SAP API Tooling', tooltip: 'Connect agents to live SAP Business Accelerator Hub schemas.' }
    ]
  },
  {
    type: 'impact',
    title: '10x Development Speed & Clean Core ROI',
    imageUrl: '/assets/apps/sap-btp-vibe-coding/c1_1.webp',
    description: 'Accelerates cloud application development from months to days while guaranteeing zero custom ERP core modification and 100% BTP architecture compliance.',
    bullets: [
      '10x Development Speed: Compresses prototype-to-production cycles from months to days.',
      '85% Boilerplate Reduction: Generates verified SAP CAP and UI5 scaffolding instantly.',
      'Zero ERP Core Drift: Strict Clean Core decoupling via standardized BTP destinations.',
      '100% Enterprise Compliance: Automated security, role segregation, and audit logging.'
    ],
    botDialogue: 'Achieve 10x development velocity while maintaining strict Clean Core compliance.',
    botPose: 'present',
    metrics: [
      { value: '10x', label: 'Development Velocity', delta: 'Measured' },
      { value: '85%', label: 'Boilerplate Reduction', delta: '+60%' },
      { value: 'Zero', label: 'ERP Core Drift', delta: 'Clean Core' },
      { value: '100%', label: 'BTP Compliant', delta: 'Certified' }
    ]
  }
];

// Execute updates
updateAppCards('podzo', podzoCards);
updateAppCards('reconly', reconlyCards);
updateAppCards('product-cost-simulator', costSimulatorCards);
updateAppCards('ais-debug-studio', debugStudioCards);
updateAppCards('invoice-decision-intelligence', invoiceCards);
updateAppCards('mdr', mdrCards);
updateAppCards('sap-btp-vibe-coding', vibeCodingCards);

console.log('Batch 1 curation complete!');
