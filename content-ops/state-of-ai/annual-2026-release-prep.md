# State of AI in Numbers 2026 (page 3847): release prep, 9 Dec 2026

Release: Tue 15 Dec 2026, 09:00 ET (owner-approved). Data freeze: Fri 11 Dec 2026. Page stays a **DRAFT**; the main
session schedules/publishes after QA. Executes release-plan-annual-2026.md checklist items 1–5 (plus SEO item 5).

**Status: done.** Draft 3847 is IDENTICAL to `site-content/state-of-ai/state-of-ai-2026.html` (270,114 bytes;
post_status draft, post_modified 2026-12-09 18:30:40 site clock). SEO set. CSV ready for upload.

## 1. Rebuild-first comparison (before any change)
- Live draft 3847 (fetched 9 Dec 14:22 GMT, post_modified 2026-11-16 00:45) saved to `backups/3847-20261209.html`
  (268,771 bytes). It was byte-identical to the committed `site-content/state-of-ai/state-of-ai-2026.html`.
- Rebuilding from the then-current `data/*.json` with the draft's own date (`build.py <dir> 2026-11-11`) gave a
  byte-IDENTICAL page. So **nothing in data/*.json had changed since the 15 Nov push**: ChatGPT 1B+, IDC $521B,
  OpenAI $1.25T and Gartner $2.67T were already in the data and in the draft. The later work (21 Nov IDC/valuation
  rows, 9 Dec ChatGPT/revenue fixes) changed live site pages, not the State of AI data.
- The only difference against a rebuild dated 16 Nov was the publish date (byline, Cite box, schema).

## 2. Change list (old → new), refreshed to the freeze
Research ran 9 Dec 2026 (WebSearch, standard mode). Primary sites (investor.nvidia.com, ramp.com, gartner.com,
silicondata.com) do not resolve from this environment, so every new figure is **MEDIUM** (consistent reputable
secondary reporting) or **DERIVED**. Each changed metric's `note` in data/*.json keeps the previous value.

| Theme | Figure | Old (draft) | New | Source, date | Conf. |
|---|---|---|---|---|---|
| Work (lead) | AI-attributed US job cuts | 121,401 (Jan–Oct, 5 Nov report) | **142,393 (Jan–Nov)**; Nov 20,992 (most since May) | Challenger, Gray & Christmas November report, 3 Dec 2026 (Bloomberg, CFO Dive, HCAMag) | MEDIUM |
| Work | All announced US job cuts | 617,189 (Jan–Oct) | 692,510 (Jan–Nov), −41% y/y | same | MEDIUM |
| Work | AI share of announced cuts | 19.7% | 20.6% (142,393 ÷ 692,510) | Report AI | DERIVED |
| Work | Cumulative AI cuts since 2023 | 193,226 | 214,218 (71,825 + 142,393) | Report AI | DERIVED |
| Work, Usage, intro | Gallup AI use at work | 52% any / 30% weekly+ / 15% daily (May 2026) | **53% / 32% / 16% (Aug 2026, Q3; fielded 5–19 Aug, n=2,648)** | Gallup AI indicator + Q3 article | MEDIUM |
| Infrastructure (lead), Finance, intro | Nvidia data-centre revenue | $89.0B quarter to 26 Jul; $164.2B H1 FY27 | **$107.6B quarter to 25 Oct 2026 (+110%)**; $271.8B Q1–Q3 FY27 | Nvidia Q3 FY27 results, 17 Nov 2026 (StreetInsider, Guru3D, Fierce) | MEDIUM; sum DERIVED |
| Infrastructure | Nvidia quarterly chart (Exhibit) | ends Jul 2026 $89.0B | adds Oct 2026 $107.6B | same | MEDIUM |
| Industries (lead) | Ramp AI Index, paid AI adoption | 55.9% (Sep 2026) | **56.8% (Oct 2026)**, +1.0 pt | Ramp AI Index Nov release ~11 Nov 2026; FRED RAMPAIALL | MEDIUM |
| Finance (headline 3), intro | Anthropic listing | "public S-1 filed 26 Oct" | **IPO priced 18 Nov 2026 at $83, ~$81.3B raised, largest IPO on record**; trading from 19 Nov | AP, Bloomberg, TechCrunch (as reported) | MEDIUM |
| Finance | Largest AI-related IPO of 2026 | SpaceX $75B at $1.77T (Jun) | Anthropic ~$81.3B at $83/share | same; totals differ: $93.5B with greenshoe, $107.3B incl. ~$26B private placement | MEDIUM |
| Finance | Anthropic valuation | $965B (Series H, May) | ~$1.5T at IPO price, fully diluted (~$1.1T non-diluted) | AP citing PitchBook; JPost | MEDIUM |
| Intro | OpenAI | "$122B at $852B" | adds the ~$11B first close at a reported $1.25T (6 Nov), as already in the finance section | Bloomberg/Reuters, 6 Nov 2026 | MEDIUM |
| Work, intro, FAQ | Reason ranking | "economic conditions had overtaken AI" (5 Nov) | still leading at 155,638 year to date (3 Dec report) | Challenger | MEDIUM |

**Checked, kept (nothing newer and reliable by 9 Dec):** ChatGPT >1B weekly (OpenAI, 31 Aug 2026); Gemini >1B
monthly (28 Oct 2026); McKinsey 89% / 37%; Gartner $2.67T (16 Sep 2026, see open items); capex $508B Jan–Sep and
$720–740B guidance; Crunchbase $679B Jan–Sep; Vals SWE-bench 97.0% (Vals no longer runs it); Google 3.2
quadrillion tokens/month (May; the Oct "32B tokens/minute" is API-only, a different measure); Silicon Data <$1
(Oct; November readings unclear); OpenRouter 790T (Oct); Epoch 78%; Stanford 2.7%; Fideuram €95M; EU Omnibus;
no AI Act fine found; NCSL 280 enacted (early Oct); Wharton 80/28.

## 3. Edition date
- Byline: "Published 15 December 2026 · Figures as of 11 December 2026" (replaces "Draft: publishes mid-December 2026").
- Cite box: "…2026 edition, published 15 December 2026. Figures as of 11 December 2026. <url>".
- Schema: Article datePublished/dateModified 2026-12-15; Dataset dateModified 2026-12-15.
- build.py: new `FREEZE = {'2026': '11 December 2026'}` and `CSV_DIR = {'state-of-ai-2026': '2026/12'}`; `cite_box()`
  and `ld()` take the folder and freeze date as optional arguments. Rebuilding every other page with its own date
  gave byte-identical output (14 pages checked), so the template change is neutral for them.
- Build command: `python3 tools/state-of-ai/build.py <scratch> 2026-12-15`, then copy ONLY the 2026 HTML and CSV.

## 4. Validation
- `validate.py` on all 11 themes: 0 problems each.
- All JSON-LD blocks parse (Article, FAQPage, Dataset); the visible FAQ matches the FAQPage text exactly;
  wp:html blocks balanced (2/2); one `id="download-data"`.
- Stale-string scan of the page: 121,401 / Jan–Oct / $89.0B remain only in two chart notes, as labelled history.

## 5. CSV
- `site-content/data/report-ai-data-state-of-ai-2026-in-numbers-rev20261211.csv` (425 rows + header, 218,680
  bytes, page_updated 2026-12-15). `CSV_REV['state-of-ai-2026']` points at it.
- The download box links `/wp-content/uploads/2026/12/report-ai-data-state-of-ai-2026-in-numbers-rev20261211.csv`.
  The Dataset `distribution.contentUrl` is `https://report-ai.org/wp-content/uploads/2026/12/…rev20261211.csv`.
- **Main session:** upload it so it lands in 2026/12 under exactly this name (WordPress dates uploads by the
  upload month; an upload on or after 1 Dec gives 2026/12). Old media 4108 (rev20261115) stays unlinked.

## 6. Push to draft 3847
- Method: plain-mode `wp_alter_post` edits, each anchored to a unique string, planned by diffing the live
  draft against the rebuild. Every edit was simulated locally first, giving byte-identical output. None touched
  `<svg` or `{"`. 37 edits, no 403s. Final `wp_get_post`: **IDENTICAL 270,114 bytes**, post_status draft.
- **Container change** mid-push (~15:40 GMT): 16 edits had landed. All local work was already in commits 2e5e5e2,
  f7eb188 and 8739eb6, and a fresh rebuild reproduced the HTML and CSV byte-for-byte, so nothing was redone. The
  half-updated draft was re-fetched and saved as `backups/3847-20261209-midpush.html`. The remaining 21 edits were
  recomputed from that fetched state and applied, then the IDENTICAL check above passed.
- Two edits (the finance headline and the usage Gallup rows) went out in parallel by mistake. Both reported
  success, and the final IDENTICAL check shows nothing was lost.

## 7. SEO (AIOSEO via wp_update_seo, 3847)
- Title (46): `AI Statistics 2026: The State of AI in Numbers`
- Description (147): `ChatGPT passed 1 billion weekly users (OpenAI, 31 Aug 2026). AI statistics 2026 across 11 themes, as of 11 Dec 2026, each sourced, dated and rated.`
- Focus keyphrase: `AI statistics 2026`. OG title and description: the same as above. OG image not set (owner/main session:
  card from `report-ai/social/cards-q4-2026/`).

## 8. The eleven lead sentences as they now read ("2026 in eleven numbers")
1. OpenAI said ChatGPT had more than 1 billion weekly active users on 31 August 2026, up from more than 900 million in February 2026.
2. Gartner forecast on 16 September 2026 that worldwide AI spending will reach about $2.67 trillion in 2026, up 49.5% year on year and its third upward revision of 2026 this year.
3. Crunchbase recorded $679 billion of global venture funding in the first nine months of 2026, a record for that period, with AI companies taking about 80% in the first quarter, more than 70% in the second and 64% in the third.
4. Challenger, Gray & Christmas counted 142,393 US job cuts attributed to AI from January to November 2026, more than two and a half times the 2025 total of 54,836, after AI-attributed cuts rebounded from 1,265 in October to 20,992 in November, according to its report of 3 December 2026.
5. Vals.ai's SWE-bench Verified leaderboard, updated on 1 September 2026, ranked Claude Opus 5 first at 97.0%, and Vals said the benchmark had saturated.
6. Google said at I/O in May 2026 that it was processing more than 3.2 quadrillion tokens a month across its products, about seven times its level a year earlier.
7. Nvidia reported data-centre revenue of $107.6 billion for the quarter ended 25 October 2026, up 110% year on year, bringing the first nine months of its fiscal 2027 to $271.8 billion by Report AI's sum.
8. The top US model led the top Chinese model by 2.7% on the LMArena leaderboard in March 2026, according to Stanford HAI's 2026 AI Index, compared with 1.70% in February 2025.
9. Ramp's AI Index showed 56.8% of US businesses on its platform paying for AI tools in October 2026, up one percentage point from September; in August, technology firms were at 80.9%, finance at 73.7%, manufacturing at 61.1% and health care at 43.4%.
10. Reuters reported on 25 September 2026 that fraudsters using a WhatsApp message and an AI-cloned voice took €95 million (about $108 million) from Fideuram, Intesa Sanpaolo's private-banking arm, the largest publicly reported deepfake-style fraud to date.
11. The EU's AI Omnibus, Regulation (EU) 2026/1744, in force since 27 July 2026, moved the AI Act's stand-alone high-risk obligations from 2 August 2026 to 2 December 2027 and adds two Article 5 prohibitions, including 'nudifier' apps, from 2 December 2026.

Suggested launch five: 1, 2, 4, 7 and the finance sentence "Anthropic priced its Nasdaq IPO at $83 a share on 18
November 2026, raising about $81.3 billion in the largest IPO on record…" (finance headline 3).

## 9. Could not verify / open
- **Gartner, 12 Nov 2026 release** ("AI infrastructure 59% of AI spending in 2027"): one search summary reads its
  table as restating 2026 at ~$2,746B (~$2.75T, implied by $4.05T for 2027 at +47.5%); another search found no
  "$2.75 trillion". gartner.com is blocked here. $2.67T is kept. If the table does restate 2026, headline 2, the
  intro, the FAQ, dek_plain/excerpt and the SEO-adjacent pages (3524, 376, 967, 362) all need the new figure, and
  "third upward revision" becomes "fourth".
- **Broadcom Q4 FY2026** (quarter to 1 Nov) reports around 10–11 Dec, before the freeze. It would update
  infrastructure headline 2 (AI semis $16.7B, quarter to 2 Aug). Not out at 9 Dec; re-check on 11 Dec.
- **Eurostat 2026 enterprise AI data** is due in December. The industries text says "due in December"; re-check on 11 Dec.
- **Gemini date:** search results date Google's own "1 billion monthly users" post to 11 Aug 2026. The site uses
  Alphabet's 28 Oct earnings remark. Both may be true; the earlier crossing date is unverified here.
- **Fideuram amount:** OECD.AI's incident entry tags the case at €36M; Reuters (as used) says €95M. Not resolved.
- **Anthropic IPO size:** reported totals differ ($81.3B base, ~$93.5B with greenshoe, ~$107.3B with private
  placement). The page uses "about $81.3 billion" (base offering).
- Nothing after 9 Dec was checked. The freeze is 11 Dec.

## 10. Owner / main-session decisions
- **Anthropic IPO (18 Nov) is not on the site yet.** Live pages still describe Anthropic as having filed an S-1
  (e.g. 572, 73, 381, 3441 per data `site_page` refs; refresh-register items). This is a refresh, not a correction.
- **Other pages now lag the shared data:** the theme reports (Usage 3521, Finance 3526, Work 3626, Infrastructure 3695,
  Industries 3705) and YoY 3851 still show the old values (121,401; $164.2B; 55.9%; Gallup 52%; SpaceX as the
  largest IPO; $965B). Their local HTML was NOT regenerated or pushed. `intros.json` 'yoy' and 'landing'
  still say 121,401. Rebuilding any of them now will pick up the new data, so refresh them deliberately (with
  What-changed rows and CSV revisions).
- Whether to switch Gartner to the 12 Nov figure, once the table is read on gartner.com.
- OG image for the launch card.
- Corrections log: none needed. Every change is a newer release (SUPERSEDED), not an error.

## Local files changed by this task
- `tools/state-of-ai/build.py` (CSV_REV, CSV_DIR, FREEZE; cite_box/ld args; 2026 status note)
- `content-ops/state-of-ai/data/{work,usage,finance,infrastructure,industries,intros}.json`
- `content-ops/state-of-ai/narrative/{work,usage,finance,infrastructure,industries}.json` (annual 2026 paras/action
  titles; the work and Nvidia first-chapter exhibits)
- `site-content/state-of-ai/state-of-ai-2026.html`, `site-content/state-of-ai/pages.json` (2026 csv name only)
- `site-content/data/report-ai-data-state-of-ai-2026-in-numbers-rev20261211.csv` (new)
- `backups/3847-20261209.html`, `backups/3847-20261209-midpush.html` (new)
- No other site-content HTML was regenerated. The rebuilds went to the scratchpad.

## Main-session QA and status (9–18 Dec 2026)
- 9 Dec: CSV uploaded from commit 6299abb. Media ID 4528,
  `/wp-content/uploads/2026/12/report-ai-data-state-of-ai-2026-in-numbers-rev20261211.csv`. That is the exact name
  the download box and Dataset `contentUrl` point at.
- 9 Dec QA on draft 3847: the live draft is IDENTICAL to `site-content/state-of-ai/state-of-ai-2026.html`
  (269,825 chars).
  - Article, FAQPage and Dataset JSON-LD parse. Their dates are 2026-12-15, and the Dataset distribution points
    at the rev20261211 CSV.
  - The page has no external links needing nofollow; the 70 hrefs are all internal.
  - "121,401" appears only in the Work chart's "Updated 9 Dec" previous-value note.
  - AIOSEO fields are set: title, description, focus keyphrase, OG title and description. No OG image.
- **The 15 Dec release did not happen.** The session was paused 9–18 Dec before publication was scheduled.
  - On 18 Dec, 3847 is still a draft and unchanged (post_modified 2026-12-09 18:30:40).
  - The visible stamp says "Published 15 December 2026" and the schema dates are 2026-12-15. Both must change to
    the actual release date before it goes out.
  - The new release date is the owner's decision.

## Release, 18 Dec 2026 (owner: "publish today")
- 3847 was published 18 Dec 2026 at 14:50 ET at https://report-ai.org/indexes/state-of-ai/state-of-ai-2026/ (HTTP 200).
  - Stamp: "Published 18 December 2026 · Figures as of 9 December 2026". Schema dates: 2026-12-18.
  - The freeze label was moved from 11 to 9 Dec because the figure checks ran only through 9 Dec.
  - Broadcom's Q4 FY2026 results (early Dec) are NOT in. sec.gov and investors.broadcom.com are unreachable from
    here, so the figures could not be verified. Add them as the first What-changed update.
  - New CSV rev20261218, media 4529. Only page_updated changed from rev20261211, which is now unused media 4528:
    do not delete it without asking the owner.
  - AIOSEO description and OG description now say "as of 9 Dec 2026".
- Release-day links, each page backed up to backups/{id}-20261218.html:
  - 362 series landing: 2026 table row linked with a NEW chip; intro sentence; "2026" nav chip; stamp and
    dateModified set to 18 Dec; excerpt.
  - 39 Indexes hub: State of AI list entry with a NEW chip.
  - 40 Reports hub: full-width NEW banner above "Report series"; Article added to hasPart.
  - 3851, 4009, 4007: "2026" chip in the series nav.
  - 3847: active "2026" nav chip.
  - build.py nav() and landing() updated to match, so a rebuild keeps them.
- Not done: the 11 theme reports' nav still lacks the 2026 chip. Add it when each is next refreshed; their data
  has moved, so do not blind-rebuild them.
