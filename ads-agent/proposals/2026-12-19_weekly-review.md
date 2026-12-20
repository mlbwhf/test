# Weekly review — 19 Dec 2026

Sources:
- Microsoft campaign report, 1–19 Dec.
- Google daily cost, 14 Nov–11 Dec.
- GA4 Reports snapshot, 21 Nov–18 Dec.
- Website email log (WP Mail SMTP), 8–19 Dec.

Only website Stripe payments count as conversions.

## 1. Website paid registrations since the rollback (8 Dec)

| Date (UTC) | Course | Class date | Note |
|---|---|---|---|
| 12 Dec | SAFe POPM | 28–29 Dec | normal checkout |
| 14 Dec | Leading the AI-Native Organization | 16 Dec | normal checkout (AI-Native line) |
| 17 Dec | Advanced Scrum Master | 28–29 Dec | **checkout failed on 15 Dec**, paid on 17 Dec after two email replies |

That is **3 paid registrations in 11 days**. GA4 agrees roughly: 4 users reached "Registration Confirmed" and 8 reached "Payment Receipt", but only **1 key event** was recorded. Tracking is still not counting sales: the GTM workspace isn't published and Microsoft shows 0 conversions. So none of the 3 can be tied to an ad yet.

## 2. Spend against plan

| Platform | Actual | Plan | Comment |
|---|---|---|---|
| Microsoft (USD) | US$917 in 19 days ≈ **US$48/day** | US$43.49/day (Virtual at 12) | Over plan because AI-Native - Virtual is still at **US$15**, not 12 |
| Google (CAD) | 5–11 Dec ≈ **CA$69/day** (9 Dec CA$106 peak) | CA$70/day | On plan |

### Microsoft by campaign, 1–19 Dec

| Campaign | Budget/day | Clicks | Spend | Comment |
|---|---|---|---|---|
| Certifications - English | 24 | 243 | 515.84 | Limited by budget. Main spender. |
| AI-Native - Virtual | 15 → **should be 12** | 347 | 301.72 | Cheap clicks (CPC 0.87) |
| AI-Native - Face-to-Face | 2 | 12 | 31.78 | |
| Innovation - English | 3.49 | 12 | 61.05 | **CPC US$5.09**, about 6× Virtual. Small test, keep watching. |
| Certifications - Français | 3.6 | 2 | 2.53 | Almost no volume |
| Defense | 2 | 1 | 4.11 | |
| **Montréal (AI-Native FR)** | — | — | — | **Not built in Microsoft yet** |

## 3. GA4, 21 Nov–18 Dec

- Paid sessions: bing/ppc 922 and google/cpc 673. Google is up from 475 last period, so the phrase-match fix and the rollback didn't starve Google.
- Montreal had 76 users and Quebec City 24. That's a baseline for the French test.
- Bots are still about 27% of users: Singapore 674, Hong Kong 209, Lanzhou 115. They distort averages. A GA4 bot filter is with the web team.
- "Page not found" still has 137 views. That's with the web team.
- The best traffic days were 9 Dec (306 users) and 15 Dec (238 users), both Tue/Mon. This is consistent with the Tue–Thu pattern from the best-time analysis.

## 4. What this means

1. **The rollback isn't hurting sales.** 3 paid registrations in 11 days, across core SAFe and the AI-Native line, with spend back on plan.
2. **Attribution is the blocker for the 22 Dec decision.** Until GTM is published and a test purchase confirms "Website Purchase" fires on both platforms, we can't say which campaign sold. Task 7 is the top priority.
3. **Checkout failure on 15 Dec (ASM).** This sale was nearly lost. It's a site issue, so it goes to the owner/web team, not to the ads.
4. **ASM sold even though the ASM ad group is paused.** The sale came from organic, direct or the general certification ads. That supports keeping the ASM ad group paused.

## 5. Claude in Chrome follow-ups (still open)

1. Microsoft › AI-Native - Virtual › budget **15 → 12 USD**. Make sure "Recommended" isn't selected before saving.
2. Google › "SAFe Roles" (Dynamic Search Ads) › **pause**.
3. Microsoft › check that the 4 phrase keywords from the 8 Dec fix were imported.
4. Build **AI-Native - Français (Montréal)** in both accounts. Use `2026-12-12_chrome-work-order_ai-native-fr-montreal.md` and its CSVs.
5. Both accounts:
   - pause the **AI-Native Foundations** ad group in Certifications - Français;
   - pause **AI-Native SAFe Fundamentals** in AI-Native - Virtual;
   - confirm **Launching AI-Native SAFe ARTs** is enabled.

## 6. Owner

- **Task 7.** Make a test purchase, publish GTM workspace "website-purchase", and set "Website Purchase - Paid Registration" as primary.
- **Checkout failure on 15 Dec** (ASM, Advanced Scrum Master 28 Dec). Ask the web team what failed.
- **Ad schedule.** The proposal is still waiting for a decision: Google 6 AM–midnight, Microsoft 6 AM–11 PM, plus the Microsoft "People in" location option.
- **22 Dec review.** Go ahead only once tracking is live. Otherwise extend by 1 week at the current budgets.

## Update 20 Dec (owner)
"Do not lower the virtual, but stop the face-to-face."
- AI-Native - Virtual stays at US$15/day in Microsoft. This is the new plan, not an overspend.
- AI-Native - Face-to-Face is paused in both accounts.
- Microsoft plan is now about US$44.49/day (46.49 − 2).
