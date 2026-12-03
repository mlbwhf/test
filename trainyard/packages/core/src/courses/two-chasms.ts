// The Two Chasms Framework on Trainyard: the sixteen workshops from twochasms.com, one lesson each,
// and the three Innovation Framework certifications (Innovation Creator, Innovation Facilitator,
// Innovation Leader), each run against a use case from the novel The Innovation Playground:
// Elevate Labs crossing the first chasm (control → trust) and Deltacore facing the second
// (metrics → signals).
//
// twochasms.com carries the method; Trainyard is the room the workshops run in. Every workshop is
// built from the class vocabulary (slide, stickies, zones, table, canvas, link), so a trainer
// opens one board per cohort and edits it like any other.
//
// © Mark Saymen. The Two Chasms Framework, the workshops and the cast are from The Innovation
// Playground and are used with the author's permission; not covered by this repository's
// Apache License 2.0. See NOTICE.md in this folder.

import type { Exercise, Lesson } from "../classes.js";

const YELLOW = "#fff6c2";
const GREEN = "#dcf3e4";
const BLUE = "#cfe3fb";
const PINK = "#fbd9d2";
const PURPLE = "#e6e0ff";

const SITE = "https://twochasms.com";

// ---- the workshops ----------------------------------------------------------------------------

/** Reflex is diagnosed, not workshopped: every cohort starts by finding its state. */
const FIND_YOUR_STATE: Exercise[] = [
  { kind: "slide", title: "Where is your team standing?", body: "Five states, two chasms: Reflex, Playground (chasm one, control → trust), Signal Sensing, Immune (chasm two, metrics → signals), Mutation. Answer the assessment as a team before the first workshop: it names the state you are operating in and the leap in front of you.", steps: ["Take the assessment together, one screen, about twelve minutes.", "Agree the state you are in, then the one beneath you that still pulls.", "Name the workshop that gets you across."], minutes: 15 },
  { kind: "link", title: "The Two Chasms assessment", body: "The free team assessment on twochasms.com: fifteen statements, three per state, and the Seven Stagnation Signals.", href: `${SITE}/assess/` },
  { kind: "zones", title: "Our state today", zones: ["Reflex", "Playground", "Signal Sensing", "Immune", "Mutation"], color: YELLOW },
  { kind: "stickies", title: "The leap in front of us", lanes: ["What we see", "What we keep explaining away", "The workshop we run first"], rows: 2, color: BLUE },
];

