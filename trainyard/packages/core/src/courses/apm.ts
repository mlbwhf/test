// Agile Product Management (APM) 6.0, lesson by lesson: every activity of the course's Remote Group
// Document Template (and the two of its Remote Classroom Document Template), with the template's
// wording, worked on the class board. The tables run on the grid board; the canvases (the Persona
// Canvas, the Value Proposition Canvas, the Business Model Canvas, the whole product model and the
// others) on the APM canvas board, laid out as in the template. The course videos sit beside the
// exercises they belong to, not as slides of their own.
//
// © Scaled Agile, Inc. Used under the Scaled Agile partner agreement; not covered by this
// repository's Apache License 2.0. See NOTICE.md in this folder. The Persona Canvas is a
// derivative of the Persona Canvas by designabetterbusiness.com (CC BY-SA 4.0); the Value
// Proposition Canvas and the Business Model Canvas are derivatives of Strategyzer AG's (CC BY 3.0).

import type { ActivitySpec } from "../activities.js";

const BOARD = { width: 1200, height: 600 };
const D = "/courses/apm";
const video = (title: string, id: string) => ({ title: `Video: ${title}`, url: `https://share.vidyard.com/watch/${id}` });
const grp = (n: number) => ({ title: "Slide", text: `Group template slide ${n}`, instructorOnly: true });
const cls = (n: number) => ({ title: "Slide", text: `Classroom template slide ${n}`, instructorOnly: true });
const trainer = (text: string) => ({ title: "Trainer note", text, instructorOnly: true });
const CARDS = { title: "Dimension Magnitude of Value Cards (PDF)", url: `${D}/dimension-magnitude-of-value-cards.pdf` };
const SHARE = "Be prepared to share with the class";
const steps = (s: string[]) => s.map((t, i) => `Step ${i + 1}: ${t}`).join("\n");
const SEGMENTS = "Medical Services, Manufacturing, Retail and Printing, Food Delivery, Specialized Items";

type Side = NonNullable<ActivitySpec["side"]>;
type Row = { title: string; editable?: boolean; placeholder?: string; band?: boolean };

/** A table of the template on the grid board: its questions down the side, the answers in the cells. */
function table(o: { title: string; kind?: string; prepare?: number; share?: number; steps: string[]; side: Side; rows: (string | Row)[]; cols: string[]; corner?: string; intro?: string; classWide?: boolean }): ActivitySpec {
  return {
    title: o.title,
    kind: o.kind ?? "Activity",
    prepare: o.prepare ?? 10,
    share: o.share ?? 5,
    steps: steps(o.steps),
    side: o.side,
    board: "matrix",
    config: { ...(o.classWide ? { classWide: true } : {}), ...(o.intro ? { intro: o.intro } : {}), corner: o.corner ?? "", cols: o.cols, rows: o.rows.map((r) => (typeof r === "string" ? { title: r } : r)) },
    ...BOARD,
  };
}

/** A canvas of the template on the APM canvas board. */
function canvas(o: { title: string; prepare?: number; share?: number; steps: string[]; side: Side; layout: string; prompt?: string; zones: [string, string, string?][]; fields?: [string, string, string][]; centre?: string; credit?: string; classWide?: boolean }): ActivitySpec {
  return {
    title: o.title,
    kind: "Activity",
    prepare: o.prepare ?? 10,
    share: o.share ?? 5,
    steps: steps(o.steps),
    side: o.side,
    board: "apm-canvas",
    config: { ...(o.classWide ? { classWide: true } : {}), layout: o.layout, ...(o.prompt ? { prompt: o.prompt } : {}), zones: o.zones, ...(o.fields ? { fields: o.fields } : {}), ...(o.centre ? { centre: o.centre } : {}), ...(o.credit ? { credit: o.credit } : {}) },
    ...BOARD,
  };
}

/** Cards sorted into columns on the APM sort board. */
function sort(o: { title: string; prepare?: number; share?: number; steps: string[]; side: Side; prompt?: string; cols: string[]; items?: string[]; add?: string | false; poolLabel?: string; rank?: boolean; axis?: [string, string]; clusters?: boolean; tones?: [string, string][]; changeCol?: number; changeLabel?: string }): ActivitySpec {
  const { title, prepare, share, steps: s, side, ...config } = o;
  return { title, kind: "Activity", prepare: prepare ?? 10, share: share ?? 5, steps: steps(s), side, board: "apm-sort", config, ...BOARD };
}

