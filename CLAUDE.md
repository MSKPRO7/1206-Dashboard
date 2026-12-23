# Project 1206 — Muttrah Square Dashboard (MAINTENANCE MODE)


**Status:** v7.10.0 (17 Dec 2026): version bump to match the backend's meeting operations (GoogleScript v7.10.0). v7.77.7 same version, 19 Dec 2026: Inbox panel sorted by importance (Important / All kept / Hidden, folded by topic, Add to <item>, Link, Hide, Keep) and My Day Focus (star = VIP, With team) using the backend's `linkInbox`, `triageInbox`, `setFocus`. Round 2 (19 Dec, same version): My Day = live Daily Brief (meetings today, finish today, important, highlights with today's 07:00 red flags), then Focus, My tasks and To review; To review merges inbox rows and findings to check (one card per message, Make task with owner, due, priority and waiting on); follow-ups with others stay only in the Follow-ups tab; the Today tab links to To review. Round 3 (19 Dec, his "Add all 3"): each meeting today in the brief lists its points to raise (`meetingPointsFor_`: MoM points due at the weekly meeting, its standing MTG items, its open actions) and Highlights shows "Tasks you gave today" by owner (`tasksGivenToday_`, CreatedBy = me, owner not me). Round 4 (19 Dec, his words "like the version that you write in mom ... mom points and under it the latest update"): the Meetings tab shows the meeting points once, by MoM section in agenda order (`MOM_SECTIONS_`, `momSectionOf_`; standing MTG items are the section lines), each with its latest update (LastUpdate, proof or next step) and the Update / Report closed / Close / Carry buttons; filters (Confirm in the minutes, Not marked, Reported closed, owner) replace the chase list and the next-meeting actions card; the chase export stays in the header. Item cards show "Next step" as text (the pencil icon is not in the local icon set). Same round: My Day no longer draws the v7.4 workspace lists (its open tasks repeated My tasks); each workspace section (hold points, lookahead, clocks, letters, procurement, petty cash) is one count line with Open in the brief's Highlights; "Later or no date" reads "My other tasks: due later or no due date". Otherwise maintenance mode: no refactors or new features unless Mahmood asks; fix reported bugs with minimal diffs.


## Non-Negotiable Rules
1. **Read-Only Source Ingestion:** The backend reads ONLY Google Shared Drive (`1206 - Team Drive`) into `1206 Site Dashboard`. Never modify source files. The dashboard does NOT read OneDrive.
2. **Zero AI Branding:** Never display Gemini, Claude, OpenCode, or AI labels/icons anywhere in the UI, System Monitor nodes, or Sheet outputs.
3. **No Scheduled External Routines:** All Claude Duet schedules are permanently off. Apps Script triggers handle everything: hourly `syncAll` (Task Reconciler, daily Day_Log snapshot), 07:00 push, 18:30 pre-meeting brief and Friday 09:00 check.
4. **Microsoft To Do & Zapier Permanently Dropped:** Do not add To Do/Zapier nodes, warnings, or setup prompts.
5. **MailTagger & `Mail_Tag_Rules`:** Never overwrite `Mail_Tag_Rules` (deterministic rules `Quotations` and `Subcontractors` only; do not add `Action` or `Follow up`).
6. **Strict CM Privacy:** `Inbox_Feed`, `Day_Log`, `Daily_Brief` (CM), `PrivateToCM = TRUE` rows, `CollaNote` items, and `System Monitor` are strictly CM-only. Never copy `Inbox_Feed` text onto non-private team items.
7. **Version Parity:** Keep `APP_VERSION_` (`AuthV7.js`), `SETUP_VERSION_` (`Code.js`), `PAGE_VERSION` (`index.html`), and `VERSION` (`sw.js`) synced. Do not touch `.github/workflows/` deploy files. Do not add the CM's personal Gmail address to Users.
## v7.77.7 round 5 (19 Dec 2026, version unchanged)
- Eng/QA > Submittal Clock is the action place: green box when another deliverable of the same family is approved (or sent again) for the same item (subSuggest_: title words, numbers must match, alternate-N ignored); CM buttons "Yes, closed by it" / "Not the same" (linkSubmittal). Make task on every card (taskBtn_/openMakeTask_, SourceRef = number; shows "Task X open" instead when one exists).
- Schedule > Baseline: new default window "Next 4 weeks" = lookahead and hold points in one list; Not ready cards show the note and Make task.
- Letters: Make task on letters waiting a reply. My Day Highlights: one line for the 4-week lookahead + hold points; every Open goes to its tab with the filter set (goWs_).
- Removed unused workspaceBlock_, wsRow_, chaseBlock_.

## v7.77.7 round 6 (19 Dec 2026, his words "build all 6", version unchanged)
- Eng/QA: Radar, Submittal Clock and Deliverables merged into one "Submittals" sub-tab (viewSubmittals_, subsRows_ = Deliverable_Tracker joined with Submittal_Clock by DeliverableID; chips Needs action / With us / With consultant / With client / Rejected / Closed / All). Old ids radar/clock/tracker open it. Export key 'subs'.
- Rejected PQ/SAR (vendor not accepted) counts as Closed, not "to resubmit" (same rule in TrackerEngineV7).
- Standing meeting rows (Type Meeting) are out of every Follow-ups filter and the nav badge; they live in Meetings.
- sheetParts_ splits "DWG No. - ... - status" lines into one chip per drawing group (Quay wall 102-119).
- One card layout: Procurement table, QA/QC, conflicts, audit and checks tables are cards; Make task (taskBtn_, owner param) replaces "+ Follow-up" / "+ Chase". Titles: Schedule, Procurement, Engineering, QA & Audit.

## v7.77.7 XER update (19 Dec 2026)
- Schedule > Baseline shows blUpdateStrip_(baselineMeta.update): programme update file, data date, actual vs planned progress (Rev.2 WT% weights), variance, forecast finish vs Rev.2 finish. Data from Script Property BASELINE_UPDATE_META (server XerUpdateV7777.js).

## v8.0.0 BUILD 2026-12-21a: Insights (21 Dec 2026, his request, version unchanged)
- New CM-only tab `insights` (TABS cmOnly, in the My Day group between Meetings and System Monitor; VIEW_NEEDS baseline + control). `viewInsights()`: 5 sections (lifecycle + EVM strip from scheduleKpi/baseline, coaching cards from `DB.pmpLearning`, 10 knowledge areas with client-side RAG and a learning modal, risk playbook from control findings/clocks/procurement, flashcards + mindset checks). Reads DB only, writes nothing; no other page changed. OMR figures hidden until "Show figures".

## 22 Dec 2026 (deep audit, page unchanged)
- firebase.json ignores `**/*.md`, so CLAUDE.md and README.md are no longer served from muttrah-1206.web.app. This repo is public: keep personal addresses, sheet IDs, URLs and keys out of every file.

## 22 Dec 2026 BUILD 2026-12-22b (second audit)
- `?api=` link no longer swaps a saved server silently: it asks first and clears the cached sign-in config.
- onclick values built with `esc(JSON.stringify(v))` (the old `&quot;` replace left `&` unescaped).
- firebase.json adds X-Content-Type-Options nosniff and Referrer-Policy for every file.

## 23 Dec 2026 BUILD 2026-12-23c: To review Done (his words "why no option here if its completed" / "Add Done button", version unchanged)
- CM-only Done button on To review message cards (`reviewDone_` / `submitReviewDone_`): the row closes as Promoted DONE through `doneInbox` (kept as a record, not dismissed). When the row matches an open task, a choice: "Done, close <ID> too" (outbox Status Done, Evidence "Done: Mail from <sender>, <time> (<row ID>)", never the message text) or "Done, this message only". Findings on the card are set Dismissed with the note "Done with the message". Verified/Conflict still only rate a finding.

## 23 Dec 2026 BUILD 2026-12-23d: list windows stay open (his words "when i click ask to act and chose and confirm this pop us is closed ... i want to cnotinut to check other tasks", version unchanged)
- `openModal(title, html, wide, rebuild)`: a list window (meeting brief, brief lists, task card) passes `rebuild` (returns { title, html, wide }). A window opened over it (Ask to act, Update, Done, More, History) is stacked (`MODAL_STACK_`); `closeModal()` brings the list back at the same scroll with open linked-message folds, redrawn from the latest rows. `render()` ends with `refreshModalList_()` so Snooze and other in-place changes show on the card. Brief lists keep the task IDs they opened with, in order. History checks `MODAL_SEQ_` so a late reply never overwrites the list.

## 23 Dec 2026 BUILD 2026-12-23e: one brief per meeting, PDF for CollaNote (his words "when i opn i feel am lsot and some thing repeated" and "each meeting sepearyly ... each meeting sepearte agenda", version unchanged)
- `briefData_` now returns `secs`: the meeting's own agenda sections in its order (`briefSecsOf_`): weekly/internal = MoM sections (`briefWeeklySec_`: the topic before the first colon decides, then the whole text), marine = `MARINE_SECS_`, Progress Review = `REVIEW_SECS_` (Procurement, Letters waiting on a reply, Commercial), other = one list. Each open point once; a standing MTG item belongs only to the meeting its Due names and leads its section. Grouped data-fix rows (`BRIEF_FIX_RE_`, APP-19 to APP-22) are not meeting points.
- Full brief: one line per point (ID, owner, short title from `briefTitle_`) and one line for its latest update with date (`briefLatest_`, amber when newer than the last meeting of the same kind); tap opens the card (buttons, stays open as in 23d). The Meetings tab card shows only the section counts. The Daily Brief "points to raise" uses the same points (`meetingPointsFor_(m)`), so the Progress Review no longer lists the weekly meeting's standing items.
- CM-only Download PDF (`downloadBriefPdf_`, `briefPdf_`, small own PDF writer `pdfDoc_`, Helvetica, ASCII only): A4, header, sections, a tick box and lined note space per point, lined "New points" space, footer "Page X of Y". iPad/iPhone opens the share sheet (CollaNote), a computer downloads the file.

## 23 Dec 2026 BUILD 2026-12-23f: Follow-ups clean-up (his words "i dono the important things from repeated things ... help me organize myself" / "meeting points also you can keep in meeting but also with like buttons update done or remarks ... they must get the updates" / "Build it", version unchanged)
- Follow-ups: Top 5 at the top of All Open and My Today (`top5Block_`: Rank 1-5 on the row first, then priority, deadline within 14 days, money words, critical path words; one line each with the reason, tap opens the card), then Mine, then one group per person ("With <name>": WaitingOn, else owner), then Low priority.
- Standing meeting points (Type Meeting) are out of every Follow-ups chip; they live in the meeting brief. Type LogCheck rows (grouped log fixes) are out of every chip but "Log checks" (`logChecks_`: one line per numbered fix, owner, Update and Done) and out of My Day, overdue and staff counts.
- Meeting brief rows (`mtgBriefRow_`): Update / Done / Remarks buttons (`openRemarks_`, Items Remarks); a standing point lists its linked tasks (LinkedIDs by hand, AutoLinks from the hourly sync, `mtgLinkedTasks_`) with their latest update. Item cards: "Meeting point MTG-n" chip and the point's latest word on a linked task; the linked tasks on a point's card.

## 23 Dec 2026 BUILD 2026-12-23g: Key points picture (his words "the pdf ... is good but to lengthy ... very short list with key points ... as a photo is better so i can put in collanote page top", version unchanged)
- CM-only "Key points" button in the full meeting brief (beside "Full PDF"): `briefKeyPng_` draws a 760 px wide PNG (2x for sharpness) on a canvas: meeting title, date and time, the meeting's own sections and one line per point (ID, `briefTitle_(i, 60)`, owner in grey, due date when late). No updates, no note lines. `shareOrSave_` shares it on iPad/iPhone (CollaNote) or downloads it; the PDF uses the same helper.
## 23 Dec 2026 BUILD 2026-12-23h: CM closes without proof (his words "done also should be allowed for me to close without evidence", version unchanged)
- Done modal (`openDoneModal` / `submitDone`, also used by the meeting brief Done button): for the CM the proof note is optional; with no note and no photo the task closes with Evidence "Closed by CM, no proof (<date>)", so the server's evidence rule still holds and the history says what happened. Other roles still need a note or photo. Report closed and To review Done are unchanged.
