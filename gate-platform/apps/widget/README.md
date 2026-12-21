# @gate/widget

Embeddable schedule-and-checkout widget. A training provider drops two lines of HTML on a course page and
gets the live cohort schedule, ticket prices in the visitor's chosen currency, a checkout form and
payment (Stripe Payment Element) without any server-side integration.

Vanilla TypeScript, no framework, one minified IIFE bundle (`dist/gate-widget.js`, about 45 KB, 15 KB
compressed, with its English, French and Spanish text).

## Embed snippet

```html
<div data-gate-widget
     data-gate-api="https://api.gate.example"
     data-gate-org="org_123"
     data-gate-course="leading-safe"
     data-gate-currency="CAD"
     data-gate-stripe-pk="pk_test_..."></div>
<script src="https://api.gate.example/widget/v1/gate-widget.js" async></script>
```

The script mounts into every `[data-gate-widget]` element it finds, both when it runs and again on
`DOMContentLoaded` (in case it was loaded early). Elements are initialised once (`data-gate-mounted="1"`),
so the script can safely be included more than once or re-run via `window.GateWidget.init()` after
inserting elements dynamically (e.g. in an SPA). `window.GateWidget.mount(element, options)` mounts a
single element programmatically.

### Attributes

| Attribute              | Required | Meaning                                                                                            |
| ---------------------- | -------- | -------------------------------------------------------------------------------------------------- |
| `data-gate-api`        | yes      | Base URL of the public API (no trailing path), e.g. `https://api.gate.example`.                     |
| `data-gate-org`        | yes      | Organization id (`org_...`).                                                                        |
| `data-gate-course`     | yes      | Course slug as shown in the dashboard, e.g. `leading-safe`.                                         |
| `data-gate-currency`   | no       | Preferred display/checkout currency (ISO 4217). Used when at least one ticket type is priced in it; otherwise the organization's currency, then the first available one. |
| `data-gate-waitlist`   | no       | Waitlist entry id (`wl_...`) to claim. Puts the widget in **claim mode** (see *Waitlist* below). Also read from the page URL's `gate_waitlist` query parameter, so the offer email can simply link to `https://your-site/course-page?gate_waitlist=wl_123`. The attribute wins when both are present. |
| `data-gate-stripe-pk`  | no       | Stripe publishable key. Normally left out: the API hands the widget its own key with the schedule (`organization.stripePublishableKey`). Payment is taken with a Stripe Payment Element (Stripe.js is loaded from `https://js.stripe.com/v3/` on demand). When neither is set and the API returns a client secret, the widget shows a **Simulate payment (test mode)** button that calls the dev-only `POST /public/v1/dev/payments/{paymentRef}/succeed` endpoint. Never omit it on a production page. |

### What the visitor sees

1. **Schedule** – course name, one card per cohort (date range in the cohort's own time zone with the zone
   abbreviation, format badge, session count) and one row per ticket type with the price in the selected
   currency, an "Early bird until …" badge, "N left" when 5 or fewer remain and a "Sold out" badge with a
   **Join waitlist** button instead of Register when no seats remain.
   A currency selector lists the union of all currencies the ticket types are priced in.
2. **Checkout** – seats (1 to `min(10, remaining)`), buyer email, one attendee block per seat (email required,
   name and company optional; the first attendee follows the buyer email while "Same as buyer" is ticked)
   and a live price summary taken from a `dryRun: true` order (debounced 300 ms). A "Service fee" line is
   shown only when `attendeeFeeMinor > 0`.
3. **Payment** – Stripe Payment Element and a Pay button, or the test-mode button. The widget then polls the
   order every 1.5 s for up to 20 s ("Confirming…") until it is `paid`. Free orders (`totalMinor` 0) skip
   payment entirely.
4. **Success** – "You're registered", order id, cohort name and dates, the per-seat attendee list and a note
   that confirmation emails with calendar invites are on their way.

API errors (`{ error: { code, message, hint } }`) are rendered inline with the hint when present; a network
failure shows "Can't reach the registration service".

### Waitlist

