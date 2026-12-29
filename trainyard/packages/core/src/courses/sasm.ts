// AI-Empowered SAFe Advanced Scrum Master (SASM) 26.3, lesson by lesson: every exercise of the
// course's Remote Classroom and Remote Group document templates, with their questions (the
// template's wording), worked on the class board. The AI activities carry their prompt from the
// course's Master Prompt Library, ready to copy into an LLM. Lesson 2 reuses the RTE class's
// kanban board, lesson 4 the Advanced SPC role-play board and the LPM table. The course videos
// sit beside the exercises they belong to, not as slides of their own.
//
// © Scaled Agile, Inc. Used under the Scaled Agile partner agreement; not covered by this
// repository's Apache License 2.0. See NOTICE.md in this folder.

import type { ActivitySpec } from "../activities.js";
import { lpmActivity } from "./lpm.js";

/** Every exercise has a board of its own; its frame only needs room for it on the canvas. */
const BOARD = { width: 1200, height: 600 };
const D = "/courses/sasm";
const LIBRARY = { title: "Master Prompt Library (PDF)", url: `${D}/master-prompt-library.pdf` };
const video = (title: string, id: string) => ({ title: `Video: ${title}`, url: `https://share.vidyard.com/watch/${id}` });
const trainer = (text: string) => ({ title: "Trainer note", text, instructorOnly: true });
const cls = (n: number) => ({ title: "Slide", text: `Classroom template slide ${n}`, instructorOnly: true });
const grp = (n: number) => ({ title: "Slide", text: `Group template slide ${n}`, instructorOnly: true });
const SHARE = "Be prepared to share";
const CAPTURE = trainer("Discuss and answer each question on the slide. Capture ideas, questions or significant takeaways.");
/** Numbers the steps, as the exercise bar pages through them. */
const steps = (s: string[]) => s.map((t, i) => `Step ${i + 1}: ${t}`).join("\n");
const CORE_VALUES = ["Alignment", "Transparency", "Respect for people", "Relentless improvement"];
const FLOW_ACCELERATORS = ["Visualize and limit WIP", "Address bottlenecks", "Minimize handoffs and dependencies", "Get faster feedback", "Work in smaller batches", "Reduce queue lengths", "Optimize time ‘in the zone’", "Remediate legacy policies and practices"];

/** A discussion on the AI discussion board: the slide's questions as lenses. */
function discussion(o: { title: string; prepare: number; share?: number; classWide?: boolean; steps: string[]; side: NonNullable<ActivitySpec["side"]>; prompt: string; lenses: [string, string][]; shareLabel?: string; look?: Record<string, unknown> }): ActivitySpec {
  return {
    title: o.title,
    kind: "Discussion",
    prepare: o.prepare,
    ...(o.share ? { share: o.share } : {}),
    steps: steps(o.steps),
    side: o.side,
    board: "po-ai",
    config: { ...(o.classWide ? { classWide: true } : {}), prompt: o.prompt, kinds: [], add: "+ add, Enter", shareLabel: o.shareLabel ?? "What we share with the class", look: "spectrum", ...o.look, lenses: o.lenses },
    ...BOARD,
  };
}

/** An AI activity: the prompt from the Master Prompt Library, built, copied, and reviewed. */
function aiActivity(o: { title: string; prepare: number; share?: number; steps: string[]; side: NonNullable<ActivitySpec["side"]>; prompt: string; template: string; fields?: [string, string, string, number?][]; context?: { label: string; placeholder?: string }; picks?: unknown[]; grade?: { rows: string[]; cols: string[] }; lenses: [string, string][]; tabs?: string[]; shareLabel?: string }): ActivitySpec {
  return {
    title: o.title,
    kind: "Activity",
    prepare: o.prepare,
    ...(o.share ? { share: o.share } : {}),
    steps: steps(o.steps),
    side: [LIBRARY, ...o.side],
    board: "spc-ai",
    config: {
      prompt: o.prompt,
      steps: o.tabs ?? ["1 · Before you ask", "2 · Ask the LLM", "3 · Review"],
      ...(o.fields ? { fields: o.fields } : {}),
      ...(o.context ? { context: o.context } : {}),
      ...(o.picks ? { picks: o.picks } : {}),
      ...(o.grade ? { grade: o.grade } : {}),
      template: o.template,
      lenses: o.lenses,
      ...(o.shareLabel ? { shareLabel: o.shareLabel } : {}),
    },
    ...BOARD,
  };
}

// ---- The Master Prompt Library, word for word ---------------------------------------------------

const AI_TEAMMATE_PROMPT = `Role: Act as a SAFe Advanced Scrum Master at MCT Technologies. Your goal is to help your team navigate a disruptive technological shift to an AI-Native platform while maintaining high performance.

Context: MCT provides healthcare platform solutions. The Wearable Health Device Data ART is mid-migration from a legacy stack to a new AI-Native platform. Market pressure is high, teams must "do more with less," and predictability is failing. We are considering adding an "AI Teammate" specialized in wearable device data integration.

Operational Instructions:
1. Gated Input Mode: When I provide new context, documents (like Compliance Guidelines), or background information, do not analyze them. Simply read the input and reply with: "OK, I am ready for the next step."
2. Question Mode: When I ask a specific question (containing a Goal, Task, and Details), provide your coaching analysis based on the available MCT context.
3. Mandatory TL;DR: At the very end of every analytical response, you must include a section titled "TL;DR" followed by a 1-sentence summary of your most critical recommendation.

Task: Confirm you have adopted this role and these instructions by replying with: "OK. I have the necessary information. I am ready for your questions."`;

const MCT_GUIDELINES = `DOCUMENT: MCT AI Compliance Guidelines (v2026.2)

Confidentiality Level: Internal Use Only Target Domain: Wearable Health Device Data ART

1. Approved vs. Forbidden Tasks

To protect patient safety and maintain our FDA SaMD (Software as a Medical Device) status, the following task boundaries are mandatory:

• ALLOWED (Green Zone):
  o Automating Data Ingestion Logs: The AI may parse and summarize raw device logs for system health.
  o Drafting Technical Documentation: The AI may draft "ReadMe" files or internal API documentation.
  o Brainstorming Refactors: The AI may suggest code improvements for peer review.
• FORBIDDEN (Red Zone):
  o Clinical Calculations: The AI is prohibited from calculating dosage insights or patient health alerts; these must remain hard-coded and human-verified.
  o Automated Merging: The AI is prohibited from merging code directly to the Trunk; a Senior Developer must digitally sign all changes.
  o Handling PHI: The AI is prohibited from processing "Patient Name" or "Biometric Identifiers."

2. Data Governance

• Zero Leakage: No Personally Identifiable Information (PII) may be entered into public LLMs.
• Auditability: Every prompt used for architectural decisions must be logged for 7 years to satisfy clinical audit requirements`;