const WHOLE_PRODUCT: [string, string, string?][] = [
  ["mvp", "MVP"],
  ["core", "Core"],
  ["expected", "Expected"],
  ["augmented", "Augmented"],
  ["potential", "Potential"],
];

const lesson1: ActivitySpec[] = [
  table({
    title: "Create an experience matrix",
    prepare: 10,
    share: 0,
    classWide: true,
    steps: [
      "Individually identify and mark your experience level on the matrix in terms of: experience as a Product Owner or Product Manager, and experience with Agile, including SAFe certifications and courses.",
      "Add your name to the square that matches your experience.",
      "Form groups with a mix of experience levels.",
      "Discuss your SAFe and Product Management experience in your group. Ask questions and share experiences.",
    ],
    side: [cls(8), video("TTC History and Business Context", "Wb7FpKYS2AKBV12Z1TVhaU")],
    corner: "",
    cols: ["-5 Years of Product Management Experience", "+5 Years of Product Management Experience"],
    rows: ["+5 Years of Agile Experience", "-5 Years of Agile Experience"],
  }),
  canvas({
    title: "Key collaborators and stakeholders",
    steps: [
      "Individually, in your workbook, create a mind map of your key collaborators and stakeholders: write your name in the middle of the circle, write the names of people you consider collaborators and stakeholders around your name, and draw lines to capture relationships.",
      "With your group, identify the collaborators and stakeholders for a TTC Product Manager.",
      "Add them to the relationship they belong to.",
      SHARE,
    ],
    side: [grp(2)],
    layout: "map",
    centre: "TTC Product Manager",
    prompt: "With your group, identify the collaborators and stakeholders for a TTC Product Manager.",
    zones: [
      ["steer", "Steer the ART", "[collaborator/stakeholder]"],
      ["evolve", "Evolve the Solution", "[collaborator/stakeholder]"],
      ["align", "Align on Outcomes", "[collaborator/stakeholder]"],
    ],
  }),
];

const lesson2: ActivitySpec[] = [
  table({
    title: "What questions do you have about TTC?",
    steps: [
      "With your group, identify the growth stage for TTC’s Autonomous Delivery Vehicle.",
      "Write three questions aligned with that growth stage.",
      "Imagine you can instantly obtain the answers to the questions and write what they could be. Be sure to consider how the answer to these questions will help develop the product.",
      SHARE,
    ],
    side: [grp(3)],
    corner: "Question",
    cols: ["How it would help"],
    rows: [
      { title: "Growth Stage", band: true, editable: true, placeholder: "Type the growth stage here." },
      { title: "1.", editable: true, placeholder: "Type your question here." },
      { title: "2.", editable: true, placeholder: "Type your question here." },
      { title: "3.", editable: true, placeholder: "Type your question here." },
    ],
  }),
  table({
    title: "Selecting research techniques",
    steps: ["With your group, consider which research techniques are appropriate for TTC.", "Determine which research technique is most useful for a given question in each context.", "Add your suggested research technique for each question.", SHARE],
    side: [grp(4)],
    corner: "Question",
    cols: ["Recommended research technique"],
    rows: ["How big is the TTC market?", "What Features should we build for our target market segment?", "Should we brand the packaging and vehicle design?", "How should we sequence the delivery of key Features?", "How are we perceived vs. our competitors?", "Is our Roadmap aligned to changing Customer needs?"],
  }),
  sort({
    title: "Research game: Give Them a Hot Tub",
    steps: [
      "With your group, imagine you are Customers playing a research game for TTC’s Autonomous Delivery Vehicle.",
      "Review the proposed features for TTC’s Autonomous Delivery Vehicle and decide whether you accept, reject, or change each Feature. Move the Feature into the column.",
      "Write proposed changes for one of the features you want to change.",
      SHARE,
    ],
    side: [grp(5)],
    cols: ["Accept", "Reject", "Change"],
    items: [
      "Feature 1: GPS-enabled time-to-delivery estimates",
      "Feature 2: Handsfree access to onboard locker through a cell phone application",
      "Feature 3: Soft-serve ice cream dispenser with refrigeration and onboard speaker system",
      "Feature 4: Onboard virtual assistant",
      "Feature 5: Robotic pizza chef with onboard pizza oven",
    ],
    add: false,
    poolLabel: "Proposed features",
    changeCol: 2,
    changeLabel: "Proposed changes",
  }),
];

