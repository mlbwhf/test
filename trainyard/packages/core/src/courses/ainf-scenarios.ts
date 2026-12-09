// Ready-made starting points for the AI-Native Foundations Success Factor Simulation (Lesson 3).
// One per scenario on the slide, keyed by the scenario exactly as the course words it. Each has a
// short brief, published research to ground the discussion (with its source), three suggested
// Success Factors, and a starter workflow the group can carry into Lesson 4.
// Everything here is a starting point: the class edits its own copy. To update a template, edit
// it here; the facts carry their source and year so they can be checked and refreshed.
// The starter workflows' minutes are illustrative, for the group to replace with its own.

export interface ScenarioFact {
  /** The number, as the source states it. */
  stat: string;
  text: string;
  source: string;
  year: number;
  url: string;
}
export interface ScenarioTemplate {
  /** The scenario exactly as the course lists it. */
  scenario: string;
  icon: string;
  /** One line that makes the scenario worth picking. */
  hook: string;
  brief: string;
  facts: ScenarioFact[];
  /** Three of the 7 Success Factors, by their course names. */
  factors: string[];
  why: string;
  /** Starter workflow for Lesson 4: steps, minutes (illustrative), pain points and where AI could help. */
  workflow: { t: string; min: number; pain?: boolean; ai?: boolean; how?: string }[];
}