When a ticket type has `remaining: 0` the row shows a "Sold out" badge and a **Join waitlist** button in
place of Register. Clicking it opens a small form: email (required), name (optional) and seats (1–5,
default 1), with **Join waitlist** and **Back** buttons. Submitting calls

```
POST {api}/public/v1/organizations/{org}/waitlist
content-type: application/json

{ "eventId": "evt_...", "ticketTypeId": "tt_...", "email": "...", "name": "...", "quantity": 1 }
```

(`name` is omitted when left blank) and expects `201 { "entry": { "id": "wl_...", "status": "waiting", "position": 3 } }`.
The widget then shows "You're #3 on the waitlist. We'll email you when a seat opens; you'll have 24 hours
to claim it." API errors are rendered inline exactly like checkout errors, so a `409 ALREADY_WAITLISTED`
shows the API's message (and hint) above the form and lets the visitor correct it.

**Claiming an offered seat.** The offer email links back to the course page with `?gate_waitlist=wl_...`.
When the host element has `data-gate-waitlist="wl_..."`, or the page URL carries that `gate_waitlist`
query parameter (programmatic mounts can pass `{ waitlist: "wl_..." }`), the widget runs in claim mode:

- a "Claiming your waitlist seat" banner is shown above the schedule;
- sold-out ticket types keep a normal **Register** button (the seat is held for the visitor) with a
  "Seat held for you" badge, and no Join waitlist button is offered;
- every `POST /public/v1/organizations/{org}/orders` body, both the `dryRun: true` pricing calls and the
  real order, includes `"waitlistEntryId": "wl_..."` so the API can release the hold to this order.

Everything else (checkout, payment, confirmation) is unchanged.

### Styling and accessibility

All CSS is injected once into `<style id="gate-widget-css">`; every class is prefixed `gw-`, so host-page
styles are left alone and vice versa. The widget follows `prefers-color-scheme` (light and dark), reflows
at phone widths, uses real `<button>`s and `<label>`s, and announces status changes through an
`aria-live` region. To match brand colours, override the custom properties on `.gw-root`
(`--gw-accent`, `--gw-bg`, `--gw-fg`, `--gw-border`, …) from the host page's stylesheet.

| `data-gate-lang`       | no       | Language of the widget's own text: `en`, `fr` or `es`. Default: the page's `<html lang>`, else English (see *Languages*). |

## Schedule widget (`gate-schedule.js`)

A list and month calendar of dates with quick filters and registration that opens under the chosen date.

```html
<div data-gate-schedule
     data-gate-api="https://api.gate.example"
     data-gate-org="org_123"
     data-gate-course="leading-safe"></div>
<script src="https://api.gate.example/widget/v1/gate-schedule.js" async></script>
```

Leave out `data-gate-course` to show **every course the organizer runs** in one calendar. That mode reads
`GET {api}/public/v1/organizations/{org}/schedule` (`{ organization, courses: [{ course, cohorts }] }`), names the
course on each date, adds a **Course** filter when there is more than one, and lists the classes of a calendar day
that has several. Other attributes: `data-gate-title`, `data-gate-ink`, `data-gate-accent`,
`data-gate-sidebar="off"`, `data-gate-currency`, `data-gate-stripe-pk`, `data-gate-turnstile`, `data-gate-page-base`,
`data-gate-lang`.

### Iframe and link

For websites that only take an iframe or a web address, the API serves the same widget as a page:

```
{api}/widget/v1/embed?org=org_123[&course=leading-safe][&ink=%230b1320][&accent=%2316a34a][&title=…][&sidebar=off][&currency=CAD][&lang=fr]
```

The page posts `{ type: "enrollclass:height", height }` to its parent whenever its height changes, so a host
page that can run a script can size the frame to fit. It uses the server's `STRIPE_PUBLISHABLE_KEY` for card
payments.

## Languages

Both widgets come in English, French and Spanish. The language is the page's, not the visitor's browser's: a
widget should read like the page around it.

1. `data-gate-lang="fr"` on the tag (`lang: "fr"` in `mount` / `mountSchedule`, `&lang=fr` on the embed page), else
2. the host page's `<html lang>` (`fr-CA` counts as French), else
3. English. Any other language falls back to English.

