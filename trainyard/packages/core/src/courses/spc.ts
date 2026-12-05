// Implementing SAFe (SAFe Practice Consultant) class, chapter by chapter. Chapters 1 to 6 are the
// Leading SAFe chapters with their boards; from chapter 8 the SPC chapters follow, each exercise with
// the course's timing and steps. Chapter 9 runs on the value stream identification workshop
// (/value-streams): each exercise is one of its five steps, opened beside the exercise for the trainer.
//
// © Scaled Agile, Inc. Used under the Scaled Agile partner agreement; not covered by this
// repository's Apache License 2.0. See NOTICE.md in this folder.

import type { ActivitySpec } from "../activities.js";
import { LEADING_SAFE_COURSE } from "./leading-safe.js";

const BOARD = { width: 1200, height: 600 };

const note = (text: string) => ({ title: "Trainer note", text, instructorOnly: true });
const slide = (n: string) => ({ title: "Slide", text: `Slide ${n}`, instructorOnly: true });
const WORKSHOP = { title: "Value stream identification workshop", url: "/value-streams", instructorOnly: true };

const lesson8: ActivitySpec[] = [
  {
    title: "Advocating the change",
    kind: "Activity",
    prepare: 15,
    share: 10,
    steps:
      "Step 1: As a group, use the template to develop an outline for advocating the need to adopt SAFe. Consider the following:\n- Who is your target audience?\n- What are the current challenges that need addressing?\n- What recommendation/solution do you propose?\n- How will this address the challenges identified?\n- What is the specific ask from your audience?\nStep 2: Create a storyboard for a three-minute presentation.\nStep 3: Be prepared to present your storyboard to the class.",
    side: [slide("8-8"), note("Prepare 15 min, share 10 min. The meter estimates speaking time at 130 words per minute: aim for three minutes.")],
    board: "lpm",
    config: {
      step: "pitch",
      id: "spc-8-8",
      shared: "spc",
      frames: [
        ["chal", "What are the current challenges that need addressing?", "#f6b9ae"],
        ["rec", "What recommendation/solution do you propose?", "#cde0f2"],
        ["how", "How will this address the challenges identified?", "#cfe8d4"],
        ["ask", "What is the specific ask from your audience?", "#ffd37a"],
      ],
      auds: ["Executive sponsor", "Business leaders", "Development leaders", "Finance"],
    },
    ...BOARD,
  },
  {
    title: "Identifying the LACE",
    kind: "Discussion",
    prepare: 7,
    steps:
      "As a class, discuss the following:\n- Do you have a Lean-Agile Center of Excellence now?\n- If not, how would you go about creating one?\n- If you have one, what two or three impediments are you currently facing?\n- Who are three to five influential people who could also become SPCs and help create a ‘sufficiently powerful coalition?’",
    side: [slide("8-20"), note("Duration 7 min, as a class.")],
    board: "disc",
    config: {
      intro: "As a class, discuss the following:",
      tag: "Lean-Agile Center of Excellence",
      qs: [
        "Do you have a Lean-Agile Center of Excellence now?",
        "If not, how would you go about creating one?",
        "If you have one, what two or three impediments are you currently facing?",
        "Who are three to five influential people who could also become SPCs and help create a ‘sufficiently powerful coalition?’",
      ],
    },
    ...BOARD,
  },
];

