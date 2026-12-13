# Book ordering — Google Tag Manager / GA4

twochasms.com loads **GTM-MR8KCB5T** and GA4 **G-YY041SN973** (property 569291341) through Site Kit.
The book funnel ships entirely inside the GTM container, so nothing is installed on WordPress.

| Step | dataLayer event | Data |
|---|---|---|
| Pre-order / Reserve button (masthead, page, footer) → /pre-order/ | `cta_click` | cta_location, cta_text, page_path |
| /pre-order/ shows the editions | `view_item_list` | 6 editions (sku, variant, price) |
| Stripe edition button (`admin-ajax.php?action=tcc_buy&sku=…`) | `begin_checkout` | sku, variant, value |
| Back from Stripe with `?session_id=cs_…` | `purchase` | transaction_id = Stripe session, value from sku |
| Contact Form 7 "Reserve my copy" sent | `generate_lead` | format, copies |

Editions: hardcover-ca / hardcover-us $49, paperback-ca / paperback-us $29, ebook $9.99, audiobook $19.99 (USD,
shipping and tax excluded). Edit `SKUS` in `book-tracking.js` if prices change, then rebuild.

## Install (GTM only)
1. `python3 tracking/build_gtm.py` (regenerates `gtm-twochasms-books.json` with the current script).
2. tagmanager.google.com → GTM-MR8KCB5T → Admin → Import Container → the JSON → existing workspace → **Merge**, *Rename conflicting*.
3. Preview (Tag Assistant) on /pre-order/, click an edition, check GA4 DebugView → Submit / Publish.
4. GA4 Admin → Events: mark `purchase` and `generate_lead` as key events (`begin_checkout` optional).

The Google Tag in the import has `send_page_view=false`: Site Kit already sends page views, so none are doubled.

## Purchase needs the Stripe return URL
`purchase` fires only when Stripe returns the buyer with the session id. The `tcc_buy` handler's success URL should be
`https://twochasms.com/<thank-you page>/?sku=<sku>&session_id={CHECKOUT_SESSION_ID}`. Without `session_id` the funnel
stops at `begin_checkout`. Value is client-side (from the sku); it is deduped per session id in localStorage.
