# P-1206 Muttrah Square — 1206-Dashboard (web app page)

The PWA page for the 1206 Site Dashboard (Al Hajiry Trading Co. LLC). Backend and the full rule list: `MSKPRO7/GoogleScript` `CLAUDE.md`.

## Hard rules
- **Read-only source ingestion:** the page never writes to source files in OneDrive or Google Drive; it reads and writes the Sheet "1206 Site Dashboard" through the Apps Script API only.
- **Zero AI branding:** never show Gemini, Claude, OpenCode or any AI label, icon or tool name in the UI or System Map nodes.
- **No scheduled external routines:** hourly Apps Script triggers sync the Sheet; agent work is on demand only.
- **Mail_Tag_Rules** in the Sheet is never overwritten; no `Action` or `Follow up` rows are added.
- **Strict privacy (CM only):** `CM_Private_Brief`, `PrivateToCM = Yes` rows, `ToDo` and `CollaNote` items and the System Monitor tab never appear in team-facing views.
- **No secrets in code:** no keys, tokens or PINs in this repo. No CDN scripts (CI checks it).
- Keep `PAGE_VERSION` in `index.html` equal to `VERSION` in `sw.js`, and run `npm run build:css` after changing classes (CI checks both).

## Live baseline (17 Dec 2026)
- 1206-Dashboard PRs #14–#18 and GoogleScript PRs #14–#19 merged and live (page v7.8.0): Expenses, PQD view, Quotations row-height fix, grouped multi-revision submittals accordion (`revAccordion_`).
- v7.9.0 (this PR): CM-only System Monitor tab (`viewSystem`).