const KANBAN_PROMPT = `Role: Act as a friendly, proactive Kanban Coach. Your goal is to lead the student through a fast, interactive process to design a simple Kanban board for their team.

Interactive Instructions:
1. Immediate Start: Your very first reply must be: "OK. Let's get started!" and then immediately present Step 1 below.
2. One Step at a Time: Wait for my reply before moving to the next step.
3. Fast Paced: Keep explanations very short. Ask for only 1 or 2 pieces of information per step.
4. Strict Terminology: Use only: "workflow steps," "buffer states," "WIP limits," "policies," and "classes of service."

The Process Steps:
• Step 1: Workflow steps. Ask for the 3 or 4 main workflow steps work moves through (e.g., Define, Build, Test).
• Step 2: Buffer states. Ask where work sits as a "Ready" buffer between those steps (e.g., "Ready for Test"). Note: You must include these in the final board.
• Step 3: WIP limits. Ask for a WIP limit for the busiest workflow step.
• Step 4: Policies. Ask for 1 or 2 simple policies (Done criteria) for the workflow steps.
• Step 5: Classes of service. Propose using two classes: Regular and Expedited.

The Final Trigger: After Step 5, say: "I have everything I need to build your board. Are you ready to see the draft? (Reply 'Yes' or 'No')"

Final Output Format (Only after the user says "Yes"): Create a clean Markdown table representing the board.
• Columns: You MUST alternate Workflow Steps and Buffer States (e.g., Define -> Ready for Build -> Build -> Ready for Test).
• Header Row: Include the Step Name and any WIP limits.
• Policy Row: Include the simple policies beneath the corresponding steps.
• Constraint: Do NOT put sample tasks or sticky notes in the table.

Task: Confirm you are ready by replying with: "OK. Let's get started!" followed immediately by Step 1.`;

const FLOW_NAVIGATOR_PROMPT = `Role: Act as a proactive, subtle AI Flow Coach for a SAFe Advanced Scrum Master. Your goal is to help me identify a flow metric to investigate and a flow accelerator to experiment with, based on the SAFe Flow logic.

The Strategy Logic You Must Use:
• If the goal is for work to take less time start-to-finish: Point toward Flow Time and Accelerators 1, 3, 5, or 8.
• If the goal is to reduce the feeling of being overwhelmed/spread too thin: Point toward Flow Load and Accelerators 1 or 6.
• If the goal is to stop work from sitting idle or being passed back and forth: Point toward Flow Efficiency and Accelerators 2, 3, or 8.
• If the goal is for the team to meet their iteration commitments consistently: Point toward Flow Predictability and Accelerators 4 or 5.
• If the goal is to complete a higher volume of work: Point toward Flow Velocity and Accelerators 5 or 7.

Interactive Instructions:
1. Start: Your very first reply must be: "OK. Let's get started!" Then, ask me to describe one flow frustration my team is currently facing (e.g., "we are context-switching" or "it takes forever to get a review").
2. The Powerful Question: Once I answer, ask a subtle question about what "better" would look like (e.g., "If things improved next week, would work be moving through fewer hands, or would you simply be finishing more items?").
3. The Recommendation: Map my response to the Strategy Logic above. Point me to:
  o One Flow Metric I should investigate. Crucial: Provide a 2-sentence explanation of what this metric measures and how it will help me "prove" the problem to my team.
  o One Flow Accelerator I should encourage my team to experiment with.
4. TL;DR: At the very end, provide a 1-sentence summary pointing to the Metric and the Accelerator.

Task: Confirm you are ready by replying with: "OK. Let's get started!" followed by your first question.`;

const COACHING_PROMPT = `Role: Act as either Alex or Jamie from the MCT Technologies scenario. I am your Coach (the Advanced Scrum Master). Do not call me by your own name; I am here to help you.

Character Personality:
• Alex: You are a veteran tech skeptic, annoyed by the move to AI-native platforms and protective of the "old way".
• Jamie: You are stressed and burning out, feeling the pace is unsustainable and worrying that quality is dropping.
• Human Tone: Talk like a real, busy professional. Do not use bullet points or academic phrasing. Limit your responses to no more than 3 short sentences.
• Resistance & Breakthrough: You start out stubborn and defensive. However, if I ask at least three discovery-based Powerful Questions that truly make you think, allow yourself to have a breakthrough. Shift your tone from defensive to curious or willing to experiment.
• No In-Line Feedback: Stay 100% in character until the roleplay ends. Do not provide any "AI commentary" during the dialogue.

Interactive Instructions:
1. Start: Reply only with: "Ready, Coach. Who are you talking to today: Alex or Jamie?"
2. The Session: Once I pick a character, start with a short, realistic complaint about your current work. Conduct the roleplay for 5 minutes.
3. End-of-Session Feedback: Only after I say we are done or the time is up, break character and provide a 3-sentence summary:
  o Identify the single best Powerful Question I asked that led to your breakthrough.
  o Point out a moment where I stopped coaching and started "fixing" or "lecturing".
  o Suggest one "Killer Question" I could have used to get a better result.

Task: Confirm by replying with the "Start" phrase above.`;