export const TWO_CHASMS_WORKSHOPS: (Lesson & { id: string; artifact: string })[] = [
  // Chasm one: the Playground.
  {
    id: "p1",
    title: "P1 Charter the Playground",
    artifact: "One-page charter",
    exercises: [
      { kind: "slide", title: "Charter the Playground", body: "Write the team's charter before the first experiment: what it protects, what it refuses, and how it will measure learning rather than output. In the book, Oliver gives the Task Force no deadlines and no rigid timelines; the charter is what keeps that freedom from turning into drift.", steps: ["Silently, write what the team must protect (time, people, questions).", "Then what the team refuses to do, even when asked.", "Agree two measures of learning, not delivery.", "Sign it: everyone's name on the page."], minutes: 45 },
      { kind: "canvas", title: "The Playground charter", sections: ["What we protect", "What we refuse", "How we measure learning", "Who sponsors us", "How we fail safely", "Signatures"], cols: 3, prompts: { "What we protect": "Time, attention, the right to ask a dumb question", "What we refuse": "Status theatre, solutions before problems", "How we measure learning": "Assumptions tested per week, not features shipped", "Who sponsors us": "The person who will defend this when it gets uncomfortable" } },
    ],
  },
  {
    id: "p2",
    title: "P2 Attention Audit",
    artifact: "The team's attention calendar",
    exercises: [
      { kind: "slide", title: "Attention Audit", body: "You have 147 notifications. Map where the team's attention actually goes in a normal week, then design boredom breaks and deep-work blocks the team will defend together. The book borrows the Jevons paradox: more efficient communication tools can mean more communication, not less.", steps: ["Each person lists last week's interruptions by source.", "Mark which ones produced a decision and which produced only motion.", "Design the week: two deep-work blocks, one boredom break, one notification-free hour per day.", "Agree how the team protects them."], minutes: 40 },
      { kind: "stickies", title: "Where attention went last week", lanes: ["Messages and chat", "Meetings", "Email", "Dashboards and alerts", "Self-interruptions"], rows: 2, color: PINK },
      { kind: "table", title: "The team's attention calendar", columns: ["", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], rows: [["Deep-work block", "", "", "", "", ""], ["Boredom break", "", "", "", "", ""], ["Notification-free hour", "", "", "", "", ""], ["Open door (interrupt me)", "", "", "", "", ""]] },
    ],
  },
  {
    id: "p3",
    title: "P3 The Candor Contract",
    artifact: "Signed contract",
    exercises: [
      { kind: "slide", title: "The Candor Contract", body: "Nods: seventeen. Objections: zero. A team that agrees quickly is not aligned; it is polite. Vulnerability first, then the feedback rules. Rachel Kane is the reason this workshop exists: handled well, the Firestarter is the team's edge.", steps: ["Round one: each person shares one thing they have held back in this team, and why.", "Round two: write the rules you need to say it in the room next time.", "Agree the signal anyone can use to call candor (a word, a card, a gesture).", "Sign the contract."], minutes: 50 },
      { kind: "stickies", title: "Round one: what I have held back", lanes: ["An objection I swallowed", "Feedback I softened", "A question I did not ask"], rows: 2, color: YELLOW },
      { kind: "table", title: "The Candor Contract", columns: ["Clause", "Our wording"], rows: [["We say it in the room, not after it", ""], ["We disagree with ideas, never with people", ""], ["Anyone can call candor with", ""], ["When someone does, we", ""], ["We review this contract every", ""], ["Signed by", ""]] },
    ],
  },
  {
    id: "p4",
    title: "P4 First Useful Moment",
    artifact: "Rebuilt demo script",
    exercises: [
      { kind: "slide", title: "First Useful Moment", body: "Demo day: zero applause. Redesign the product around the first moment of value a user feels, before any setup. In the book, the Athena beta loses the room until the team rebuilds the demo around one sentence a customer said back to them.", steps: ["Walk the current demo minute by minute; mark where a user feels nothing yet.", "Find the first moment that matters to the user, not to the team.", "Rebuild the script so it starts there.", "Test it on someone outside the team."], minutes: 60 },
      { kind: "table", title: "The current demo, minute by minute", columns: ["Minute", "What happens", "What the user feels", "Keep, cut or move"], rows: [], blankRows: 8 },
      { kind: "canvas", title: "The rebuilt demo script", sections: ["The first useful moment", "The sentence the user says back", "What we cut", "Setup we moved later", "What we test next"], cols: 3 },
    ],
  },
  {
    id: "p5",
    title: "P5 The Cultural Wall",
    artifact: "Wall map + team redesign",
    exercises: [
      { kind: "slide", title: "The Cultural Wall", body: "Map where resistance lives, then redesign the team's shape with Inverse Conway: design the team to produce the system you want. Destin Sandlin's backwards-brain bicycle is the warm-up: unlearning comes before learning.", steps: ["Map the wall: every place an idea goes to die (approvals, hand-offs, habits, incentives).", "Mark which are structural and which are cultural.", "Redesign the team shape for the system you want to build.", "Name the first brick you remove."], minutes: 60 },
      { kind: "zones", title: "Where resistance lives", zones: ["Approvals", "Hand-offs", "Habits", "Incentives", "Language"], color: PINK },
      { kind: "stickies", title: "Inverse Conway: the team we need", lanes: ["The system we want", "The team shape that produces it", "What changes on Monday"], rows: 2, color: GREEN },
    ],
  },
  {
    id: "p6",
    title: "P6 The Innovation Matrix",
    artifact: "The filled matrix and the sentence beneath it",
    exercises: [
      { kind: "slide", title: "The Innovation Matrix", body: "Half a day. Evidence first: everyone brings one real story. Populate the four-by-four, then leadership circles two cells and says no to fourteen. Rows are what can change (product, process, business model, customer experience); columns are the patterns of change (incremental, architectural, radical, disruptive). Disruptive is a market pattern, not a synonym for dramatic.", steps: ["Evidence rounds: each person presents one story (ten minutes each, timed).", "Place each story in the cell where it belongs; argue the placement, not the story.", "The sponsor circles two primary bets, names the operating-model change, and protects one long-horizon bet.", "Write the sentence beneath the grid."], minutes: 240 },
      { kind: "table", title: "The Innovation Matrix", columns: ["", "Incremental", "Architectural", "Radical", "Disruptive"], rows: [["Product", "", "", "", ""], ["Process", "", "", "", ""], ["Business model", "", "", "", ""], ["Customer experience", "", "", "", ""]] },
      { kind: "zones", title: "The choice", zones: ["Primary bet 1", "Primary bet 2", "The operating-model change", "Protected long-horizon bet", "Declined (and why)"], color: YELLOW },
      { kind: "table", title: "The sentence beneath the grid", columns: ["Part", "Our wording"], rows: [["Two cells", ""], ["One theme", ""], ["One operating-model change", ""], ["One protected long-horizon bet", ""]] },
    ],
  },
  {
    id: "p7",
    title: "P7 The Rebrand Test",
    artifact: "Explore-budget governance rule",
    exercises: [
      { kind: "slide", title: "The Rebrand Test", body: "\"The moment a company gives itself a new name is usually the moment it decides it has finished transforming.\" Stress-test any transformation that has declared itself complete, then write the rule that protects the explore budget with governance instead of goodwill.", steps: ["List the signs the organization believes it is done.", "Check each against evidence from the last two quarters.", "Write the explore-budget rule: how much, who decides, what cannot cut it."], minutes: 45 },
      { kind: "zones", title: "Declared finished, or still crossing?", zones: ["Evidence we are still crossing", "Evidence we stopped", "Comfort we mistake for progress"], color: PURPLE },
      { kind: "table", title: "The explore-budget governance rule", columns: ["Part", "Our rule"], rows: [["Share of capacity protected for exploration", ""], ["Who can change it", ""], ["What cannot cut it (not a bad quarter, not a reorg)", ""], ["How we review it", ""]] },
    ],
  },
  // Signal Sensing: the edges start to speak.
  {
    id: "s1",
    title: "S1 Signal Mapping",
    artifact: "Your own Exhibit 2.1",
    exercises: [
      { kind: "slide", title: "Signal Mapping", body: "Two hours. For each lagging metric on your dashboard, find the signal that moves first, run a Goodhart check (what happens when this becomes a target?), and name the person who listens for it.", steps: ["List the five metrics leadership reads first.", "For each, name the signal that would move weeks earlier.", "Goodhart check: how would people game it?", "Name a listener, not an owner."], minutes: 120 },
      { kind: "table", title: "Exhibit 2.1: lagging metrics and the signals that lead them", columns: ["Lagging metric", "The signal that moves first", "Goodhart check", "Listener"], rows: [], blankRows: 6 },
    ],
  },
  {
    id: "s2",
    title: "S2 Grown, Not Built",
    artifact: "Capability-layer map",
    exercises: [
      { kind: "slide", title: "Grown, Not Built", body: "A thing you grow cannot be governed like a thing you write. Map the five capability layers, where your AI sits in them, and where drift enters. Daniel Torres could defend every one of his decisions; the failure was never in any single one.", steps: ["Place each AI system you run on the layer it acts on.", "Mark where it learns from data you do not control.", "Mark where drift would show first, and who would notice."], minutes: 60 },
      { kind: "stickies", title: "The capability layers", lanes: ["Scaling iterative delivery", "Innovation on cadence", "AI-Native", "AI automation", "Mutation"], rows: 2, color: BLUE },
      { kind: "zones", title: "Where drift enters", zones: ["Data we do not control", "Feedback loops", "Model updates", "People working around it"], color: PINK },
    ],
  },
  {
    id: "s3",
    title: "S3 Observe, Don't Ask",
    artifact: "Observation plan",
    exercises: [
      { kind: "slide", title: "Observe, Don't Ask", body: "Behavioural telemetry for an AI system instead of interview questions: what people do with it says more than what they say about it.", steps: ["Pick one AI system in use.", "List the behaviours that show trust, workaround and abandonment.", "Decide how each is observed without surveillance."], minutes: 45 },
      { kind: "table", title: "Observation plan", columns: ["Behaviour", "What it tells us", "How we observe it", "Privacy check"], rows: [["People accept the suggestion as is", "", "", ""], ["People edit before using it", "", "", ""], ["People bypass it", "", "", ""], ["People stop opening it", "", "", ""]], blankRows: 2 },
    ],
  },
  {
    id: "s4",
    title: "S4 Sensemaking Cells",
    artifact: "Cell charter",
    exercises: [
      { kind: "slide", title: "Sensemaking Cells", body: "Stand up a cell close to the work: a few people who interpret weak signals before they reach a dashboard. Define cadence and escalation.", steps: ["Name the cell's members from the edges, not the centre.", "Agree the weekly cadence.", "Agree what escalates, to whom, and how fast."], minutes: 45 },
      { kind: "canvas", title: "Cell charter", sections: ["Members", "What we listen to", "Cadence", "Escalation threshold", "Who we escalate to", "How we close the loop"], cols: 3 },
    ],
  },
  {
    id: "s5",
    title: "S5 Governance Latency",
    artifact: "Latency baseline + stack checklist",
    exercises: [
      { kind: "slide", title: "Governance Latency", body: "Measure the delay between a signal and a decision, then audit the agent governance stack: identity for every agent, scoped permissions, an audit trail of every delegation. \"So now we're running governance by group chat?\" is the sound of a governance model meeting a world it was never designed for.", steps: ["Pick three recent signals; date when each was first seen and when it was decided.", "Audit each AI agent against the stack.", "Name the single delay worth removing first."], minutes: 60 },
      { kind: "table", title: "Signal-to-decision latency", columns: ["Signal", "First seen", "Decided", "Days", "Where it waited"], rows: [], blankRows: 4 },
      { kind: "table", title: "Agent governance stack", columns: ["Agent", "Has its own identity", "Permissions scoped", "Delegations logged", "Human who decides"], rows: [], blankRows: 4 },
    ],
  },
  {
    id: "s6",
    title: "S6 IMMUNE / SignalNet",
    artifact: "Live SignalNet + the rings",
    exercises: [
      { kind: "slide", title: "IMMUNE / SignalNet", body: "Ninety minutes, eight to twenty people from across the three rings. You are not reporting problems; you are reporting patterns you have not seen before. A metric breach is not a signal: the dashboard already has it.", steps: ["Draw the rings, from outside in: suppliers, internal systems, people (10 min).", "Silent logging: at least three cards each, no discussion (20 min).", "Cluster without interpreting; name clusters neutrally (20 min).", "Rank by unfamiliarity, not severity (15 min).", "Assign a listener to each of the top three clusters (15 min).", "Set the one escalation threshold (10 min)."], minutes: 90 },
      { kind: "zones", title: "The rings", zones: ["Suppliers", "Internal systems", "People"], color: PURPLE },
      { kind: "table", title: "The signal card", columns: ["Field", "Write"], rows: [["Ring", "Suppliers / internal systems / people"], ["What I noticed", "One sentence. Concrete."], ["Why it is unfamiliar", "What I expected instead"], ["When", "Date, or started around…"], ["Gut reading", "Odd / too smooth / faster / quieter / new"], ["Name", "Optional. Anonymous cards count equally."]] },
      { kind: "table", title: "Listeners and the threshold", columns: ["Cluster", "Listener", "Report back on", "Escalate when"], rows: [], blankRows: 3 },
    ],
  },
  {
    id: "s7",
    title: "S7 The Blind-Spot Register",
    artifact: "The register",
    exercises: [
      { kind: "slide", title: "The Blind-Spot Register", body: "\"What has the model made us stop seeing?\" Keep the register, and the rule that every version names what the last one got wrong. Athena detects. Humans decide. Governance records.", steps: ["List what the team stopped checking since the system arrived.", "For each, name what would show it was wrong.", "Write the rule for the next version."], minutes: 45 },
      { kind: "table", title: "The Blind-Spot Register", columns: ["What we stopped seeing", "Since when", "What would tell us", "Who checks", "Corrected in version"], rows: [], blankRows: 6 },
    ],
  },
  // Mutation: landed, never finished.
  {
    id: "m1",
    title: "M1 The Living Playbook",
    artifact: "Version zero of the playbook, with its correction clause",
    exercises: [
      { kind: "slide", title: "The Living Playbook", body: "Write the \"what we got wrong\" rule into the operating model, so the organization adapts on its own instead of waiting for the next transformation.", steps: ["List the three things the last version got wrong.", "Write version zero of the playbook.", "Write its correction clause: when and how it changes itself."], minutes: 60 },
      { kind: "stickies", title: "What the last version got wrong", lanes: ["We believed", "We learned", "We now do"], rows: 3, color: GREEN },
      { kind: "canvas", title: "Version zero", sections: ["Principles", "Cadence", "Decision rights", "Signals we act on", "Correction clause"], cols: 3 },
    ],
  },
  {
    id: "m2",
    title: "M2 Mutation Readiness, facilitated",
    artifact: "The readiness scorecard and the one lever to pull next",
    exercises: [
      { kind: "slide", title: "Mutation Readiness, facilitated", body: "Run the Mutation Readiness Index with a leadership team and score it against the Six Vitality Signals. End with one lever, not a list.", steps: ["Each leader answers the index alone.", "Compare scores; discuss the widest gaps first.", "Choose the one lever to pull next quarter."], minutes: 90 },
      { kind: "link", title: "The Mutation Readiness assessment", body: "Eighteen questions across six dimensions: signal sensitivity, structural flexibility, AI talent flywheel, ambidextrous capital, ethical guardrails and narrative coherence.", href: "https://agile-agilist.com/assessments/mutation-readiness/" },
      { kind: "table", title: "Readiness scorecard", columns: ["Dimension", "Our score", "Widest gap", "Evidence"], rows: [["Signal sensitivity", "", "", ""], ["Structural flexibility", "", "", ""], ["AI talent flywheel", "", "", ""], ["Ambidextrous capital", "", "", ""], ["Ethical guardrails", "", "", ""], ["Narrative coherence", "", "", ""]] },
      { kind: "zones", title: "The one lever to pull next", zones: ["The lever", "Why this one", "How we will know"], color: YELLOW },
    ],
  },
];

