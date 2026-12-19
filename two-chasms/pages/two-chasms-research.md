# Two Chasms: research layer (sources and stats)

Compiled 2026-12-19 for the public explainer page.

## How verification was done (read first)

In this session the network blocked direct page fetches from gartner.com, bcg.com, mckinsey.com, bmj.com and spglobal.com, so **no primary page was opened directly**. Each claim below was checked with web search. Search returned the publisher's own URL and its wording, and independent coverage confirmed it. Status labels:

- **verified-secondary**: the primary URL is real and indexed. The figure and wording come from search extracts of that page and agree with at least one independent outlet. Open the primary URL once before publishing.
- **verified-secondary (paraphrase risk)**: the figure is confirmed, but outlets word it differently. Use the wording given here.
- **could not verify**: drop it, or check it by hand.

None of these items is marked "verified-primary", because no primary document was opened.

---

## Sources

### S1. Moore: Crossing the Chasm
- **Author/org:** Geoffrey A. Moore. HarperBusiness (HarperCollins)
- **Title:** *Crossing the Chasm: Marketing and Selling Disruptive Products to Mainstream Customers*
- **Date:** 1st ed. 1991; revised 1999; 3rd ed. 28 Jan 2014 (ISBN 9780062292988, 288 pp.)
- **URL:** https://search.worldcat.org/title/869302056 (catalogue record; no HarperCollins product page was found)
- **Finding:** Moore adapts Rogers' diffusion-of-innovations curve. The "chasm" is the gap between early adopters (visionaries) and the early majority (pragmatists). The two groups buy for different reasons: visionaries want a step-change advantage, pragmatists want a productivity improvement for existing operations. Pragmatists also want references from peers like themselves, which visionaries cannot supply.
- **Supports:** the framing for both chasms (the base metaphor)
- **Status:** verified-secondary. The bibliographic data comes from catalogue and retailer listings. The concept is standard, but no quote from the book text was checked. I found no primary source for Moore's later framing.

### S2. Westrum: typology of organisational cultures
- **Author/org:** Ron Westrum
- **Title:** "A typology of organisational cultures", *Quality & Safety in Health Care* (now BMJ Quality & Safety), 13 (Suppl 2): ii22–ii27
- **Date:** December 2004. DOI 10.1136/qshc.2003.009522. PMC1765804
- **URL:** https://qualitysafety.bmj.com/content/13/suppl_2/ii22 (free full text at https://pmc.ncbi.nlm.nih.gov/articles/PMC1765804)
- **Finding (abstract):** The typology is based on an organisation's style of information processing. Culture is "the organisation's pattern of response to the problems and opportunities it encounters". The three types are **pathological** (preoccupied with personal power and needs), **bureaucratic** (preoccupied with rules, positions and departmental turf) and **generative** (concentrated on the mission). The typology "is not a direct measure of safety culture" but "appears to relate strongly to safety".
- **Supports:** Chasm one (bureaucratic to generative)
- **Status:** verified-secondary. The abstract wording comes from search extracts of the BMJ/PMC record. Quote the PMC full text after checking it.

### S3. DORA: generative culture and performance
- **Author/org:** DORA (Google Cloud), Accelerate State of DevOps Report 2023
- **Title:** *Accelerate State of DevOps Report 2023*
- **Date:** October 2023
- **URL:** https://dora.dev/report/2023 ; capability page https://dora.dev/capabilities/generative-organizational-culture/
- **Finding:** "Generative cultures" correlate with **30% higher organizational performance** (2023 key findings). The DORA capability page says a high-trust, generative culture (Westrum) predicts software delivery and organizational performance.
- **Supports:** Chasm one
- **Status:** verified-secondary. Search extracts of DORA's own pages agree with Google Cloud blog coverage. The finding is a correlation, not proof of cause, so the page should say "is associated with".

### S4. Edmondson: psychological safety
- **Author/org:** Amy C. Edmondson
- **Title:** "Psychological Safety and Learning Behavior in Work Teams", *Administrative Science Quarterly* 44(2): 350–383
- **Date:** June 1999. DOI 10.2307/2666999
- **URL:** https://journals.sagepub.com/doi/10.2307/2666999 (author copy at dash.harvard.edu/handle/1/37968728)
- **Finding:** Defines team psychological safety as "a shared belief held by members of a team that the team is safe for interpersonal risk taking" (p. 354). A study of **51 work teams** in a manufacturing company found that learning behaviour mediates between team psychological safety and team performance.
- **Supports:** Chasm one
- **Status:** verified-secondary. The citation metadata comes from Crossref/SAGE. The quoted definition comes from a secondary citation with page reference p. 354.