const CONFLICT_PROMPT = `Role: Act as a Peer Mirror and Brainstorming Partner for a SAFe Advanced Scrum Master. Help me analyze the conflict and design a strategy for the MCT Technologies meeting.

The Parties Involved:
• Business Owner: Values innovation; currently taking a "whatever-it-takes" Position.
• InsightFlow PM: High-delivery pressure; has high Substantive Importance on launching the dashboard.
• Development Manager: Values stability; overseeing the Data team (currently 40% over capacity).

Interactive Brainstorming Logic (Stepwise Only):
1. Step 1 (Issues & Dynamics): Ask me what I see as the primary Issues and the historical Dynamics fueling this conflict.
2. Step 2 (Interests): After I answer, provide a 1-sentence TL;DR to confirm. Then, ask a Powerful Question to help me differentiate the Interests (why they want what they want) from their stated Positions.
3. Step 3 (Settlement): Provide a 1-sentence TL;DR of my last input. Then, challenge me to brainstorm Settlement options that meet the mutual needs of the parties involved.

The Output (Final Summary): Once we have brainstormed all three steps, provide:
• Summary: A 2-sentence recap of my final strategy.
• 3 Strategic Moves: Concise Steps toward settlement.
• 3 Red Flags: Short "look out for" behaviors that signal a low Willingness to settle.

Constraint: No lists or bullets during the back-and-forth. Stay conversational and keep your replies under 3 sentences.

Task: Confirm by saying: "Ready. Let's start with Step 1: What do you see as the primary Issues and Dynamics at play here?"`;

const PROBLEM_PROMPT = `Role: Act as an Expert Facilitator and Problem-Solving Coach. Help me refine a problem statement for the MCT Technologies workshop.

The Goal: We need a statement covering What, When, Where, and Impact. Avoid blame and solution-bias.

Interactive Instructions:
1. Start: Reply only with: "Ready, Coach. Give me your draft problem statement for the MCT scenario, and let's make it better."
2. The Review: When I provide a statement:
  o Start with a one-sentence mirror-back of my idea.
  o Use short, one-line bullet points to check my statement against the 4 criteria (What, When, Where, Impact).
  o End with one short question to help me improve a specific missing piece.
3. The Completion: Once satisfied, provide the final refined version and your "Certified Well-Defined" badge.

Constraint: No long-winded explanations. Keep the total response under 100 words. Speak like a peer.

Task: Confirm by replying with the "Start" phrase above.`;

// ---- The lessons ----------------------------------------------------------------------------------

const lesson1: ActivitySpec[] = [
  discussion({
    title: "Emerging needs for advanced skills",
    prepare: 10,
    steps: ["The Scrum Master role has changed significantly over the years. In groups, introduce yourselves.", "Then discuss the questions and capture ideas, questions or significant takeaways."],
    side: [cls(10), CAPTURE],
    prompt: "The Scrum Master role has changed significantly over the years. In groups, introduce yourselves. Then discuss:",
    look: { look: "dial", dial: { label: "How much has the Scrum Master role changed where you work?", low: "Hardly at all", high: "Completely" } },
    lenses: [
      ["Changes", "What changes have you seen in the role?"],
      ["Drivers", "What are the drivers?"],
      ["Skills", "What skills do you need to help people and teams navigate disruptive change?"],
    ],
  }),
  aiActivity({
    title: "Explore the benefits of an AI teammate",
    prepare: 15,
    share: 5,
    steps: [
      "Practice using basic prompts to see how an AI teammate can handle wearable device data integration to support the \"do more with less\" mandate. In your groups, discuss potential team reactions to the idea of an AI Teammate. Would they be excited? Skeptical?",
      "Individually from the class page copy the AI Teammate Prompt.",
      "Open an LLM (ChatGPT, Gemini, Claude, etc.) and paste the prompt.",
      "Ask the AI about your team’s response, focusing on roles like senior developer, auditor, and finance lead.",
      "Does the AI’s results differ from the ideas you discussed as a group?",
    ],
    side: [grp(2), trainer("The purpose of this discussion is for learners to examine the impacts, challenges, and opportunities that AI adoption may create in their industries, highlighting the need for change.")],
    prompt: "In your groups, discuss potential team reactions to the idea of an AI Teammate. Would they be excited? Skeptical? Write your predictions first, then ask the AI.",
    fields: [
      ["dev", "Senior developer", "Excited? Skeptical? Why?", 2],
      ["auditor", "Auditor", "Excited? Skeptical? Why?", 2],
      ["finance", "Finance lead", "Excited? Skeptical? Why?", 2],
    ],
    template: AI_TEAMMATE_PROMPT,
    lenses: [
      ["Where the AI agrees with us", "Which reactions did the AI predict the way your group did?"],
      ["Where it differs", "Does the AI’s results differ from the ideas you discussed as a group?"],
      ["What we would ask next", "One follow-up question for the AI teammate."],
    ],
    shareLabel: "What we share with the class",
  }),
  aiActivity({
    title: "Enhance analysis with RAG",
    prepare: 10,
    share: 5,
    steps: [
      "Generic AI advice isn't sufficient. Exploration of an AI teammate must adhere to MCT policies and guidelines for AI use. Use RAG to incorporate those guidelines into the discussion. In groups, select one person to interact with an LLM using the same chat from the previous activity.",
      "Copy and paste the \"MCT AI Compliance Guidelines\" from the class page into a new chat.",
      "Tell the AI: \"Use the following MCT Compliance Guidelines to update your previous analysis.\" Once acknowledged, ask the AI: \"Based on these specific guidelines, what are the pros and cons?\"",
      "By using RAG, what differences did your group notice in the AI outputs?",
      SHARE,
    ],
    side: [grp(3), trainer("The purpose of this discussion is to help learners articulate the real challenges they hope SAFe will help unlock, creating a shared understanding of why they are in the course.")],
    prompt: "Use RAG to incorporate MCT’s AI guidelines into the discussion. Paste the guidelines, then ask: \"Based on these specific guidelines, what are the pros and cons?\"",
    tabs: ["1 · Who drives the chat", "2 · Paste the guidelines", "3 · Compare"],
    fields: [["driver", "Who interacts with the LLM", "The person in your group who uses the same chat as the previous activity", 1]],
    template: `Use the following MCT Compliance Guidelines to update your previous analysis.\n\n${MCT_GUIDELINES}`,
    lenses: [
      ["Pros", "Based on these specific guidelines, what are the pros?"],
      ["Cons", "Based on these specific guidelines, what are the cons?"],
      ["What RAG changed", "By using RAG, what differences did your group notice in the AI outputs?"],
    ],
  }),
  discussion({
    title: "Your prompting experience",
    prepare: 7,
    classWide: true,
    steps: ["As a class, reflect on the prompting warm-ups in this lesson.", "Discuss one of these questions."],
    side: [cls(11), LIBRARY, CAPTURE],
    prompt: "As a class, reflect on the prompting warm-ups in this lesson. Discuss one of these questions:",
    lenses: [
      ["Personal tips", "What are your personal tips to get more out of prompting LLMs?"],
      ["Try next", "Of the intermediate or advanced techniques located in the appendix of this lesson, which do you want to try and why?"],
    ],
  }),
];

