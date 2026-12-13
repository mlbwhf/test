# Book ordering — Google Tag Manager / GA4

Tracks the Two Chasms book funnel on twochasms.com. Nothing here is live yet.

| Step | dataLayer event | Fired by | Key data |
|---|---|---|---|
| Pre-order button (masthead, home) | `cta_click` | book-tracking.js | cta_location, cta_text |
| /books viewed | `view_item_list` | book-tracking.js | both books |
| Book's Notify / Buy button | `select_item` | book-tracking.js | book |
| Out to Amazon / KDP | `retailer_click` | book-tracking.js (any amazon.* / amzn.to link) | retailer, book, link_url |
| Own Stripe checkout started | `begin_checkout` | book-tracking.js (any buy.stripe.com link) | book, value |
| Stripe purchase completed | `purchase` | book-tracking.js on the thank-you page | transaction_id = Stripe `cs_` session id |
| Notify-me signup | `generate_lead` | /books form (build_pages.py), after HubSpot accepts | lead_source=books_notify, book |

Book ids: `innovation-playground`, `mutation-age`. Prices are `0` in `book-tracking.js` (`BOOKS`) until set.

## Set up
1. GTM: create the twochasms.com web container; GA4: create the property / web stream (G-…).
2. `python3 tracking/build_gtm.py G-YOURID` → GTM Admin → Import Container → `gtm-twochasms-books.json` → Merge.
3. Install the GTM snippet + `book-tracking.js` site-wide (WPCode or GTM4WP), then preview in Tag Assistant and publish.
4. GA4 Admin → Events: mark `purchase`, `retailer_click`, `generate_lead` as key events.
5. Buy buttons: plain links work; add `data-book="mutation-age" data-format="ebook"` for exact data.
6. Stripe (Payment Link or Checkout) success URL:
   `https://twochasms.com/books/thank-you/?book=<id>&format=<ebook|hardcover>&session_id={CHECKOUT_SESSION_ID}`

## Limits
- Amazon/KDP sales happen on Amazon: GA4 sees the click, not the sale. Use Amazon Attribution links for sales.
- The purchase event is client-side: deduped per session id in localStorage, value from the catalogue.
  A server-verified event (as on agile-agilist.com registration) needs a small WordPress snippet that reads the Stripe session.
