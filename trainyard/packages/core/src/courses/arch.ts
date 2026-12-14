// SAFe for Architects (ARCH) 6.0, lesson by lesson: every exercise from the course's Remote
// Classroom and Remote Group document templates, with the template's questions and guidance, worked
// on the class board's templates (discussion cards, tables, the Epic hypothesis statement, videos).
// The running case is Terrific Transport Corporation (TTC), as in the LPM class.
//
// © Scaled Agile, Inc. Used under the Scaled Agile partner agreement; not covered by this
// repository's Apache License 2.0. See NOTICE.md in this folder.

import type { ActivitySpec } from "../activities.js";
import { lpmActivity, type LpmExercise } from "./lpm.js";

const SHARE = "Be prepared to share with the class.";
const CLS = (n: number) => `Classroom template slide ${n}`;
const GRP = (n: number) => `Group template slide ${n}`;
/** A table whose rows are the template's questions, each with room for the group's answer. */
const qa = (rows: string[], head = "Your answer") => ({ cols: ["Question", head], rows, w: "minmax(220px,1fr) 2fr" });
const ARTS = ["Consumer Solutions ART", "Fulfillment and Logistics ART"];

interface ArchExercise extends LpmExercise {
  /** Pictures and links shown beside the exercise. */
  refs?: { title: string; image?: string; url?: string; instructorOnly?: boolean }[];
}

interface ArchLesson {
  t: string;
  ex: ArchExercise[];
}

const ENABLER_ROADMAP = (features: string[][], enablers: string[]) => ({
  cols: ["PI and its Features", "Enablers you place here", "Why this PI"],
  rows: ["PI 1 (Grow loyalty and profitability)", "PI 2 (Grow Order Volume)", "PI 3 (Smart Order Routing)"].map((pi, i) => `${pi}\nFeatures: ${features[i]!.join(", ")}`),
  w: "minmax(220px,1.2fr) 1fr 1fr",
  hints: {},
  enablers,
});

