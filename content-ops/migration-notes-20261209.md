# report-ai.org migration within Hostinger (same account): notes, 9 Dec 2026

## Options, easiest first
1. **Hostinger's built-in migration (hPanel → Websites → Migrations).** It moves a WordPress site to another hosting plan in
   the same account, files and database, then you delete the original so the domain can attach to the new plan. Hostinger
   lists this as a paid feature on web and cloud hosting. Automated migrations to or from Agency plans are not available.
   Source: https://www.hostinger.com/support/how-to-migrate-an-internal-website-automatically-at-hostinger/
2. **All-in-One WP Migration** (already installed): export a .wpress file and import it on the new plan. Free, but the import
   size limit depends on the server's upload limit.
3. **Duplicator Pro** (already installed): the most control, and the most steps.

## Site-specific checks after any route
- **AI Engine MCP:** run `mcp_ping`. The endpoint and bearer token move with the database, but sessions must reconnect.
- **WPCode:** snippets 1497 (nav v6), the external-links snippet and the news noindex are served from the `wpcode_snippets`
  cache. Confirm the header nav renders. Do not write that option via MCP.
- **Redirection:** check the 301s, including #82 and #83 (866/1111 → 500) and #36.
- **Media:** CSVs under /wp-content/uploads/2026/1x/ must return 200, for example the rev20261209 files.
- **Jetpack:** may enter "safe mode" if the URL or IP looks different. Reconnect from the dashboard.
  Site Kit, Optimole and Bing URL Submission may also need reconnecting.
- **AIOSEO:** sitemap.xml and llms.txt return 200; Search Console verification is kept.
- **Buffer:** posts scheduled for 10–18 Dec link to the site. Keep downtime outside 08:47 and 12:13 ET.
- **Release:** State of AI in Numbers 2026 publishes only once the move is verified; see the release plan.