export const AINF_SCENARIOS: ScenarioTemplate[] = [
  {
    scenario: "Launching a new product",
    icon: "🚀",
    hook: "Gen AI cut product managers' content-heavy work by about 40%.",
    brief: "We are taking a new product from idea to launch. Research, requirements, positioning and launch material eat weeks, and the team learns what customers think only after launch.",
    facts: [
      { stat: "~40%", text: "less time on content-heavy product-management tasks with gen AI (about 15% on content-light ones), in McKinsey's study of 40 product managers; about 5% faster time to market overall.", source: "McKinsey, How generative AI could accelerate software product time to market", year: 2024, url: "https://www.mckinsey.com/industries/technology-media-and-telecommunications/our-insights/how-generative-ai-could-accelerate-software-product-time-to-market" },
    ],
    factors: ["Start Smart: Include AI Early", "Move Fast, Learn Fast", "Anchor AI to Business Value"],
    why: "Bring AI in at the idea stage, test with customers in days instead of months, and tie the launch to the outcome it must move.",
    workflow: [
      { t: "Gather customer and market research", min: 240, pain: true, ai: true, how: "AI summarizes interviews, reviews and competitor pages" },
      { t: "Write the requirements", min: 180, pain: true, ai: true, how: "AI drafts from the research; the team edits" },
      { t: "Review with stakeholders", min: 120 },
      { t: "Build and test a prototype", min: 600, ai: true, how: "AI generates mock-ups and test scripts" },
      { t: "Write launch material", min: 240, pain: true, ai: true, how: "AI drafts release notes, FAQs and posts" },
      { t: "Launch and collect feedback", min: 120 },
    ],
  },
  {
    scenario: "Reducing operational costs",
    icon: "💰",
    hook: "60–70% of work time is in activities today's technology could automate.",
    brief: "We need to lower the cost of running a core process without hurting quality. Much of the work is gathering, re-keying and checking information by hand.",
    facts: [
      { stat: "60–70%", text: "of employees' time goes to work activities that gen AI and other current technologies could technically automate. That is potential, not a forecast.", source: "McKinsey Global Institute, The economic potential of generative AI", year: 2023, url: "https://www.mckinsey.com/capabilities/mckinsey-digital/our-insights/the-economic-potential-of-generative-ai-the-next-productivity-frontier" },
    ],
    factors: ["Anchor AI to Business Value", "Embed AI into the Everyday", "Innovate Boldly, Govern Wisely"],
    why: "Measure the cost you are cutting, put AI inside the daily process rather than beside it, and keep controls so savings do not create risk.",
    workflow: [
      { t: "Receive requests by email and forms", min: 15 },
      { t: "Re-key the data into the system", min: 25, pain: true, ai: true, how: "AI extracts the fields from the document" },
      { t: "Check against policy", min: 20, pain: true, ai: true, how: "AI flags exceptions; people check only those" },
      { t: "Approve", min: 10 },
      { t: "Answer status questions", min: 20, pain: true, ai: true, how: "Self-service status answered by an assistant" },
      { t: "Monthly reporting", min: 30, ai: true, how: "AI builds the report from the system data" },
    ],
  },
  {
    scenario: "Improving employee retention",
    icon: "🤝",
    hook: "Replacing one person can cost half to twice their salary.",
    brief: "We are losing good people, and we hear why in exit interviews, when it is too late. Managers lack the time and signals to act earlier.",
    facts: [
      { stat: "½–2×", text: "annual salary: the cost of replacing one employee, which Gallup calls a conservative estimate.", source: "Gallup, This Fixable Problem Costs U.S. Businesses $1 Trillion", year: 2019, url: "https://www.gallup.com/workplace/247391/fixable-problem-costs-businesses-trillion.aspx" },
      { stat: "21%", text: "of employees worldwide were engaged at work in 2024, down from 23% the year before.", source: "Gallup, State of the Global Workplace 2025", year: 2025, url: "https://www.gallup.com/workplace/349484/state-of-the-global-workplace.aspx" },
    ],
    factors: ["Provide Context for AI", "Upskill Relentlessly", "Innovate Boldly, Govern Wisely"],
    why: "Give AI the right signals, grow people so they stay, and handle employee data with care and consent.",
    workflow: [
      { t: "Run the yearly engagement survey", min: 120 },
      { t: "Read hundreds of comments", min: 240, pain: true, ai: true, how: "AI groups the comments into themes" },
      { t: "Build a report per team", min: 180, pain: true, ai: true, how: "AI drafts each team's summary" },
      { t: "Managers plan actions", min: 60, ai: true, how: "AI suggests actions from what worked elsewhere" },
      { t: "Hold stay conversations", min: 90 },
      { t: "Exit interview when someone leaves", min: 60, pain: true },
    ],
  },
  {
    scenario: "Enhancing customer service",
    icon: "💬",
    hook: "An AI assistant raised agents' resolutions per hour by 14%, and by 34% for new agents.",
    brief: "Customers wait too long and get different answers from different agents. New agents take months to reach full speed.",
    facts: [
      { stat: "+14%", text: "issues resolved per hour when 5,000+ support agents got a gen AI assistant; +34% for novice and lower-skilled agents, little change for the most experienced.", source: "Brynjolfsson, Li and Raymond, Generative AI at Work, Quarterly Journal of Economics", year: 2025, url: "https://www.nber.org/papers/w31161" },
    ],
    factors: ["Provide Context for AI", "Embed AI into the Everyday", "Anchor AI to Business Value"],
    why: "Feed AI your knowledge base and past resolutions, put it in the agent's screen, and measure resolution time and satisfaction.",
    workflow: [
      { t: "Read the ticket", min: 3 },
      { t: "Search the knowledge base", min: 12, pain: true, ai: true, how: "AI finds the right article" },
      { t: "Draft the reply", min: 10, pain: true, ai: true, how: "AI drafts; the agent edits" },
      { t: "Escalate if needed", min: 5 },
      { t: "Close and tag the ticket", min: 3, ai: true, how: "AI tags and summarizes" },
    ],
  },
  {
    scenario: "Building AI skills in the workforce",
    icon: "🎓",
    hook: "Three in four knowledge workers use AI; only 39% of users got training from their company.",
    brief: "People are already using AI, mostly on their own. We want everyone confident and safe with it, learning in the flow of work rather than in one-off courses.",
    facts: [
      { stat: "75% / 39%", text: "75% of knowledge workers use AI at work; only 39% of people who use it had AI training from their company.", source: "Microsoft and LinkedIn, 2024 Work Trend Index", year: 2024, url: "https://www.microsoft.com/en-us/worklab/work-trend-index/ai-at-work-is-here-now-comes-the-hard-part" },
      { stat: "39%", text: "of workers' core skills are expected to change by 2030; 85% of employers plan to prioritize upskilling.", source: "World Economic Forum, Future of Jobs Report 2025", year: 2025, url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025/" },
    ],
    factors: ["Upskill Relentlessly", "Embed AI into the Everyday", "Innovate Boldly, Govern Wisely"],
    why: "Make learning continuous, practise on real daily work, and give clear guardrails so people experiment safely.",
    workflow: [
      { t: "Find out who needs which skills", min: 120, pain: true, ai: true, how: "AI analyzes roles and a short self-assessment" },
      { t: "Choose or build a course", min: 240, ai: true, how: "AI drafts role-specific exercises" },
      { t: "Schedule sessions", min: 60, pain: true },
      { t: "Run the training", min: 480 },
      { t: "Practise on real work", min: 120, ai: true, how: "An AI coach in the tools people already use" },
      { t: "Measure adoption and impact", min: 90, pain: true, ai: true, how: "AI summarizes usage and outcomes" },
    ],
  },
];

export const scenarioTemplate = (scenario: string): ScenarioTemplate | undefined => AINF_SCENARIOS.find((x) => x.scenario.toLowerCase() === scenario.trim().toLowerCase());