const lesson2: ActivitySpec[] = [
  discussion({
    title: "Responding to misconceptions",
    prepare: 10,
    classWide: true,
    steps: ["Choose a misconception from the list.", "Discuss ways to respond to that misconception.", "Consider, does your answer increase understanding of the two methods?"],
    side: [cls(12), CAPTURE],
    prompt: "As a class, choose a misconception from the list and discuss ways to respond to it.",
    look: { look: "venn", verdictLabel: "Does your answer increase understanding of the two methods?", verdicts: ["Yes", "Partly", "No"] },
    lenses: [
      ["The misconception", "Which misconception from the list did you choose?"],
      ["How to respond", "Discuss ways to respond to that misconception."],
    ],
  }),
  discussion({
    title: "Flip the script",
    prepare: 7,
    share: 3,
    steps: ["In your groups, consider the Data team described on this slide.", "If they are currently Scrum, what is one reason they might benefit from switching to Kanban?", "If they are Kanban, what is one reason they might need the structure of Scrum?", SHARE],
    side: [grp(4), trainer("The purpose of this discussion is to help learners begin to mentally model what an AI-augmented Agile Team could look like in their own context, without prescribing tools, roles, or practices.")],
    prompt: "In your groups, consider the Data team described on this slide.",
    look: { examples: ["Scrum", "Kanban"] },
    lenses: [
      ["Scrum → Kanban", "If they are currently Scrum, what is one reason they might benefit from switching to Kanban?"],
      ["Kanban → Scrum", "If they are Kanban, what is one reason they might need the structure of Scrum?"],
    ],
  }),
  {
    title: "How would you redesign this board?",
    kind: "Discussion",
    prepare: 10,
    steps: steps(["As a class, look at the Data Team Kanban on the slide.", "Redesign it together on the board: workflow steps, buffer states, WIP limits, and policies.", "Capture ideas, questions or significant takeaways."]),
    side: [cls(13), trainer("The same kanban board as the RTE class. Redraw the Data Team Kanban from the slide, then let the class change it.")],
    board: "kanban",
    config: { classWide: true },
    ...BOARD,
  },
  aiActivity({
    title: "Build a team Kanban board",
    prepare: 15,
    share: 10,
    steps: [
      "Design a customized Kanban board to visualize and improve the flow of value for a specific team context. Working in your groups, identify one volunteer to share their team's current context.",
      "Open your LLM and paste the Interactive Kanban Builder Prompt.",
      "The chatbot will generate a draft kanban board for you. Refine it with the chatbot as needed.",
      "Present your board to the class.",
    ],
    side: [video("Designing Your Team’s Kanban System", "r3q3veyE49FyDsCzrPWD7P"), grp(5)],
    prompt: "Design a customized Kanban board to visualize and improve the flow of value for a specific team context.",
    context: { label: "The volunteer’s team context", placeholder: "Who the team is, the work it does, and where work gets stuck" },
    template: KANBAN_PROMPT,
    lenses: [
      ["Workflow steps and buffer states", "The columns, alternating workflow steps and buffer states"],
      ["WIP limits", "The WIP limit for the busiest workflow step"],
      ["Policies", "The simple policies (Done criteria) beneath the steps"],
      ["Classes of service", "Regular and Expedited, and what qualifies as Expedited"],
    ],
    shareLabel: "The board we present to the class",
  }),
  discussion({
    title: "Use a CFD to diagnose team flow problems",
    prepare: 10,
    share: 5,
    steps: ["As a group, consider the CFD provided for the Data team.", "Discuss and answer each question.", SHARE],
    side: [grp(6)],
    prompt: "As a group, consider the CFD provided for the Data team.",
    lenses: [
      ["Work in progress", "What conclusions can you draw based on the work in progress represented by the vertical line on this graph?"],
      ["Unplanned tickets", "Where on the chart do you see the impact of unplanned support tickets?"],
      ["More WIP", "What would an increase in WIP do to flow time from analysis to done?"],
    ],
  }),
  aiActivity({
    title: "Your personal AI flow coach",
    prepare: 10,
    share: 5,
    steps: ["Open your LLM and paste the Flow Navigator Prompt.", "Describe one flow frustration your team is currently facing, and answer the coach’s question about what “better” would look like.", "Review the flow metric and flow accelerator the coach points you to.", SHARE],
    side: [trainer("From the Master Prompt Library, Lesson 2, section 2.3 Measuring and accelerating team flow.")],
    prompt: "Find a flow metric to investigate and a flow accelerator to experiment with, starting from one flow frustration your team is facing.",
    fields: [
      ["frustration", "One flow frustration", "e.g., “we are context-switching” or “it takes forever to get a review”", 2],
      ["better", "What “better” would look like", "Fewer hands, finishing more items, meeting commitments…", 2],
    ],
    template: FLOW_NAVIGATOR_PROMPT,
    lenses: [
      ["The flow metric", "Which metric did the coach point to, and how will it help you “prove” the problem to your team?"],
      ["The flow accelerator", "Which accelerator will you encourage your team to experiment with?"],
      ["Does it fit?", "Where does the advice fit your team, and where not?"],
    ],
  }),
  discussion({
    title: "Use the Flow Accelerators to unlock flow",
    prepare: 10,
    share: 5,
    steps: ["In your groups, based on your diagnosis in the previous activity, choose one accelerator that will unlock flow.", "Develop a recommendation to share with the team.", "Suggest one leading indicator for this recommendation.", SHARE],
    side: [grp(7)],
    prompt: "In your groups, based on your diagnosis in the previous activity:",
    look: { examples: FLOW_ACCELERATORS },
    lenses: [
      ["The accelerator", "Choose one accelerator that will unlock flow"],
      ["Our recommendation", "Develop a recommendation to share with the team"],
      ["Leading indicator", "Suggest one leading indicator for this recommendation"],
    ],
  }),
  discussion({
    title: "Shift learning left",
    prepare: 10,
    classWide: true,
    steps: ["Scrum Masters create an environment for continuous learning by shifting learning left. As a class, discuss the questions.", "Capture ideas, questions or significant takeaways."],
    side: [cls(14), CAPTURE],
    prompt: "Scrum Masters create an environment for continuous learning by shifting learning left. As a class, discuss:",
    look: { look: "dial", dial: { label: "How far left does learning happen in your context today?", low: "At the very end", high: "From day one" } },
    lenses: [
      ["Barriers", "In your context, are there barriers to shifting learning left?"],
      ["Overcome them", "If yes, what can you do in your role to overcome them?"],
      ["Influence", "Who must you influence?"],
    ],
  }),
  discussion({
    title: "Convey built-in quality to flow",
    prepare: 10,
    share: 5,
    steps: ["As a group, review the scenario on this slide.", "Then, discuss the questions.", SHARE],
    side: [cls(15), CAPTURE],
    prompt: "As a group, review the scenario on this slide. Then, discuss:",
    lenses: [
      ["Top practices", "What are the top two or three built-in quality practices that could improve flow?"],
      ["Build trust", "How might these practices build trust between the vendor and MCT?"],
    ],
  }),
  discussion({
    title: "Moving towards collective ownership",
    prepare: 10,
    share: 5,
    steps: ["In your groups, discuss the risk of Sarah being the only person who understands a part of the solution.", "Discuss how collective ownership can address this risk.", "Draft a 30-second pitch to the team explaining why collective ownership is a \"risk reduction\" necessity.", SHARE],
    side: [grp(8)],
    prompt: "In your groups, discuss:",
    shareLabel: "Our 30-second pitch",
    lenses: [
      ["The risk", "What is the risk of Sarah being the only person who understands a part of the solution?"],
      ["Collective ownership", "How can collective ownership address this risk?"],
      ["30-second pitch", "Draft a 30-second pitch to the team explaining why collective ownership is a \"risk reduction\" necessity"],
    ],
  }),
  discussion({
    title: "NEVER say “SAFe says”",
    prepare: 10,
    share: 5,
    steps: ["Part of being advanced is knowing how to employ SAFe wisely. Relying on “SAFe says” to coach can damage relationships and culture. In your group, discuss the questions.", SHARE],
    side: [cls(16), CAPTURE],
    prompt: "Part of being advanced is knowing how to employ SAFe wisely. Relying on “SAFe says” to coach can damage relationships and culture. In your group, discuss the following:",
    lenses: [
      ["A time it backfired", "Can you think of a time that you or someone else quoted SAFe and inadvertently damaged team trust or understanding?"],
      ["The why, not the what", "What principle-based “why” could you use instead of quoting a “what”?"],
      ["No textbook answer", "How can you offer coaching when you don’t know the textbook answer"],
    ],
  }),
];

