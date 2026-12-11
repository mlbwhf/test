# Best time to run ads (11 Dec 2026)

**Sources**
- Bing Webmaster organic search, 11 Sep - 9 Dec. This shows free, unpaid buyer intent.
- GA4 Reports snapshot, 12 Nov - 9 Dec.
- Microsoft Ads campaign report (Search only), 25 Oct - 23 Nov. Times are converted to Toronto time.
- Google Ads Day & hour report, 30 Nov - 6 Dec.
- Airtable sales baseline (75 Eventbrite rows, 2022-24).

## 1. Day of week
| Day | Organic clicks/day | Organic CTR | Microsoft Search clicks (30 days) | Microsoft CTR | GA4 users/day |
|---|---|---|---|---|---|
| Mon | 0.54 | 0.34% | 112 | 2.2% | 118 |
| **Tue** | **1.31** | **0.86%** | 96 | 2.1% | 119 |
| **Wed** | **1.38** | **0.90%** | 88 | 2.0% | **154** |
| **Thu** | **1.33** | **0.92%** | 112 | 2.6% | 131 |
| Fri | 0.77 | 0.63% | **135** | 3.0% | **162** |
| Sat | 0.54 | 0.96% | 70 | **3.6%** | 124 |
| Sun | **0.23** | 0.31% | 45 | 2.3% | 134 |

- **Tuesday to Thursday is when people search for the courses themselves** (organic). Those days get 2-4x
  Sunday's organic clicks. Google ad impressions also peak midweek (Wednesday 655, the week's high).
- **Sunday is the weakest day everywhere:** lowest organic clicks, lowest Microsoft clicks. In the
  sales history, no Sunday rows at all.
- Saturday has few searches, but its searchers click at the best rate (Microsoft CTR 3.6%). The
  weekend Launching AI-Native ARTs classes need weekend reach, so keep Saturday.

## 2. Time of day (Toronto)
- **Google:** impressions run from 8 AM to 6 PM and peak at **2 PM** (335 a week). 12-6 AM gets only 9% of
  impressions.
- **Microsoft:** clicks peak at **9 AM** (69) and stay high until 4 PM. **11 PM-6 AM took about US$164 in 30
  days (about 9% of Search spend, about US$5.50/day) with no conversions**, while three campaigns run
  "out of budget" every day. So money spent at night is money that can't be spent the next afternoon.

## 3. Season
- Organic impressions rose month by month: Sep 2,186 → Oct 3,296 → **Nov 4,284**. December is on track
  for about Nov's level (1,293 in 9 days).
- In the sales history, the busiest months are **December (13 rows, 31 seats), January (14, 31) and
  March (12, 29)**. Note: these rows fall mostly on Mondays and Fridays and never on Sundays, so they look
  like **class dates**, not purchase dates. They show when classes fill, not what time people buy.
- **Now to March is the high season.** Don't cut total budget in it. Move money to the strong hours and days.

## 4. Found in GA4 (12 Nov - 9 Dec)
- **Singapore (554) and Hong Kong (416) = 27% of all users.** The ads target Canada + US, so this is
  almost certainly bot or data-center traffic, or Microsoft's "people interested in" location option.
  It inflates every GA4 number. Check Microsoft's location option (below), and ask the web team to
  filter it in GA4.
- **Microsoft brings 2x Google's visits:** bing/ppc 966 sessions vs google/cpc 475.
- **"Page not found": 135 views** (6th most viewed page). Ask the web team to check where they come from.
- **Old titles still in use:** "Gold SPCT Trainer" (80 views) and "SAFe Gold Partner" (56 views).
- **"Payment Receipt" page: 42 views**, and checkout.stripe.com sent 9 sessions back. Compare with Stripe
  once the right Stripe account is connected.

## 5. Recommendation (owner decides)
The May 2026 lesson was not to cut hours or days before sales are tracked. So change only the clear
waste now, and judge days with website sales on 22 Dec.

1. **Ad schedule, both accounts, all enabled campaigns:**
   - **Google:** run 6 AM - 12 AM (Eastern, the account time zone).
   - **Microsoft:** run 6 AM - 11 PM, with "Use searcher's time zone" ticked.
   - This keeps every day and every business hour, and frees about US$5/day in Microsoft for daytime.
2. **No day-of-week cuts yet.** On 22 Dec, if tracked sales confirm the pattern, add Tue-Thu +15% and
   Sun -30% (Microsoft bid adjustments; Google uses the schedule).
3. **Microsoft location option:** set "People in your targeted locations" (not "or who show interest in").
