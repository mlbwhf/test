# Brief: ChatGPT weekly users 900M → 1B+ (one page per agent), December 2026

The owner approved this update. Read /home/user/test/CLAUDE.md first; its rules bind you.

## Facts (confidence MEDIUM)
- OpenAI said ChatGPT had **more than 1 billion weekly active users on 31 August 2026**.
- The previous figure was **more than 900 million on 27 February 2026**, and before that **800 million in October 2025**.
- Do NOT use OpenAI's "1.2 billion weekly users" from DevDay on 29 Sep 2026. It is a collective figure that may include other
  OpenAI products, and its date is disputed. Do NOT use "about 1 billion monthly app users" (mid-2026), which is a different metric.
- OpenAI reported more than 50 million paying subscribers in February 2026. That figure is still current, so leave it.
- Weekly and monthly figures must never be mixed or compared as if they were the same metric.
- Cite the source as OpenAI. Where a link helps, use the on-site page /indexes/enterprise-ai/chatgpt-statistics-2026/
  (internal link, same tab), unless you are editing that page itself.

## What counts as stale
900M stays when the text dates it as history ("900M in February 2026", "up from 900M", a What-changed "Was" cell, a
year-by-year table where 900M is filed under Feb 2026). It is stale when it is presented as the current figure ("ChatGPT
has 900M weekly users", a "now" tile, an FAQ answer about today). Update only the stale ones. If the page has
nothing stale, make no edits: report "reviewed, no change" and do not bump any date.

## Tools and rules
- Use ONLY mcp__report-ai_org__* tools (load them via ToolSearch). Never call any mcp__agile-agilist_com__* tool, not even a
  ping. Ping first; it must return "Report AI". The ping's time is GMT; the site-local date is GMT minus 5 hours. Use the
  site-local date for every stamp, and ping again right before the date edits.
- Read the raw content with mcp__report-ai_org__wp_get_post before any write. Save it exactly to
  /home/user/test/backups/{ID}-{YYYYMMDD}.html (site-local date) with the Write tool.
- Edit with mcp__report-ai_org__wp_alter_post in plain mode, one call at a time, never in parallel on the same post. It
  replaces EVERY occurrence, so make search strings unique or deliberately cover all occurrences. Copy anchors from the raw
  content.
- Do not append a new <style> block. Use inline styles or classes the page already has.
- Do not touch the corrections log (3229), any CSV or media, the download box, other pages, or git.

## What to do on your page
1. Update every stale occurrence: tiles, prose, tables, FAQ (visible text and FAQPage JSON-LD must say the same), other
   JSON-LD (descriptions, variableMeasured), excerpt.
   - Write the figure as a self-contained sentence: "OpenAI said ChatGPT had more than 1 billion weekly active users on
     31 August 2026, up from more than 900 million in February 2026."
   - Fix any derived numbers that depend on it, such as "x% of the world" or growth percentages, and say how you recomputed them.
2. **Table cells:** if a table cell changes, set it to a short, exact string such as "1B+ (31 Aug 2026)", and report the
   exact old and new strings. The main session regenerates the CSV from them.
3. **What-changed block:** add a row at the top of the existing block, or create one under the stat-tile strip (inline
   styles; template at /home/user/test/content-ops/whats-changed-block.html; live example on page 967).
   - Row: ChatGPT weekly active users | 900M+ (27 Feb 2026) | 1B+ (31 Aug 2026) | ▲ +100M+ (+11%+), with a SUPERSEDED chip |
     "OpenAI passed 1 billion weekly users; the 1.2B DevDay figure is a broader collective count and is not used", with a
     MEDIUM chip.
   - Header: "Updated <site-local date> · previously …", keeping the last three revisions.
   - Add a one-line note linking /about/corrections/ (same tab).
4. **Dates must agree:** set the visible "Updated" stamp, every JSON-LD "dateModified" and any "Cite this page … Retrieved"
   date to the site-local date.
5. **Verify:** wp_get_rendered must return HTTP 200. Re-read the raw content; "900M"/"900 million" may remain only as dated
   history.
6. **Record:** write /home/user/test/content-ops/golive/chatgpt-{ID}-{YYYYMMDD}.md with every search → replace pair and its
   count, plus the old and new table-cell strings.

## Report back (concise)
- Stale occurrences changed, with counts, or "reviewed, no change".
- Old and new table-cell strings.
- The download-box CSV href, copied exactly.
- Other stale figures you noticed. List them only; do not fix them.
- The date you used.