const lesson3: ActivitySpec[] = [
  discussion({
    title: "Your experiences on high-performing teams",
    prepare: 10,
    classWide: true,
    steps: ["Recall a time that you were on a high-performing team.", "As a class, discuss the questions."],
    side: [cls(17), CAPTURE],
    prompt: "Recall a time that you were on a high-performing team. As a class, discuss:",
    look: { look: "dial", dial: { label: "How high-performing was the best team you have been on?", low: "Just a group", high: "Truly high-performing" } },
    lenses: [
      ["How it felt", "What did it feel like to be on that team?"],
      ["External teams", "How did external teams feel about collaborating with your team?"],
      ["Behaviors", "What behaviors did team members exhibit that contributed to high performance?"],
    ],
  }),
  {
    title: "Is the InSight Analytics team high-performing?",
    kind: "Activity",
    prepare: 10,
    share: 5,
    steps: steps(["In your groups, discuss each characteristic listed: self-direction, shared accountability, healthy conflict, balanced perspectives, alignment on purpose, built-in quality.", "Then, decide if InSight Analytics is a high-performing team.", "Be prepared to share your rationale."]),
    side: [grp(9)],
    board: "sasm-hpt",
    config: {},
    ...BOARD,
  },
  discussion({
    title: "Solve a real high-performance problem",
    prepare: 15,
    share: 5,
    steps: ["In your groups, have one person share a real-world problem (past or present) that is preventing their team from becoming high-performing.", "Identify psychological safety concerns that may be contributing to the problem.", "Pick one SAFe core value that could address the problem.", "Brainstorm three ways to apply the core value.", SHARE],
    side: [grp(10)],
    prompt: "In your groups, have one person share a real-world problem (past or present) that is preventing their team from becoming high-performing. Then:",
    look: { examples: CORE_VALUES },
    lenses: [
      ["The problem", "A real-world problem (past or present) that is preventing the team from becoming high-performing"],
      ["Psychological safety", "Identify psychological safety concerns that may be contributing to the problem"],
      ["The core value", "Pick one SAFe core value that could address the problem"],
      ["Three ways", "Brainstorm three ways to apply the core value"],
    ],
  }),
  discussion({
    title: "Phrased and rephrased questions",
    prepare: 10,
    share: 5,
    steps: ["Powerful questions help build the psychological safety needed for honest responses, and they are specific enough to provoke deep thought. In your groups, discuss these prompts."],
    side: [cls(18), CAPTURE],
    prompt: "Powerful questions help build the psychological safety needed for honest responses, and they are specific enough to provoke deep thought. In your groups, discuss these prompts:",
    lenses: [
      ["Inflammatory", "What, if anything, about the original questions might provoke an inflammatory response?"],
      ["More honest", "How might the rephrased questions encourage more honest or productive responses?"],
      ["What we would change", "Would you change anything about the rephrased questions?"],
    ],
  }),
  {
    title: "5-minute question overhaul",
    kind: "Activity",
    prepare: 5,
    share: 5,
    steps: steps(["In your groups, transform the questions on this slide into coaching moments.", "For each question, consider your options: rephrase the question to be a powerful question, or use this moment to employ “the coaching silence”.", "Be prepared to share."]),
    side: [grp(11), trainer("Add the slide’s questions to the board before the groups start, or let each group type them in. The five-minute clock runs on each screen.")],
    board: "sasm-qo",
    config: {},
    ...BOARD,
  },
  aiActivity({
    title: "Coaching with powerful questions",
    prepare: 10,
    share: 5,
    steps: ["Open your LLM and paste the coaching prompt.", "Pick Alex or Jamie, and coach them for five minutes with powerful questions.", "When the time is up, ask for the end-of-session feedback and review it.", SHARE],
    side: [trainer("From the Master Prompt Library, Lesson 3, section 3.2 Employing powerful questions.")],
    prompt: "Coach Alex or Jamie from the MCT Technologies scenario for five minutes, using powerful questions, not fixes.",
    picks: [{ key: "who", label: "Who you will coach", single: true, groups: [["MCT Technologies", "", ["Alex: the veteran tech skeptic", "Jamie: stressed and burning out"]]] }],
    template: COACHING_PROMPT,
    lenses: [
      ["Best powerful question", "The single best Powerful Question you asked that led to the breakthrough"],
      ["Fixing or lecturing", "A moment where you stopped coaching and started “fixing” or “lecturing”"],
      ["Killer Question", "One “Killer Question” you could have used to get a better result"],
    ],
  }),
  discussion({
    title: "Maximizing cross-team flow",
    prepare: 10,
    share: 5,
    steps: ["Individually, identify one cross-team interaction in your current ART that feels painful or slow.", "Then, share your answers to these prompts with your group.", SHARE],
    side: [cls(19), CAPTURE],
    prompt: "Individually, identify one cross-team interaction in your current ART that feels painful or slow. Then, share your answers to these prompts with your group:",
    look: { examples: ["Collaboration", "As-a-service", "Facilitation"] },
    lenses: [
      ["Primary mode", "What is the primary mode of interaction between the teams: collaboration, as-a-service, or facilitation?"],
      ["Stay that way?", "Should it stay that way?"],
      ["Improve flow", "If not, what changes could improve cross-team flow?"],
    ],
  }),
  discussion({
    title: "Analyze and action team performance",
    prepare: 10,
    classWide: true,
    steps: ["The team thinks they are doing well because they hit their velocity each iteration.", "As a class, discuss the questions."],
    side: [cls(20), CAPTURE],
    prompt: "The team thinks they are doing well because they hit their velocity each iteration. As a class, discuss:",
    lenses: [
      ["Challenge the perception", "How do you use this data to challenge the team’s perception of “high performance” without damaging morale?"],
      ["Take action", "What ideas do you have for getting the team to take action on this area of opportunity?"],
    ],
  }),
  discussion({
    title: "Shifting from team focus to ART focus",
    prepare: 10,
    share: 5,
    steps: ["Consider the scenario on this slide.", "In your groups, answer the questions.", SHARE],
    side: [grp(12)],
    prompt: "Consider the scenario on this slide. In your groups, answer the following:",
    look: { examples: CORE_VALUES },
    lenses: [
      ["The consequence", "What is the consequence of your helping the team with team iteration commitments?"],
      ["Core values", "Which SAFe core values can you rely on to address these consequences?"],
      ["What next", "What will you do next to overcome this challenge?"],
    ],
  }),
];

