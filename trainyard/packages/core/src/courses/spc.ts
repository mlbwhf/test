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

/** A chapter still drawn from the class's canvas exercises until its slides are in. */
const later = (title: string) => ({ title, activities: [] as ActivitySpec[], keep: true });

export const SPC_COURSE: { title: string; activities: ActivitySpec[]; keep?: boolean }[] = [
  ...LEADING_SAFE_COURSE.slice(1),
  later("Getting Certified and Starting Training (SAFe for Teams)"),
  { title: "Reaching the SAFe Tipping Point", activities: lesson8 },
  { title: "Designing the Implementation", activities: lesson9 },
  later("Launching an Agile Release Train"),
  later("Coaching ART Execution"),
  later("Enhancing the Portfolio"),
  later("Accelerating Business Agility"),
  later("Get Certified and Start Training"),
];