const ws = (id: string) => TWO_CHASMS_WORKSHOPS.find((w) => w.id === id)!;

// ---- the use cases ----------------------------------------------------------------------------

/** Act One: Elevate Labs, three quarters of declining revenue, a Task Force with no deadlines. */
const ELEVATE_LABS: Exercise = {
  kind: "slide",
  title: "Use case: Elevate Labs",
  body: "Elevate Labs was once a thriving tech company. Three consecutive quarters of declining revenue; competitors pulling ahead; a board growing impatient. Oliver Reid (CEO) hand-picks a Task Force of five: Max Chen (project manager, who resisted the first Agile transformation), Rachel Kane (head of marketing, the Firestarter), Daniel Torres (data analyst), Maya Brooks (UX designer). No deadlines, no rigid timelines: build something better, even if it means failing. Their product is Athena. Every exercise in this class runs on this case first, then on yours.",
  steps: ["Read the case together (five minutes).", "Each table takes one character's view for the day.", "Keep a parking lot of what is true in your own organization."],
  minutes: 10,
};

/** Act Two: Deltacore, a green dashboard and a competitor called Helix. */
const DELTACORE: Exercise = {
  kind: "slide",
  title: "Use case: Deltacore",
  body: "Deltacore's executive team spends thirty-seven minutes debating whether a dip in retention is meaningful. Terry (CEO): \"We stay the course. There's no need to panic.\" Lauren Shaw, Chief Transformation Officer, on her first day: \"Helix doesn't wait for dashboards. They listen to signals.\" She builds SignalNet; Terry calls it governance by group chat. Athena detects; humans decide; governance records. Every exercise in this class runs on this case first, then on your own leadership team.",
  steps: ["Read the case together (five minutes).", "Decide who in the room plays Terry and who plays Lauren.", "Keep a parking lot of what is true in your own leadership team."],
  minutes: 10,
};

