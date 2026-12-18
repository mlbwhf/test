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

## Wave 2: to schedule from about 18 Dec (holiday-light: X 3–4 a week, LinkedIn 2 a week)
| Target (ET) | Channel | Source | Text / draft | Card |
|---|---|---|---|---|
| Mon 21 Dec 08:47 | LinkedIn | new | W2-LI-valuations (below) | 08-anthropic-965b.png |
| Mon 21 Dec 12:13 | X | new | W2-X-idc (below) | 07-idc-ai-infra-521b.png |
| Tue 22 Dec 12:13 | X | new | W2-X-valuations (below) | 08-anthropic-965b.png |
| Wed 23 Dec 12:13 | X | draft 6afde1e833817c1785c16d29 | soa-yoy (ChatGPT 300M→800M; capex $245B→$413B) | 02-chatgpt-1b.png |
| Wed 23 Dec 08:47 | LinkedIn | draft 6afde21804a6b901dd5e49bc | State of AI series | 01-ai-spending-2-67t.png |
| Mon 28 Dec 12:13 | X | draft 6afde1fe04a6b901dd5e4199 | LLM taxonomy | none (text) |
| Tue 29 Dec 12:13 | X | draft 6afde20a6cf2b648384a8b59 | How AI developed, 1950–2026 | none (text) |
| Wed 30 Dec 12:13 | X | draft 6afde1ec910cf3fb0d4d6ca0 | ML benchmark headline | 06-ml-7-winners.png |
| Annual release day (see release plan) | X + LinkedIn | new | ANNUAL-launch (written from the live page on release day) | new card from the page's lead number |

### W2-LI-valuations
The two largest AI labs were repriced in 2026.

• OpenAI closed a $122 billion round at an $852 billion post-money valuation on 31 March 2026. On 6 November, Bloomberg and Reuters reported a first close at about $1.25 trillion; OpenAI has not confirmed it.
• Anthropic raised a $65 billion Series H at a $965 billion valuation in May 2026, up from $380 billion in February 2026 and $183 billion in September 2025.

Anthropic's public S-1 of 26 October 2026 sets no price range, so any IPO valuation quoted today is talk, not a priced figure.

State of AI Finance 2026: https://report-ai.org/indexes/state-of-ai/state-of-ai-finance/

### W2-X-idc
IDC forecast on 6 Nov 2026 that AI infrastructure spending will reach $521 billion this year, about 63% more than in 2025.

It had said $487B in April and $497B in July. Servers were 98% of Q2 spending.

https://report-ai.org/indexes/state-of-ai/state-of-ai-spending/

### W2-X-valuations
Anthropic: $965B valuation (Series H, May 2026), up from $183B in Sep 2025.
OpenAI: $852B post-money (31 Mar 2026). A $1.25T first close was reported on 6 Nov but OpenAI has not confirmed it.

https://report-ai.org/indexes/state-of-ai/state-of-ai-finance/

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