const lesson3: ActivitySpec[] = [
  table({
    title: "Which segment is most attractive for TTC’s Autonomous Delivery Vehicle?",
    steps: ["With your group, use the local courier services market segmentation data to answer questions.", SHARE],
    side: [grp(6)],
    intro: `Segments: ${SEGMENTS}`,
    corner: "Segments",
    cols: ["Our answer"],
    rows: ["Should TTC target this segment? Why?", "What unusual or unique needs can TTC service better than its competitors?", "Can you find a way to focus on a narrower segment?", "Could TTC’s Autonomous Delivery Vehicles create a new segment that existing Solutions cannot serve?"],
  }),
  table({
    title: "Extending the financial model of the medical market segment",
    steps: [
      "With your group, use the data in the table to identify ways to extend the initial financial model of the medical services delivery segment to help TTC determine if this is an attractive segment.",
      "Consider the following: Which data might be obtained from external sources? Which data is based on internal factors or choices?",
      SHARE,
    ],
    side: [grp(7)],
    cols: ["Our answer"],
    rows: ["Identify ways you extend the initial financial model of the medical services delivery segment to help TTC determine if this is an attractive segment.", "Which data might be obtained from external sources?", "Which data is based on internal factors or choices?"],
  }),
  table({
    title: "Evaluating market segment fit",
    steps: ["With your group, answer the questions about TTC.", SHARE],
    side: [grp(8)],
    cols: ["Our answer"],
    rows: ["What are some potential negative applications or unintended consequences of autonomous delivery vehicles?", "Could these constitute an undesirable segment?", "How might the design of the product or service take these into account?"],
  }),
];

const lesson4: ActivitySpec[] = [
  canvas({
    title: "Develop Mary the Merchant persona",
    steps: ["Develop a persona for Mary the Merchant with your group. She is a small business owner interested in understanding how autonomous delivery vehicles can help her business.", "Add your ideas to the appropriate place on the canvas.", SHARE],
    side: [grp(9), video("TTC’s The Umbrella", "mjf2EQw6RryM2pju2Xx148")],
    layout: "persona",
    zones: [
      ["neg", "Negative Trends"],
      ["pos", "Positive Trends"],
      ["head", "Headaches"],
      ["opp", "Opportunities"],
      ["fears", "Fears"],
      ["hopes", "Hopes"],
      ["need", "Need"],
    ],
    fields: [
      ["name", "Name", "Mary"],
      ["role", "Role", "Merchant"],
    ],
    credit: "This “Persona Canvas” is a derivative of the Persona Canvas created by designabetterbusiness.com, used under CC Attribution ShareAlike 4.0 International License. http://creativecommons.org/licenses/by-sa/4.0.",
  }),
  table({
    title: "Role-play an empathy interview",
    prepare: 15,
    steps: [
      "With your group, use the TTC scenario and the empathy map as a guide to creating three questions that will help TTC's Product Management understands Mary the Merchant better.",
      "Determine who will play which roles. One volunteer role-plays Mary the Merchant, a potential TTC Customer. One volunteer role-plays a Product Manager from TTC.",
      "Role-play the empathy interview using the questions. Take notes. If you aren’t playing Mary or the Product Manager, take notes in your workbook.",
      "If time allows, swap roles and repeat with a different Mary the Merchant and Product Manager.",
      SHARE,
    ],
    side: [grp(10)],
    corner: "Questions",
    cols: ["Group 1 · Mary: [Learner name] · Product Manager: [Learner name] · Answers", "Group 2 (if time allows) · Mary: [Learner name] · Product Manager: [Learner name] · Answers"],
    rows: [
      { title: "Roles", band: true, editable: true, placeholder: "Who plays Mary, who plays the Product Manager" },
      { title: "1.", editable: true, placeholder: "Type your question here." },
      { title: "2.", editable: true, placeholder: "Type your question here." },
      { title: "3.", editable: true, placeholder: "Type your question here." },
    ],
  }),
];

