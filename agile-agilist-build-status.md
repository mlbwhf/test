# Agile Agilist — Build Status & Draft Register

## 2026-12-12 — which track each AI course belongs to (owner)

- SAFe certifications (Core): AI-Native SAFe Fundamentals (`ai-native-ready-certification`, no ads needed) and Launching
  AI-Native ARTs (`launching-ai-native-arts`, must have ads). AI-Native: AI-Native Foundations, AI-Native Value Architect,
  Leading the AI-Native Organization. Scaled Agile's pages: `/certification/ai-native-safe-fundamentals/`,
  `/certification/launching-ai-native-arts/`, `/certification/ai-native-foundations/`,
  `/certification/ai-native-value-architect/`, `/certification/ai-native-leading/`.
- Register snippet 32391: `aa_training_courses()` and `aa_reg_track_codes()` moved the two courses from `ai-native` to the
  SAFe roles track; `aa_reg_menu_safe_ai_split()` moves them from the Training menu's AI-Native category to Core through
  the `aa_mm_categories` filter. The two pages keep their URLs under `/training/ai-native/` (ad landing pages), so their
  breadcrumbs still say AI-Native.
- The course is named "Launching AI-Native SAFe ARTs" everywhere: register row and menu label (snippet), page titles and
  text of 35449 and 41452, mentions on 23807, 41451, 39193 and both career quizzes, and the Main Nav item. Slugs unchanged.
- Main Nav 213: AI-Native SAFe Fundamentals (27522) and Launching AI-Native SAFe ARTs (37813) moved under Core (38116).
- Owner, 12 Dec: AI-Native Value Architect is 2,450 in English on every date (the early bird is gone); French stays 2,800.
- **Montreal in person** (owner: "use the alternatives for remote date to fill in the inpersons"). On the French pages of
  Launching AI-Native SAFe ARTs, Foundations, Value Architect and Leading the AI-Native Organization, every other week is
  "Présentiel · Montréal", starting with the week of 4 Jan 2027 (`aa_reg_montreal_in_person()`, weeks counted from Monday
  5 Jan 2026, even weeks in person; filters `aa_reg_montreal_slugs`, `aa_reg_montreal_from`). Same cohort ids and checkout
  as the online dates; a French in-person sale carries `metadata[delivery] = in-person-montreal` on the Stripe session and
  `delivery` on the registration. The hero line and the Format fact on pages 34187, 34190, 34193 and 41452 say "en ligne
  ou en présentiel à Montréal". No venue is shown: none was given.
- Owner, 12 Dec, on the French SAFe pages: RTE and ASPC are taught in French with English material; the other French
  classes are taught in French with French material. That is what `aa_reg_lang_note()` already prints, so brief section 3
  needed no page change. "SPC – En Français" (Eventbrite 1988266583875) is a real class.
- Survey snippet 38156 (`snippets/survey/aa-survey.php`): the attendee survey and its reminder now carry From and Reply-To
  learn@agile-agilist.com (filter `aa_sv_from`). WP Mail SMTP still forces info@ as the From address (Gmail mailer,
  `from_email_force` on), so until learn@ is a send-as address of that Gmail account and the force is off, the email
  leaves as info@ with replies going to learn@. The live snippet differs from the repo copy in other lines (booking link,
  organizer handling); only this line was changed on both.
- Web team brief of 12 Dec (ads agent): section 2 is done by the above. Section 1 (Montreal in-person dates on the four
  French AI-Native pages) waits for the dates, venue and hours. Section 3 (which French SAFe pages are taught in French)
  conflicts with the 3 Dec note in `aa_reg_lang_note()` and waits for the owner. Section 4 needs the page paths from Analytics.

## 2026-12-12 — French AI-Native classes

- Two French course pages added in the mirror template (parent 29281, same slug as English, sources in `pages/fr/`):
  `/fr/ai-native-ready-certification/` (ID 41451, AI-Native SAFe Fundamentals) and `/fr/launching-ai-native-arts/`
  (ID 41452). With `/fr/ai-native-foundations/` (34187), `/fr/ai-native-change-agent/` (34190) and
  `/fr/ai-native-ready-certification-2/` (34193) all five AI-Native classes now have a French page. Each says
  "Cours et supports en français" (hero line from `aa_reg_lang_note()`).
- Register snippet 32391: French AI-Native dates are no longer capped at one a month (`aa_reg_per_month()`, fr 0 for
  the five slugs). A mirror page that names no days now inherits the table's cadence instead of a Monday default
  (`aa_reg_derived_course()`), so French dates are the English cadence dates and checkout can find them.
  French-only prices in `aa_reg_lang_price_list()`: Foundations 1,800, Value Architect 2,800, Leading the AI-Native
  Organization 1,800, no early bird; checkout charges them when the buyer comes from a `/fr/` page. Fundamentals
  (1,200) and Launching AI-Native ARTs (999) are the same in both languages.
