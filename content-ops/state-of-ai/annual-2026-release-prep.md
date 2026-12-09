# State of AI in Numbers 2026 (page 3847): release prep, 9 Dec 2026

Release: Tue 15 Dec 2026, 09:00 ET (owner-approved). Data freeze: Fri 11 Dec 2026. Page stays a DRAFT; the main
session schedules/publishes after QA. Executes release-plan-annual-2026.md checklist items 1-5.

**Status (in progress, updated as work proceeds):** local rebuild done and validated; push to draft 3847 in progress.

## 1. Rebuild-first comparison (before any change)
- Live draft 3847 (fetched 9 Dec 14:22 GMT, post_modified 2026-11-16 00:45) saved to `backups/3847-20261209.html`
  (268,771 bytes). It is byte-identical to the committed `site-content/state-of-ai/state-of-ai-2026.html`.
- Rebuilding from the then-current `data/*.json` with the draft's own date (`build.py <dir> 2026-11-11`) gave a
  byte-IDENTICAL page. So **nothing in data/*.json had changed since the 15 Nov push**: the post-draft updates
  (ChatGPT 1B+, IDC $521B, OpenAI $1.25T, Gartner $2.67T) were already in the data and in the draft. The later work
  (9 Dec ChatGPT/revenue fixes, 21 Nov IDC/valuation rows) touched live site pages, not the State of AI data.
- Only difference with a rebuild dated 16 Nov: the publish date (byline, Cite box, schema).

## Container change (9 Dec ~15:40 GMT)
- The session moved containers mid-push. All local edits had already been swept into the main session's commits
  2e5e5e2 (build.py), f7eb188 (data/narrative JSON) and 8739eb6 (work.json, infrastructure narrative, 2026 HTML,
  CSV, pages.json); a fresh rebuild in the new container reproduced the HTML and CSV byte-for-byte. Nothing to redo.
- Live draft at that moment: half-updated (16 of 37 planned alter edits applied, all of them complete edits, page
  still a draft). Saved as `backups/3847-20261209-midpush.html` (269,220 bytes). Remaining edits recomputed from
  that fetched state, not from memory.
