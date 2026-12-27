# Social calendar: year-end and Q4 2026 (X and LinkedIn in Buffer; Instagram, Facebook and Threads outside Buffer)

Owner decisions (9 Dec 2026):
- Schedule in waves of up to 10. Buffer's plan holds at most **10 scheduled posts** at once.
- A scheduled task tops up the queue every 10 days.
- Instagram, Facebook and Threads are posted **outside Buffer** for now (see `meta-pack-q4-2026.md`). TikTok will be added to Buffer.
- Each post gets a number card (`report-ai/social/cards-q4-2026/`, 1080×1080).

Buffer org "AI Indexes" `6a6f5d1d1c3010e5d2ac94ee`. Account timezone America/Toronto (ET). Channels:
- X `6a6f5d5099afb44349ea42a0` (@AIbyNumbers), slot 12:13 ET.
- LinkedIn page `6a7a470bb2d9d577435242fe` (display name still "The AI Index"; owner to rename), slot 08:47 ET.
- Instagram `6a6f638999afb44349ea60ca`: connected, but NOT used from Buffer for now. Disconnect it to free the third slot for TikTok.

Rules for every wave:
- Only post links to pages that are live.
- Every figure must come from the live page, with its date and source in the sentence.
- Weekly and monthly user counts are never compared.
- No post links to a draft. State of AI in Numbers 2026 (page 3847) is a draft until release; see `content-ops/state-of-ai/release-plan-annual-2026.md`.

## Wave 1: SCHEDULED 9 Dec 2026 (10 posts, text only)
| Due (ET) | Channel | Buffer ID | Post | Card to attach |
|---|---|---|---|---|
| Thu 10 Dec 08:47 | LinkedIn | 6b19557840f0388af8413ddd | Forecasts raised all year: Gartner $2.67T, IDC $521B | 01-ai-spending-2-67t.png |
| Thu 10 Dec 12:13 | X | 6b19557640f0388af8413ceb | Gartner $2.67T, third upward revision | 01-ai-spending-2-67t.png |
| Fri 11 Dec 12:13 | X | 6b19557a66e033f734fab547 | ChatGPT 1B+ weekly users (31 Aug 2026) | 02-chatgpt-1b.png |
| Mon 14 Dec 08:47 | LinkedIn | 6b19558240f0388af841466c | Tokens: the "280x" is a 2022-class model | 03-tokens-5m-per-dollar.png |
| Mon 14 Dec 12:13 | X | 6b19557cadeb549163f34696 | $1 buys 5M tokens at GPT-4 quality; 250K at the flagship | 03-tokens-5m-per-dollar.png |
| Tue 15 Dec 12:13 | X | 6b19558440f0388af8414854 | 18.8% of the world used generative AI (Q2 2026) | 04-ai-use-18-8pct.png |
| Wed 16 Dec 08:47 | LinkedIn | 6afde21e33817c1785c188d0 | Sovereign AI Index (18 Nov launch draft) | 05-sovereign-ai-58.png |
| Wed 16 Dec 12:13 | X | 6afde202ba7cb28cce13958e | Sovereign AI Index (18 Nov launch draft) | 05-sovereign-ai-58.png |
| Thu 17 Dec 12:13 | X | 6afde1ee6cf2b648384a820a | ML benchmark: 7 winners in 95 runs (launch draft) | 06-ml-7-winners.png |
| Fri 18 Dec 08:47 | LinkedIn | 6afde21bba7cb28cce139e07 | ML benchmark (launch draft) | 06-ml-7-winners.png |

**Images not attached yet.** Buffer refused media uploads because its connector needs extra permission. Once the owner
reconnects Buffer, upload each card from its raw GitHub URL (commit 843c04f) and attach it with `edit_post` (assets).

Superseded draft, do not schedule: X `6afde205ba7cb28cce13968a` (AI use by country, no figure). Replaced by 6b19558440f0388af8414854.

## Wave 2: scheduled 19 Dec 2026, completed 27 Dec (holiday-light, text-only)
The 22 and 23 Dec posts sent with no errors. The last two X drafts were scheduled on 27 Dec, after the 23 Dec reminder ran late. The queue now holds 7 of 10: wave 2 to 31 Dec plus the 5 Jan Nvidia pair.

The Mon 21 Dec slots were already taken by the annual-launch job-cuts pair, so wave 2 moved one day later.

| Due (ET) | Channel | Buffer ID | Post | Status |
|---|---|---|---|---|
| Tue 22 Dec 08:47 | LinkedIn | 6b26ee1b544619e160beb924 | W2-LI-valuations (rewritten 19 Dec) | scheduled |
| Tue 22 Dec 12:13 | X | 6b26ee2cba690c34a1fb31b8 | W2-X-idc (rewritten 19 Dec) | scheduled |
| Wed 23 Dec 12:13 | X | 6b26ee31425e7504c45c09d4 | W2-X-valuations (rewritten 19 Dec) | scheduled |
| Mon 28 Dec 08:47 | LinkedIn | 6afde21804a6b901dd5e49bc | State of AI series, reworded to lead with the annual | scheduled |
| Mon 28 Dec 12:13 | X | 6afde1e833817c1785c16d29 | soa-yoy (text unchanged) | scheduled |
| Tue 29 Dec 12:13 | X | 6afde1fe04a6b901dd5e4199 | LLM taxonomy (text unchanged) | scheduled |
| Wed 30 Dec 12:13 | X | 6afde20a6cf2b648384a8b59 | How AI developed, 1950–2026 (text unchanged; checked against live page 27 Dec) | scheduled |
| Thu 31 Dec 12:13 | X | 6afde1ec910cf3fb0d4d6ca0 | ML benchmark headline (76.7%, 17 of 19, CatBoost 75.7%: match live page 27 Dec) | scheduled |