const lesson5: ActivitySpec[] = [
  sort({
    title: "Let’s grow! Part 2",
    steps: [
      "With your group, organize your reasons for working at TTC by common characteristics: one idea per blue note, from the ideas you wrote in your workbook. You should have at least two each.",
      "Place notes with common themes in the same column on the chart. Ideas that didn’t fit into a theme stay in “Ideas not clustered.”",
      "Organize your reasons for working on autonomous delivery vehicles by common characteristics: one idea per orange note. You should have at least two each.",
      "Identify a theme or label for each group.",
      SHARE,
    ],
    side: [grp(11)],
    cols: ["Type Cluster Name", "Type Cluster Name", "Type Cluster Name", "Type Cluster Name"],
    clusters: true,
    poolLabel: "Ideas not clustered",
    tones: [
      ["Reason someone should join TTC", "#bcd8f2"],
      ["Reason someone should work on autonomous delivery vehicles", "#ffc58a"],
    ],
    add: "+ add your reason, Enter",
  }),
  canvas({
    title: "Find the Why",
    steps: ["With your group, arrange the labeled groups identified in the Let’s grow! activity on the appropriate level of The Golden Circle.", SHARE],
    side: [grp(12)],
    layout: "golden",
    prompt: "Arrange your cluster names from Let’s grow! on The Golden Circle.",
    zones: [
      ["why", "Why"],
      ["how", "How"],
      ["what", "What"],
    ],
  }),
  canvas({
    title: "Product Vision – Cover story",
    prepare: 15,
    steps: ["With your group, identify the target audience for the major magazine publishing the story.", "Identify and list the most compelling aspects of your cover story with the audience in mind.", SHARE],
    side: [grp(13)],
    layout: "cover",
    prompt: "ON THE COVER!",
    fields: [
      ["product", "Product name", "[Product name]"],
      ["audience", "Target Audience", "[Target Audience]"],
    ],
    zones: [
      ["cover", "Cover", "[Cover Image]"],
      ["brain", "Brain Storms", "[Brain Storms]"],
      ["quotes", "Quotes", "[Quote]"],
      ["headlines", "Headlines", "[Headline]"],
      ["images", "Images", "[Image]"],
      ["sidebars", "Sidebars", "[Sidebar]"],
    ],
  }),
  canvas({
    title: "Developing a value proposition for your offering",
    prepare: 15,
    steps: [
      "With your group, choose a TTC market segment.",
      "Think about TTC’s Customers and add to the value proposition canvas: What are their jobs? What are their pains? How does TTC create gains?",
      "Think about TTC and add items to the value proposition canvas: What Solution can TTC offer? How does this Solution relieve the Customers’ pains? How does this Solution create gains?",
      SHARE,
    ],
    side: [grp(14)],
    layout: "vpc",
    fields: [["segment", "TTC market segment", `Type your market segment here. (${SEGMENTS})`]],
    zones: [
      ["gaincreators", "Gain creators", "How does this Solution create gains?"],
      ["products", "Products & services", "What Solution can TTC offer?"],
      ["painrelievers", "Pain relievers", "How does this Solution relieve the Customers’ pains?"],
      ["gains", "Gains", "How does TTC create gains?"],
      ["jobs", "Customer jobs", "What are their jobs?"],
      ["pains", "Pains", "What are their pains?"],
    ],
    credit: "This “Value Proposition Canvas” is a derivative of the Strategyzer AG Value Proposition Canvas licensed under CC Attribution 3.0 Unported License.",
  }),
  canvas({
    title: "Develop a BMC",
    prepare: 15,
    steps: ["With your group, complete a first draft of a BMC for TTC.", "Consider which aspects you feel confident about and which aspects you imagine need more data or feedback.", SHARE],
    side: [grp(15)],
    layout: "bmc",
    zones: [
      ["segment", "Customer Segment"],
      ["value", "Value Proposition to Customer"],
      ["channels", "Channels"],
      ["relationships", "Customer Relationships"],
      ["revenue", "Revenue Streams"],
      ["resources", "Key Resources"],
      ["activities", "Key Activities"],
      ["partners", "Key Partners"],
      ["cost", "Cost Structure"],
    ],
    credit: "This “Business Model Canvas” is a derivative of the Strategyzer AG Value Proposition Canvas licensed under CC Attribution 3.0 Unported License.",
  }),
  canvas({
    title: "Organize related sets of Features and Capabilities",
    steps: ["With your group, brainstorm Features and Capabilities TTC can use to differentiate the Autonomous Delivery Vehicles.", "Place the Features and Capabilities on the appropriate layer of the whole product model."],
    side: [grp(16)],
    layout: "onion",
    zones: WHOLE_PRODUCT,
  }),
  canvas({
    title: "Create a whole product model for TTC’s Autonomous Delivery Vehicle",
    prepare: 15,
    steps: [
      "With your group, select a TTC market segment and target Customer.",
      "Design a whole product model by writing Features and Capabilities and including them on the appropriate layer of the whole product model.",
      "Consider the competitor: Who sets the bar? What is the bar?",
      SHARE,
    ],
    side: [grp(17)],
    layout: "onion",
    fields: [
      ["segment", "TTC market segment", "Type your market segment here."],
      ["who", "Who sets the bar?", "Type your answer here."],
      ["bar", "What is the bar?", "Type your answer here."],
    ],
    zones: WHOLE_PRODUCT,
  }),
];

