# Microsoft Ads review: 25 Oct - 23 Nov 2026 (30 days)

> **CORRECTION (2 Dec): the Microsoft account is billed in US$, not CA$** (Chrome check: billing in USD,
> business address in Wyoming). Every Microsoft amount in this file is **US$**. The 30-day spend was
> about US$2,429 (about CA$3,350), and the "CA$60/day" and "CA$40/day" budgets were actually US$.

Source: the owner's Microsoft Ads "Campaign" report (campaign x ad distribution x device x day x
hour), uploaded 25 Nov. Amounts are in the account currency. Phase 1: these are recommendations,
and Mark applies them.

## The numbers
| | Impressions | Clicks | Spend | Conversions |
|---|---|---|---|---|
| **Total** | 202,177 | 1,553 | **2,428.56** (about **81/day**) | **1** |
| Search network | 26,788 | 658 | 1,810.76 (CPC 2.75) | **0** |
| **Audience Network** | 175,389 | 895 | **617.80** (CPC 0.69) | 1 |

| Campaign | Spend | of which Audience | Search CPC | Conversions |
|---|---|---|---|---|
| Certifications - English | 1,456.80 | 378.89 | 2.68 | 1 (Audience, smartphone) |
| AI-Native - Virtual | 736.82 | 85.92 | 2.70 | 0 |
| AgileAgilist Defense - English (brand) | 153.36 | **111.23** | **14.04** (3 clicks) | 0 |
| AI-Native - Face-to-Face | 81.58 | 41.76 | 3.32 | 0 |

## What's wrong, in order
1. **Audience Network is ON in all 4 campaigns.** That breaks the owner rule "Audience Network off".
   It took **25% of spend (CA$618, about 20/day)** and 87% of impressions, for 1 conversion. That
   conversion is the account's only one, and it's probably an Eventbrite click, not a sale.
2. **The brand campaign is barely a brand campaign.** 73% of its spend went to the Audience Network,
   and its 3 search clicks cost CA$14 each. The rule caps brand CPC at CA$2.
3. **Spend is above the approved band.** Microsoft alone averages about **CA$81/day**; the November
   band approved on 25 Nov is **up to CA$50/day for both accounts**. With Audience off, Microsoft
   would run about **CA$60/day** on Search.
4. **Search: 658 clicks and CA$1,811 with zero conversions.** Either the conversion goal isn't
   firing, or the click-to-registration path is broken. On 25 Nov the Launching AI-Native ARTs page
   showed no class dates to book (site fixes, section 5), and the goal counts Eventbrite clicks, not
   sales. Until website purchase tracking is live, Microsoft can't tell which clicks pay.
5. Not acted on yet, because there are no conversions to judge by:
   - Computer clicks cost 2x smartphone clicks (Search CPC 3.02 vs 1.39).
   - CA$244 of Search spend falls 00:00-05:59 **Pacific** (the account time zone, 03:00-08:59 Toronto).
   - Don't cut hours or devices before conversions are measured. That's the May 2026 over-optimizing mistake.

## Fix today (about 15 minutes, in Microsoft Ads)
1. **Turn off Audience Network** in all 4 campaigns, including their ad groups' ad distribution
   settings. Saves about CA$20/day.
2. **Brand campaign:** after step 1, set the max CPC to CA$2.00 or less (the rule).
3. **Budgets until 30 Nov:** the decision is yours (see "Decision needed" below).
4. **Keep the tracking suffixes exactly as they are** (owner rule). None of the steps above touch them.
5. **Check the conversion goal:** Conversions → Conversion goals. Is the Eventbrite-click goal
   "Active", and when was it last recorded? Use Microsoft's UET Tag Helper (browser extension) on
   agile-agilist.com to confirm the UET tag (343248805) fires. Send a screenshot.

## Decision needed: budget for the last 5 days of November
- **Option A (keeps the approved band):** total Microsoft daily budgets about **CA$35/day**, which
  leaves room for Google, mostly Certifications - English Search.
- **Option B (start the December ramp now):** keep Microsoft Search at today's about **CA$60/day**,
  since Black Friday / Cyber Monday is live. That's above the November band, so it needs your OK.

From 1 Dec the band is about CA$100/day across both accounts. The Google audit decides the split.

## DECIDED 25 Nov: Option B (Mark)
Microsoft keeps Search at about **CA$60/day through 30 Nov** (Black Friday / Cyber Monday). That's above the
November band by owner choice; the December band (about CA$100/day for both accounts) starts 1 Dec.
Daily budgets, based on each campaign's share of Search spend over the last 30 days:

| Campaign | Daily budget | Note |
|---|---|---|
| Certifications - English | **CA$36** | Highest-intent searches |
| AI-Native - Virtual | **CA$20** | |
| AgileAgilist Defense - English | **CA$2** | Brand; max CPC CA$2 or less |
| AI-Native - Face-to-Face | **CA$2** | Hold low until the delivery format is confirmed |
| **Total** | **CA$60** | Audience Network OFF in all four |

## Ad-group report, 1-30 Nov (uploaded 30 Nov): settings + conversions only, no spend columns
- **Conversions all month:** 1, from the **Audience network** (Certifications - English / RTE Training).
  **Search: 0 in every campaign.**
- **AI-Native - Virtual is out of budget.** Every ad group shows "Campaign out of budget"
  (CampaignBudgetPaused): the CA$20/day budget runs out during the day. With zero Search conversions
  that alone isn't a reason to raise it. December plan stays at CA$12; revisit 8 Dec with website data.
- **Quality Score:** SAFe ad groups 6-8, Large Solution 6. **Brand (Agile Agilist Brand) only 6**,
  low for a brand term: check that the brand ad says "Agile Agilist" and lands on the home page.
- **"SAFe Roles" is a Dynamic Search Ads ad group** (automatic targeting, close to broad match).
  It has had 0 impressions. Recommend **pausing** it under the no-broad-match rule.
- **AI-Native - Face-to-Face:** Geo-Specific AI Training + AI-Native Foundations. Still waiting on the
  delivery-format answer (in person vs online).
- Microsoft already has its own ad groups for RTE, SPC, ASPC, POPM, Leading SAFe, Large Solution,
  AI-Native SAFe Fundamentals, Value Architect and Launching ARTs. The staged keyword imports are
  Google-only.

## 2 Dec: December budgets applied (Chrome)
- **Budgets:** Certifications 24, AI-Native - Virtual 12, Defense 2, Face-to-Face 2. "SAFe Roles" (DSA) paused.
- **Found: a daily Google → Microsoft scheduled import is running.** It brought over Innovation - English
  ($3.49/day) and the new ad groups (ASM, APM, Architects, Innovation x3).
  - **Owner decision (2 Dec):** leave Innovation running at about CA$3.5 (account about CA$43.5/day; total both
    accounts about CA$103.5, within the band's tolerance).
  - **Risk to the owner's rules:** the import can overwrite **tracking templates / Final URL suffixes**
    (must stay as they are), budgets and bids. Its settings must be checked (read-only) and screenshotted.
  - Check that Innovation in Microsoft targets **Canada + US only** (Google defaulted to "All countries"
    before it was fixed) and has the standard + competitor negatives.
- **Microsoft's budget editor pre-selects "Recommended"** ($69 / $80). Always check the selected option
  before saving.

## 2 Dec: import settings checked (screenshots from Chrome). SAFE TO KEEP
- One active daily import ("Auto Import - G145NXDL - 2026-05-12", 3:31 PM PT). It imports **new items
  only**.
- **Updates to existing items: OFF**, which covers settings, targeting, tracking templates / URL suffixes,
  status and negative lists. Update bids / bid strategies / existing budgets: OFF. Account-level URL
  options: OFF. Delete removed items: OFF.
- So it cannot overwrite the tracking suffixes or the December budgets. New Google campaigns and ad
  groups will keep appearing in Microsoft automatically. **Check each new one's budget** (the importer
  converts it to US$).
- **Microsoft auto-tagging (msclkid) is OFF.** Real Microsoft clicks can't be tied to website sales
  until it's on. Recommendation: turn it on, after checking that the Final URL suffix doesn't already
  add msclkid. It doesn't change the tracking suffixes.

## 2 Dec, later: auto-tagging and budgets
- **Microsoft Click ID auto-tagging is ON** ("Add MSCLKID to URLs" ticked at account level). The earlier
  "Off" was most likely UTM auto-tagging, which stays off. No Final URL suffix contains msclkid at
  account or campaign level, or in the 23 ad groups checked (14 of 37 not yet checked), so no duplicate.
- **Budgets drifted:** Certifications was found at US$17 and Virtual at US$8.50 (lowered by another
  session). The owner's final decision is US$24 / 12 / 2 / 2 (+ Innovation 3.49), so restore it.
- **Innovation - English language = "All"** → set it to English, like the other campaigns.
- **Process: only one Claude in Chrome session at a time** may change the ad accounts.
- **Done (2 Dec, confirmed by screenshot):** budgets restored to US$24 / 2 / 12 / 2 / 3.49 (total
  US$43.49); Innovation language set to English; all 37 ad groups checked with no msclkid in suffixes.
  Certifications, AI-Native - Virtual and Face-to-Face show **"Out of budget"** (they spend it all each
  day). Don't raise anything until website purchases are tracked; judge at the 8 Dec review.