const lesson9: ActivitySpec[] = [
  {
    title: "Identify your Operational Value Stream",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: With your group, select one person’s context to use to sketch out an operational value stream.\nStep 2: Write down the details of the Operational Value Stream as outlined in the Operational Value Stream template.",
    side: [
      slide("9-12"),
      { title: "Example", text: "Type: Fulfilment Operational Value Stream\nName: Consumer Loans\nDescription: Provides customers with unsecured or secured loans\nCustomer(s): Existing retail customer\nTriggers: The customer wants to borrow money and approaches the bank through any of the existing channels\nValue received to enterprise: Repayment plus interest\nValue received to customer: Loan" },
      WORKSHOP,
      note("Duration 10 min. Workshop step 1, Operational value stream: start one identification per group from the Fulfilment type; it opens on the Consumer Loans example."),
    ],
    ...BOARD,
  },
  {
    title: "Elaborate the Operational Value Stream",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: In your groups, use the template to write the trigger and the value received.\nStep 2: Use green sticky notes to identify the sequence of steps from trigger to value received.\nStep 3: Above each green sticky note, identify the people who are involved in each of the steps.",
    side: [slide("9-14"), WORKSHOP, note("Duration 10 min. Workshop step 1: the chevrons are the green stickies; who performs each step goes above it (Marketing, Sales; Loan agents).")],
    ...BOARD,
  },
  {
    title: "Identify the solutions the Operational Value Stream uses or provides to customers",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: As a group, use the yellow sticky notes in the template to identify:\n- Any solutions supporting the Operational Value Stream\n- Any solutions that the Operational Value Stream provides to customers\nStep 2: Draw the connections between the identified solutions and the steps of the Operational Value Stream they support.",
    side: [slide("9-16"), WORKSHOP, note("Duration 10 min. Workshop step 2, Solutions: each solution is linked to the steps it supports.")],
    ...BOARD,
  },
  {
    title: "Identify the people who develop and support the solutions",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: As a group, use the blue sticky notes in the template to identify the number of people who develop the solutions, and their locations.\nStep 2: Draw the connections to the solutions and the people who develop and support.",
    side: [slide("9-18"), WORKSHOP, note("Duration 10 min. Workshop step 3, People who develop and support: by group, with headcount and location, never by name.")],
    ...BOARD,
  },
  {
    title: "Identify the Development Value Streams that build the solutions",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: As a group, consider the patterns in the previous slides and identify the Development Value Stream(s) by drawing lines around the people and solutions.\nStep 2: Using the blue sticky notes in the template, add the people needed to build the business solution.",
    side: [slide("9-25"), WORKSHOP, note("Duration 10 min. Workshop step 4, Development value streams.")],
    ...BOARD,
  },
  {
    title: "Realize ARTs in the Development Value Streams",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: As a group, apply the topologies by using orange sticky notes in the template to identify the ARTs (draw the ART) in each Development Value Stream.\nStep 2: Draw the connections between the people and the ARTs.",
    side: [slide("9-29"), WORKSHOP, note("Duration 10 min. Workshop step 5, ART design: the workshop checks each train against 50 to 125 people.")],
    ...BOARD,
  },
  {
    title: "Using AI to map Operational Value Streams",
    kind: "Activity",
    prepare: 7,
    share: 5,
    steps:
      "Step 1: With your group, enter your group’s operational context into an AI tool of your choice.\nStep 2: Ask it to map 8 – 10 workflow steps of your Operational Value Stream.\nStep 3: Reflect and discuss what was helpful and what needs refinement. If you had access to this AI tool earlier, how could it have helped with mapping the value streams?\nStep 4: Be prepared to share with the class.",
    side: [slide("9-30"), note("Prepare 7 min, share 5 min.")],
    board: "disc",
    config: {
      intro: "Enter your group’s operational context into an AI tool of your choice and ask it to map 8 – 10 workflow steps of your Operational Value Stream.",
      tag: "AI and value streams",
      qs: [
        "The workflow steps the AI mapped",
        "What was helpful?",
        "What needs refinement?",
        "If you had access to this AI tool earlier, how could it have helped with mapping the value streams?",
      ],
    },
    ...BOARD,
  },
];

