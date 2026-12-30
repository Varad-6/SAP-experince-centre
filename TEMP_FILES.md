# TEMP_FILES.md — Ledger of Transient & Scratch Files

All scratch and transient files generated during development cycles are recorded here.

| Path | Purpose | Created | Status |
| :--- | :--- | :--- | :--- |
| `scripts/generate-stubs.ts` | One-off script generating the 27 valid stub app scripts conforming to 8-card schema | Phase 1 | Preserved for schema re-generation |
| `scripts/make-placeholders.ts` | Procedural SVG asset generator for zero-asset fallback guarantee | Phase 1 | Permanent utility (`npm run assets:placeholders`) |
| `scripts/validate-content.ts` | Prebuild content validation utility | Phase 1 | Permanent utility (`npm run content:check`) |
| `scripts/optimize-assets.ts` | Sharp pipeline for trimming and webp conversion of bot poses | CR v2 Phase 3 | Permanent utility (`npm run assets:optimize`) |
| `scripts/enrich-apps.ts` | Content enrichment script synchronizing 28 apps with basicIntro, contact, and closing | CR v2 Phase 5 | Utility retained for catalog maintenance |
| `scripts/extract_and_enrich.py` | Automated docx screenshot and content extraction pipeline for ais exp data.zip | v4.0 | Utility retained for catalog updates |
| `scripts/make_sac_apps.py` | Generator for SAC dashboard applications from ais exp data sub-zips | v5.0 | Utility retained for catalog updates |
| `scripts/snap.js` | Automated Playwright multi-viewport visual regression and snapshot script | v5.0 | Permanent UI testing utility (`node scripts/snap.js`) |
| `scripts/measure-head-track.py` | Python 4fps ffmpeg + scipy.ndimage hair cluster tracker for videoHeadTracks | v6.0 | Permanent utility (`python scripts/measure-head-track.py`) |
| `scripts/step1_inventory_and_map.py` | Inventory generator and project matcher for content inbox | v6.2 | Utility retained (`docs/INBOX_TREE.md`, `content/inbox-map.json`) |
| `scripts/build_pipeline.py` | WebP conversion, SHA-1 collision-free extractor and schema builder | v6.2 | Permanent pipeline utility |
| `scripts/verify_audit.ts` | Multi-viewport Playwright visual and console error audit script | v6.2 | Permanent verification utility (`npx tsx scripts/verify_audit.ts`) |
| `scripts/curate_all_cards.py` | Automated card title, metric, and copy curation utility | v6.3 | Permanent utility |
| `scripts/full_system_button_audit.py` | Full interactive CTA and link route audit utility | v6.3 | Permanent utility |
| `scripts/generate_onboarding_documentation.py` | Onboarding documentation generation tool | v6.3 | Permanent utility |
| `scripts/ingest_all_btp_updates.js` | Automated docx ingestion, sharp 96% WebP generator, and hotspot mapper for BTP apps | v6.5 | Permanent pipeline utility |
| `anti-slop/audit-001-2026-11-18.md` | Antislop Mode 2 audit findings record and verification status | v6.19 | Permanent audit report |
| `scripts/curate_batch_1.js` | BTP batch 1 curation pipeline aligning 7 core BTP solutions to enterprise cards | v6.50 | Utility retained |
| `scripts/update_experience_centre_from_source.js` | SAC documentation parser and WebP asset generator for SAC solution cards | v6.50 | Utility retained |
| `scripts/curate_remaining_apps.js` | Curation pipeline for HanaMorph and Manufacturing Yield & Scrap | v6.50 | Utility retained |
| `scripts/extract_hanamorph_pdf.py` | Technical PDF extractor using pypdf for HanaMorph 38-page documentation | v6.54 | Transient script |
| `temp_inspect/hanamorph_text.txt` | Raw extracted text dump of 38-page HanaMorph technical manual | v6.54 | Transient inspection dump |