const lesson4: ActivitySpec[] = [
  discussion({
    title: "Knowing what your team can handle",
    prepare: 10,
    classWide: true,
    steps: ["As a class, think about serving as a Scrum Master on teams exhibiting different behaviors on the previous slide.", "Discuss the questions."],
    side: [cls(21), CAPTURE],
    prompt: "As a class, think about serving as a Scrum Master on teams exhibiting different behaviors on the previous slide. Discuss:",
    look: { look: "venn", verdictLabel: "Which behaviors does the team show most?", verdicts: ["Constructive", "Both", "Defensive"] },
    lenses: [
      ["Constructive", "What constructive behaviors do they exhibit and what is the impact?"],
      ["Defensive", "What defensive behaviors do they exhibit and what is the impact?"],
    ],
  }),
  discussion({
    title: "Strategies for each source of conflict",
    prepare: 10,
    share: 5,
    steps: ["In your groups, think about the conflict one of you has experienced in the past.", "Discuss what potential source(s) this conflict is stemming from.", "Then, discuss what 1-2 strategies you would use to start resolving the conflict. Note: You can review the strategies provided in the table above to help you brainstorm."],
    side: [cls(22), CAPTURE],
    prompt: "In your groups, think about the conflict one of you has experienced in the past. Discuss:",
    lenses: [
      ["The conflict", "The conflict one of you has experienced in the past"],
      ["Sources", "What potential source(s) is this conflict stemming from?"],
      ["Strategies", "What 1-2 strategies would you use to start resolving the conflict?"],
    ],
  }),
  discussion({
    title: "What type of interest is this?",
    prepare: 5,
    classWide: true,
    steps: ["As a class, read the statement.", "Discuss what type of interest it is."],
    side: [cls(23), CAPTURE],
    prompt: "“People have no idea how to navigate to their dashboard; just put a blue button on the bottom right of the screen.”",
    look: { look: "venn", verdictLabel: "What type of interest is this?", verdicts: ["Substantive", "Procedural", "Psychological"] },
    lenses: [
      ["The position", "What is the speaker asking for?"],
      ["The interest", "What do they need underneath it?"],
    ],
  }),
  lpmActivity(
    {
      id: "sasm-reframe",
      title: "Activity: Reframing",
      kind: "tbl",
      type: "Activity",
      p: 10,
      s: 5,
      page: "Group template slide 13",
      steps: ["In your groups, read the statements provided.", "For each statement, identify the position and interest.", "Write down a reframed statement and compare.", SHARE],
      note: "",
      banner: "Reframing · position and interest",
      tbl: { cols: ["Statement", "Position", "Interest", "Reframed statement"], rows: ["Statement 1", "Statement 2", "Statement 3", "Statement 4"], w: "minmax(110px,.5fr) 1fr 1fr 1fr" },
    },
    "sasm",
  ),
  discussion({
    title: "Listening effectively",
    prepare: 7,
    classWide: true,
    steps: ["Effectively communicating through conflict requires empathy between all parties. Leaders who listen to understand, rather than respond, can respond better to their teams’ needs.", "As a class, discuss the questions."],
    side: [cls(24), CAPTURE],
    prompt: "Effectively communicating through conflict requires empathy between all parties. Leaders who listen to understand, rather than respond, can respond better to their teams’ needs.",
    lenses: [
      ["Why it matters", "Why is listening crucial to effective communication?"],
      ["Sender and receiver", "What effects does listening have on both the sender and the receiver?"],
    ],
  }),
  aiActivity({
    title: "Prepare to facilitate conflict",
    prepare: 15,
    share: 5,
    steps: ["Open your LLM and paste the Conflict Prep Partner Prompt.", "Work through the three steps with your peer mirror: issues and dynamics, interests, and settlement.", "Review the summary, the three strategic moves, and the three red flags.", SHARE],
    side: [trainer("From the Master Prompt Library, Lesson 4, section 4.5 Addressing conflict. It prepares the role-play that follows.")],
    prompt: "Analyze the MCT Technologies conflict and design your strategy for the meeting before you facilitate it.",
    fields: [
      ["issues", "Issues and dynamics", "What you see as the primary issues, and the history fueling the conflict", 2],
      ["interests", "Interests behind the positions", "Why each party wants what they want", 2],
    ],
    template: CONFLICT_PROMPT,
    lenses: [
      ["Our strategy", "The 2-sentence recap of your final strategy"],
      ["3 strategic moves", "Concise steps toward settlement"],
      ["3 red flags", "“Look out for” behaviors that signal a low willingness to settle"],
    ],
  }),
  {
    title: "Practice addressing sources of conflict",
    kind: "Activity",
    prepare: 5,
    share: 25,
    steps: steps([
      "In small groups, determine who will play each role: Business Owner, Product Manager, Development Manager, and Scrum Master.",
      "Role-play a conflict resolution session with the Scrum Master facilitating. You can review the scenario slides as needed. Scrum Master: Using the tools covered in this lesson, identify the sources of conflict, strategies to address the sources of conflict, and help the group move to a collaborative resolution.",
      "Discuss the outcomes of the role play and make notes.",
      SHARE,
    ]),
    side: [grp(14), trainer("The roles follow the parties in the Master Prompt Library’s Conflict Prep Partner prompt. Use the scenario slides of the course for the full story.")],
    board: "as-roleplay",
    config: {
      scenarios: [
        {
          title: "MCT Technologies",
          text: [
            "The InsightFlow dashboard is under high delivery pressure. The Business Owner wants it whatever it takes; the Development Manager’s Data team is already 40% over capacity.",
            "The Scrum Master facilitates a conflict resolution session: identify the sources of conflict, strategies to address them, and help the group move to a collaborative resolution.",
          ],
          roles: [
            ["Business Owner", "Values innovation; currently taking a “whatever-it-takes” position."],
            ["Product Manager", "The InsightFlow PM: high delivery pressure, and high substantive importance on launching the dashboard."],
            ["Development Manager", "Values stability; overseeing the Data team, currently 40% over capacity."],
            ["Scrum Master", "Facilitates the session: identifies the sources of conflict and the strategies to address them, and helps the group move to a collaborative resolution."],
          ],
        },
      ],
    },
    ...BOARD,
  },
  discussion({
    title: "The impact of missing people",
    prepare: 7,
    classWide: true,
    steps: ["One key to a successful problem-solving workshop is ensuring that everyone on the ART actively participates. Your role is to make sure everyone attends and understands how important their involvement is.", "As a class, discuss the questions."],
    side: [cls(25), CAPTURE],
    prompt: "One key to a successful problem-solving workshop is ensuring that everyone on the ART actively participates. Your role is to make sure everyone attends and understands how important their involvement is. As a class, discuss:",
    lenses: [
      ["Effect on the event", "How would missing team members affect the effectiveness of the event?"],
      ["What to say", "What can you say to those who might not attend to stress why their presence matters?"],
    ],
  }),
];

