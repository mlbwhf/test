// AI-Empowered SAFe Scrum Master (SSM) 26.7, "Coaching Agile Teams with SAFe and AI", lesson by
// lesson: every exercise of the course's Remote Classroom and Remote Group document templates,
// with their questions and guidance (the template's wording), worked on the class board.
// Lesson 3 reuses the PI Planning simulation of the class's own planning room (capacity, the PI
// planning board, Coach Sync, draft plan review, business value, ROAM), as in Leading SAFe;
// lesson 5 reuses the RTE class's problem-solving workshop board. The course videos sit beside the
// exercises they belong to, not as slides of their own.
//
// © Scaled Agile, Inc. Used under the Scaled Agile partner agreement; not covered by this
// repository's Apache License 2.0. See NOTICE.md in this folder.

import type { ActivitySpec } from "../activities.js";
import { lpmActivity } from "./lpm.js";

/** Every exercise has a board of its own; its frame only needs room for it on the canvas. */
const BOARD = { width: 1200, height: 600 };
const D = "/courses/ssm";
const TEMPLATE = { title: "AI prompting template (spreadsheet)", url: `${D}/ai-prompting-template.xlsx` };
const video = (title: string, id: string) => ({ title: `Video: ${title}`, url: `https://share.vidyard.com/watch/${id}` });
const trainer = (text: string) => ({ title: "Trainer note", text, instructorOnly: true });
const slide = (t: string) => ({ title: "Slide", text: t, instructorOnly: true });
const SHARE = "Be prepared to share with the class.";
/** Numbers the steps, as the exercise bar pages through them. */
const steps = (s: string[]) => s.map((t, i) => `Step ${i + 1}: ${t}`).join("\n");
const AI_PLANNING = ["Summarizing planning inputs and outputs", "Surfacing risks, dependencies, and timing conflicts", "Capturing decisions and action items in real time"];

/** Worked in the Welcome area, as the class opens. */
const welcome: ActivitySpec[] = [
  {
    title: "Scrum Master role experience",
    kind: "Discussion",
    prepare: 5,
    steps: steps([
      "Working in a group, introduce yourself and share the following details:\n- Your experience working in an Agile environment\n- Your experience working outside of an Agile environment\n- Any Scrum Master role experience\n- Any coaching experience",
      "Identify the most important thing you want to learn from this course and share it with your group.",
    ]),
    side: [slide("Group template slide 2")],
    board: "po-intro",
    config: {
      axes: [["agile", "Working in an Agile environment", "Agile"], ["sm", "Scrum Master role", "SM"], ["other", "Working outside of an Agile environment", "Non-Agile"], ["coach", "Coaching", "Coach"]],
      shapes: { agile: "Agile native", sm: "Team servant", other: "Seasoned traveller", coach: "Natural coach" },
    },
    ...BOARD,
  },
];

