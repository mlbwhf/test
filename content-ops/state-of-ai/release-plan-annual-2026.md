# Release plan: State of AI in Numbers 2026 (page 3847, draft)

Owner instruction (9 Dec 2026): publish once the site migration (same Hostinger account) is done, following the standard
for releasing a report like this.

## The standard this plan follows
- **Our own rule:** the flagship annual edition publishes **mid-December**, targeting 15 Dec. Sources:
  `content-ops/state-of-ai-series-proposal.md` ("Annual, mid-December"), and the 362 FAQ ("State of AI in Numbers is
  published each December").
- **Common practice for data reports and year-in-review releases:**
  1. Release Tuesday to Thursday, early morning in the main audience's time zone (09:00 ET). Avoid Mondays, Fridays and
     holiday weeks.
  2. Do not release between about 19 December and 3 January. Press, LinkedIn and X attention collapses, and the report gets
     one quiet day instead of a launch week.
  3. Freeze the data a few working days before release. Every figure carries an as-of date. After the freeze, only
     corrections go in.
  4. Run a full QA pass on the release candidate: figures, sources, links, data files, schema, metadata, mobile render.
  5. Announce on release day, then run follow-ups on day +1, +3 and +7, one finding each.
  6. Release on a stable site. Never launch during or just before an infrastructure change, so the first visitors, crawlers and
     journalists don't hit errors.

## Date rule (migration-gated)
| Migration verified complete (site up, MCP ping OK, pages and media and redirects checked) | Data freeze | Release |
|---|---|---|
| by **Fri 11 Dec** | Fri 11 Dec | **Tue 15 Dec 2026, 09:00 ET** (preferred) |
| by **Mon 14 Dec** | Mon 14 Dec | **Thu 17 Dec 2026, 09:00 ET** |
| after 14 Dec | Thu 31 Dec (full-year data) | **Tue 5 Jan 2027, 09:00 ET** (or Wed 6 Jan) |

A January release is a normal fallback for a "2026 in numbers" report. It also lets the edition include December data, so
"to date" can become "full year" where the sources allow.

## Pre-release checklist (run on the release candidate)
1. **Refresh the figures.** The draft was built 11–16 Nov. Re-check every 2026 figure against the latest data in
   `content-ops/state-of-ai/data/*.json` and the live theme reports. Known moves since then:
   - OpenAI's valuation: a $1.25T first close was reported 6 Nov.
   - Anthropic's S-1.
   - The ChatGPT figure, now 1B+ everywhere.
   - Gartner $2.67T and IDC $521B are already in.
   - Mark each figure "to date" with its as-of date.
2. **Five headline numbers:** each one a self-contained sentence (figure, unit, date, source, scope).
3. **Data file:** regenerate the CSV from the final figures and upload it as `report-ai-data-state-of-ai-2026-in-numbers-rev<date>.csv`.
   Point the download box and the Dataset `distribution` at it.
4. **Schema:** Article, FAQPage and Dataset; `datePublished` = release date; `dateModified` = the visible stamp.
5. **SEO:**
   - Custom AIOSEO title, description and focus keyphrase (pattern in `content-ops/seo/seo-meta-20261121.json`).
   - An OG image: a number card from `report-ai/social/cards-q4-2026/`, or a new one for the lead number.
6. **Internal links from:**
   - 362 (series landing): annual table row for 2026 → link.
   - 39 Indexes hub (State of AI list).
   - 40 Reports hub (a "NEW" card).
   - The year-over-year page 3851.
   - The 2024 and 2025 editions (next/previous).
   - Nav v6 picks the page up automatically once it is published under /indexes/state-of-ai/.
7. **Accountability:** the "Cite this report" box with the release date; the corrections log is untouched unless something
   was corrected.
8. **Publish:** wp_update_post post_status → publish at 09:00 ET on release day (or schedule it with `schedule_for`).
   Verify the permalink and HTTP 200, then re-run the chatbot directory.
9. **Submit to search:**
   - GSC URL Inspection → request indexing.
   - Bing URL submission.
   - The sitemap updates automatically.
10. **Social:**
    - Day 0: X and LinkedIn launch, with a card of the lead number.
    - Day +1, +3, +7: one finding each.
    - Instagram, Facebook and Threads via the Meta pack.
    - Write the posts from the live page on release day; the queue in `content-ops/social/calendar-q4-2026.md` has the slots.

## Status
- 9 Dec 2026: plan written.
- 9 Dec 2026: the owner confirmed the migration is complete. Post-migration checks:
  - MCP ping OK.
  - Home page 200, and the nav v6 header renders.
  - The new rev20261209 CSV returns 200; sitemap.xml returns 200.
  - Redirects #82/#83 are recording hits.
  - Jetpack is connected and healthy (last contact 09:25 UTC, 9 Dec).
- **Release date fixed: Tue 15 Dec 2026, 09:00 ET. Data freeze Fri 11 Dec.**
- Refresh and QA under way; record in `annual-2026-release-prep.md`.
- Page 3847 stays a draft until QA passes. The main session then schedules publication for 15 Dec 09:00 ET. Hub links,
  social launch and search submission follow on release day.
- **18 Dec 2026: published.** The session was paused 9–18 Dec, so the 15 Dec slot was missed; the owner chose
  "publish today". Figures are as of 9 Dec. Hub links were done the same day. Social: X and LinkedIn on 18 Dec,
  21 Dec and 5 Jan; the Meta pack is for the owner. Details in `annual-2026-release-prep.md`.