**Why the rewrites.** The 9 Dec drafts said Anthropic's S-1 "sets no price range, so any IPO valuation quoted today is talk". That has been out of date since Anthropic priced its IPO on 18 Nov 2026 at $83 a share, raising about $81.3 billion (MEDIUM; AP citing PitchBook puts it at about $1.5T fully diluted), which the live annual page 3847 already reports. The valuation posts now carry the IPO figures and link the annual page. The IDC post now says "2026" instead of "this year". It drops the 63% and servers-98% clauses, which were not re-checked on 19 Dec, and adds the Q2 spend of $121.4B, which is on the Spending page. Note: the State of AI Finance theme page still shows only the S-1 filing. Update it at its next refresh.

### W2-LI-valuations (as scheduled)
AI valuations in 2026, by the numbers.

OpenAI closed a $122 billion round at an $852 billion post-money valuation on 31 March 2026, the largest private round on record. On 6 November 2026 it closed a first tranche of about $11 billion at a reported $1.25 trillion valuation.

Anthropic raised $30 billion at a $380 billion valuation in February 2026 and $65 billion at $965 billion in May 2026, up from $183 billion in September 2025. On 18 November 2026 it priced its Nasdaq IPO at $83 a share, raising about $81.3 billion in the largest IPO on record, at about $1.5 trillion on a fully diluted basis according to PitchBook data cited by AP.

Each figure is sourced, dated and confidence-rated in State of AI in Numbers 2026, Report AI's annual edition (figures as of 9 December 2026):
https://report-ai.org/indexes/state-of-ai/state-of-ai-2026/

### W2-X-idc (as scheduled)
IDC raised its forecast for 2026 AI infrastructure spending to $521 billion on 6 November 2026, up from $497 billion in July and $487 billion in April, after second-quarter spending of $121.4 billion. https://report-ai.org/indexes/state-of-ai/state-of-ai-spending/

### W2-X-valuations (as scheduled)
Anthropic priced its Nasdaq IPO at $83 a share on 18 November 2026, raising about $81.3 billion, the largest IPO on record. It had raised at a $965 billion valuation in May 2026 and $183 billion in September 2025. https://report-ai.org/indexes/state-of-ai/state-of-ai-2026/

### State of AI series LinkedIn (reworded 19 Dec)
Before the year closes: State of AI in Numbers 2026, Report AI's annual edition, puts the year's key AI figures in one place, each with its source, date and confidence rating. [...] Two figures from the annual: IDC $521B (6 Nov 2026); Anthropic IPO about $81.3B at $83 a share (18 Nov 2026). Links the annual and the year-over-year page.

## Wave 3: January 2027 (Q4 wrap-up and predictions)
- **Predictions scoreboard (3233):** three forecasts resolve by January. Post the scored results only after the page is updated.
- **ml-scaling X draft** `6afde1f3a11f24337a0de7a9`.
- **State of AI series X draft** `6afde1e1a11f24337a0de005`.
- **State of AI in Numbers 2026 follow-ups** (after release): "2026 in eleven numbers" thread on X; LinkedIn carousel or one post per theme.
- **Q1 2027 editions** of the theme reports are due in February. Announce them then.

## Annual launch: State of AI in Numbers 2026 (scheduled 18 Dec 2026, text-only)
Buffer still refuses media uploads, so no card is attached. Posts were written from the live page; figures are as of
9 Dec 2026. The queue was empty on 18 Dec: all of wave 1 had gone out. The 18 Dec top-up run scheduled nothing
because its session has no Buffer connector, so waves 2 and 3 are still unscheduled.

| Due (ET) | Channel | Topic | Buffer ID |
|---|---|---|---|
| Fri 18 Dec 16:13 | X | Launch: ChatGPT 1B+ weekly (31 Aug 2026), Gartner $2.67T (16 Sep 2026) | 6b259871a59049041a5d320b |
| Fri 18 Dec 16:47 | LinkedIn | Launch: five headline numbers | 6b2598751b94594abeb14266 |
| Mon 21 Dec 08:47 | LinkedIn | AI-attributed job cuts 142,393 (Challenger, 3 Dec 2026) | 6b25987b025ce1998cb58a8e |
| Mon 21 Dec 12:13 | X | AI-attributed job cuts 142,393 | 6b259877025ce1998cb58a7d |
| Tue 5 Jan 08:47 | LinkedIn | Nvidia data-centre revenue $107.6B (quarter to 25 Oct 2026) | 6b259881025ce1998cb58ae8 |
| Tue 5 Jan 12:13 | X | Nvidia data-centre revenue $107.6B | 6b25987e54df89886e5f7977 |

The 19 Dec–3 Jan holiday gap follows the release standard. Six of the ten Buffer slots are now in use.