const lesson10: ActivitySpec[] = [
  {
    title: "ART readiness preparation",
    kind: "Discussion",
    prepare: 5,
    shareLabel: "Duration",
    steps:
      "As a class, review the needed and desirable items in the ART Readiness Checklist on the previous slides and discuss the following question:\n- Looking at the needed and desirable items, what would you change in your context?",
    side: [slide("10-18"), note("Duration 5 min, as a class. The checklist board is the RTE class's ART readiness checklist: sort each item by what you would keep or change in your context.")],
    board: "check",
    config: {
      opts: [["K", "Keep", "Keep as is"], ["C", "Change", "Change in my context"], ["D", "Discuss", "Not sure, discuss"]],
      head: "IN YOUR CONTEXT?",
    },
    ...BOARD,
  },
];

/** The ART and team activities an SPC supports in the first PI (slide 11-3 and the slides after it). */
const ENGAGEMENT: [string, string][] = [
  ["Helping to build and maintain the Vision and Roadmap", "ART"],
  ["Defining and managing the ART Kanban and ART Backlog", "ART"],
  ["Coaching Product Managers, System Architects, and RTEs in their roles", "ART"],
  ["Supporting frequent system-level integration, including the System Demo", "ART"],
  ["Participating in Coach Sync, PO Sync, and ART Sync meetings", "ART"],
  ["Helping to facilitate Inspect and Adapt and follow-up of backlog improvement items", "ART"],
  ["Supporting the System Team and others in building development and deployment infrastructure and automation", "ART"],
  ["Keeping a focus on the Architectural Runway", "ART"],
  ["Supporting release management in the new way of working", "ART"],
  ["Supporting or delivering additional training", "ART"],
  ["Establishing communities of practice (CoPs)", "ART"],
  ["Helping teams with Iteration Planning for the first Iterations", "Team"],
  ["Helping teams execute for the first Iterations", "Team"],
  ["Helping teams with Iteration Review for the first Iterations", "Team"],
  ["Helping teams with Iteration Retrospectives for the first Iterations", "Team"],
  ["Coaching new Scrum Masters/Team Coaches and Product Owners in their roles", "Team"],
  ["Initiating and supporting Agile technical practices", "Team"],
  ["Helping teams establish the infrastructure, practices, and culture needed for DevOps and the Continuous Delivery Pipeline", "Team"],
];

