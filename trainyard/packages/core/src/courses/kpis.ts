// The KPI scorecard's content: the provided KPIs per type of operational value stream (Implementing
// SAFe lesson 13) and the sources behind the KPI guide. Shared by the class exercise and the
// "KPI scorecard" template.

/** [type, example, KPIs] per type of operational value stream. */
export const KPI_GROUPS: [string, string, string[]][] = [
  [
    "Software product",
    "(Consumer facing web site example)",
    ["Acquisition", "Activation", "Revenue", "Retention", "Referrals"],
  ],
  [
    "Fulfillment",
    "(Consumer loan example)",
    [
      "Conversion funnel analytics",
      "Average time to decision",
      "Automated approval rate",
      "Net Promoter Score",
      "Default rate",
      "Customer lifetime value",
    ],
  ],
  [
    "Supporting",
    "(Customer support example)",
    [
      "Tickets outstanding",
      "First response time",
      "Mean time to resolution",
      "Cost per ticket",
      "Customer experience score",
    ],
  ],
  [
    "Manufacturing",
    "(USB streaming microphone example)",
    [
      "Units sold",
      "Cost of goods sold",
      "Supplier health",
      "Throughput",
      "Cycle time",
      "Inventory turns",
      "Cash-to-cash cycle time",
    ],
  ],
];

export const KPI_REFS: { t: string; by: string; url?: string }[] = [
  {
    t: "Value Stream KPIs",
    by: "SAFe Framework, Scaled Agile, Inc.: a value stream’s KPIs measure how it performs against its business objectives; four to seven make a good set",
    url: "https://framework.scaledagile.com/value-stream-kpis",
  },
  {
    t: "Measure and Grow",
    by: "SAFe Framework, Scaled Agile, Inc.: outcomes, flow and competency",
    url: "https://framework.scaledagile.com/measure-and-grow",
  },
  {
    t: "Key Performance Indicators: Developing, Implementing, and Using Winning KPIs",
    by: "David Parmenter, Wiley, 4th edition, 2019",
  },
  {
    t: "There’s a S.M.A.R.T. Way to Write Management’s Goals and Objectives",
    by: "George T. Doran, Management Review 70(11), 1981, pp. 35–36",
  },
  {
    t: "The Balanced Scorecard: Measures That Drive Performance",
    by: "Robert S. Kaplan and David P. Norton, Harvard Business Review, January–February 1992",
  },
  {
    t: "‘Improving Ratings’: Audit in the British University System",
    by: "Marilyn Strathern, European Review 5(3), 1997, pp. 305–321 (the usual wording of Goodhart’s law: when a measure becomes a target, it ceases to be a good measure)",
  },
  {
    t: "KPI whitepaper: the anatomy of a KPI",
    by: "OnStrategy: a measure, a target, a data source, a reporting frequency and an owner",
    url: "https://onstrategyhq.com/wp-content/uploads/2020/09/OnStrategy_KPiWhitepaper.pdf",
  },
];