const lesson1: ActivitySpec[] = [
  {
    title: "Adopting Agile principles and practices",
    kind: "Discussion",
    prepare: 10,
    steps: steps(["As a class, discuss adopting and applying the Agile principles and practices.", "Capture each discussion point for the class."]),
    side: [video("Welcome to the AI Age", "RiwC9z9oSF9whCXYeEnG43"), slide("Classroom template slide 8"), trainer("As the trainer, capture each discussion point for the class.")],
    board: "po-ai",
    config: {
      classWide: true,
      prompt: "Discuss the following: adopting and applying the Agile values, principles, and practices in your organization.",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "What stands out for the class",
      look: "dial",
      dial: { label: "How well do the Agile values and principles align with the culture in your organization?", low: "Not at all", high: "Fully" },
      lenses: [
        ["Alignment", "Do the Agile values and principles align with the culture in your organization?"],
        ["Contradictions", "Are there any contradictions?"],
        ["Stands out", "Which principle or practice stands out to you?"],
        ["Biggest challenge", "What are some of the biggest areas where Agile challenges traditional development?"],
      ],
    },
    ...BOARD,
  },
  {
    title: "Agile team roles and responsibilities",
    kind: "Activity",
    prepare: 10,
    share: 5,
    steps: steps(["In your group, review each of the responsibilities.", "Drag each responsibility onto the Venn diagram to indicate who has or shares that responsibility.", SHARE]),
    side: [
      { title: "Roles and Responsibilities cards (PDF)", url: `${D}/roles-and-responsibilities-cards.pdf` },
      slide("Group template slide 3"),
      { title: "Agile Teams solutions key (PDF)", url: `${D}/agile-teams-solutions-key.pdf`, instructorOnly: true },
      trainer("This activity doesn’t have a single correct answer: there is room for ambiguity and customization based on how each organization operates. Use “Compare with the key” to debrief and identify where learners need more reinforcement for how Agile Teams work together to deliver value."),
    ],
    board: "ssm-venn",
    config: {},
    ...BOARD,
  },
  {
    title: "AI and the Scrum Master role",
    kind: "Discussion",
    prepare: 7,
    share: 3,
    steps: steps(["In your group, discuss and answer the questions.", SHARE]),
    side: [slide("Group template slide 4")],
    board: "po-ai",
    config: {
      prompt: "How might AI change the work of a Scrum Master across facilitating PI Planning, supporting iterations, improving flow, building a high-performing team, and improving ART performance?",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "Step 2 · What we share with the class",
      look: "spectrum",
      examples: ["Facilitating PI Planning", "Supporting iterations", "Improving flow", "Building a high-performing team", "Improving ART performance"],
      lenses: [
        ["PI Planning", "How might AI help you prepare for and facilitate PI Planning?"],
        ["Spot it earlier", "How might AI help you spot impediments and flow issues earlier?"],
        ["Escalations", "How might AI change what you escalate to the RTE or raise at Coach Sync?"],
        ["Reinvest your time", "If AI takes on more routine coordination and reporting, where would you reinvest your time as a coach?"],
      ],
    },
    ...BOARD,
  },
];

const lesson2: ActivitySpec[] = [
  {
    title: "Working on a high-performing team",
    kind: "Discussion",
    prepare: 10,
    steps: steps(["As a class, discuss your experiences working on a high-performing team.", "Capture each discussion point for the class."]),
    side: [video("SAFe Scrum Stories: Sam Ervin", "PPmCuABJZZW8aEZyyosDWV"), slide("Classroom template slide 9"), trainer("As the trainer, capture each discussion point for the class.")],
    board: "po-ai",
    config: {
      classWide: true,
      prompt: "Have you ever been on a high-performing team?",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "What made the difference",
      look: "dial",
      dial: { label: "How high-performing was the best team you have been on?", low: "Just a group", high: "Truly high-performing" },
      lenses: [
        ["Behaviors and practices", "What specific behaviors or practices made that team high-performing?"],
        ["Challenges and conflict", "How did the team handle challenges or conflict?"],
        ["Leadership and communication", "What role did leadership, collaboration, or communication play?"],
        ["How it felt", "What was it like to be part of that team, and how did it affect your motivation or outcomes?"],
      ],
    },
    ...BOARD,
  },
  {
    title: "The role of the Scrum Master in SAFe",
    kind: "Discussion",
    prepare: 10,
    share: 5,
    steps: steps([
      "Select one key responsibility of the Scrum Master.",
      "Brainstorm concrete activities and practices a skilled Scrum Master would use to fulfill that responsibility. Think about day-to-day actions, facilitation techniques, and coaching approaches.",
      "Capture your main ideas.",
      "Create a concise, engaging two-minute overview. Highlight how these practices help the team, the ART, and the organization achieve better outcomes.",
      SHARE,
    ]),
    side: [video("Quick Tips: Conflict Resolution", "UnwGoMKMXn58YawytuCDtS"), slide("Group template slide 5")],
    board: "ssm-role",
    config: {},
    ...BOARD,
  },
];

