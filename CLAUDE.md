# Project 1206 — Muttrah Square Dashboard (MAINTENANCE MODE)


**Status:** v7.10.0 (17 Dec 2026): version bump to match the backend's meeting operations (GoogleScript v7.10.0). v7.77.7 same version, 19 Dec 2026: Inbox panel sorted by importance (Important / All kept / Hidden, folded by topic, Add to <item>, Link, Hide, Keep) and My Day Focus (star = VIP, With team) using the backend's `linkInbox`, `triageInbox`, `setFocus`. Round 2 (19 Dec, same version): My Day = live Daily Brief (meetings today, finish today, important, highlights with today's 07:00 red flags), then Focus, My tasks and To review; To review merges inbox rows and findings to check (one card per message, Make task with owner, due, priority and waiting on); follow-ups with others stay only in the Follow-ups tab; the Today tab links to To review. Round 3 (19 Dec, his "Add all 3"): each meeting today in the brief lists its points to raise (`meetingPointsFor_`: MoM points due at the weekly meeting, its standing MTG items, its open actions) and Highlights shows "Tasks you gave today" by owner (`tasksGivenToday_`, CreatedBy = me, owner not me). Otherwise maintenance mode: no refactors or new features unless Mahmood asks; fix reported bugs with minimal diffs.


## Non-Negotiable Rules
1. **Read-Only Source Ingestion:** The backend reads ONLY Google Shared Drive (`1206 - Team Drive`) into `1206 Site Dashboard`. Never modify source files. The dashboard does NOT read OneDrive.
2. **Zero AI Branding:** Never display Gemini, Claude, OpenCode, or AI labels/icons anywhere in the UI, System Monitor nodes, or Sheet outputs.
3. **No Scheduled External Routines:** All Claude Duet schedules are permanently off. Apps Script triggers handle everything: hourly `syncAll` (Task Reconciler, daily Day_Log snapshot), 07:00 push, 18:30 pre-meeting brief and Friday 09:00 check.
4. **Microsoft To Do & Zapier Permanently Dropped:** Do not add To Do/Zapier nodes, warnings, or setup prompts.
5. **MailTagger & `Mail_Tag_Rules`:** Never overwrite `Mail_Tag_Rules` (deterministic rules `Quotations` and `Subcontractors` only; do not add `Action` or `Follow up`).
6. **Strict CM Privacy:** `Inbox_Feed`, `Day_Log`, `Daily_Brief` (CM), `PrivateToCM = TRUE` rows, `CollaNote` items, and `System Monitor` are strictly CM-only. Never copy `Inbox_Feed` text onto non-private team items.
7. **Version Parity:** Keep `APP_VERSION_` (`AuthV7.js`), `SETUP_VERSION_` (`Code.js`), `PAGE_VERSION` (`index.html`), and `VERSION` (`sw.js`) synced. Do not touch `.github/workflows/` deploy files. Do not add `mahmood.sami7@gmail.com`.