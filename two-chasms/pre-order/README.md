# Team orders (10+ copies), /pre-order/

Draft, not live. Files:
- `team_form_cf7.txt`: replaces Contact Form 7 form 64 ("Reserve my copy").
- `team_form_mail.txt`: Mail to info@agile-agilist.com + auto-reply to the buyer.
- `team_form_redirect.html`: after the form is sent, opens the matching Stripe Payment Link (email pre-filled).

## Stripe plan (account Agile-Agilist CA, live), awaiting approval
| Object | Detail |
|---|---|
| Product | The Innovation Playground: Team Copies, signed paperback (pre-order) · tax code txcd_35010000 · metadata brand=two-chasms, edition=team-paperback |
| Price, full | $25.00 USD per copy, shipping to CA/US included (retail $29 + $12–16 shipping per copy) |
| Price, deposit | $12.50 USD per copy (50%); balance by Stripe invoice before shipping |
| Payment Link, full | quantity 10–249, Stripe Tax on, shipping address CA/US, phone, company name |
| Payment Link, deposit | same, deposit price |
| Return URL | `https://twochasms.com/pre-order/?sku=team-full|team-deposit&session_id={CHECKOUT_SESSION_ID}` (GA4 purchase) |
| 250+ copies / other countries | invoice / quote by email |

## "New order" emails
- Stripe → Settings → Business → Team and security → your user → Email notifications: **Successful payments**. Covers every Stripe pre-order (single copies and team links).
- Stripe → Settings → Customer emails: **Successful payments** and **Refunds** (buyer receipts).
- Team form requests: Contact Form 7 Mail tab (`team_form_mail.txt`).