const lesson3: ActivitySpec[] = [
  {
    title: "Relative size estimating",
    kind: "Activity",
    prepare: 7,
    share: 3,
    steps: steps([
      "Choose one animal that is the smallest; use that as your “1”.",
      "Each team member decides on the same animal on the board and estimates the size relative to their “1”. For example, if chicken was the “1”, how many chickens would equal the size of the next animal?",
      "When the group facilitator says “go,” choose your estimation and move that number on top of the animal.",
      "Estimate the remaining animals using remaining values: 2, 3, 5, 8, 13, 20, 40, 100.",
    ]),
    side: [{ title: "Estimating Poker cards (PDF)", url: `${D}/estimating-poker-cards.pdf` }, slide("Group template slide 6"), trainer("Purpose: to practice how to estimate the size of stories by playing Estimating Poker to relatively estimate the mass of a set of animals.")],
    board: "rse",
    config: { prompt: "Which animal is the smallest, and how many of it would equal each of the others?" },
    ...BOARD,
  },
  {
    title: "Calculate your initial capacity",
    kind: "Simulation",
    prepare: 10,
    steps:
      "Step 1: For every full-time Agile Team member contributing to solution development, give the team eight points. Adjust for part-time members.\nStep 2: Subtract one point for every team member vacation day and holiday.\nStep 3: Assign one point to a story that would take about a half day to develop and a half day to test and validate.\nStep 4: Estimate every other story relative to that one.",
    side: [video("SAFe at Travelport: The Power of PI Planning", "JsZpQBbYmF1BUvvRrk8RKM"), trainer("Same planning room as the PI Planning simulation in Leading SAFe. Example: a seven-person team (3 developers, 2 testers, PO, SM). Exclude the SM/Team Coach, PO and vacation time: 5 x 8 = 40 points per iteration.")],
    board: "cap",
    ...BOARD,
  },
  {
    title: "PI planning board",
    kind: "Simulation",
    prepare: 50,
    steps:
      "Step 1: Calculate and enter the capacity for each iteration (two weeks per iteration). The first iteration starts Monday. Use your real availability.\nStep 2: Estimate the stories using story points.\nStep 3: Load the stories into the iterations.\nStep 4: Write the PI objectives using clear statements.\nStep 5: Identify the uncommitted objectives.\nStep 6: Identify any ART PI risks and dependencies.\nStep 7: As the Scrum Master, facilitate your team’s breakout: keep the timebox, make capacity and load visible, and help the team surface risks and dependencies early.",
    side: [trainer("Pick the simulation for the class. Each team is assigned one or two features from it. Teams plan a short PI with two iterations. Each team chooses its Scrum Master for the simulation.")],
    board: "pib",
    config: { shared: "pi-planning" },
    ...BOARD,
  },
  {
    title: "Coach Sync",
    kind: "Activity",
    prepare: 5,
    steps:
      "Step 1: The teams observe the Coach Sync, conducted by the RTE.\nStep 2: Choose a Scrum Master/Team Coach to provide the team’s current status and address the questions from the RTE.\nStep 3: The RTE holds a meet-after following the sync (limited to one or two topics for the simulation).",
    side: [trainer("Tap a cell to cycle Yes, Partly, No for each team. In this class every team’s Scrum Master speaks for the team.")],
    board: "pcs",
    config: { shared: "pi-planning" },
    ...BOARD,
  },
  {
    title: "Draft plan review",
    kind: "Activity",
    prepare: 7,
    steps:
      "Step 1: The teams present summaries of their first two iterations and one or more draft PI objectives.\nStep 2: Include capacity and load for each iteration, draft PI objectives, and ART PI risks and impediments.",
    side: [trainer("Each team’s summary is filled from its own board. Use Next to hand over to the following team.")],
    board: "ppr",
    config: { shared: "pi-planning" },
    ...BOARD,
  },
  {
    title: "Setting business value",
    kind: "Activity",
    prepare: 7,
    steps:
      "Step 1: Bring one team’s draft plans to the Business Owners.\nStep 2: The Business Owners set value on a scale of 1–10 for each identified objective.\nStep 3: Observe the discussion that would take place, illustrating the larger purposes and thought processes around assigning business value.",
    side: [trainer("Drag objectives between committed and uncommitted. Uncommitted objectives still carry a business value.")],
    board: "pbv",
    config: { shared: "pi-planning" },
    ...BOARD,
  },
  {
    title: "Manage ART PI risks",
    kind: "Activity",
    prepare: 7,
    steps:
      "Step 1: Pick one to two risk examples.\nStep 2: Read them in front of all teams and stakeholders.\nStep 3: Ask if anyone can own, help mitigate, or resolve the risks. Otherwise, accept the risk as-is.\nStep 4: Put each risk into a corresponding quadrant of the ROAM sheet for the ART.",
    side: [trainer("Resolved: addressed, no longer a concern. Owned: someone has taken responsibility. Accepted: nothing more can be done; if the risk occurs, the release may be compromised. Mitigated: the team has plans to adjust as necessary.")],
    board: "prm",
    config: { shared: "pi-planning" },
    ...BOARD,
  },
  {
    title: "AI-empowered PI Planning",
    kind: "Discussion",
    prepare: 10,
    steps: steps(["As a class, discuss the challenges you encountered during PI Planning in the simulation.", "Discuss how you might resolve them and help your team using AI."]),
    side: [slide("Classroom template slide 10"), trainer("As the trainer, capture each discussion point for the class.")],
    board: "po-ai",
    config: {
      classWide: true,
      prompt: "Discuss the challenges you encountered during the PI Planning simulation, and how you might resolve them and help your team using AI.",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "What we would try next PI",
      look: "spectrum",
      examples: AI_PLANNING,
      lenses: [
        ["Hardest part", "Where did planning feel the most challenging or most time-consuming during the simulation?"],
        ["Where AI helps", "How could AI reduce effort, improve clarity, or surface risks earlier?"],
        ["The Scrum Master", "How can you, as the Scrum Master, help solve these challenges? What should always remain a human responsibility?"],
        ["Try next PI", "What’s one AI-enabled improvement you’d consider trying next PI?"],
      ],
    },
    ...BOARD,
  },
];

