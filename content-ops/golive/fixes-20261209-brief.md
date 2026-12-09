# Brief: follow-up fixes on 970, 969, 47 and 433 (9 Dec 2026, owner-approved)

Read /home/user/test/CLAUDE.md first; its rules bind you. Same mechanics as
/home/user/test/content-ops/golive/chatgpt-1b-brief.md:
- report-ai_org tools only. Never call agile-agilist. Ping first.
- Save a backup to backups/{ID}-{YYYYMMDD}.html before the first write. If one already exists for today, add `-b`.
- wp_alter_post in plain mode, one call at a time.
- Site-local date = GMT − 5. Stamps, `dateModified` and the What-changed header use it.
- Visible FAQ and FAQPage JSON-LD must say the same thing.
- Self-contained figure sentences: figure, unit, date, source.
- Weekly and monthly user counts are never compared.
- Do not touch 3229 (corrections log), CSVs or media, other pages (except where your task says so), or git.
- Report the exact old and new table-cell strings if any table cell changes.
- Write a record to content-ops/golive/fix-{ID}-{YYYYMMDD}.md.

## Reference facts (confidence as given; use the page's own figure when it already matches)
- **OpenAI revenue:**
  - OpenAI told investors its annualised revenue was almost $50 billion at the end of September 2026 (Financial Times, CNBC, Reuters; MEDIUM).
  - Recognised revenue was about $12.4 billion in the first half of 2026 (The Information; MEDIUM).
  - Earlier readings: about $25 billion annualised in early 2026; about $20 billion at the end of 2025 (The Information, Dec 2025).
  - Recognised revenue and annualised run-rate are different measures. Never mix them.
- **ChatGPT paying subscribers:**
  - More than 50 million (OpenAI, February 2026; MEDIUM). Still the latest OpenAI disclosure.
  - "20 million+" (Business of Apps) is the April 2025 level; about 35 million Plus and Pro subscribers in July 2025 (The Information).
- **ChatGPT weekly active users:** more than 1 billion (OpenAI, 31 August 2026; MEDIUM). Previously more than 900 million (27 Feb 2026).
- **Gemini app:** Alphabet said it passed 1 billion monthly users on 28 October 2026 (Q3 2026 earnings remarks; MEDIUM). Earlier: more than 900 million (Google I/O, May 2026).
- **Meta AI:**
  - About 1 billion monthly users (Meta, as reported by CNBC on 28 May 2025; MEDIUM).
  - Report AI's data notes Meta "has not given a 2026 total".
  - A "1.2 billion (Q1 2026)" figure appears on page 970 with no supporting source. Use WebSearch (standard mode) to look for a primary or reputable source.
    - If you find one, cite it with its date and keep it MEDIUM.
    - If not, replace 1.2B with the sourced ~1 billion (May 2025), state that Meta has given no 2026 total, and log the change as a correction (wrong or unsourced figure).
- **Doubao (ByteDance):** 419 million monthly users in September 2026 (QuestMobile; MEDIUM).

## What changed rows
- Add rows at the TOP of each page's existing What-changed block, and update the header date to the site-local date.
- Use SUPERSEDED for a figure overtaken by a newer release. Use CORRECTION (red, as on page 376) for a figure that was wrong when published or had no source.
- Tell the main session in your report which rows are corrections; it adds them to the corrections log.