export const ARCH_LESSONS: ArchLesson[] = [
  {
    t: "Exemplifying Agile Architecture",
    ex: [
      { id: "a1-1", title: "Activity: Experience and expectations", kind: "disc", type: "Activity", p: 0, s: 0, page: CLS(10), steps: ["Each learner places themselves on the experience graph: No Agile experience, No previous SAFe courses, 2+ SAFe Courses, 5+ PIs of SAFe experience.", "What do you expect to learn from this course? Add a sticky note for each expectation you have for this course.", "We will revisit them at the end of the course to ensure we’ve met your expectations."], note: "Your instructor will tailor this offering to your experience and expectations where possible.", qs: ["Where are you? No Agile experience · No previous SAFe courses · 2+ SAFe Courses · 5+ PIs of SAFe experience", "What do you expect to learn from this course?"], cols: 2 },
      { id: "a1-2", title: "Discussion: What is architecture?", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(12), steps: ["What are some characteristics of traditional architecture?", "Add a word or short phrase for some characteristics of traditional architecture to each sticky note."], note: "", qs: ["What are some characteristics of traditional architecture?"] },
      { id: "a1-3", title: "Discussion: What is Agile architecture?", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(13), steps: ["What are some characteristics of Agile architecture?", "Add one word or short phrase for some characteristics of Agile architecture to each sticky note."], note: "", qs: ["What are some characteristics of Agile architecture?"] },
      { id: "a1-4", title: "Discussion: Mindset shift", kind: "disc", type: "Discussion", p: 0, s: 0, page: `${CLS(14)} and 15`, steps: ["As a class, discuss the issues you are facing (or anticipate facing) in shifting toward an Agile architecture mindset.", "Add each issue to a sticky note and place it on the Potential Issues board.", "We will move the issues to the Resolved Board as we address them throughout the course."], note: "Come back to this board at the end of each lesson and move the issues the lesson resolved.", qs: ["Potential Issues: what are some potential issues in shifting toward an Agile architecture mindset?", "Resolved: issues we have addressed in the course"], cols: 2 },
      { id: "a1-5", title: "Activity: Role identification and team formation", kind: "tbl", type: "Activity", p: 0, s: 0, page: CLS(16), steps: ["Circle your architecture role, strengths, and weaknesses in the Digital Student Workbook.", "Place your name in your assigned group for your architecture role."], note: "", tbl: { cols: ["Architect role", "Group A", "Group B", "Group C", "Group D", "Group E"], rows: ["Enterprise Architect", "Solution Architect", "System Architect"], w: "minmax(150px,1fr) repeat(5,1fr)" } },
      { id: "a1-6", title: "Activity: Shared architecture responsibility", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(2), steps: ["With your team, choose Delivery Speed or Solution Quality to discuss and complete.", "In the Architecture swim lane, insert things you believe Agile Architects must do (or produce) to enable high delivery speed or Solution quality.", "In the Inputs swim lane, insert things you believe Agile Architects need as input from other people, and write those roles in the Roles row.", "Consider important inputs, outputs, and flow from role-to-role.", "Be prepared to share your insights with the class."], note: "", banner: "Delivery Speed or Solution Quality? Write your choice in the first row.", tbl: { cols: ["Swim lane", "Enterprise Architects", "Solution Architects", "System Architects"], rows: ["Our focus: Delivery Speed or Solution Quality", "Architecture: what Agile Architects must do (or produce)", "Inputs: what they need from others", "Roles that produce the inputs"], w: "minmax(200px,1fr) repeat(3,1fr)" } },
      { id: "a1-7", title: "Discussion: SAFe Principles at scale", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(3), steps: ["Select a SAFe Principle with your group.", "Discuss specific ways you would apply it in your organization as an Enterprise Architect, a Solution Architect, and a System Architect.", "Be prepared to share your insights with the class."], note: "", tbl: qa(["SAFe Principle", "How does the principle apply to Enterprise, Solution, or System Architecture?", "Are there any principles that don’t apply to Architects?"]) },
    ],
  },
  {
    t: "Architecting for DevOps and Release on Demand",
    ex: [
      { id: "a2-v1", title: "Video: What is DevOps?", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/eM4WBHsac7Cmb2uYqp4Bat" },
      { id: "a2-v2", title: "Video: Formula 1 Pit Stops 1950 and Today", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://www.youtube.com/watch?v=RRy_73ivcms" },
      { id: "a2-v3", title: "Video: Continuous Delivery Pipeline", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/1AiYZ5hNv6Pw1uYjArZqz8" },
      { id: "a2-1", title: "Discussion: Continuous Exploration", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(4), steps: ["As a group, discuss each question posed on the table and document your main ideas in the space provided.", SHARE], note: "", tbl: qa(["How do Architects participate in defining the hypothesis?", "How do Architects contribute to the definition of MVPs and MMFs?", "What is the role of the Architect in work prioritization?"]) },
      { id: "a2-2", title: "Discussion: Continuous Integration", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(5), steps: ["As a group, discuss each question posed on the table and document your main ideas in the space provided.", SHARE], note: "", tbl: qa(["How does your current architecture enable Continuous Integration?", "How does your current architecture inhibit Continuous Integration?", "How can you enhance your architecture to enable continuous testing?", "How can you enhance your architecture to enable automation?"]) },
      { id: "a2-3", title: "Activity: Consider the full supply chain", kind: "tbl", type: "Activity", p: 0, s: 0, page: CLS(17), steps: ["As a class, discuss the implication of integrating across internal and external Suppliers.", "Capture your thoughts in the table."], note: "", tbl: qa(["Are your Suppliers able to support Continuous Integration?", "Do the contracts encourage or discourage Continuous Integration?", "What actions can you take to create Continuous Integration across the supply chain?"]) },
      { id: "a2-4", title: "Discussion: Continuous Deployment", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(6), steps: ["As a group, discuss each question posed on the table and document your main ideas in the space provided.", SHARE], note: "", tbl: qa(["How long do your deployments currently take?", "What would it take to fully automate the deployment of a typical Feature?", "What immediate changes need to be implemented to decouple deploy from release?", "What immediate changes would need to be implemented to enable full-stack telemetry?", "What are the first steps you would take to architect for recoverability?"]) },
      { id: "a2-5", title: "Discussion: Release on Demand", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(7), steps: ["As a group, discuss each question posed on the table and document your main ideas in the space provided.", SHARE], note: "", tbl: qa(["What is the role of the Architect in enabling Release on Demand?", "What is the role of the Architect in decoupling release elements?", "What is the architecture focus when architecting for operations?", "What is the role of the Architect in measuring business value?"]) },
    ],
  },
  {
    t: "Aligning Architecture with Business Value",
    ex: [
      { id: "a3-v1", title: "Video: TTC History and Business Context", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/Wb7FpKYS2AKBV12Z1TVhaU" },
      { id: "a3-v2", title: "Video: TTC All Hands Meeting", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/nrQRu9BF4Vzm8Z3sM5FF5z" },
      { id: "a3-1", title: "Discussion: Strategic Themes, portfolio canvas, and Portfolio Vision", kind: "tbl", type: "Discussion", p: 0, s: 0, page: CLS(18), steps: ["As a class, discuss each question posed on the table.", "Capture your thoughts in the table."], note: "", tbl: qa(["How should Enterprise Architects influence Strategic Themes, portfolio canvases, and Portfolio Visions?", "What can Enterprise Architects provide to help influence these artifacts?", "How do these artifacts influence architecture?", "What is the role of the System or Solution Architect in influencing Strategic Themes, portfolio canvases, and Portfolio Visions?"]) },
      { id: "a3-2", title: "Discussion: The Architect’s role in organizing around value", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(19), steps: ["As a class, discuss the three questions.", "Add a sticky note for each idea."], note: "", qs: ["What information could architects contribute to Value Stream and ART identification?", "What would the likely outcome be without input from architects?", "Brainstorm ways to ensure architect participation in these workshops at your organization."] },
      { id: "a3-3", title: "Activity: Map systems to the Operational Value Stream", kind: "ovs", type: "Activity", p: 0, s: 0, page: GRP(8), steps: ["With your group, map the systems to the value stream segments they support: link each system to its steps.", "A system linked to several steps is a cross-segment system; one linked to a single step is a one-segment system.", "The Event Bus and Notification Service have already been placed on the map as examples.", SHARE], note: "", refs: [{ title: "Autonomous Delivery Program value stream", image: "/courses/arch/ovs-systems.webp", instructorOnly: true }] },
      { id: "a3-4", title: "Activity: Map ARTs and Suppliers to the Operational Value Stream", kind: "ovs", type: "Activity", p: 0, s: 0, page: GRP(9), steps: ["In your group, map the following ARTs and Suppliers to the value stream: Consumer Solutions ART, Fulfillment & Logistics ART, Autonomous vehicle platform Supplier, Corporate systems Supplier.", "The Fleet Solutions ART has already been placed on the map as an example.", SHARE], note: "", refs: [{ title: "Autonomous Delivery Program Operational Value Stream", image: "/courses/arch/ovs-arts.webp", instructorOnly: true }] },
      { id: "a3-5", title: "Activity: Which ART will you be on?", kind: "tbl", type: "Activity", p: 0, s: 0, page: CLS(20), steps: ["Record which ART each group belongs to.", "Your group works as the architects of this ART for the rest of the simulation."], note: "", tbl: { cols: ["ART", "Groups"], rows: ARTS, w: "minmax(220px,1fr) 2fr" } },
      { id: "a3-6", title: "Activity: System Architect responsibilities", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(10), steps: ["To contribute effectively to your ART as System Architects at TTC, you will need to know the information listed in the table.", "Discuss with your group who each of you will need to stay engaged with across the various ARTs, Suppliers, and teams.", "With your team, agree on who is responsible for each of your ART’s systems and answer the questions. Use the TTC Solution Train mapping-to-Solution architecture diagram as a resource.", SHARE], note: "", tbl: qa(["What systems am I supporting?", "What technology is it built on?", "What systems does it integrate with?", "Who builds, tests, and deploys my system?", "Who supports my system?", "Who are my Customers?"]) },
    ],
  },
  {
    t: "Developing Vision, Intent, and Roadmaps",
    ex: [
      { id: "a4-v1", title: "Video: The Umbrella – a Terrific Transport Corporation", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/mjf2EQw6RryM2pju2Xx148" },
      { id: "a4-1", title: "Discussion: Aligning architecture with Solution Context", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(21), steps: ["How does the Solution Context influence system architecture and integration?", "Consider the impacts across the Autonomous Vehicle Platform Supplier, the Fulfillment and Logistics ART, and the Consumer Solutions ART."], note: "", qs: ["Autonomous Vehicle Platform Supplier", "Fulfillment and Logistics ART", "Consumer Solutions ART"], banner: "How does the Solution Context influence system architecture and integration?" },
      { id: "a4-2", title: "Discussion: Contribute to Solution Intent", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(22), steps: ["What are ways you currently capture and communicate Solution Intent?", "Add a sticky note for each idea."], note: "", banner: "What are ways you currently capture and communicate Solution Intent?", qs: ["What type of information is collected?", "Where is the information stored and managed?", "Who creates the information and is it a collaborative process?", "Who has access to the information?", "How is the information kept current?"] },
      { id: "a4-3", title: "Discussion: The Architect’s role in the Lean QMS", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(23), steps: ["Discuss the three questions as a class.", "Add a sticky note for each idea."], note: "", qs: ["How does architecture help ensure compliance?", "What role do architects play in meeting compliance goals?", "What can architects do to accelerate delivery speed while maintaining or improving compliance?"] },
      { id: "a4-4", title: "Activity: Communicate Architecture Vision to business stakeholders", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(11), steps: ["Anthea (the CEO of TTC) sees you in the office and is interested in how the architecture is progressing. You have just a few minutes to make a great impression.", "With your group, consider the questions listed in the table and take notes on the considerations that have gone into developing the Architecture Vision.", SHARE], note: "", tbl: qa(["How does the Architecture Vision link to TTC’s Strategic Themes through the Solution Vision, portfolio canvas, and Portfolio Vision?", "What architectural tradeoffs have been made to ensure alignment with business goals?"], "Your notes") },
      { id: "a4-5", title: "Activity: Define an NFR", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(12), steps: ["As a team, write a nonfunctional requirement for the system you are responsible for at TTC.", "Step 1: name it, then say what units to measure and how.", "Step 2: set the success level to achieve, the failure level to avoid and the current level.", "Be prepared to share it with the class."], note: "", tbl: { cols: ["Field", "Your NFR"], rows: ["Step 1 · Name", "Step 1 · Scale: what units to measure", "Step 1 · Meter: the method of measurement", "Step 2 · Target: success level to achieve", "Step 2 · Constraint: failure level to avoid", "Step 2 · Baseline: current level"], w: "minmax(220px,1fr) 2fr" } },
      { id: "a4-6", title: "Activity: Place Enablers on PI Roadmaps (Consumer Solutions ART)", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(13), steps: ["With your team, find the PI Roadmap for your ART.", "Place each Enabler into the Program Increment (PI) where you believe it should be to support Feature delivery: New Customer support platform, Fulfillment API integration, Cloud-based CRM, Big data platform MVP, Mobile order MVP.", "Consider the technical scope and complexity of the Enablers, the collaborations that will be required to deliver them, and the timeliness of the Features they support. Mind the Safety Audit (8/23).", "Be prepared to discuss your group’s answers."], note: "", banner: "Enablers: New Customer support platform · Fulfillment API integration · Cloud-based CRM · Big data platform MVP · Mobile order MVP", tbl: ENABLER_ROADMAP([["Tiered services and pricing", "Customer support portal with live chat", "Predictive Delivery Analytics"], ["New customer registration", "Platform-independent order capture", "BI system integration"], ["Location-based order routing", "Order status tracking and reporting"]], []) },
      { id: "a4-7", title: "Activity: Place Enablers on PI Roadmaps (Fulfillment and Logistics ART)", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(14), steps: ["With your team, find the PI Roadmap for your ART.", "Place each Enabler into the PI where you believe it should be to support Feature delivery: New parcel RFID system, Fulfillment system APIs, Vehicle operation API integration, Lockbox integration, Cloud-based fulfillment system.", "Consider the technical scope and complexity of the Enablers, the collaborations that will be required to deliver them, and the timeliness of the Features they support. Mind the Safety Audit (8/23).", "Be prepared to discuss your group’s answers."], note: "", banner: "Enablers: New parcel RFID system · Fulfillment system APIs · Vehicle operation API integration · Lockbox integration · Cloud-based fulfillment system", tbl: ENABLER_ROADMAP([["Expedited fulfillment", "Load optimization algorithms", "Secure lockbox (digital)", "Enhanced parcel tracking"], ["Split-load fulfillment", "Secure lockbox (mechanical)", "BI system integration"], ["Vehicle communications and tracking", "Parcel tracking", "Pick-up and drop-off notification"]], []) },
    ],
  },
  {
    t: "Preparing Architecture for PI Planning",
    ex: [
      { id: "a5-v1", title: "Video: Introduction to PI Planning", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/3ye8YE7xdiA5mV9aD4VUUv" },
      { id: "a5-1", title: "Activity: Define an Enabler Feature", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(15), steps: ["With your team, define the Enabler Feature for your ART using the Enabler worksheet.", "Consumer Solutions ART: Fulfillment API Integration. Fulfillment and Logistics ART: Vehicle Operations API Integration.", "The reference roadmaps and the sample worksheet are provided in the workbooks.", SHARE], note: "", tbl: { cols: ["Enabler worksheet", "Your definition"], rows: ["Enabler Feature: a short phrase providing name and context", "Enabler description: briefly describe the Enabler", "Benefit hypothesis: proposed measurable benefit to the end user", "Acceptance criteria: determines whether the implementation is correct and delivers the proposed business benefits"], w: "minmax(240px,1fr) 2fr", hints: { "Enabler Feature: a short phrase providing name and context": ["Fulfillment API Integration", "Vehicle Operations API Integration"] } } },
      { id: "a5-v2", title: "Video: Calculating WSJF to Prioritize the Program Backlog", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/goZwLYxVTmWTmQarHprMJh" },
      { id: "a5-2", title: "Activity: WSJF prioritization", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(16), steps: ["With your team, choose one business Feature and two Enabler Features from your ART’s PI Roadmap.", "Conduct a weighted shortest job first analysis of the three items: CoD = User business value + Time criticality + RR, OE value; WSJF = CoD / Job size.", "The first line is an example: 2 + 3 + 4 = 9, 9 / 3 = 3.", SHARE], note: "", tbl: { cols: ["Feature", "User business value", "Time criticality", "RR, OE value", "CoD", "Job size", "WSJF"], rows: ["Sample Feature: 2 + 3 + 4 = 9 ÷ 3 = 3", "Business Feature", "Enabler Feature 1", "Enabler Feature 2"], w: "minmax(200px,1.6fr) repeat(6,1fr)" } },
      { id: "a5-3", title: "Discussion: Negotiating business and technical priorities", kind: "disc", type: "Discussion", p: 0, s: 0, page: GRP(17), steps: ["In your teams, discuss the three questions.", SHARE], note: "", qs: ["What conversations would you have with Product Management?", "How would you leverage WSJF in this situation?", "What else might you do to ensure the ART has balanced its commitments well across the backlog?"] },
      { id: "a5-4", title: "Activity: Solution Train pre-PI Planning", kind: "disc", type: "Activity", p: 0, s: 0, page: GRP(18), steps: ["Pair with a group on a different ART to develop a Solution Architecture Vision briefing to be delivered during the pre-PI Planning session.", "Consider the four factors. You may use any assets available in the workbook or the handout.", "Be prepared to share your briefing with the class."], note: "", qs: ["Architectural runway needed", "Enablers needed", "Dependencies managed", "Impact to Vision"], cols: 2 },
    ],
  },
  {
    t: "Coordinating Architecture throughout PI Planning",
    ex: [
      { id: "a6-1", title: "Activity: Prepare the architecture briefing", kind: "disc", type: "Activity", p: 0, s: 0, page: GRP(19), steps: ["Work with your group to draft the architecture Vision and development practices briefing for your ART, considering the four questions.", "One person from each ART should present their ART’s briefing to the class. Be prepared for questions."], note: "", banner: "Architectural briefing’s key points", qs: ["What are the key architectural themes that support the PI Roadmap?", "What Enablers are in scope, and how do they link to business Features?", "What NFRs, design patterns, and/or tech standards may be important?", "What are the major touch points with other ARTs and Suppliers?"], cols: 2 },
      { id: "a6-2", title: "Activity: Resolving the risk", kind: "disc", type: "Activity", p: 0, s: 0, page: GRP(20), steps: ["Release Train Engineer (RTE), Ethan Pascal, requests your assistance to help resolve a program risk. The Fulfillment team on the Fulfillment and Logistics ART has a task to build an Op-Link API to connect the Fulfillment system to Vehicle Operations.", "During team breakouts, they realized that they greatly underestimated the amount of work involved, which jeopardizes the delivery of the Vehicle Operations API Integration Enabler.", "As a group, discuss each question and document your main ideas.", "Be prepared to share your thoughts with the class."], note: "", banner: "The Op-Link API was greatly underestimated: the Vehicle Operations API Integration Enabler is at risk.", qs: ["What may be constraining the Fulfillment team?", "What is the potential business impact of the risk?", "What tradeoffs may need to be made to resolve the risk?"] },
      { id: "a6-3", title: "Activity: Identify additional risks to ROAM", kind: "disc", type: "Activity", p: 0, s: 0, page: GRP(21), steps: ["Consider the Op-Link API mitigation plan that Oxana announced during PI Planning (moving the Enabler to the Consumer Solutions ART to reduce delivery risk).", "Within your team, discuss what additional risks could possibly surface.", SHARE], note: "", qs: ["Identify additional risks that could possibly surface during PI Planning"] },
    ],
  },
  {
    t: "Supporting Continuous Delivery during PI execution",
    ex: [
      { id: "a7-1", title: "Activity: Participating in demos", kind: "tbl", type: "Activity", p: 0, s: 0, page: GRP(22), steps: ["In your group, discuss which Iteration Reviews you will attend in TTC’s first iteration and what you are looking for in those reviews. What will you demo in your Iteration Review?", "What will you be watching for in the first System Demo? What will you showcase in it?", "What will you be watching for in the Solution Demo at the end of the first PI? What will you showcase in it?", "Write your answers in the table and be prepared to discuss."], note: "", tbl: { cols: ["Demo", "What you will watch for", "What you will showcase"], rows: ["1. Iteration reviews", "2. System Demo", "3. First PI’s final Solution Demo"], w: "minmax(200px,1fr) 1.5fr 1.5fr" } },
      { id: "a7-2", title: "Activity: Retrospective", kind: "disc", type: "Activity", p: 0, s: 0, page: GRP(23), steps: ["In your group, conduct a retrospective of this course so far.", "Answer these questions from your role’s perspective.", SHARE], note: "", qs: ["What went well?", "What didn’t go well?", "What needs improvement?"] },
    ],
  },
  {
    t: "Supporting New Strategic Themes and Value Streams",
    ex: [
      { id: "a8-1", title: "Discussion: Update NFRs in Solution Intent", kind: "disc", type: "Discussion", p: 0, s: 0, page: CLS(24), steps: ["What new NFRs should be introduced to the joint venture Solution?", "Consider scalability, availability, multi-tenancy and collaboration."], note: "Scalability: systems will probably need to scale a lot faster than before, given Globalzon’s size and customer base. Availability: new fault tolerance levels, load balancing, and infrastructure auto-scaling. Multi-tenancy: the Solution Vision calls out onboarding additional B2B partners. Collaboration: who you might collaborate with to identify NFRs.", banner: "What new NFRs should be introduced to the joint venture Solution?", qs: ["Scalability", "Availability", "Multi-tenancy", "Collaboration: who would you work with to identify NFRs?"], cols: 2 },
      { id: "a8-2", title: "Discussion: Consider Enterprise architecture strategy", kind: "tbl", type: "Discussion", p: 0, s: 0, page: GRP(24), steps: ["Read the Enterprise Architect article in your workbook.", "As a group, decide which strategy you would like to address: Choice of technology and usage, Solution architecture strategy, Infrastructure strategy, Inter-program collaboration, or Implementation strategy.", "List how you might address it.", SHARE], note: "", refs: [{ title: "Enterprise Architect article", url: "https://framework.scaledagile.com/enterprise-architect/" }], tbl: { cols: ["", "Your group"], rows: ["The strategy you chose", "How you might address it"], w: "minmax(200px,1fr) 2fr", hints: { "The strategy you chose": ["Choice of technology and usage", "Solution architecture strategy", "Infrastructure strategy", "Inter-program collaboration", "Implementation strategy"] } } },
      { id: "a8-3", title: "Activity: Write an Epic hypothesis statement", kind: "epic", type: "Activity", p: 0, s: 0, page: GRP(25), steps: ["Leveraging the as-is and to-be architecture models and other assets (Strategic Themes, Value Streams, portfolio canvas, and Vision) provided earlier, develop an Epic hypothesis statement for migrating TTC’s autonomous delivery fulfillment platform to the Cloud.", "Use the template in the workbook as a guide.", "Be prepared to share your answers with the class."], note: "The Lean business case template in the workbook goes further: scope, MVP Features, costs, returns and the Go / No-Go." },
    ],
  },
  { t: "Leading as an Architect during a Lean-Agile transformation", ex: [] },
  {
    t: "Practicing SAFe",
    ex: [
      { id: "a10-v1", title: "Video: SAFe Certification Benefits", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/ZBApxfn8gYh7W2EpeoEKm4" },
      { id: "a10-v2", title: "Video: Welcome to SAFe Studio", kind: "vid", type: "Overview", p: 0, s: 0, page: "Course videos", steps: ["Watch the video."], note: "", url: "https://share.vidyard.com/watch/gVKoXTdr1PSuZdcMFEoawa" },
    ],
  },
];

// TTC's Autonomous Delivery Program operational value stream, as the group template draws it: the
// systems to map are listed unlinked, the Event Bus and Notification Service already on every step,
// and the Fleet Solutions ART placed as the example train.
const TTC_STEPS = ["Receive delivery order", "Route order for fulfillment", "Dispatch vehicle", "Fulfill order", "Collect payment"];
const TTC_SYSTEMS = ["Fleet Management", "Vehicle Operations", "Vehicle Systems", "Fulfillment", "Parcel Management", "Inventory Management", "CRM", "Order Management", "Customer Experience Management", "3rd Party Fulfillment Marketplace", "Financial Management"];
const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const TTC_OVS = {
  id: "class-vsi",
  name: "Autonomous Delivery Program",
  type: "fulfilment",
  description: "TTC’s autonomous delivery: from the customer’s delivery order to the collected payment (Manage customer before it, Support after it).",
  customers: "TTC’s delivery customers",
  trigger: "Delivery Trigger: a delivery order",
  value: "Delivery End: order delivered, payment collected",
  valueToEnterprise: "Payment for the delivery",
  valueToCustomer: "The parcel delivered by an autonomous vehicle",
  steps: TTC_STEPS.map((n, i) => ({ id: "s" + (i + 1), name: n, actor: i === 0 ? ("customer" as const) : ("staff" as const) })),
  systems: [
    { id: "event-bus", name: "Event Bus", note: "Example: supports every segment", stepIds: TTC_STEPS.map((_, i) => "s" + (i + 1)) },
    { id: "notification-service", name: "Notification Service", note: "Example: supports every segment", stepIds: TTC_STEPS.map((_, i) => "s" + (i + 1)) },
    ...TTC_SYSTEMS.map((n) => ({ id: id(n), name: n, stepIds: [] as string[] })),
  ],
  groups: [],
  devStreams: [],
  arts: [{ id: "fleet-solutions", name: "Fleet Solutions ART (example)", people: 0, locations: "", systemIds: [] as string[] }],
  updatedAt: "2026-01-01T00:00:00.000Z",
};

function archActivity(e: ArchExercise): ActivitySpec {
  const { refs, ...rest } = e;
  const a = lpmActivity(rest, "arch");
  // The exercise bar pages through the steps by their "Step n:" labels.
  a.steps = e.steps.map((t, i) => `Step ${i + 1}: ${t}`).join("\n");
  // The value stream exercises open the value stream identification board on TTC's value stream.
  if (e.kind === "ovs") Object.assign(a, { board: "ovs", config: { stage: e.id === "a3-3" ? 2 : 5, shared: "arch-ttc-ovs", seed: TTC_OVS } });
  if (refs?.length) a.side = [...refs, ...(a.side ?? [])];
  return a;
}

export const ARCH_COURSE: { title: string; activities: ActivitySpec[] }[] = ARCH_LESSONS.map((l) => ({ title: l.t, activities: l.ex.map(archActivity) }));