const lesson4: ActivitySpec[] = [
  {
    title: "Iteration Planning",
    kind: "Activity",
    prepare: 20,
    share: 5,
    steps: steps(["Select a Scrum Master for your team.", "Review the team backlog items.", "As a team, plan how you will execute an iteration.", "As a Scrum Master, facilitate the Iteration Planning event for the team.", "Outline your Iteration plan."]),
    side: [
      video("How to run an effective Iteration Planning meeting", "hTpJvcjr7ZVx49gjR8W9VB"),
      slide("Group template slide 7"),
      { title: "Acceptance Criteria for Product Owners Only (PDF)", url: `${D}/acceptance-criteria-po-only.pdf`, instructorOnly: true },
      trainer("Give the acceptance criteria only to the person playing the Product Owner. On the board, the PO opens them on their own screen with “I’m the Product Owner”; the team has to ask."),
    ],
    board: "ssm-iter",
    config: {},
    ...BOARD,
  },
  {
    title: "Over-promise and under-deliver",
    kind: "Discussion",
    prepare: 7,
    steps: steps(["As a class, discuss the scenario.", "Discuss what went wrong and how the Scrum Master could have helped prevent this."]),
    side: [slide("Classroom template slide 11"), trainer("As the trainer, capture each discussion point for the class.")],
    board: "po-ai",
    config: {
      classWide: true,
      prompt: "Team Codebusters skipped a full iteration Planning and quickly pulled stories from the backlog. Mid-iteration, they realized they couldn’t finish everything, leading to missed objectives and frustration.",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "What the Scrum Master does next time",
      look: "venn",
      verdictLabel: "Could the Scrum Master have prevented this?",
      verdicts: ["Yes", "Partly", "No"],
      lenses: [
        ["What went wrong", "What went wrong with Team Codebusters?"],
        ["Prevent it", "How could the Scrum Master have helped prevent this?"],
      ],
    },
    ...BOARD,
  },
  {
    title: "WIP improvement opportunities",
    kind: "Activity",
    prepare: 7,
    share: 3,
    steps: steps(["You’re a developer. You just finished story 16.", "What would you do if there is no WIP constraint? Move the stories as you would.", "What would you do if a six-story WIP constraint is in place? Move the stories as you would.", "As a class, discuss how you would respond to each constraint."]),
    side: [slide("Classroom template slide 12"), trainer("The six-story limit is on Integrating & Testing, which already holds six stories: story 16 cannot move on until something leaves it. Without a limit, the developer usually pulls a new story from Ready and total WIP grows.")],
    board: "ssm-wip",
    config: { classWide: true },
    ...BOARD,
  },
  {
    title: "Backlog Refinement",
    kind: "Discussion",
    prepare: 10,
    steps: steps(["As a class, discuss the split in responsibility for Backlog Refinement between the Product Owner and the Scrum Master.", "Discuss the role of Scrum Masters in facilitating Backlog Refinement."]),
    side: [video("How to Run an Effective Team Sync", "fgomfWmv4wr1LmWdSywUY4"), video("How to Run an Effective Backlog Refinement", "tAbQ5rWUskj9FNHJ2dz4Ud"), slide("Classroom template slide 13"), trainer("As the trainer, capture each discussion point for the class.")],
    board: "po-ai",
    config: {
      classWide: true,
      prompt: "Discuss the split in responsibility for Backlog Refinement between the Product Owner and the Scrum Master.",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "How we would facilitate it",
      look: "spectrum",
      lenses: [
        ["Help facilitate", "How can you, as the Scrum Master, help facilitate this process?"],
        ["Too much refining", "A common problem is that the Agile Teams spend too much time refining stories. How would you facilitate finding a solution to this problem?"],
        ["No acceptance criteria", "What should the Scrum Master do if a story does not have acceptance criteria?"],
      ],
    },
    ...BOARD,
  },
  lpmActivity(
    {
      id: "ssm-calmr",
      title: "Activity: Supporting DevOps",
      kind: "tbl",
      type: "Activity",
      p: 10,
      s: 5,
      page: "Classroom template slide 14",
      steps: ["In groups, discuss the CALMR approach and how it impacts team practices.", "For each element: what team practice or practices does it influence?", "As a Scrum Master, how would you support each element?", "What are some of the tools and techniques you can use to support the team applying that element?", SHARE],
      note: "",
      banner: "SAFe DevOps · CALMR",
      tbl: { cols: ["CALMR", "Team practice", "How would you support this practice?", "What are tools and techniques you can use?"], rows: ["Culture", "Automation", "Lean Flow", "Measurement", "Recovery"], w: "minmax(120px,.6fr) 1fr 1fr 1fr" },
    },
    "ssm",
  ),
  {
    title: "Using AI to interpret flow data",
    kind: "Discussion",
    prepare: 10,
    share: 5,
    steps: steps(["With your team, brainstorm ways AI could help you interpret flow metrics and surface insights that support better decision-making.", "Discuss and answer each question.", "Capture ideas, questions or significant takeaways."]),
    side: [slide("Group template slide 8")],
    board: "po-ai",
    config: {
      prompt: "With your team, brainstorm ways AI could help you interpret flow metrics and surface insights that support better decision-making.",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "Step 3 · Ideas, questions and takeaways",
      look: "dial",
      dial: { label: "How ready is your team’s flow data for AI to interpret?", low: "Not at all", high: "Ready now" },
      lenses: [
        ["Tools we have", "What tools or systems already visualize or track your work (e.g., Kanban boards, dashboards, reports)?"],
        ["Easiest metric", "Which flow metric would be easiest to interpret first using AI, and why?"],
        ["Where the data is", "Which existing workflows or events generate flow data that AI could help analyze?"],
        ["Accurate data", "What steps would you need to take to ensure AI is working with accurate, meaningful data?"],
      ],
    },
    ...BOARD,
  },
  {
    title: "AI-assisted retrospective insights",
    kind: "Activity",
    prepare: 10,
    share: 5,
    steps: steps([
      "In your group, write a prompt that analyzes your team’s last three retrospectives with the AI prompting template: Goal, Role, Task, Context, and Details.",
      "Open an LLM of your choice and paste the prompt with your (anonymized) retrospective notes.",
      "Evaluate the response: which themes ring true, which need the team’s own voice? Refine the prompt and compare the results.",
      SHARE,
    ]),
    side: [TEMPLATE, video("How to Run an Effective Iteration Retrospective", "7F2SC8FyH2hWqjnrRFqHZY"), video("How to Run an Effective SAFe Iteration Review", "7YGZjhD1y6UbV9LiUcCuYg"), trainer("Built on the Retrospective Example tab of the course’s AI prompting template. Remind the groups to leave names and anything confidential out of what they paste.")],
    board: "po-msg",
    config: {
      avatar: "SM",
      from: "Your team’s last three retrospectives",
      scenario: "My Agile team (8 people) just completed Iteration 5. The last few retrospectives have surfaced recurring comments about overcommitment, unclear story acceptance criteria, and dependency delays. I want to identify recurring themes, blockers, and opportunities for improvement, and bring actionable insights to the next retrospective.",
      tabs: ["Step 1 · First prompt", "Step 3 · Refine and compare"],
      missingPh: "Too generic, judgmental tone, no metric to track, misses what is working…",
    },
    ...BOARD,
  },
  {
    title: "Draft your team’s AI boundaries",
    kind: "Discussion",
    prepare: 7,
    share: 3,
    steps: steps(["In your group, discuss scenarios on a team where AI could be used with human review, and where it should not be used.", SHARE]),
    side: [slide("Group template slide 9")],
    board: "po-ai",
    config: {
      prompt: "Where on your team could AI be used with human review, and where should it not be used?",
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "Our team’s AI boundaries",
      look: "spectrum",
      lenses: [
        ["Helpful, with human review", "AI is helpful here but needs human review"],
        ["Not here", "AI should not be used here"],
      ],
    },
    ...BOARD,
  },
];

