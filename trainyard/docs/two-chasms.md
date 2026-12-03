# Two Chasms Framework on Trainyard

_Started 2026-12-03. Status: in progress (class boards built; purpose-built boards to follow)._

**What it is.** The Two Chasms Framework (Mark Saymen, *The Innovation Playground*) has fourteen workshops (P1–P7, S1–S7; M1–M2 are the Mutation add-ons) and three
certifications. twochasms.com carries the method and the content; **Trainyard is the only place the workshops run.**
Registration and payment for the certifications stay on agile-agilist.com.

**Where the code is.**
- `packages/core/src/courses/two-chasms.ts`: the workshops (`TWO_CHASMS_WORKSHOPS`, ids `p1`–`p7`, `s1`–`s7`, `m1`, `m2`)
  and the lesson lists for the four classes. Content is © Mark Saymen (see `courses/NOTICE.md`).
- `packages/core/src/classes.ts`: four `ClassSpec`s, ids `two-chasms`, `innovation-creator`, `innovation-facilitator`,
  `innovation-leader`. Public pages at `/classes/<id>`.

**Use cases (keep them consistent with the book and twochasms.com/cast).**
- Elevate Labs (Act One, chasm one, control → trust): Oliver Reid (CEO, the sponsor who chooses), Max Chen (project
  manager, operating-model engineer), Rachel Kane (head of marketing, the Firestarter), Daniel Torres (data analyst),
  Maya Brooks (UX designer, the signal reader). Their product is Athena.
- Deltacore (Act Two, chasm two, metrics → signals): Terry (CEO, the incumbent), Lauren Shaw (Chief Transformation
  Officer), Athena (no face, no voice; speaks in text). Former names Layla Sharif and Rhea Kapoor are retired.

**Links that point here (do not break).** twochasms.com workshop buttons go to Trainyard; until per-workshop deep links
exist after release they should point at `/classes/two-chasms`. If you add deep links, keep the workshop ids above.

**Next.** Purpose-built Class Studio boards for the flagship workshops (P6 Innovation Matrix with circling two of
sixteen cells, S6 SignalNet rings with silent logging and dot-voting), reusing the LPM pattern (`board: "<kind>"`,
`config.step`), and the innovation badges in `apps/web/public/courses/`.