const lesson6: ActivitySpec[] = [
  {
    title: "Consider market rhythms for optimum release timing",
    kind: "Activity",
    prepare: 15,
    share: 5,
    steps: steps([
      "The System Architect has informed the Product Management team that Customers will have to take their vans out of service for approximately one day to install the new hardware required by the Van Maintenance Advisor. Approximately one-third of your van Customers serve the local retail market, while another one-third serve the medical specimen market.",
      "Create a market rhythms chart for an entire year for TTC’s Autonomous Delivery Vehicle with your group. Add a line for each market segment considering rhythms that may impact each market. Example rhythms to consider include holiday shopping, flu season, etc.",
      "Discuss van program demand in the local retail market throughout the year. Plot expected demand during each quarter.",
      "Next, discuss van program demand in the medical specimen market. Plot expected demand during each quarter.",
      "Then, place the Hardware Release for each quarter to identify the best time to release the new hardware. Identify key times to release the new hardware while minimizing disruptions to Customers.",
    ]),
    side: [grp(18)],
    board: "apm-rhythm",
    config: {
      lines: [
        ["Local Retail Market", "#9cc04a"],
        ["Medical Specimen Market", "#f2b552"],
        ["Hardware Release", "#e0483b"],
      ],
      decide: "Key times to release the new hardware",
    },
    ...BOARD,
  },
  canvas({
    title: "How should TTC grow over time?",
    prepare: 15,
    steps: [
      "With your group, imagine how you’d grow TTC’s offering over time. Complete the research game Prune the Product Tree.",
      "What are the benefits/Features you want to offer? Represent them as apples. When do you want to offer these benefits/Features? Place the apples closer to the trunk for sooner and farther away on the branches for later.",
      "Are these benefits/Features organized in a sensible way? Move the apples as necessary around the tree.",
      "What infrastructure or Architectural Runway do you need to provide these benefits? Represent these as raindrops at the root of the tree.",
    ],
    side: [grp(19)],
    layout: "tree",
    zones: [
      ["sooner", "Apples close to the trunk: sooner", "[benefit/Feature]"],
      ["later", "Apples out on the branches: later", "[benefit/Feature]"],
      ["roots", "Raindrops at the roots", "[infrastructure]"],
    ],
  }),
  table({
    title: "Compare market rhythms chart and Prune the Product Tree",
    steps: ["With your group, compare the results of the “Consider market rhythms for optimum release timing” and “How should TTC grow over time?” activities.", "Add your own findings.", "Together, draft what you are going to present to the class."],
    side: [grp(20)],
    cols: ["Ours"],
    rows: [{ title: "Findings from our market rhythms chart and our Product Tree" }, { title: "Sharing with the class", editable: true, placeholder: "Type what you want to share from your findings." }],
  }),
  sort({
    title: "Let’s explore business value",
    steps: [
      "With your group, choose Features from the activity “How should TTC grow over time.”",
      "Create a value matrix by placing the Features in the appropriate column. Place higher-valued items toward the top of the column and lower-valued items toward the bottom.",
      SHARE,
    ],
    side: [grp(21)],
    cols: ["New Business", "Up Sell", "Retainment", "Operational Efficiency"],
    rank: true,
    axis: ["Low", "High"],
    poolLabel: "Features from the Product Tree",
    add: "+ add a Feature, Enter",
  }),
];