const lesson11: ActivitySpec[] = [
  {
    title: "Anticipating PI problems",
    kind: "Discussion",
    prepare: 5,
    share: 3,
    steps:
      "Step 1: Considering the ART and team activities and events on the following slides, answer the following questions in your group:\n- Which ART activities or events are most critical for your engagement?\n- Which team activities or events are most critical for your engagement?\nStep 2: Identify the top five activities you would support\nStep 3: Be prepared to share with the class",
    side: [slide("11-3"), note("Prepare 5 min, share 3 min. Each group sorts the ART and team activities, then picks exactly five it would support.")],
    board: "check",
    config: {
      items: ENGAGEMENT.map(([t, lvl]) => [t, `${lvl} level`]),
      opts: [["T", "Top five", "Top five I would support"], ["C", "Critical", "Critical for our engagement"], ["L", "Less", "Less critical"]],
      head1: "AREA",
      head: "FOR YOUR ENGAGEMENT?",
      pick: ["T", 5],
    },
    ...BOARD,
  },
  // Slides 11-15 to 11-22: the RTE class's problem-solving workshop board, one shared board for the four steps, in this course's wording.
  {
    title: "Agree on the problem",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps:
      "Step 1: Working in your groups, build this problem-solving board\nStep 2: Choose one person’s context to define the problem and create a clear problem statement\nStep 3: Capture the statement in the ‘Original problem statement’ section",
    side: [slide("11-15"), note("Duration 10 min. The board's six boxes: 1. Original problem statement, 2. Root cause analysis, 3. Biggest root cause, 4. Restate problem, 5. Brainstorm solutions, 6. Identify improvement backlog items. The fishbone bones are People, Process, Tools, Work and Environment.")],
    board: "rca",
    config: { rstep: "agree", shared: "spc-problem-solving" },
    ...BOARD,
  },
  {
    title: "Root cause analysis",
    kind: "Activity",
    prepare: 15,
    shareLabel: "Duration",
    steps:
      "Step 1: Brainstorm potential causes of the problem and write down the ‘root-cause analysis’ on the template problem-solving board\nStep 2: For each cause identified, use the ‘Five Whys’ technique to get to a potential root cause",
    side: [slide("11-18"), { title: "Example", image: "/courses/rte/rca-example.webp" }, note("Duration 15 min.")],
    board: "rca",
    config: { rstep: "rca", shared: "spc-problem-solving" },
    ...BOARD,
  },
  {
    title: "Restate the new problem",
    kind: "Activity",
    prepare: 7,
    shareLabel: "Duration",
    steps:
      "Step 1: Dot vote to identify the biggest root cause on your chart.\nStep 2: Use Pareto analysis to identify the biggest root cause. Write down the ‘biggest root cause’ on the problem-solving board.\nStep 3: Restate the problem to address the identified root cause and the economic impact of the problem under the 'restate problem' heading on the problem-solving board.",
    side: [
      slide("11-21"),
      { title: "Example", text: "We did not have the ability to measure or test the full electrical load on vehicles in real operating conditions.\n\nImpact:\nWe had to upgrade the deployed power distribution system beyond what was specified. Major cost and schedule overrun." },
      note("Duration 7 min."),
    ],
    board: "rca",
    config: { rstep: "restate", shared: "spc-problem-solving" },
    ...BOARD,
  },
  {
    title: "Brainstorm solutions",
    kind: "Activity",
    prepare: 7,
    share: 7,
    steps:
      "Step 1: Individually brainstorm and write ideas on sticky notes and put them up on the board\nStep 2: After all ideas are captured, discuss them as a team\nStep 3: Organize ideas into affinity groups\nStep 4: Dot vote to reveal the top contenders to add to ‘identify improvement backlog items’ on the problem-solving board\nStep 5: Be prepared to share your original problem, new problem statement, and backlog improvement item ideas with the class",
    side: [slide("11-22"), note("Prepare 7 min, share 7 min.")],
    board: "rca",
    config: { rstep: "brainstorm", shared: "spc-problem-solving" },
    ...BOARD,
  },
  {
    title: "Identifying problems and solutions with AI",
    kind: "Discussion",
    prepare: 7,
    shareLabel: "Duration",
    steps:
      "Step 1: As a class, consider the six steps of the problem-solving workshop\nStep 2: Discuss the following questions:\n- How could AI help reflect on finding potential root causes and writing problem statements?\n- What other steps in the problem-solving workshop could AI support?",
    side: [
      slide("11-23"),
      { title: "The six steps", text: "Agree on the problem to solve\nApply root cause analysis and five whys\nIdentify the biggest root cause using Pareto analysis\nRestate the new problem for the biggest root cause\nBrainstorm solutions\nIdentify improvement backlog items" },
      note("Duration 7 min, as a class."),
    ],
    board: "disc",
    config: {
      intro: "As a class, consider the six steps of the problem-solving workshop.",
      tag: "AI and problem solving",
      qs: ["How could AI help reflect on finding potential root causes and writing problem statements?", "What other steps in the problem-solving workshop could AI support?"],
    },
    ...BOARD,
  },
];

/** A chapter still drawn from the class's canvas exercises until its slides are in. */
const later = (title: string) => ({ title, activities: [] as ActivitySpec[], keep: true });

export const SPC_COURSE: { title: string; activities: ActivitySpec[]; keep?: boolean }[] = [
  ...LEADING_SAFE_COURSE.slice(1),
  later("Getting Certified and Starting Training (SAFe for Teams)"),
  { title: "Reaching the SAFe Tipping Point", activities: lesson8 },
  { title: "Designing the Implementation", activities: lesson9 },
  { title: "Launching an Agile Release Train", activities: lesson10 },
  { title: "Coaching ART Execution", activities: lesson11 },
  later("Enhancing the Portfolio"),
  later("Accelerating Business Agility"),
  later("Get Certified and Start Training"),
];