- Page data: 34187 `data-price` 1800 and `data-length` 2 (it said 1 day), 34190 `data-price` 2800, 34193 `data-price` 1800.
- Owner, same day: the French AI-Native SAFe Fundamentals exam is in French (page 41451 and the hero line say
  "Cours, supports et examen en français", filter `aa_reg_fr_french_exam`), and Leading the AI-Native Organization
  is ONE day (owner: "Leading organization is one day"). The table row stays at 1; the lede, the English page 23813
  (six mentions, JSON-LD `P1D`) and the French page 34193 (`data-length` 1, text and excerpt) said two days and
  were corrected.
- Owner, same day: in French every two-day class is 1,250. `aa_reg_lang_premium()` returns 1,250 for a two-day class on
  French pages (Spanish and Arabic stay 999); Launching AI-Native ARTs is exempt from that band, so its French 1,250 is in
  `aa_reg_lang_price_list()` and on page 41452. Left as they were because each has its own confirmed figure: French
  Foundations 1,800, Value Architect 2,800, Large Solution 1,500, LPM 1,799, SASM 1,699.
- French Eventbrite listing text and banners for Foundations and Value Architect are in `eventbrite-fr/`. The
  Eventbrite events themselves were not created (no Eventbrite access from this session).

## 2026-12-11 — prices, exam attempts, career quizzes, and assessments for Trainyard

- **Prices** (register snippet 32391, `aa_reg_price_list()`): Launching AI-Native ARTs 999, AI-Native Foundations 1,450,
  neither with a crossed-out figure or an early bird. `aa_reg_page_prices()` now rewrites a class page's typed prices
  and JSON-LD from the record even when nothing is crossed out.
- **Exam attempts** (owner): every class with an exam except SPC and ASPC includes two attempts when both are taken
  within 60 days. `aa_reg_two_tries()` in the register snippet prints it in the class hero (en, fr, es); the
  "What's the retake policy?" answer was changed on 17 English class pages (1917, 11792, 23813, 11497, 3710, 3605, 3567,
  1943, 1941, 1939, 1937, 1934, 1930, 1928, 1922, 24467, 26177). SPC (1914) is unchanged. Not changed: the lines that
  say "first attempt included", the French, Spanish and Arabic FAQ answers, and AI-Native Foundations' "30 days after
  class" access line, which now disagrees with the 60 days.
- **Career quizzes** (`/career-compass/` ID 28615, `/cert-recommender/` ID 28611; copies in `pages/assessments/`): the
  result is now a career journey, one role per step with the certification for it. Both share one `CERTS` table with
  the current prices, lengths and links; the six AI micro-credential entries that pointed at pages that do not exist
  were replaced by the five AI-Native classes; Innovation Creator, Facilitator and Leader were added (level 4). The
  selector has a new goal, "Build an innovation practice", which puts the Innovation certification first; otherwise it
  closes the journey. Prices are typed into `CERTS` on both pages: change them there when the price list changes.