const lesson8: ActivitySpec[] = [
  table({
    title: "Developing pirate Metrics",
    steps: ["As a new product offering, TTC's Autonomous Delivery Vehicle is a very good candidate for developing Pirate Metrics.", "With your group, select a target market segment and answer the questions for each metric.", SHARE],
    side: [grp(22)],
    corner: "Metric",
    cols: ["How to Define/Capture"],
    rows: [
      { title: "Target market segment", band: true, editable: true, placeholder: "The segment you selected" },
      "Acquisition: How do entities within this segment learn about TTC?",
      "Activation: What motivates them to try TTC? Do they have a good first experience?",
      "Revenue: How do we ensure initial revenue? How might we increase revenue?",
      "Retention: How frequently do our Customers use TTC?",
      "Referral: Would our Customers refer us? How do we grow our business?",
    ],
  }),
  sort({
    title: "Capturing Epics through the LBC",
    steps: [
      "TTC's Automated Delivery Vehicle found success in the retail and print delivery markets and is considering pursuing the food delivery market segment.",
      "With your group, identify aspects of the LBC that might be most useful in deciding if TTC should move toward food delivery.",
      "Move the parts of the LBC to indicate whether you think they are more or less useful.",
      SHARE,
    ],
    side: [grp(23)],
    cols: ["Less Useful", "More Useful"],
    items: ["Epic Name", "Funnel Entry Date", "Epic Owner", "Epic Description", "Business Outcome Hypothesis", "Leading Indicators", "In Scope", "Out of Scope", "NFRs", "MVP Features", "Other Features", "Sponsors", "Users/Markets", "Impact on Products, Programs, and Services", "Impact on Sales, Distribution, Deployment", "Go/No-Go", "Est Story Points", "Est Cost", "Type of Return", "Anticipated Business Impact", "In-house or outsourced development", "Sequencing", "Milestones"],
    add: false,
    poolLabel: "Parts of the LBC",
  }),
];