### S5. Google re:Work: Project Aristotle
- **Author/org:** Google People Operations (re:Work)
- **Title:** "Guide: Understand team effectiveness"
- **Date:** published 2015 (coverage from Nov 2015 on)
- **URL:** https://rework.withgoogle.com/en/guides/understanding-team-effectiveness
- **Finding:** Google studied **180 teams** (115 engineering project teams and 65 sales pods) and found five dynamics: psychological safety, dependability, structure and clarity, meaning, impact. Re:Work says psychological safety "was far and away the most important of the five dynamics we found -- it's the underpinning of the other four."
- **Supports:** Chasm one
- **Status:** verified-secondary. The wording comes from search extracts of the re:Work page and matches WEF and Inc. coverage. A secondary claim that high-psych-safety sales teams beat targets by 17% was **not** traced to Google, so do not use it.

### S6. MIT NANDA: The GenAI Divide
- **Author/org:** MIT NANDA initiative (MIT Media Lab); author names not confirmed
- **Title:** *The GenAI Divide: State of AI in Business 2025*
- **Date:** July 2025 (press coverage from 18 Aug 2025)
- **URL:** no stable publisher URL was confirmed. The report circulated as a PDF on the NANDA site. Primary coverage: https://fortune.com/2025/08/18/mit-report-95-percent-generative-ai-pilots-at-companies-failing-cfo/ and https://www.theregister.com/2025/08/18/generative_ai_zero_return_95_percent
- **Finding:** "Despite $30–40 billion in enterprise investment into GenAI … **95% of organizations are getting zero return**". Of organisations that evaluated enterprise-grade systems, 60% evaluated, 20% reached pilot and **5% reached production**. The root cause given is a "learning gap": "Most GenAI systems do not retain feedback, adapt to context, or improve over time."
- **Supports:** Chasm two
- **Status:** verified-secondary (paraphrase risk). The headline "95% of pilots fail" is a media paraphrase; the report's own claim is about measurable P&L return. Outlets describe the method differently (for example "150 interviews, 350-employee survey, 300 public deployments" versus "52 interviews, 153 survey responses"), so do not state a sample size. Critics have also questioned the methodology. Use it with "according to MIT NANDA".

### S7. McKinsey: The state of AI (2025 and 2026)
- **Author/org:** McKinsey & Company / QuantumBlack
- **Title:** "The state of AI in 2025: Agents, innovation, and transformation"
- **Date:** 5 Nov 2025. Survey 25 Jun–29 Jul 2025, n = 1,993
- **URL:** https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-2025
- **Finding:** **88%** say their organisations regularly use AI in at least one business function (up from 78%). Only **39%** report any EBIT impact at enterprise level, and most of them say less than 5% of EBIT is attributable to AI. **62%** are at least experimenting with AI agents, but no more than **10%** in any given function are scaling them. AI high performers are about **6%**.
- **Newer edition:** "The state of AI in 2026: On the road to ROI" (Aug 2026), https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai . McKinsey's text says the share scaling agents in one or more functions rose **from 27% to 40%** among large organisations. Secondary coverage (The Register, TechTarget) reports EBIT impact "essentially unchanged" at **37%**.
- **Supports:** Chasm two (wide adoption, little enterprise-level impact)
- **Status:** verified-secondary for 88% / 39% / 62% / 10% / 6% (2025). The 2026 figure of 37% is secondary only. The claim that "about one-third have scaled AI" **could not be verified**, so drop it.

### S8. BCG: Where's the Value in AI?
- **Author/org:** Boston Consulting Group
- **Title:** press release "AI Adoption in 2024: 74% of Companies Struggle to Achieve and Scale Value"; report *Where's the Value in AI?*
- **Date:** 24 Oct 2024. Survey of 1,000 CxOs and senior executives, 20+ sectors, 59 countries
- **URL:** https://www.bcg.com/press/24october2024-ai-adoption-in-2024-74-of-companies-struggle-to-achieve-and-scale-value ; PDF https://media-publications.bcg.com/BCG-Wheres-the-Value-in-AI.pdf
- **Finding:** "**74%** of companies have yet to show tangible value from their use of AI." Only **26%** have the capabilities to move beyond proofs of concept and generate tangible value. Only **4%** "have developed cutting-edge AI capabilities across functions and consistently generate significant value". The breakdown is 25% not doing much, 49% still on proofs of concept, 22% scaling value, 4% value engines.
- **Supports:** Chasm two
- **Status:** verified-secondary. The wording comes from search extracts of the BCG release and matches Reinsurance News and HCAMag.