Dates and money follow the language (`9–10 nov. 2026`, `850,00 $US`), in the visitor's own variant of it when
their browser has one (`fr-CA`). The embed page has no host page to follow, so it is English unless `&lang=` is set.
The checkout inside the schedule uses the schedule's language, and Stripe's card form and the Cloudflare check
are asked for the same one.

Not translated: course, date and ticket names (the organizer's own words), messages that come back from the API
(for example "This date is sold out"), and the terms and privacy pages the legal line links to.

The text lives in `src/i18n.ts` (registration widget and shared labels) and `src/schedule-i18n.ts` (schedule
only), as `"English sentence": [French, Spanish]`. Sentences are written in English where they are used,
`this.t("Show {n} more dates", { n })`; one without an entry stays English. `src/i18n.test.ts` fails when a
sentence in the sources has no translation, when an entry is no longer used, or when placeholders differ.

## WordPress

### Plugin

`wordpress/enrollclass/` is a WordPress plugin (no build step): a settings page (**Settings → EnrollClass**:
organization ID, language, two colours), the shortcodes `[enrollclass]`, `[enrollclass course="…"]` and
`[enrollclass_register course="…"]`, and the dynamic block **EnrollClass schedule** (`block.js`, plain
JavaScript against `wp.*`). Every value is validated before it reaches the page; the output is the same
`<div data-gate-schedule …>` tag as the snippet, plus the script enqueued once in the footer.

The API serves it as an installable zip at `{api}/widget/v1/enrollclass-wordpress.zip`, put together from that
folder on request (`apps/api/src/zip.ts`), and the dashboard links to it. To release a change, raise `Version`
in `enrollclass.php` and `Stable tag` in `readme.txt` together.

`src/wordpress.test.ts` runs `block.js` against a stand-in for `wp`. The PHP side has no test in CI; check it in
a WordPress install (`php -l`, then the settings page, both shortcodes and the block).

### Without the plugin

Add a **Custom HTML** block (block editor: `/html`) to the course page and paste the embed snippet into it.
Classic editor: switch the editor to the *Text* tab before pasting so WordPress does not rewrite the markup.
If your site strips `<script>` tags for the account you're editing with (typical on multisite or for
non-administrator roles), paste only the `<div data-gate-widget …>` into the block and enqueue the script once
site-wide, for example from your theme's `functions.php`:

```php
add_action('wp_enqueue_scripts', function () {
  wp_enqueue_script('gate-widget', 'https://api.gate.example/widget/v1/gate-widget.js', [], null, ['strategy' => 'async']);
});
```

Page caching plugins are fine: the widget fetches live schedule data from the API on every page view.

## npm package

`packages/embed` (`@enrollclass/embed`) wraps both widgets for sites built with a bundler: typed
`mountSchedule` / `mountRegistration` / `embedUrl`, React components (`@enrollclass/embed/react`) and the custom
elements `<enrollclass-schedule>` and `<enrollclass-registration>` (`@enrollclass/embed/elements`) for Vue,
Svelte, Angular and Astro. It contains no widget code: it adds the script tag from the API once and calls
`window.GateSchedule` / `window.GateWidget`, so a site that installed it still gets every widget release.
Its own README is the page shown on npm.

Publishing is a manual step: raise `version` in `packages/embed/package.json`, then run the **gate-npm-publish**
workflow (it needs the repository secret `NPM_TOKEN`; the first run is a dry run unless you untick the box).

## Development

```sh
pnpm --filter @gate/widget typecheck   # tsc, strict, DOM lib only
pnpm --filter @gate/widget test        # vitest + jsdom, mocked fetch
pnpm --filter @gate/widget build       # esbuild -> dist/gate-widget.js (fails if > 52 KB)
```

Source layout: `src/index.ts` (auto-mount), `src/widget.ts` (UI flow incl. waitlist), `src/api.ts` (typed client),
`src/format.ts` (pure money/date/currency helpers), `src/styles.ts` (CSS). Serve `dist/gate-widget.js`
from the API at `/widget/v1/gate-widget.js` with CORS enabled on `/public/v1/*`.
