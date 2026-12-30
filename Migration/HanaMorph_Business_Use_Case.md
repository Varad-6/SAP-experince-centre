# HanaMorph: Business Use Case

**Moving SAP S/4HANA analytics to SAP Datasphere faster, with less manual rework**

| | |
|---|---|
| **Product** | HanaMorph Migration Suite |
| **Scenario** | Migration from SAP S/4HANA (HDD system) to SAP Datasphere |
| **Audience** | Business sponsors, analytics and data leaders, program managers |
| **Date** | 20 November 2026 |
| **Basis** | Business translation of the *HanaMorph Technical Architecture & Operations Document* v1.0 |

---

## 1. Executive Summary

Organizations running SAP S/4HANA have built up years of reporting logic in the form of **CDS views** and **HANA calculation views**. As they adopt **SAP Datasphere** as their cloud data and analytics platform, all of that logic has to be carried across. Doing it by hand is slow, repetitive and error-prone, and the view landscape can run into the thousands.

**HanaMorph is a migration accelerator.** It reads the existing view definitions from the source system, converts them into Datasphere-ready objects, deploys them, and sets up the data feeds that keep them populated. Analysts and engineers review and steer the result in a guided interface instead of rebuilding every object from scratch.

**In one sentence:** HanaMorph turns a manual, object-by-object rebuild into a repeatable, reviewable migration pipeline.

---

## 2. The Business Problem

### 2.1 Context

- Business reporting in S/4HANA depends on a large estate of views: purchasing, sales, finance, controlling, production and custom (Z/Y) objects.
- The strategic direction is to consolidate analytics on SAP Datasphere (cloud, governed, semantic modelling, near-real-time data).
- That shift requires every valuable view to exist in Datasphere as a table, a modelled view and, for reporting, an analytic model.

### 2.2 Pain Points

| Pain point | What it looks like today | Business impact |
|---|---|---|
| **Manual rebuild** | Engineers recreate each view in Datasphere by reading its definition and re-modelling it | Long timelines, high labour cost, migration program risk |
| **Scale** | Large source catalogs (the design target is 120,000+ views) | Impossible to review everything by hand; teams cherry-pick without a clear basis |
| **Complex logic** | Calculation views have multi-step logic (projections, joins, aggregations, unions, calculated fields) | Logic is easy to mistranslate; results can differ from the legacy reports |
| **Duplicate data ingestion** | Many views read the same base tables (e.g., material or plant master data) | The same table is loaded several times, wasting storage, compute and support effort |
| **Inconsistent output** | Each engineer names objects and defines keys and measures differently | Governance problems, harder maintenance, confusing models for business users |
| **Failed imports** | Hand-built or partial definitions reference objects that do not exist | Rework loops and delays during the import step |
| **Ingestion and modelling are tangled** | Data loading and view modelling are handled as one task | Data engineers cannot manage replication independently of modelling |
| **Poor traceability** | No consistent record of what was migrated, when, by whom, and with what result | Difficult audits and difficult troubleshooting |

### 2.3 Cost of Doing Nothing

- Migration timelines stretch and the legacy S/4HANA reporting layer has to be kept alive longer than planned.
- Quality varies by who did the work, which erodes trust in the new platform.
- Duplicated loads and ad hoc modelling raise run costs and technical debt from day one.

---

## 3. The Solution

HanaMorph sits between the source S/4HANA system and the Datasphere tenant and automates the repeatable parts of the migration, while leaving key decisions to people.

### 3.1 What It Does

1. **Discover.** Search the source catalog of CDS and calculation views, with filtering by business area (MM, SD, FI/FICO, CO, PP, custom).
2. **Inspect.** Show what each view actually contains: underlying tables, SQL definition and, where relevant, a join diagram.
3. **Configure.** Let users rename fields, set business labels and mark keys and measures, with sensible defaults proposed automatically.
4. **Generate.** Produce Datasphere-ready definitions for local tables, fact views, analytic models and replication flows, plus plain SQL for review.
5. **Deploy.** Push the objects to Datasphere through the official Datasphere command-line tooling.
6. **Ingest.** Create and start replication flows for the initial data load and ongoing change capture.
7. **Track.** Record every migration job and its log so progress and failures are visible.

### 3.2 What Gets Produced in Datasphere

| Artifact | Business meaning |
|---|---|
| **Local Tables** | Where the source data lands in Datasphere |
| **Fact Views** | The modelled, analytics-ready layer in the Data Builder |
| **Analytic Models** | The business-facing reporting layer with dimensions, measures and default aggregation |
| **Replication Flows** | The data feeds: one-time loads for reference data, continuous change capture for transactional data |

---