const optionalA: ActivitySpec[] = [
  canvas({
    title: "Who gets the value for automated delivery?",
    prepare: 5,
    share: 0,
    classWide: true,
    steps: ["What are some of the ways Terrific Transport will provide value to their Customers?", "Add one idea to each note."],
    side: [cls(9), trainer("Ask the question posed on the slide. Use the hand-raising functionality of your web conferencing tool or have learners write their responses in the class chat. Record learner responses on the board.")],
    layout: "columns",
    prompt: "What are some of the ways Terrific Transport will provide value to their Customers? Add one idea to each note.",
    zones: [
      ["hospital", "Hospital"],
      ["jewelry", "Jewelry store"],
      ["hardware", "Hardware store"],
    ],
  }),
  table({
    title: "Identifying TTC Customer value",
    prepare: 20,
    steps: ["Working as a group, generate at least five dimension magnitude of value cards for Terrific Transport Customers.", SHARE],
    side: [grp(24), CARDS],
    corner: "Dimension Magnitude of Value Card",
    cols: ["Card 1", "Card 2", "Card 3", "Card 4", "Card 5"],
    rows: [
      "Who: Who is receiving this value?",
      "Overview: Provide an overview of the value the Solution provides.",
      "Magnitude: How can this potential value be measured? Can it be captured as a formula?",
      "Implementation: What changes does the Customer need to make in order to realize this value?",
      "Revenue or Cost: Is the value creation primarily associated with increasing revenue or reducing costs?",
    ],
  }),
  table({
    title: "Exploring value exchange models",
    steps: ["Working with your group, choose a potential market segment for Terrific Transport.", "Using your completed dimension magnitude of value cards, explore the pros and cons of one or two exchange models.", "Be prepared to share your pros and cons."],
    side: [grp(29), trainer("Value exchange models: Time-based access, Transaction, Meter, Hardware, Service, Percentage of revenue gained/costs saved, Data/digital goods.")],
    intro: "Value exchange models: Time-based access · Transaction · Meter · Hardware · Service · Percentage of revenue gained/costs saved · Data/digital goods",
    corner: "Value exchange model",
    cols: ["Pros / Advantages", "Cons / Disadvantages"],
    rows: [
      { title: "Market segment", band: true, editable: true, placeholder: "Type your potential market segment" },
      { title: "Model 1", editable: true, placeholder: "Type the value exchange model." },
      { title: "Model 2", editable: true, placeholder: "Type the value exchange model." },
    ],
  }),
  table({
    title: "Architectural impact of the TTC value exchange model",
    steps: ["With your group, select your most promising TTC value exchange model.", "What kind of Architectural Runway is needed to support this value exchange model?", "What would be the architectural impact of changing your value exchange model?"],
    side: [grp(30)],
    cols: ["Our answers"],
    rows: [
      { title: "Market segment", band: true, editable: true, placeholder: "Type the market segment here." },
      { title: "Value exchange model", band: true, editable: true, placeholder: "Type the value exchange model here." },
      "What kind of Architectural Runway is needed to support this value exchange model?",
      "What would be the architectural impact of changing your value exchange model?",
    ],
  }),
  table({
    title: "Pricing as social policy",
    steps: [
      "Pricing model choices are designed to influence Customer behavior in ways that are favorable to the vendor. For example, supermarket loyalty programs motivate us to continually shop at the same supermarket.",
      "Working as a team, select one TTC market segment and identify at least two behaviors that you’d like to influence.",
      "Discuss how the TTC pricing model can influence this behavior to the advantage of TTC.",
    ],
    side: [grp(31)],
    cols: ["Behavior #1", "Behavior #2"],
    rows: [
      { title: "Market segment", band: true, editable: true, placeholder: "Type the market segment here." },
      "What is the behavior you want to influence?",
      "How could your proposed pricing model influence this behavior to your advantage?",
      "Could there be any negative side effects?",
    ],
  }),
  table({
    title: "How can TTC increase profit?",
    steps: ["As a group, discuss the questions."],
    side: [grp(32), trainer("Key profit engines: Leverage the installed base, Product pyramid, Platform ecosystem, Experience curve, First, fast, Think offering.")],
    intro: "Key profit engines: Leverage the installed base · Product pyramid · Platform ecosystem · Experience curve · First, fast · Think offering",
    cols: ["Our answer"],
    rows: ["What are TTC’s profit engine(s)?", "What are some ways in which TTC can increase profit?", "Could any of the profit engines discussed be leveraged?", "Is there a different profit engine that may produce better results?", "Do profit engines induce any unique architectural requirements?"],
  }),
  table({
    title: "TTC rights and restrictions",
    steps: ["TTC delivers merchant products to consumers autonomously. What rights and restrictions might you place on cargo to limit damage to the vehicle and to promote the intended use of autonomous vehicles?", "Answer the questions with your group."],
    side: [grp(33)],
    cols: ["Our answer"],
    rows: ["What rights and restrictions should TTC consider about the products it will accept from merchants?", "Should TTC create any similar rights and restrictions for recipients?", "How could TTC enforce these policy choices?"],
  }),
  table({
    title: "Create a financial model for TTC",
    prepare: 15,
    steps: [
      "Explain TTC’s value proposition for merchants.",
      "Define a merchant’s costs for autonomous delivery. Which are one-time? Which are recurring? Quantify the costs per month and/or per delivery.",
      "Define a merchant’s revenue created by the autonomous delivery service. Will there be expanded business? Can they charge a convenience premium? Quantify the value created per month and/or per delivery.",
      "Can you answer how long it would take a merchant to see a profit?",
    ],
    side: [grp(34)],
    cols: ["Our answer"],
    rows: ["Merchant Value: How will you help a merchant increase revenue or cut costs?", "Merchant Costs: How much will you charge a merchant to create this value?", "Merchant Profit: How long will it take a TTC merchant to make a profit from the TTC service?"],
  }),
];

/** The class, lesson by lesson, as on the agenda Kanban; every exercise runs on a board of its own. */
export const APM_COURSE: { title: string; activities: ActivitySpec[] }[] = [
  { title: "Welcome", activities: [] },
  { title: "Analyzing Your Role as a Product Manager", activities: lesson1 },
  { title: "Continuously Exploring Markets and Users", activities: lesson2 },
  { title: "Driving Strategy with Market Segmentation", activities: lesson3 },
  { title: "Using Empathy to Drive Design", activities: lesson4 },
  { title: "Defining Product Strategy and Vision", activities: lesson5 },
  { title: "Creating Roadmaps to Build Solutions", activities: lesson6 },
  { title: "Delivering Value", activities: [] },
  { title: "Creating Innovation in the Value Stream", activities: lesson8 },
  { title: "Practicing SAFe", activities: [] },
  { title: "Optional Lesson A: Managing Value Stream Economics", activities: optionalA },
];