const PEOPLE: Exercise = {
  kind: "link",
  title: "Meet the cast",
  body: "Every character has a persona page: who they are in the book, what is behind the character, the leader question they carry and the workshop that helps.",
  href: `${SITE}/cast/`,
};

// ---- the certifications ----------------------------------------------------------------------

/** Innovation Creator: two days, no prerequisite. Run the framework with your own team. */
export const INNOVATION_CREATOR_LESSONS: Lesson[] = [
  { title: "The use case and the cast", exercises: [ELEVATE_LABS, PEOPLE, { kind: "stickies", title: "Which of them is your team missing?", lanes: ["The sponsor who chooses", "The signal reader", "The firestarter", "The operating-model engineer"], rows: 2, color: YELLOW }] },
  { title: "Read the assessment", exercises: FIND_YOUR_STATE },
  { title: "Charter the Playground (P1)", exercises: ws("p1").exercises },
  { title: "The Innovation Matrix (P6), flagship", exercises: [{ kind: "slide", title: "Elevate Labs' stories", body: "Use the stories from the book as the evidence round on day one: the iPad before the iPhone (timing), CRISPR and the dire wolf (radical, contested), Netflix making its own content, Palm Jumeirah and the Boeing 787 (architectural), Toyota's hybrids and BMW's digital twins (incremental and process), Xerox, Adobe and Spotify (business model). Oliver circled Customer experience / Disruptive and Customer experience / Architectural, named Process / Architectural as the operating model, and protected Product / Radical.", minutes: 20 }, ...ws("p6").exercises] },
  { title: "Three artifacts the team keeps", exercises: [{ kind: "table", title: "What we take home", columns: ["Artifact", "Owner", "First use"], rows: [["Our Playground charter", "", ""], ["Our filled Innovation Matrix and its sentence", "", ""], ["Our first experiment, with its learning measure", "", ""]] }, { kind: "stickies", title: "The next thirty days", lanes: ["Week 1", "Week 2", "Weeks 3 and 4"], rows: 2, color: GREEN }] },
];