## 4. The Four Studios: Business Use Cases

The cockpit is organized around four working areas, each matching a real migration situation.

### Use Case 1: Migrate a Single CDS View with Full Control
**Studio:** CDS View Migration Studio

- **Situation:** A priority report (for example, a purchase order analysis) must be recreated in Datasphere with business-friendly names and the right key and measure settings.
- **How HanaMorph helps:** A five-step guided wizard (select, inspect, columns, naming, download) auto-detects joins, proposes data types and semantics, and lets the analyst override them.
- **Outcome:** A complete, self-contained package that imports cleanly, with names and labels the business recognizes.

### Use Case 2: Preserve Complex Calculation View Logic
**Studio:** Calculation View Migration Studio

- **Situation:** Finance or supply chain relies on multi-step HANA calculation views (join, aggregate, union, calculated fields).
- **How HanaMorph helps:** It reads the full node structure and rebuilds it as a tiered chain of Datasphere views that mirrors the original design, converting calculated fields into null-safe expressions. A record-count measure is added so aggregation models always have something to count.
- **Outcome:** The original logic is carried over in a transparent, reviewable structure instead of being flattened or re-invented.

### Use Case 3: Migrate Many Views Without Duplicating Data
**Studio:** Bulk Multi-View Migration Studio ("shopping cart")

- **Situation:** A department or whole module (for example, all sales views) is moving at once, and many views read the same base tables.
- **How HanaMorph helps:** Users add views to a cart across searches and review it before anything is extracted. The tool then finds the base tables shared by several views, classifies them (shared dimension, shared table, dedicated), and asks the user to confirm for each one whether to **merge** into one table or **keep** separate copies.
- **Outcome:** Each shared table is ingested once and serves every consumer, which means lower storage and load cost and a cleaner target landscape.

### Use Case 4: Run Data Ingestion Separately from Modelling
**Studio:** Replication Flow Studio

- **Situation:** Data engineers own loading and monitoring; analysts own modelling. The two need to move independently.
- **How HanaMorph helps:** It applies a clear policy: **master data** gets a one-time snapshot, **transactional data** gets an initial load followed by continuous change capture. Classification is automatic and can be overridden per table. Flows can be deployed, started and checked from the cockpit, or exported as definitions for manual deployment.
- **Outcome:** Reference data stays lightweight, transactional data stays current, and responsibilities are cleanly separated.

---

## 5. Business Benefits

| Benefit | How it is delivered |
|---|---|
| **Speed** | Automated extraction and generation replace hand-rebuilding of each object |
| **Consistency** | Naming rules, key enforcement and standard defaults apply to every object |
| **Quality of import** | Packages are built to be self-contained, which reduces "missing object" errors |
| **Lower run cost** | Shared source tables are deduplicated before they are loaded |
| **Fresh data** | Delta replication keeps transactional tables current after the initial load |
| **Governance and audit** | Every job and log entry is persisted for review |
| **Repeatability** | The same process can be re-run per wave, module or environment |
| **Low-risk trials** | A mock/offline mode lets teams demo, train and test without touching the source system |
| **Human in the loop** | Users review the cart, columns, names and deduplication decisions before anything is deployed |

> **Note on quantified benefits:** The source document does not include measured time or cost savings. A pilot should establish baseline effort (hours per view migrated by hand) so that the real benefit can be measured.

---

## 6. Who Uses It and How

| Role | What they do with HanaMorph |
|---|---|
| **Analytics / BI engineers** | Run the CDS and calculation view studios, tune columns and names, download or deploy artifacts |
| **Data engineers** | Configure and monitor replication flows, handle load modes and change capture |
| **Migration program lead** | Use the bulk studio and job history to plan waves and track progress |
| **Business / data owners** | Review labels, measures and the cart before deployment |
| **Platform / security teams** | Provide credentials and connectivity, and set up access controls (see Section 8) |

---

## 7. A Typical Migration Wave

1. Pilot a small number of representative views (a simple CDS view, a multi-source view, a calculation view).
2. Validate results against the legacy reports: row counts, totals and key figures.
3. Enable change capture for the pilot and verify inserts, updates and deletes.
4. Scale up to a bulk wave per business area using the cart and deduplication review.
5. Combine the migrated pieces into harmonized models, such as a consolidated finance fact view and analytic model.

This mirrors the five-phase rollout package the tool can generate as a reference plan (pilot, delta, projection, bulk, combine).

---

## 8. Readiness, Risks and Open Items

The source document is candid about current gaps. These matter for planning a business rollout.

### 8.1 Security (address before any wider use)

