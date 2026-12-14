# Team orders (10+ copies), /pre-order/

Installed on twochasms.com (CF7 form 64 + page 71) on 2026-12-14. Files:
- `team_form_cf7.txt`: replaces Contact Form 7 form 64 ("Reserve my copy").
- `team_form_mail.txt`: Mail to the WordPress admin email + auto-reply to the buyer.
- `team_form_redirect.html`: after the form is sent, opens the matching Stripe Payment Link (email pre-filled).

## Stripe (account Agile-Agilist CA, live), created
| Object | Detail |
|---|---|
| Product | `prod_Vnmjuikb9V4dYJ` The Innovation Playground: Team Copies, Signed Paperback (pre-order) · txcd_35010000 |
| Price | `price_1UmBA3GdQx9wDCeGdjK1Jwn8` $29.00 USD per copy, tax exclusive, shipping to CA/US included |
| Payment Link | `plink_1UmBA9GdQx9wDCeGR6RwY8HW` https://buy.stripe.com/fZubJ14Sz6G26Th5Lc0VO0L · qty 10–249 · Stripe Tax · billing + CA/US shipping address · phone · tax ID · Organization field |
| Return URL | `https://twochasms.com/pre-order/?sku=team-full&session_id={CHECKOUT_SESSION_ID}` (GA4 purchase) |
| Invoice / PO, 250+ copies, other countries | through the form; send a Stripe invoice by hand |

## "New order" emails
- Stripe → Settings → Business → Team and security → your user → Email notifications: **Successful payments**. Covers every Stripe pre-order (single copies and team links).
- Stripe → Settings → Customer emails: **Successful payments** and **Refunds** (buyer receipts).
- Team form requests: Contact Form 7 Mail tab (`team_form_mail.txt`).