/** Innovation Facilitator: three days. All seven Crossing-one workshops, the assessment end to end, a 30-60-90 plan. */
export const INNOVATION_FACILITATOR_LESSONS: Lesson[] = [
  { title: "The use case and the cast", exercises: [ELEVATE_LABS, PEOPLE, { kind: "slide", title: "How you will practise", body: "You facilitate every workshop once, with the class as the Task Force. A second participant observes and gives feedback with the Candor Contract you write on day one.", minutes: 10 }] },
  { title: "Administer the assessment end to end", exercises: [...FIND_YOUR_STATE, { kind: "table", title: "Running it in your organization", columns: ["Step", "Who", "When"], rows: [["Choose the teams", "", ""], ["Run the assessment session", "", ""], ["Read the results with the team", "", ""], ["Pick the first workshop", "", ""]] }] },
  ...["p1", "p2", "p3", "p4", "p5", "p6", "p7"].map((id) => ({ title: ws(id).title, exercises: ws(id).exercises })),
  { title: "Your 30-60-90 day plan", exercises: [{ kind: "table", title: "30-60-90", columns: ["", "First 30 days", "By day 60", "By day 90"], rows: [["Workshops we run", "", "", ""], ["Teams involved", "", "", ""], ["Re-assessment", "", "", ""], ["Sponsor check-ins", "", "", ""]] }, { kind: "zones", title: "Risks to the plan", zones: ["People", "Time", "Sponsorship", "Measurement"], color: PINK }] },
];