| Risk | Business consequence | Needed action |
|---|---|---|
| Credentials stored in repository files and history | Potential exposure of source database and Datasphere access | Rotate credentials, remove from history, use a secret store |
| Service has no authentication or authorization | Anyone who can reach it could trigger deployments | Add authentication and role restrictions |
| Unvalidated inputs reach command-line execution | Injection risk if exposed to untrusted users | Validate inputs or switch to safe execution |
| Unencrypted connection in the reference setup | Data in transit not protected | Turn on encryption and certificate validation outside isolated labs |

### 8.2 Reliability and Truthfulness of Reporting

| Item | Consequence | Needed action |
|---|---|---|
| The data load step in the asynchronous job is **simulated** (fixed 1.5-second wait, fixed 500-row count) | A job can show COMPLETED without proof that data was loaded | Replace with real replication runs and real row-count reconciliation |
| Some deployment phase messages are static text | Status messages may overstate what happened | Derive messages from actual results |
| CDS parser is pattern-based | Complex views (nested annotations, case expressions) may be misparsed | Replace with a more robust parser and add tests |

### 8.3 Capability Gaps Versus the Plan

| Planned capability | Current state |
|---|---|
| Star-schema data mart generation | Not implemented; bulk generation produces deduplicated tables, view definitions, SQL and flows |
| Recursive resolution of calculation views that depend on other calculation views | Not implemented; nested views are recorded as sources only |
| Explicit validation that every object reference resolves | Achieved indirectly through self-contained packages; no separate validator |
| Connection resilience (pooling, timeouts, circuit breaker) | Not implemented |
| 30 ms search latency | A design objective; not benchmarked |

### 8.4 Deployment and Housekeeping

- The cloud build references a script that is missing, so the Cloud Foundry build needs a fix.
- Production needs a durable database (SQLite is not durable on Cloud Foundry).
- Automated tests are incomplete (some referenced suites are missing or stale).
- Connectivity to the on-premise database from the cloud needs a proper network path (for example, SAP Cloud Connector).

### 8.5 Recommended Priority

1. **Immediate:** security fixes.
2. **High:** truthful job and phase reporting, parser robustness.
3. **Medium:** connection resilience, recursive view resolution, star schema, validator.
4. **Housekeeping:** benchmarks, tests, build script, destinations, dependencies, production persistence.

**Bottom line:** the tool is well suited to a **controlled pilot** in a trusted network. It should not be treated as production-ready for broad use until the security and reporting-accuracy items are closed.

---

## 9. Suggested Success Measures for a Pilot

| Measure | Why it matters |
|---|---|
| Hours per view: manual vs. HanaMorph-assisted | Establishes the real productivity gain |
| Share of views imported without rework | Tests quality of generated artifacts |
| Number of shared tables deduplicated, and storage avoided | Shows the cost benefit of the bulk studio |
| Row-count and key-figure match against legacy reports | Confirms functional equivalence |
| Delta capture accuracy (insert, update, delete) | Confirms ongoing data freshness |
| Share of views needing manual parser intervention | Quantifies the parser limitation |

---

## 10. Scope Boundaries

- HanaMorph **does not move the data itself**. Datasphere Replication Flows do that; HanaMorph generates, deploys, starts and checks them.
- It **migrates view definitions**, not business content such as authorizations or downstream front-end reports.
- Some views will need **manual handling**, particularly those the parser cannot interpret.

---

## 11. Recommended Next Steps

1. Close the immediate security items (credentials, authentication, input validation, encryption).
2. Select a pilot scope: for example, one CDS view, one multi-source view and one calculation view from a single business area.
3. Define baseline effort and success measures (Section 9).
4. Run the pilot in a controlled environment, reconcile against legacy reports, then verify delta capture.
5. Fix the high-priority gaps found, then plan the first bulk wave.

---

## Appendix: Glossary (Business View)

| Term | Plain meaning |
|---|---|
| **S/4HANA (HDD)** | The source SAP ERP system and its database |
| **SAP Datasphere** | SAP's cloud data and analytics platform (the destination) |
| **CDS view / calculation view** | Reusable reporting definitions in S/4HANA and HANA |
| **Fact View** | A modelled, analytics-ready view in Datasphere |
| **Analytic Model** | The business-facing reporting model with measures and dimensions |
| **Local Table** | Where replicated data is stored in Datasphere |
| **Replication Flow** | A data feed from source to Datasphere (initial load and/or continuous change capture) |
| **Delta / CDC** | Only changes (inserts, updates, deletes) are sent after the first load |
| **Master data** | Slowly changing reference data (materials, customers, plants) |
| **Transactional data** | Frequently changing business events (orders, postings) |
| **CSN** | The file format Datasphere uses to import object definitions |