- **Assessments and Trainyard** (owner, 11 Dec: "create all our assessment in Trainyard as a platform to host and
  visual results, while having the option to keep customer in our website"). State on agile-agilist.com today: eight
  assessments, all static pages with the questions and scoring in inline JavaScript, results shown in the browser and
  stored nowhere on a server. Agile `/assessments/agile-assessment/` (15923, 18 questions, 6 dimensions), AI
  `/assessments/ai-assessment/` (15444, 24 questions, 8 dimensions), Product Management
  `/assessments/product-management-assessment/` (15972, 18 questions, 6 dimensions), Innovation Framework
  `/assessments/innovation-framework/` (25032, 15 questions, 5 principles), Mutation Readiness
  `/assessments/mutation-readiness/` (25033, 18 questions), Agile Maturity `/assessments/agile-maturity/` (28785,
  4 dimensions rated 1 to 5), Career Compass (28615, 6 questions) and Agile Career Selector (28611, 6 questions).
  The student dashboard (`inc/student-portal.php`, `aa_sp_assessment()`) links each student to one of the first
  three by course family. Trainyard has no general assessment module yet (only course boards with their own ratings,
  and the `/embed` route with `frame-ancestors`). What the website needs from Trainyard to keep a visitor on
  agile-agilist.com: an embeddable take-the-assessment page per assessment that allows framing from
  agile-agilist.com, a results page per respondent, and a stable id per assessment so the website and the student
  dashboard can link or embed it. Nothing has been built on either side for this yet.
## 2026-12-03 — changes made from twochasms.com work (read before editing these pages)
- `/training/innovation-framework/` (ID 39220, LIVE): the "The book" section now shows eight character portraits
  hot-linked from twochasms.com (`/wp-content/uploads/2026/12/head-<name>.webp`), each linking to its persona page
  `https://twochasms.com/cast/<name>/`; a "Reserve the novel" link to `https://twochasms.com/pre-order/`; and an
  "In the book" row of two portraits on each of the Creator, Facilitator and Leader cards. Nothing else on the page changed.
- Inbound from twochasms.com: `/training/innovation-framework/innovation-{creator,facilitator,leader}/#enroll`
  (registration) and `/team-training/?course=innovation-framework#quote` (private cohorts). Keep these anchors.
- Same day, from the agile-agilist.com side: the "In the book" rows had replaced the opening `<p class="ifw-go"><a href=".../#enroll">`
  of each card's "dates and registration" link on page 39220, leaving plain text; the three links were put back.
  The team quote form (`plugin/aa-site-fixes/inc/team-quote.php`, plugin 2026.12.03.1) now has an Innovation Framework
  group, so `?course=innovation-framework` (constant `AA_TQ_INNOVATION`) and `?course=innovation-{creator,facilitator,leader}`
  preselect a class. Do not rename that value: twochasms.com links to it.
- 2026-12-04: new page `/training/innovation-framework/partner/` (ID 40801, LIVE, source `pages/innovation/innovation-partner.html`):
  "Become a partner", for organisations and trainers who want to deliver the certifications. Linked from page 39220
  (line under the Coach/Master cards), from Main Nav under Innovation Framework, and from the desktop Training menu's
  Innovation Framework heading (plugin 2026.12.04.2). Coach and Master are in both menus marked "coming soon";
  Creator, Facilitator and Leader are not.
- 2026-12-04: **student dashboard** (`plugin/aa-site-fixes/inc/student-portal.php`, plugin 2026.12.05.1). Page `/my-classes/`
  (ID 40823, `[aa_my_classes]`): a student enters their email, gets a one-use sign-in link, and sees their classes, one
  assessment matched to the course, their Trainyard student link and the trainer's links. Data comes from
  `POST /wp-json/aa/v1/student/{link,session,me,signout}` (no-store), so the page itself stays cacheable. wp-admin →
  **Students**: all registrations, Add students (Eventbrite, Corsizio, invoice; upcoming classes only), Student links
  (links per site, course or class, and the Trainyard board id per course or class). A registration's own screen moves
  the student to another class. Trainyard calls (`POST /v1/boards/<id>/students`) are made only when `AA_TRAINYARD_API`
  and `AA_TRAINYARD_KEY` are defined in wp-config.php; not yet run against the live Trainyard. Not built: automatic
  Eventbrite import.
- Workshops are now run on trainyard.app (Two Chasms class boards); twochasms.com and agile-agilist.com describe them,
  Trainyard runs them.

_Updated 2026-06-07. All items below are DRAFTS. Nothing live, no existing slug/URL/redirect/ad target touched._

## ✅ Created this session (drafts — safe, new slugs)
| Page | ID | Slug | Preview | Notes |
|---|---|---|---|---|
| SAFe Training — London/UK | 26177 | `/safe-certification-training-london/` | **LIVE** | UK time, GBP. SAFe-only. |
| SAFe Training — Europe | 26178 | `/safe-certification-training-europe/` | `?page_id=26178&preview=true` | CET, EUR. SAFe-only. |
| SAFe Training — South Africa | 26179 | `/safe-certification-training-south-africa/` | `?page_id=26179&preview=true` | SAST, ZAR. SAFe-only. |
| SAFe & AI — Middle East | 26180 | `/safe-ai-training-middle-east/` | `?page_id=26180&preview=true` | GST, Sun–Thu, AED/SAR, Arabic-on-request, **in-person AI-Native section**. |
| [PREVIEW] Homepage SAFe Band | 26181 | `/zz-preview-homepage-safe-band/` | `?page_id=26181&preview=true` | Throwaway preview of the band only. noindex. Delete after review. |

Preview links are login-required (you must be logged into wp-admin). Full form:
`https://agile-agilist.com/?page_id=<ID>&preview=true`

### To finish each regional page (your fill-ins)
- Replace `[DATE n]` and `[PRICE]` / `[AED/SAR PRICE]` with real cohort dates + prices.
- Apply the matching **Course JSON-LD** (in `agile-agilist-safe-london-landing.md`) per page, adjusting currency/areaServed.
- Add **hreflang** only AFTER publishing (never point hreflang at a draft).
- Then publish + add to nav when ready. (I did NOT publish or link them.)

## 🟡 Homepage band — how to ship it (no redesign)
- Mock file: `agile-agilist-homepage-safe-global-band.html` (paste-safe, additive, CSS namespaced `.aa-sg-*`).
- Live preview of the band: page **26181**.
- Placement: paste the block ABOVE `<!-- ============ ASSESSMENTS — with proper SVG icons per card ============ -->` on Home (961), Code editor.
- I did NOT duplicate or edit the live homepage. Option still open: I can build a full draft-COPY of the homepage with the band pre-inserted (string-insert into the fetched content, no hand-retyping) if you want a true full-page preview.

## ⏳ Approved, NOT yet done — these touch LIVE / ad-targeted URLs (sign-off gated)
1. **/sa/ Leading SAFe geo-aware fix (24467).** Plan: build a DRAFT COPY of 24467 with a global+hub-cities ribbon and live-virtual scheduling so you preview it, then you publish-swap. Will NOT edit the live ad page directly.
2. **SPC consolidation.** Need to first identify the 4 competing SPC URLs (GA4 showed 4 titles). 301s on these can affect ads → I will produce a redirect PLAN for your sign-off, and confirm which SPC URLs currently have ads before anything redirects.
3. **US + Canada combined pages.** ⚠️ Flag before building: dedicated US/Canada pages may CANNIBALIZE existing pages that already rank for US/Canada (homepage, /training/*). Recommend confirming this is wanted before creating — unlike London/Gulf, these markets are already served.

## 🔗 report-ai.org integration (confirmed: user's own domain, related to Agile Agilist)
- **About page:** add a sentence mentioning report-ai.org as Agile Agilist's AI-readiness reporting tool. (Approved — additive edit to live About page; low risk.)
- **Assessments band / hub:** add an "AI Readiness Report" card linking to report-ai.org (additive, one link).
- **llms.txt:** add report-ai.org under "Assessments & Tools".
- No DNS/subdomain/iframe changes. Track outbound clicks in GTM. See `report-ai-integration-plan.md`.

## 2026-12-13 — Assessments: a level per dimension, actions and recommended items

Owner showed the Scaled Agile "Grows" pages (Core / Intermediate / Advanced per dimension) and asked
for the same from our assessments and the signed-in experience.

- **Shared assessment script** (pages 15923 agile, 15444 AI, 15972 product, 25032 innovation; one
  identical inline script that also carries Mutation Readiness). Source of the addition:
  `pages/assessments/grow/grow-block.js`; `patch.py` holds the five edits; the script as live is
  `assessment-app.live.js`; `test.js` runs every assessment headless.
  - Level per dimension from its own score: Core under 50%, Intermediate 50–79%, Advanced 80%+.
  - New results panel "Your level and next actions, by dimension", lowest dimension first: two
    actions for the level, then a three-step path (Core, Intermediate, Advanced) with the classes,
    assessments and services we recommend at each step, the student's step highlighted.
  - 31 dimensions × 3 levels written. Items are our own pages only; no Scaled Agile resources copied.
  - Result saved in the browser (`localStorage aa_results`) and, for a signed-in student, sent to
    the site. The results page reopens from the saved copy.
- **Register snippet 32391**: `aa_reg_assess_*` and two endpoints, `aa/v1/student/assessment` (save)
  and `aa/v1/student/assessments` (read), both tied to the student dashboard sign-in
  (`aa_sp_current`). Latest result per assessment plus the last six totals, stored per email in an
  option `aa_assess_<md5>`. Levels are recomputed on the server. **Needs Update in WPCode.**
- **My classes page 40823**: block `pages/my-classes/results-block.html` under the shortcode. Shows
  each result with the level per dimension, the first actions and a link to the full results.
  Works from the browser copy now; follows the student across devices once the snippet is updated.
- Not covered: `/assessments/agile-maturity/` (own script) and `/assessments/mutation-readiness/`
  (question-bank page) still show their old results. Trainyard hosting is still not started.

### 2026-12-13/14 — "My results" dashboard made real

Owner: "remember we have dashboards for logged in". Page 29391 `/my-results/` was a draft mock-up
with placeholder numbers (kept as `pages/my-results/29391-mockup-2026-07-19.html`).

- **Page 29391 published** from `pages/my-results/29391-my-results.html`, noindex. Seven tabs: the
  five assessments, Career Selector, Career Compass. Per assessment: score, band, real trend from
  earlier results, radar, level by dimension, actions needed and recommended items per dimension,
  link to the full growth path. No benchmarks or percentiles: we have no data for them.
- Saved results now carry each dimension's two actions and its recommended items
  (`grow-block.js`, live on 15923 / 15444 / 15972 / 25032).
- Career Selector (28611) and Career Compass (28615) save their result (headline + journey steps).
- Register snippet 32391: `aa_reg_assess_list/items/career/path`; the read endpoint returns the
  signed-in email. **Still needs Update in WPCode** — until then the dashboard works from the
  browser copy only and shows "saved on this device only".
- My classes block links to the dashboard and no longer drops career results when merging.
- Sign-in is the class email link on `/my-classes/`. There is no open registration for people
  who have not bought a class; the mock-up's "Register free" has no system behind it.

### HubSpot notification names (owner screenshots, 13 Dec)

- "Mutation Readiness Assessment … on Checkout started — Advanced Scrum Master": the checkout
  telemetry snippet (38186) posts to HubSpot form c6f0d4c1-…, the one form every site lead uses
  (assessments, team quote, ART check, innovation register, checkout). Its HubSpot name is
  "Mutation Readiness Assessment". Fix is a rename in HubSpot, or a dedicated form whose ID goes
  in option `aa_ct_settings[hs_form]` (no code change).
- ".aareg-inline, .aahero-inline": HubSpot's own capture of the registration form, named after
  its CSS classes. Rename in HubSpot (Forms → Actions → Rename). HubSpot documents no per-form
  opt-out.

### 2026-12-14 — Levels, actions and items on every assessment

Owner: "this dashboard change and result from assessment should be applied to all assessment".

- **QBank engine, WPCode snippet 30856** (`aa-qbank-engine-wpcode-snippet.js`, live == repo): same
  five edits as the inline pages, block from `pages/assessments/grow/grow-block.engine.js`. This is
  what runs `/assessments/mutation-readiness/` (25033) and any translated page. The panel and
  the level labels are English, so they are switched off under /fr/, /es/ and /ar/; results
  are still saved. **Needs Update in WPCode.**
- **Agile Maturity, page 28785** (`pages/assessments/maturity/`): stages 1–2 Core, 3 Intermediate,
  4–5 Advanced; each dimension shows the level, "Actions needed to reach <next stage>" (the
  model's own next-stage descriptors) and recommended classes; saved as `agile-maturity`.
- Dashboard 29391 has an Agile Maturity tab; register snippet 32391 accepts `agile-maturity`.
- Not done: draft page 39322 (AI-Native ART Readiness Check, unpublished); French and Spanish
  wording for levels, actions and items.

### 2026-12-14 — Owner answers, follow-ups sent, Montreal venue

- Montreal venue (owner): 2020, boulevard Robert-Bourassa, Montréal (QC) H3A 2A5, downtown.
  `aa_reg_montreal_venue()`; shown on in-person date cards, sent to Stripe as `metadata[venue]`;
  Format line on French pages 34187, 34190, 34193, 41452 names it. Snippet 32391 needs Update.
- French Foundations 1,800 / VA 2,800 confirmed by owner.
- WP Mail SMTP "Force From Email" turned off (14 Dec) so the survey's learn@ sender can apply
  once learn@ is a Gmail "Send mail as" alias on info@. Other mail keeps info@ (default From).
- Follow-ups sent from info@ (owner go-ahead): ASM checkout lead, Terry (Shell), Kannaiah
  (RTE Dec 16–18), Reggie, Quentin, chetnaramdoss, Ariana, Aida (cc Mark, John), Agile
  Certification Academy. Not sent: Mark Rajpal (owner: skip SPC trainer).
- Daniel Scheit invoice AA-INV-2026-1214-01, USD 2,819.06, sent as an HTML invoice in the email
  (PDF attachments are refused by the Gmail connector here). Source `invoices/`.

## 15 Dec 2026 — SASM repeat submissions / checkout retry bug
- HubSpot: abdulquadriolamilekan@outlook.com shows 9 conversions (3 unique) for SASM Dec 28: checkout telemetry posts plus HubSpot's auto-captured course-page forms, from repeated attempts Dec 13–15. One person, not several.
- Stripe: Dec 13 session expired unpaid; Dec 15 23:21 UTC session open (unpaid). Two minutes later his next attempt got HTTP 502 "Could not start checkout".
- Cause: the Idempotency-Key was the same for the whole clock hour (cohort|email|seats|hour), but every attempt carries a new token, so Stripe refused a second attempt in the same hour. Fix in AA – Register PHP (32391): on an idempotency clash, retry once with a key that includes the token. Live == repo, php -l clean. Owner to click WPCode Update.
- Checkout log (aa_ct_log, 200 entries, 11 Nov to 15 Dec): he hit the error 5 times tonight (18:23, 18:24, 18:25, 18:25, 18:28 ET); the alert email only fired once. No other buyer hit this bug. His Dec 13 attempt reached Stripe fine (unpaid). The other server refusals were closed dates (balavadra 26 Nov, already followed up; pafkari test 22 Nov).
- Draft reply to him with his open checkout link (valid to Dec 16 6:20 PM ET): Gmail draft r-6616820034473865466, not sent.
- Owner: courtesy discount. 10% off: USD 1,529 payment link https://buy.stripe.com/3cIaEX98P1lI3H50qS0VO0O (plink_1Un5GcGdQx9wDCeG0ebYnSpJ, price_1Un5GNGdQx9wDCeGj1SRxqZ3, one use, hosted confirmation). Draft r-6616820034473865466 updated with it. A payment through this link must be added by hand to the Dec 28 SASM class list. Expire his open USD 1,699 checkout (cs_live_agOO...) when the email goes out.
- Owner: remove discount and send. $1,529 link deactivated (plink_1Un5Gc... inactive). SASM reply sent at full price with his open $1,699 checkout + class page (msg 1a27c12691b8398c). Kannaiah KANNAIAH-RTE email sent (msg 1a27c12757041c67) now that the promo box is live. Burblis quote was already sent by owner on 14 Dec; leftover empty Burblis draft not sent.
- Owner: links in emails started with google.com. Cause: the Gmail connector rewrites every link (plain or HTML, drafts or direct send) into google.com/url redirects when it writes the message, confirmed in the stored MIME. Fix: OUTBOX in AA – Register PHP. Writing {id,to,subject,html,in_reply_to} to option aa_outbox sends through WP Mail SMTP (info@) with links intact; log in aa_outbox_log. Live == repo, php -l clean. Needs WPCode Update. Corrected emails for the SASM buyer and Kannaiah are ready in scratchpad outbox-*.json, to send once Update is clicked. From now on, customer emails with links go through the outbox, not the Gmail connector.
- 16 Dec: SASM buyer (Abdulquadri Aliyu, Darmstadt DE) reached Stripe 05:34 ET; Google Pay Visa declined, insufficient_funds (code 51). Owner sent him an Eventbrite link. Bank-transfer offer sent via outbox 06:42 ET (asks for invoice name, billing address, company). When he replies: invoice USD 1,699 with the owner's bank details (owner supplies; never invent), then add him by hand under Students.

## 22 Dec 2026 — APM unpaid checkout
- Yannick Lapointe (yannick.lapointe@hrsdc-rhdcc.gc.ca, ESDC / Service Canada): APM Dec 29, USD 1,799. Opened checkout twice today (07:27 and 09:28 ET), both reached Stripe with no error, no card entered; both sessions open (expire ~23 Dec). Not contacted: owner rule on Service Canada, ask first.
- Earlier unpaid APM: samyukthadarbha@yahoo.com (Dec 14 class, now past); szilvia.westra@priorityhealth.com (page form Nov 5, no checkout).
- SASM buyer Abdulquadri Aliyu PAID 17 Dec 02:15 ET (USD 1,699), registration 41962 created automatically.
- Owner approved follow-ups to all three, Service Canada included. Sent via outbox 11:29 ET: Yannick Lapointe (APM Dec 29–31, offers quote/invoice/PO/bank transfer), samyukthadarbha (next APM dates), Szilvia Westra (next APM dates, invoice/group option). APM dates from the schedule: Dec 29–31, Jan 4–6, Jan 5–7; 9–5 ET; USD 1,799. Any invoice needs the owner's bank details.
- CORRECTION: Yannick Lapointe PAID at 09:52 ET (cardholder "Kevin Coleman", record 42313 "Kevin Coleman — apm-2026-12-29", confirmation emailed to Yannick). The 11:29 follow-up saying payment was not complete went to a paying customer by mistake: I checked Stripe at 09:35, before he paid, and didn't re-check before sending. Lesson: re-check Stripe right before any unpaid follow-up. Correction email awaiting owner OK.
- Karen Morales is the LPM Dec 29 attendee (Clark McInnis = cardholder): record 38979 renamed "Karen Morales — lpm-2026-12-29".
- Unpaid checkouts since 15 Nov (owner tests excluded): kerynbausch@amewas.com SA Jan 4 ($870, Bing ad, Dec 8), never followed up; quentin.jones77 AI-Native Foundations, followed up Dec 3 and Dec 14; i.x.ip.a.t.a.fi.w.ir6.2@gmail.com ASPC Dec 21, looks fake, class started; samyuktha and Szilvia followed up today.
- Newsletter (Tools → Newsletter): monthly, first Tuesday 10:00; next issue Tue Jan 5 2027 (preview to info@ Jan 3). Dec issue went to 1 address. The list has 2 addresses, both junk or vendor (trypushbuild test, vettedvas VA). HubSpot sync returns 401 (token missing or expired), so no HubSpot subscribers are pulled. Fix: owner puts a valid HubSpot private-app token in site settings. Holiday + Jan AI-Native SAFe email drafted for approval; launch details still to be confirmed by owner.

## 24 Dec 2026 — HubSpot check
- Laura Davis (rubin.laura@mayo.edu, Mayo Clinic) PAID USD 999 for Launching AI-Native SAFe ARTs Jan 4–5 (09:51 ET), registration 42457; $999 is the owner's 11 Dec price. She then signed in to My classes (sign-in link sent).
- husseinahmed00@hotmail.com: AI-Native Value Architect Dec 26, USD 2,450, checkout opened Dec 23 17:15 ET, unpaid, session open until Dec 24 17:15 ET. Not contacted yet.
- Dejan Milosevic (ces@sty.st) contact form on the Mark Saymen page looks like spam. Jessica Jones (Switchfly) created Dec 23 with no form or conversion.
- Sent via outbox 24 Dec: Keryn follow-up (SA Jan 4–5, $870); holiday + Jan AI-Native SAFe email to 17 website students (holiday-2026-00..16, all ok, 19 threads in Sent); Hussein (VA Dec 26–27 or Jan 4–5). Owner says VA Jan 2 exists on Eventbrite, but it is not imported on the site (imports: Jan 4 Eventbrite, Dubai Jan 13/20/27, French). Need the Eventbrite link to send Hussein the Jan 2 option.
- Terry (Shell, RTE) screenshot = our calendar: "RTE Jan 8–10 (3d)" is the Eventbrite class (Fri 6 PM ET, Sat–Sun 9–5 ET, Mark); "RTE Jan 8–12 (5d)" is the site's weekday afternoon batch rte-2027-01-08: Fri Jan 8, Mon Jan 11, Tue Jan 12, 1–9 PM ET (7 PM–3 AM CET), weekend skipped, $2,200. Also rte-2027-01-06 = Jan 6–8, 9–5 ET (3–11 PM CET), which matches his "6, 7, 8 Jan". Owner's reply guessed "Spanish"; it isn't. Terry is out until Jan 4.
- VA Jan 2 class created on the website: wp_events 42474 (published, event_category ai-chan #122, featured image 38884, wpea_event_id 2006624294281 so the next Eventbrite sync updates this post rather than duplicating it). Start/end set to Jan 2 09:00 – Jan 3 17:00 America/Toronto. Times ASSUMED (Eventbrite not reachable from here); owner to confirm. Simulated schedule: ai-native-change-agent-2027-01-02 | Jan 2–3 | 9–5 ET | Weekend batch | $2,450. aa_reg_event_dates transient flushed. Hussein sent the Jan 2–3 option (va-hussein-jan2, ok).
- Holiday email, options 1 and 2 (owner: "do both"):
  1. Outbox BATCH queue added to Register PHP (aa_outbox_queue_add / aa_outbox_tick: 10 every 2 min, dedupe, {{greeting}}, {"tick":1}, {"stop":1}). Tested locally; live == repo, php -l clean. Needs WPCode Update. Queue holds 191 recent HubSpot contacts (created ≥ 24 Jun 2026; opted-out, bounced, staff @agileagilist.com, ASCO, test, do-not-contact, spam/vendor and already-emailed removed).
  2. emails/holiday-2026-hubspot.html: ready to paste into a HubSpot marketing email for the full list (HubSpot handles unsubscribe and bounces); exclude contacts created ≥ 24 Jun 2026.

## 2026-12-25 — Holiday send done, replies
- Holiday email: 191 HubSpot contacts sent via outbox batch queue (queue empty). First 10 went with the old "John Scott" sign-off; the other 181 are signed "The Agile Agilist family". Hard bounces: cpalid322@hotmail.com, khushipandey7141@gmail.com, hishm_2996@hotmail.com, christian.matuschka@capgemini.com, pankaj.sharma@techlensglobal.com, roshansinghmalli@yahoo.com (mailbox full), merlijn.sluis@valid.nl (blocked).
- Hussein (AI-Native Value Architect): apologised that the NZD pricing offer was a mistake; offered USD 2,200 (down from 2,450), times given in EST only (Sat–Sun Jan 2–3, 9 AM–5 PM EST), course page link. Stripe coupon Ui6DbEPn (USD 250 off, used once) + promo code HUSSEIN2200 (promo_1UqalJGdQx9wDCeGJoXRkFLm, used once). Sent threaded via outbox.
- Gmail label "Follow up" (red) created; applied to Hussein, Saeed Naraghi (Saturday session request, unanswered since Dec 20) and Terry (RTE, back Jan 4).

## 2026-12-27 — Hussein, bounces, out-of-office contacts
- Hussein (AIVA) declined USD 2,200. Sent him the two USD 1,450 options (their normal price, ≈ NZ$2,500): AI-Native Foundations (next English class Sat–Sun Jan 23–24, 9 AM–5 PM EST) and Leading the AI-Native Organization (course page link, dates on page). Deleted the Stripe coupon Ui6DbEPn, so HUSSEIN2200 no longer works.
- Saeed: owner confirms he attended. Follow up label removed.
- Terry: no message from us since the owner's Dec 23 reply. He is away until Jan 4.
- HubSpot, holiday-email bounces: Juliette Tran-Rodriguez email typo fixed (capitlaone.com → capitalone.com). Hard bounces (cpalid322@hotmail.com, khushipandey7141@gmail.com, hishm_2996@hotmail.com, christian.matuschka@capgemini.com, pankaj.sharma@techlensglobal.com) set to Lead Status = Unqualified, with a note on each. Soft bounces noted: Roshan (inbox full), Merlijn (blocked by valid.nl), Chetna (Gmail still retrying). No personal emails found for any of them in Gmail or HubSpot.
- HubSpot, from out-of-office replies: Karen Morales name/title/company/phone filled in; Caroline Roy mobile; Berend Harmsen phone. Notes listing the backup contacts added on Daniel Wichert, Cindy Santerre, Christopher Aranda, Tere Clarke, Byron Goodrich, Angeline Perl (linked to Yetunde Adeleke + Scott Olson), Karen Morales, Jonathan Voyer Ethier, Nada Noujaime, Fadi Seaibi. Keri Lee (keri.lee@weathergroup.com) could NOT be created: the portal requires a legal basis on new contacts.

## 2026-12-28 — SASM time, Keri Lee
- SASM Dec 28–29 (Abdulquadri Aliyu, reg 41962) moved to 9 AM–5 PM CET at the owner's request. The owner had already emailed him. Site event wp_events 41918: timezone set to Europe/Paris and the title changed to "SAFe Advanced Scrum Master (9 AM–5 PM CET)". The page now reads "Time: 9:00 - 17:00". The importer stores timestamps as wall-clock-in-UTC, so start_ts/end_ts were left as they were. A re-import from Eventbrite could reset the title and timezone unless Eventbrite is changed too.
- Keri Lee (keri.lee@weathergroup.com) created in HubSpot (271323333261), legal basis "Performance of a contract". The owner says she is registered for LPM. The only website LPM registration (38979, lpm-2026-12-29) is under karen.morales@weathergroup.com: 1 seat, USD 1,799, card in Clark McInnis's name. Who actually attends needs confirming.
- LPM Apple Pay (Dec 29, 6:38 PM ET): one-time Stripe Payment Link https://buy.stripe.com/8x26oH1Gn0hE2D12z00VO0P (plink_1Us9xwGdQx9wDCeG2WAfxTse, price_1Us9xoGdQx9wDCeGMnbxzdHa, USD 1,799, limit 1, metadata cohort lpm-2026-12-29) emailed to meetlaurenjames@gmail.com through the outbox (sent ok). The email lists Dec 29 1–6 PM EST (already over by then) and Dec 30 9 AM–6 PM EST. A Payment Link payment does NOT create a site registration: add one by hand once she pays.

## 2026-12-30 — LPM paid, AIVA Jan 4 → Jan 2 offer
- Lauren (meetlaurenjames@gmail.com, Augusta GA) PAID USD 1,799 for LPM through the Apple Pay payment link (cs_live_a0HIqX…, pi_3UsDOAGdQx9wDCeG0MTNKOKG). No site registration was created: send her the joining link and add her to the list by hand.
- Jessica Jones (jejones@switchfly.com, Scrum Master, Switchfly; AI-Native Value Architect Jan 4–5, booked on Eventbrite): offered a move to Jan 2–3 (Sat–Sun, 9–5 EST) for a fuller class, no extra cost, otherwise her Jan 4 seat stays. Sent through the outbox (ok). Waiting for her reply.
- Open: Shrikant Poola (Jan 2–3 AIVA, moved from Dec 23–24) asks for the USD 50 back (paid 2,500, price now 2,450). Emailed learn@/info@ on Dec 28 with Mark copied, unanswered. Owner's decision.
- Lead: Joseph Dibaya (joseph.dibaya@pyxweb.com) abandoned an AIVA checkout on Dec 29 from the French page (USD 2,800).
- Lauren LPM joining link: the owner sent it.
- Shrikant Poola: replied in his thread (outbox, ok) that a USD 50 refund will be issued to his original payment method within 5–10 business days, and confirmed Jan 2–3, 9–5 EST. The REFUND ITSELF IS NOT DONE: there is no Stripe checkout for shrikant.poola@gmail.com (he probably paid on Eventbrite). The owner must refund USD 50 in Eventbrite (or wherever he paid).
- APM Jan 6 payment link for the owner: https://buy.stripe.com/9B65kDet9e8udhFddE0VO0Q (plink_1UsQG2GdQx9wDCeGpzynF8Yx, price_1UsQFpGdQx9wDCeGJudndCeP, USD 1,799, limit 1, metadata cohort apm-2027-01-06). Not sent to anyone. A payment through it does not create a site registration.
- APM Wed Jan 6–8, 2027 added to the website: aa_reg_extra_dates() 'apm' => '2027-01-06' (APM cadence is Mon/Tue/Thu). Live snippet 32391 edited; live == repo, php -l clean. The owner must click Update in WPCode for it to take effect.