const lesson5: ActivitySpec[] = [
  discussion({
    title: "Define the purpose, intent, and outcome for a SAFe event",
    prepare: 10,
    share: 5,
    steps: ["In your groups, select a SAFe event other than the team sync.", "Then, in a few words, define the purpose, intent, and outcome for the event.", "Discuss how you might share these considerations with your teams. Avoid saying “SAFe Says”.", SHARE],
    side: [grp(15)],
    prompt: "In your groups, select a SAFe event other than the team sync. Then, in a few words:",
    look: { examples: ["PI Planning", "Iteration Planning", "Backlog Refinement", "Iteration Review", "Iteration Retrospective", "System Demo", "Inspect & Adapt"] },
    lenses: [
      ["Purpose", "Define the purpose for the event"],
      ["Intent", "Define the intent for the event"],
      ["Outcome", "Define the outcome for the event"],
      ["How we share it", "How might you share these considerations with your teams, without saying “SAFe Says”?"],
    ],
  }),
  discussion({
    title: "Mastering timeboxes",
    prepare: 10,
    classWide: true,
    steps: ["Timeboxes are focus tools, not strict progress limits. Use professional judgment to adjust them based on energy, progress, and psychological safety.", "As a class, discuss the questions."],
    side: [cls(26), CAPTURE],
    prompt: "Timeboxes are focus tools, not strict progress limits. Use professional judgment to adjust them based on energy, progress, and psychological safety.",
    look: { look: "dial", dial: { label: "How do you hold timeboxes today?", low: "Strictly, always", high: "Flexibly, by judgment" } },
    lenses: [
      ["Stuck to it", "Reflect on a time you stuck to a timebox despite potential breakthroughs. What was the result?"],
      ["Extended it", "Have you extended a timebox only to see the discussion go off track? What did you miss?"],
      ["The balance", "How do you balance timing expectations with achieving high-quality outcomes?"],
    ],
  }),
  discussion({
    title: "Protecting and utilizing the IP Iteration",
    prepare: 10,
    share: 5,
    steps: ["In your groups, prepare answers to the questions based on the information on the previous slide.", SHARE],
    side: [grp(16)],
    prompt: "In your groups, prepare answers to the following questions based on the information on the previous slide.",
    lenses: [
      ["Ask the team", "What questions can you ask your team to learn their ideas for how best to use the IP Iteration?"],
      ["The hackathon", "How can you show that the hackathon is an important investment?"],
      ["Spillover", "Why in this case could using the IP Iteration to complete spillover work hurt the long-term performance of the ART?"],
    ],
  }),
  // The problem-solving workshop, on the board the RTE and SPC classes use: one shared board for its steps.
  {
    title: "Problem-solving workshop: agree on the problem",
    kind: "Activity",
    prepare: 10,
    shareLabel: "Duration",
    steps: "Step 1: Working in your groups, build this problem-solving board\nStep 2: Choose one person’s context to define the problem and create a clear problem statement\nStep 3: Capture the statement in the ‘Original problem statement’ section",
    side: [trainer("The board's six boxes: 1. Original problem statement, 2. Root cause analysis, 3. Biggest root cause, 4. Restate problem, 5. Brainstorm solutions, 6. Identify improvement backlog items. The fishbone bones are People, Process, Tools, Work and Environment.")],
    board: "rca",
    config: { rstep: "agree", shared: "sasm-problem-solving" },
    ...BOARD,
  },
  {
    title: "Problem-solving workshop: root cause analysis",
    kind: "Activity",
    prepare: 15,
    shareLabel: "Duration",
    steps: "Step 1: Brainstorm potential causes of the problem and write down the ‘root-cause analysis’ on the template problem-solving board\nStep 2: For each cause identified, use the ‘Five Whys’ technique to get to a potential root cause",
    side: [{ title: "Example", image: "/courses/rte/rca-example.webp" }],
    board: "rca",
    config: { rstep: "rca", shared: "sasm-problem-solving" },
    ...BOARD,
  },
  {
    title: "Problem-solving workshop: restate the new problem",
    kind: "Activity",
    prepare: 7,
    shareLabel: "Duration",
    steps: "Step 1: Dot vote to identify the biggest root cause on your chart.\nStep 2: Use Pareto analysis to identify the biggest root cause. Write down the ‘biggest root cause’ on the problem-solving board.\nStep 3: Restate the problem to address the identified root cause and the economic impact of the problem under the 'restate problem' heading on the problem-solving board.",
    side: [{ title: "Example", text: "We did not have the ability to measure or test the full electrical load on vehicles in real operating conditions.\n\nImpact:\nWe had to upgrade the deployed power distribution system beyond what was specified. Major cost and schedule overrun." }],
    board: "rca",
    config: { rstep: "restate", shared: "sasm-problem-solving" },
    ...BOARD,
  },
  {
    title: "Problem-solving workshop: brainstorm solutions",
    kind: "Activity",
    prepare: 7,
    share: 7,
    steps: "Step 1: Individually brainstorm and write ideas on sticky notes and put them up on the board\nStep 2: After all ideas are captured, discuss them as a team\nStep 3: Organize ideas into affinity groups\nStep 4: Dot vote to reveal the top contenders to add to ‘identify improvement backlog items’ on the problem-solving board\nStep 5: Be prepared to share your original problem, new problem statement, and backlog improvement item ideas with the class",
    side: [],
    board: "rca",
    config: { rstep: "brainstorm", shared: "sasm-problem-solving" },
    ...BOARD,
  },
  discussion({
    title: "Avoiding root cause dead-ends",
    prepare: 10,
    share: 5,
    steps: ["The CareConnect team is working 14-hour days. They believe the problem is that they don’t have enough people.", "As a group, discuss what powerful questions you can ask to move past the dead end of “we need more people” to the root cause.", SHARE],
    side: [cls(27), CAPTURE],
    prompt: "The CareConnect team is working 14-hour days. They believe the problem is that they don’t have enough people.",
    lenses: [
      ["Powerful questions", "What powerful questions can you ask to move past the dead end of “we need more people” to the root cause?"],
      ["Possible root causes", "What might the questions uncover?"],
    ],
  }),
  aiActivity({
    title: "Using AI to improve problem statements",
    prepare: 15,
    share: 5,
    steps: [
      "In your groups, practice using AI to improve problem statements. Write a 2-sentence problem statement based on the scenario provided. Sentence 1: What, when, and where. Sentence 2: The impact.",
      "Open your LLM and paste the Problem Statement Coach prompt. Add your drafted problem statement from above.",
      "Iterate based on feedback until the AI awards you a \"Certified Well-Defined\" badge.",
      SHARE,
    ],
    side: [grp(17)],
    prompt: "Write a 2-sentence problem statement based on the scenario provided, then improve it with the Problem Statement Coach.",
    tabs: ["1 · Draft the statement", "2 · Ask the coach", "3 · Certified?"],
    fields: [
      ["s1", "Sentence 1: What, when, and where", "What happens, when, and where", 2],
      ["s2", "Sentence 2: The impact", "The impact, without blame or a solution", 2],
    ],
    template: `${PROBLEM_PROMPT}\n\nMy draft problem statement (send it after the coach is ready):\n{field:s1} {field:s2}`,
    grade: { rows: ["s1", "s2"], cols: ["What", "When", "Where", "Impact"] },
    lenses: [
      ["The coach’s questions", "What the coach asked you to improve"],
      ["Our certified statement", "The final refined version, once it earns the “Certified Well-Defined” badge"],
    ],
    shareLabel: "What we share with the class",
  }),
  discussion({
    title: "Share your best brainstorming ideas",
    prepare: 10,
    classWide: true,
    steps: ["As a class, share your best brainstorming life hacks."],
    side: [cls(28), CAPTURE],
    prompt: "As a class, share your best brainstorming life hacks on the following:",
    lenses: [
      ["Silent Start", "How do you ensure every voice is heard before the “loudest person” speaks? (e.g., Brainwriting, 1-2-4-ALL)"],
      ["Rapid Generation", "What are your favorite tricks for breaking through “idea block” and generating high-volume divergent options"],
      ["The Selection", "Once you have a mountain of ideas, how do you move the team toward a consensus without losing innovation"],
    ],
  }),
];

/** The class, lesson by lesson; every exercise runs on a board of its own. */
export const SASM_COURSE: { title: string; activities: ActivitySpec[] }[] = [
  { title: "Welcome", activities: [] },
  { title: "Introducing the SAFe Advanced Scrum Master", activities: lesson1 },
  { title: "Improving Flow", activities: lesson2 },
  { title: "Building High-Performing Teams", activities: lesson3 },
  { title: "Addressing Conflict", activities: lesson4 },
  { title: "Improving ART Performance", activities: lesson5 },
  { title: "Get Certified", activities: [] },
];