### S9. Gartner: GenAI projects abandoned after proof of concept
- **Author/org:** Gartner (Rita Sallam, Distinguished VP Analyst)
- **Title:** "Gartner Predicts 30% of Generative AI Projects Will Be Abandoned After Proof of Concept By End of 2025"
- **Date:** 29 Jul 2024 (Gartner Data & Analytics Summit, Sydney)
- **URL:** https://www.gartner.com/en/newsroom/press-releases/2024-07-29-gartner-predicts-30-percent-of-generative-ai-projects-will-be-abandoned-after-proof-of-concept-by-end-of-2025
- **Finding:** "At least **30%** of generative AI (GenAI) projects will be abandoned after proof of concept by the end of 2025, due to poor data quality, inadequate risk controls, escalating costs or unclear business value."
- **Supports:** Chasm two
- **Status:** verified-secondary. This is a **prediction**, not a measurement, so label it that way on the page.

### S10. S&P Global Market Intelligence: AI initiatives abandoned
- **Author/org:** S&P Global Market Intelligence (451 Research)
- **Title:** "Generative AI shows rapid growth but yields mixed results"
- **Date:** 27 Oct 2025. The figure was first reported in coverage in spring 2025 (CIO Dive, Fortune, Jun 2025)
- **URL:** https://www.spglobal.com/market-intelligence/en/news-insights/research/2025/10/generative-ai-shows-rapid-growth-but-yields-mixed-results
- **Finding:** The share of companies "abandoning most AI initiatives before production" rose **from 17% to 42%**. The average organisation scrapped **46%** of its AI proofs of concept before production. The survey has over 1,000 respondents (per Fortune).
- **Supports:** Chasm two
- **Status:** verified-secondary. The attribution to the "Voice of the Enterprise" survey is unconfirmed, so cite it as "S&P Global Market Intelligence".

### S11. IBM: Cost of a Data Breach 2025 (governance lag)
- **Author/org:** IBM, with research by the Ponemon Institute
- **Title:** press release "IBM Report: 13% of Organizations Reported Breaches of AI Models or Applications, 97% of Which Reported Lacking Proper AI Access Controls"; *Cost of a Data Breach Report 2025*
- **Date:** 30 Jul 2025. 600 breached organisations, breaches from Mar 2024 to Feb 2025 (3,470 interviews per VentureBeat)
- **URL:** https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls
- **Finding:** IBM says "AI adoption is far outpacing AI security and governance." **13%** reported breaches of AI models or apps, and of those, **97%** lacked proper AI access controls. **63%** of breached organisations had no AI governance policies or were still developing them (only 37% had policies to manage AI or detect shadow AI). **1 in 5** reported a breach involving shadow AI. High shadow-AI use added about **USD 670,000** to the average breach cost.
- **Supports:** Chasm two (governance lags AI speed)
- **Status:** verified-secondary. The 97% applies **only to the 13% subset**, so do not present it as "97% of companies". The sample is breached organisations, not all companies.

---

## Strongest stat lines for the public page

1. **Chasm one:** Google studied 180 teams and found psychological safety "was far and away the most important" of five team-effectiveness dynamics. (Google re:Work, Project Aristotle; S5)
2. **Chasm one:** Generative (Westrum) cultures are associated with 30% higher organizational performance. (DORA, *Accelerate State of DevOps Report 2023*; S3)
3. **Chasm two:** 88% of organisations use AI in at least one function, but only 39% report any enterprise-level EBIT impact. (McKinsey, *The state of AI in 2025*, Nov 2025; S7)
4. **Chasm two:** 74% of companies have yet to show tangible value from AI, and only 4% consistently generate significant value. (BCG, *Where's the Value in AI?*, Oct 2024; S8)
5. **Chasm two:** The share of companies abandoning most AI initiatives before production rose from 17% to 42% in a year. (S&P Global Market Intelligence, 2025; S10)
6. **Chasm two (governance):** 63% of breached organisations had no AI governance policy, and 97% of those with AI-related breaches lacked proper AI access controls. (IBM / Ponemon, *Cost of a Data Breach 2025*; S11)

Optional, with a caveat: MIT NANDA reports that "95% of organizations are getting zero return" on GenAI (S6). This line is widely quoted, but its method has been criticised, and the "95% of pilots fail" version is a paraphrase.