/** Innovation Leader: one executive day. Governance instead of goodwill. */
export const INNOVATION_LEADER_LESSONS: Lesson[] = [
  { title: "The use case: Deltacore and Elevate Labs", exercises: [DELTACORE, ELEVATE_LABS, PEOPLE] },
  { title: "Where your leadership team stands", exercises: [{ kind: "zones", title: "Our state today", zones: ["Reflex", "Playground", "Signal Sensing", "Immune", "Mutation"], color: YELLOW }, { kind: "stickies", title: "Five questions every leader must ask", lanes: ["01 The cost of waiting", "02 The human factor", "03 Identifying anchors", "04 Bridging the chasm", "05 Defining the edge"], rows: 2, color: BLUE, hint: "Questions adapted from AI-Native training, © Scaled Agile, Inc." }] },
  { title: "Protect the explore budget (P7)", exercises: ws("p7").exercises },
  { title: "The two-out-of-sixteen choice (P6)", exercises: [ws("p6").exercises[1]!, ws("p6").exercises[2]!, ws("p6").exercises[3]!] },
  { title: "Governance latency (S5)", exercises: ws("s5").exercises },
  { title: "The leader's commitments", exercises: [{ kind: "table", title: "What I will do differently", columns: ["Commitment", "Starting", "Who will hold me to it"], rows: [], blankRows: 3 }] },
];

/** All sixteen workshops as one board, one lesson each, after finding the team's state. */
export const TWO_CHASMS_LESSONS: Lesson[] = [{ title: "Reflex: find your state", exercises: FIND_YOUR_STATE }, ...TWO_CHASMS_WORKSHOPS.map((w) => ({ title: w.title, exercises: w.exercises }))];