const lesson5: ActivitySpec[] = [
  {
    title: "Problem-solving workshop",
    kind: "Activity",
    prepare: 30,
    share: 5,
    steps:
      "Step 1: Agree on the problem to solve: what, where, when, and the impact.\nStep 2: Root cause analysis: brainstorm potential causes on the fishbone, then use the ‘Five Whys’ to get to a potential root cause.\nStep 3: Identify the biggest root cause with a dot vote and Pareto analysis.\nStep 4: Restate the new problem for the biggest root cause.\nStep 5: Brainstorm solutions and identify the improvement backlog items.\nStep 6: Be prepared to share with the class.",
    side: [video("Inspect & Adapt: Problem Solving Workshop and Root Cause Analysis", "AjupBuW3PjYiy6nTicXD9f"), { title: "Example", image: "/courses/rte/rca-example.webp" }, trainer("The same problem-solving board as the RTE class. As Scrum Masters, the groups facilitate: one person runs the workshop, the others play the team.")],
    board: "rca",
    config: { rstep: "all", shared: "problem-solving-workshop" },
    ...BOARD,
  },
  {
    title: "AI use cases for Scrum Masters",
    kind: "Discussion",
    prepare: 10,
    share: 5,
    steps: steps([
      "Individually, skim the sample deep research report: AI Use Cases and Tools for Scrum Masters.",
      "With your group, pick the use cases you would try first with your team, and say what you would need to check before trusting the output.",
      SHARE,
    ]),
    side: [{ title: "Sample Deep Research Report: AI Use Cases and Tools for Scrum Masters (PDF)", url: `${D}/sample-deep-research-report.pdf` }, TEMPLATE],
    board: "po-ai",
    config: {
      prompt: "Review the sample deep research report on AI use cases and tools for Scrum Masters, then discuss it with your group.",
      look: "dial",
      dial: { label: "How much of this report would you act on before trying it with your team?", low: "Nothing yet", high: "All of it" },
      kinds: [],
      add: "+ add, Enter",
      shareLabel: "Step 3 · What we share with the class",
      lenses: [
        ["Try first", "Which use case (iteration planning, team communication, backlog refinement, metrics) would help your team first?"],
        ["Check before trusting", "What would you need to validate before trusting what the AI produces?"],
        ["Stays human", "What stays the Scrum Master’s own work: empathy, trust, and leadership?"],
      ],
    },
    ...BOARD,
  },
];

/** The class, lesson by lesson; every exercise runs on a board of its own. */
export const SSM_COURSE: { title: string; activities: ActivitySpec[] }[] = [
  { title: "Welcome", activities: welcome },
  { title: "Introducing Scrum in SAFe", activities: lesson1 },
  { title: "Characterizing the Role of the Scrum Master", activities: lesson2 },
  { title: "Experiencing PI Planning", activities: lesson3 },
  { title: "Facilitating Iteration Execution", activities: lesson4 },
  { title: "Finishing the PI", activities: lesson5 },
  { title: "Get Certified", activities: [] },
];
