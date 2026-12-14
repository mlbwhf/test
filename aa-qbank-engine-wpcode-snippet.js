/* ============================================================
 * WPCode Snippet: "AA — QBank Assessment Engine"
 * Type: JavaScript Snippet (WPCode outputs it inside <script> tags)
 * Insertion: Auto Insert — Site Wide Footer
 * ------------------------------------------------------------
 * One engine for all question-bank assessments (innovation-framework,
 * mutation-readiness, agile-assessment, ai-assessment,
 * product-management-assessment). Each page selects an assessment with a
 * small JSON config placed next to the #aa-app mount element:
 *
 *   <script type="application/json" class="aa-qbank-cfg">
 *     {"key":"mutation-readiness"}
 *   <\/script>
 *
 * Full config schema:
 *   {
 *     "key":      "<registry key>",            // required — which assessment runs
 *     "registry": { ...per-key override... },  // optional — DEEP-MERGED over the
 *                                              // built-in registry entry for "key"
 *                                              // (objects merge recursively; strings,
 *                                              // numbers and arrays replace wholesale)
 *     "ui":       { key: "translated string" } // optional — SHALLOW-merged over the
 *                                              // engine's UI string table (chrome:
 *                                              // buttons, headings, gate/trial copy).
 *                                              // Values may keep {n} {total} {title}
 *                                              // {read} {rationale} placeholder tokens.
 *   }
 * Translated pages ship "registry" + "ui" — change labels, not functions.
 * On pages with no .aa-qbank-cfg element the engine no-ops.
 * ============================================================ */
(function(){
/* --- QBank engine bootstrap: read the per-page JSON config --- */
var QBANK_CFG_EL = document.querySelector('script.aa-qbank-cfg');
if(!QBANK_CFG_EL) return; /* no config on this page — engine stays inert */
var QBANK_CFG = {};
try { QBANK_CFG = JSON.parse(QBANK_CFG_EL.textContent || '{}') || {}; } catch(e) { QBANK_CFG = {}; }
const ASSESSMENTS = ({
    'innovation-framework': {
      id:'innovation-framework',
      title:'Innovation Framework Assessment',
      tagline:'Are you actually innovative, or just calling yourselves innovative?',
      description:'A 15-question diagnostic of your organization\'s innovation operating system. Measures the five Principles — the cultural foundation underneath every innovation initiative.',
      minutes:12,questionCount:15,
      source:'Innovators Framework, Part I — Mutation Readiness by Mark Saymen.',
      perspectiveQuestion:{
        prompt:'Before we start — what unit are you assessing?',
        subtext:'The smaller the unit, the more accurate the result. A healthy 30-person team can exist inside a dysfunctional 5,000-person organization.',
        options:[{id:'self',label:'Just myself / my own practice'},{id:'team',label:'My immediate team (under ~30 people)'},{id:'bu',label:'My business unit / division'},{id:'org',label:'The whole organization'}]
      },
      dimensions:[
        {id:'ff',name:'Fail Forward',color:'#E76F51',
          questions:[
            {id:'ff1',text:'Does your team run small, structured experiments with explicit hypotheses and pre-defined learning goals — not just "let\'s try it and see"?',probe:'Think about the last experiment your team ran. Was there a written hypothesis? A pre-defined success criterion?'},
            {id:'ff2',text:'When something fails, do you have a structured way to debrief it — surfacing what the team believed before, what they believe now, and what to do next — without blame?',probe:'A Failure Harvest, a blameless post-mortem, anything with that shape.'},
            {id:'ff3',text:'Is iteration and perseverance publicly recognized in your performance system — not just successful outcomes?',probe:'Did anyone in the last review cycle get rewarded for a productive failure?'}
          ]},
        {id:'oc',name:'Open Communication',color:'#F4A261',
          questions:[
            {id:'oc1',text:'Do team members feel safe to challenge ideas — including from leadership — without political consequence?',probe:'Think about the last meeting where someone disagreed with the most senior person in the room.'},
            {id:'oc2',text:'Is feedback typically shared in real time, in the moment, rather than saved for annual reviews?',probe:'If someone is missing the mark today, when do they hear about it — today, or in six months?'},
            {id:'oc3',text:'When senior leaders make decisions employees disagree with, do those employees say so — and is the disagreement engaged seriously?',probe:'Or is dissent received politely and then quietly ignored?'}
          ]},
        {id:'mm',name:'Challenging Mental Models',color:'#E9C46A',
          questions:[
            {id:'mm1',text:'Does your team regularly question fundamental assumptions about your industry, customers, or business model — in real decisions?',probe:'Inside actual strategy discussions, not at the off-site.'},
            {id:'mm2',text:'When you face a hard problem, does someone know how to use first-principles reasoning to break it down to underlying facts?',probe:'Not "we use the right buzzwords" — does the muscle actually exist?'},
            {id:'mm3',text:'Has your team explicitly retired a "sacred cow" — a practice everyone assumed was non-negotiable — in the past 12 months?',probe:'If yes, name it. If you can\'t name one, that\'s the answer.'}
          ]},
        {id:'fs',name:'Flexible Structure',color:'#2A9D8F',
          questions:[
            {id:'fs1',text:'Are teams aligned to customer outcomes or value streams, rather than to internal functions?',probe:'Look at your org chart. Are the boxes labelled by what they do for customers, or by professional discipline?'},
            {id:'fs2',text:'Do teams have decision-making autonomy without escalation for most operational choices in their area?',probe:'Or does every non-trivial decision route through a director?'},
            {id:'fs3',text:'When something needs structural change, does it happen within a quarter, or take a year of approvals?',probe:'Last time you flagged a structural change as needed: how long did it actually take?'}
          ]},
        {id:'gm',name:'Growth Mindset at Scale',color:'#264653',
          questions:[
            {id:'gm1',text:'Does your performance review system explicitly reward how an employee helped others grow — with weight comparable to delivery metrics?',probe:'On the actual review form, not the values poster.'},
            {id:'gm2',text:'Do employees have dedicated, protected time for self-directed learning, experimentation, or curiosity-driven work?',probe:'Google 20%, Atlassian Innovation Weeks, Cisco Illuminate — protected calendar time.'},
            {id:'gm3',text:'When senior leaders fail or change their minds, do they share what they learned, publicly, more than once a year?',probe:'The Nadella pattern. Or do leaders only narrate wins?'}
          ]}
      ],
      maxPerQ:5,perDimMax:15,totalMax:75,
      bands:[
        {id:'theatre',name:'Innovation Theatre',min:0,max:30,
          headline:'You use the language of innovation but don\'t yet run the practices.',
          summary:'Innovation work is being performed for management or external audiences, not lived in daily decisions. The cultural foundation is missing — and no AI-age technique will compensate for it. Good news: this is the cheapest band to move out of. One specific practice, installed well in 30 days, will move the needle.',
          hint:'Most Innovation Theatre orgs score Mental Models and Growth Mindset lowest, because both require admitting things the org has been pretending are true. Start there.'},
        {id:'practicing',name:'Innovation Practicing',min:31,max:55,
          headline:'The rituals exist. The system hasn\'t yet absorbed them.',
          summary:'Some teams have internalized the practices. The whole organization has not. The biggest gap is usually between what leadership says and what the performance system rewards. The work now is integration — connecting two specific principles over the next 90 days, not launching five concurrent culture initiatives.',
          hint:'Most common pattern: medium on Fail Forward and Mental Models, low on Growth Mindset — the performance system rewards delivery over learning. Fix the mechanism, not the speech.'},
        {id:'native',name:'Innovation Native',min:56,max:75,
          headline:'Innovation is identity, not department.',
          summary:'You\'re in the top decile. Practices are visible in everyday decisions, in how people talk in meetings, in how the performance system actually works. The risk now is complacency. Institutionalize what you have, mentor adjacent organizations, and run Mutation Readiness — the AI-age frontier is your next move.',
          hint:'Three things matter now: institutionalize, mentor, and graduate to the AI-age frontier.'}
      ],
      plans:{
        theatre:{
          d30:[{t:'Run one Failure Harvest',d:'Pick a real recent failure. Use the four-question structure (what we believed before / after / smallest next experiment / what to broadcast). 45 min. No PowerPoint.'},
               {t:'Add the "what\'s on your mind" check-in',d:'Start every team meeting for 30 days with a one-line round. Two minutes total. Normalizes vulnerability.'},
               {t:'Assumption Audit on your strategy',d:'Two hours, cross-functional. Mark every claim Verified, Inherited, or Aspirational. Most teams discover 60-70% is inherited.'},
               {t:'Remove one bureaucratic friction',d:'One approval that doesn\'t need to exist, one meeting that should be a Slack message. Document what happens.'},
               {t:'Add "helped others grow" to reviews',d:'Equal weight to delivery dimensions. Don\'t announce it as a culture initiative. Just do it.'}],
          d60:[{t:'Make Failure Harvest a recurring cadence',d:'Monthly. Rotate facilitator. Tracked separately from status reviews.'},
               {t:'Pick weakest of 5 principles, design 90-day push',d:'Single principle. Single owner. No parallel initiatives.'}],
          d90:[{t:'Move performance-review weighting',d:'Make "helped others grow" count for a real percentage of the rating — not a soft signal.'}],
          reading:[{a:'Amy Edmondson',t:'Right Kind of Wrong',y:2023},{a:'Kim Scott',t:'Radical Candor (revised)',y:2019},{a:'Mary Murphy',t:'Cultures of Growth',y:2024}]
        },
        practicing:{
          d30:[{t:'Identify two lowest-scoring principles',d:'Design a single 90-day plan connecting them. Not separate workstreams.'},
               {t:'Rewrite one performance-review question',d:'From "did you deliver" to "did you and your team learn." Roll out next cycle.'},
               {t:'Leadership AMA on a real mistake',d:'Not PR. CEO + senior team narrate what they changed their mind about. Monthly.'}],
          d60:[{t:'Reallocate compensation weight',d:'Make "helped others grow" count for a real percentage — not a soft signal.'},
               {t:'Connect the two weakest principles',d:'If Fail Forward and Growth Mindset are weak, the link is the performance system. Fix once, fix both.'}],
          d90:[{t:'Audit leadership-rhetoric vs performance-mechanism gap',d:'Where is the talk Native and the reward Theatre? Fix the smaller of the two first.'}],
          reading:[{a:'Ethan Mollick',t:'Co-Intelligence',y:2024},{a:'Iansiti & Lakhani',t:'Competing in the Age of AI',y:2020},{a:'Skelton & Pais',t:'Team Topologies',y:2019},{a:'Adam Grant',t:'Hidden Potential',y:2023}]
        },
        native:{
          d30:[{t:'Document your operating model',d:'If the CEO who installed the practices leaves, what survives? Write it down.'},
               {t:'Pick one adjacent org to mentor',d:'Partner, customer, portfolio company. Run a Failure Harvest with them. Transfer the discipline.'},
               {t:'Schedule Mutation Readiness',d:'Your cultural foundation is solid. The AI-age extension is the next frontier.'}],
          d60:[{t:'Train senior team to run without you',d:'Practices erode without explicit maintenance.'},
               {t:'Externalize the language',d:'Investors, talent, partners — bring the operating model into how you describe yourselves.'}],
          d90:[{t:'Begin Mutation Readiness at leadership level',d:'Treat it as the AI-age extension of what you already have.'}],
          reading:[{a:'Amy Edmondson',t:'The Fearless Organization',y:2018},{a:'Anthropic',t:'Mapping the Mind',y:2024},{a:'Mustafa Suleyman',t:'The Coming Wave',y:2023}]
        }
      }
    },
    'mutation-readiness':{
      id:'mutation-readiness',
      title:'Mutation Readiness Assessment',
      tagline:'Can your organization sense and respond at AI-age speed?',
      description:'An 18-question diagnostic of your organization\'s capability to sense, respond, and adapt as the environment mutates around you. The AI-age extension of the Innovation Framework.',
      minutes:15,questionCount:18,
      source:'Mutation Readiness Scorecard, Appendix A — Mutation Readiness by Mark Saymen.',
      perspectiveQuestion:{
        prompt:'Before we start — what unit are you assessing?',
        subtext:'A 50-person team can be Mutation-Ready while the surrounding 5,000-person enterprise is Mutation-Blind. Pick deliberately.',
        options:[{id:'self',label:'Just myself / my own practice'},{id:'team',label:'My immediate team (under ~30 people)'},{id:'bu',label:'My business unit / division'},{id:'org',label:'The whole organization'}]
      },
      dimensions:[
        {id:'ss',name:'Signal Sensitivity',color:'#E76F51',
          questions:[
            {id:'ss1',text:'Does your team monitor weak signals from at least three sources outside your own dashboards weekly?',probe:'Customer Discord, dev forums, GitHub trends, competitor hiring patterns, regulatory leaks.'},
            {id:'ss2',text:'Can you name a specific behavioural change in your customer base in the past 30 days — before it appeared in your metrics?',probe:'If yes, what was it? If you can\'t name one, the score is low regardless of dashboards.'},
            {id:'ss3',text:'Do you have a structured cadence for surfacing internal anomalies without political consequence to the person who raised them?',probe:'Anomaly review, SignalNet, anything with that shape.'}
          ]},
        {id:'sf',name:'Structural Flexibility',color:'#F4A261',
          questions:[
            {id:'sf1',text:'Are teams aligned to customer outcomes (streams of value) rather than to internal functions?',probe:'Same as Innovation Framework FS-1, scored separately for AI-velocity reasons.'},
            {id:'sf2',text:'Can a new product idea move from concept to validated learning in under 90 days?',probe:'Validated learning, not "shipped MVP". End-to-end calendar time.'},
            {id:'sf3',text:'When you identified a need to restructure in the past 12 months, did you act within a quarter?',probe:'Naming the need is not acting on it.'}
          ]},
        {id:'at',name:'AI Talent Flywheel',color:'#E9C46A',
          questions:[
            {id:'at1',text:'Do you have at least one AI-literate person embedded in every major product or business team?',probe:'Embedded, not consulted from a central group.'},
            {id:'at2',text:'Is your AI talent distributed across the organization, or isolated in a single AI/ML function?',probe:'Center of excellence in name; ghetto in practice — is that your pattern?'},
            {id:'at3',text:'Does your AI talent have direct exposure to strategy decisions, not just to implementation work?',probe:'In the strategy room, or only in the build room?'}
          ]},
        {id:'ac',name:'Ambidextrous Capital',color:'#2A9D8F',
          questions:[
            {id:'ac1',text:'Do you have a protected exploration budget separate from your core P&L?',probe:'Protected, not "we\'ll fund it if we have slack."'},
            {id:'ac2',text:'Are exploration bets evaluated on learning yield, not on traditional ROI?',probe:'What evidence does an exploration bet need to produce to be considered successful?'},
            {id:'ac3',text:'Can an experiment with no clear ROI survive its first quarterly business review without being defunded?',probe:'The QBR test. Most exploration dies here.'}
          ]},
        {id:'eg',name:'Ethical Guardrails',color:'#264653',
          questions:[
            {id:'eg1',text:'Is every AI deployment governed by explicit operating boundaries and a recalibration cadence?',probe:'Written boundaries, scheduled recalibration. Not "we trust the team."'},
            {id:'eg2',text:'Do you have an AI governance function (not just compliance) with engineering rather than legal at its centre?',probe:'Governance designs the guardrails; compliance polices them. Who is in charge?'},
            {id:'eg3',text:'Can you produce an audit-quality explanation of any AI-driven decision affecting a customer?',probe:'If a regulator asked tomorrow, what would happen?'}
          ]},
        {id:'nc',name:'Narrative Coherence',color:'#8E44AD',
          questions:[
            {id:'nc1',text:'Can your employees describe, in their own words, what your organization is for in the current market — not the 2018 market?',probe:'Walk down the hall, ask three people. The variance is the score.'},
            {id:'nc2',text:'Has your leadership team updated the strategic narrative in the past 18 months?',probe:'Updated meaningfully, not "we added an AI line to the deck."'},
            {id:'nc3',text:'Can new hires articulate your strategic narrative after their first month?',probe:'Onboarding either teaches the story or hides it.'}
          ]}
      ],
      maxPerQ:5,perDimMax:15,totalMax:90,normalizeTo:72,
      bands:[
        {id:'blind',name:'Mutation-Blind',min:0,max:30,
          headline:'You\'re operating on lagging metrics in an environment that\'s mutating around you.',
          summary:'Disruption is probably already happening, undetected. Signal sensitivity is the leading practice to install — and it\'s the cheapest. You don\'t need to restructure or rebudget. You need a weekly cadence and a place to log what you saw.',
          hint:'Blind orgs almost always score Signal Sensitivity and Ambidextrous Capital lowest. Both are cheap to start; neither requires permission you don\'t already have.'},
        {id:'aware',name:'Mutation-Aware',min:31,max:50,
          headline:'You can sense change but can\'t yet act on it at the right cadence.',
          summary:'The sense-to-respond gap is the primary risk. Measure mutation latency — time from signal identification to organizational decision — and target under 21 days. Pick the two dimensions you scored lowest on and design specific 90-day moves on each.',
          hint:'Aware orgs usually have Signal Sensitivity strong but Structural Flexibility or Ambidextrous Capital weak. You can see — you can\'t act. Close the gap with cadence, not more sensing.'},
        {id:'ready',name:'Mutation-Ready',min:51,max:72,
          headline:'You\'re in the top decile. The risk now is complacency.',
          summary:'Institutionalize the practices that got you here — they erode without explicit maintenance. Begin to mentor adjacent organizations. Consider whether "mutation readiness" should become external language to investors, talent, and partners.',
          hint:'The complacency risk is real. The companies that lose mutation readiness lose it because the practices erode silently while the language persists.'}
      ],
      plans:{
        blind:{
          d30:[{t:'Stand up a SignalNet',d:'Distributed, semi-anonymous logging for any employee to surface weak signals. Template in Appendix E.'},
               {t:'Assumption Audit on your strategy',d:'Two hours, cross-functional. Mark every claim Verified, Inherited, or Aspirational.'},
               {t:'Weekly signal review at leadership level',d:'30 minutes. Anomaly-focused. Not a status meeting.'}],
          d60:[{t:'Carve out protected exploration budget',d:'Even 2% of P&L. The point is separation, not size.'},
               {t:'One AI-literate hire/rotation per major team',d:'Distributed, not centralized.'}],
          d90:[{t:'Measure mutation latency for first time',d:'Time from signal identification to organizational decision. Baseline it. Then optimize.'}],
          reading:[{a:'Amy Edmondson',t:'Right Kind of Wrong',y:2023},{a:'Mustafa Suleyman',t:'The Coming Wave',y:2023}]
        },
        aware:{
          d30:[{t:'Build an experimentation engine',d:'Five components in Chapter 10 of the Operating Manual.'},
               {t:'Apply Five Levers framework',d:'Pick two lowest-scoring levers. Design specific 90-day moves on each.'},
               {t:'Measure mutation latency',d:'Time from signal identification to decision. Target under 21 days.'}],
          d60:[{t:'Move one major decision down a level',d:'Concrete delegation. Document what changes.'},
               {t:'Failure Harvest on a slow response',d:'Where did latency come from? Approval? Politics? Tooling? Each has a different fix.'}],
          d90:[{t:'Restructure one team to value-stream alignment',d:'Use Inverse Conway Maneuver. Begin with a pilot.'}],
          reading:[{a:'Iansiti & Lakhani',t:'Competing in the Age of AI',y:2020},{a:'Rita McGrath',t:'Seeing Around Corners',y:2019},{a:'Ethan Mollick',t:'Co-Intelligence',y:2024}]
        },
        ready:{
          d30:[{t:'Institutionalize the operating model',d:'Document what you do. Train senior team to run it without you.'},
               {t:'Mentor one adjacent organization',d:'Partner, customer, portfolio co. The teaching is the stress test.'},
               {t:'Externalize the language',d:'Investors, talent, partners — Mutation-Ready becomes how you describe yourselves.'}],
          d60:[{t:'Stress-test with external review',d:'Bring in a skeptic. Pay them to find what\'s eroded since installation.'},
               {t:'Identify three most fragile practices',d:'Which would collapse if their champion left tomorrow? Reinforce.'}],
          d90:[{t:'Begin a Mutation Readiness peer network',d:'Other Mutation-Ready orgs. The diagnostic isn\'t one-shot — it\'s a cadence.'}],
          reading:[{a:'Amy Edmondson',t:'The Fearless Organization',y:2018},{a:'Mary Murphy',t:'Cultures of Growth',y:2024},{a:'Anthropic',t:'Mapping the Mind',y:2024}]
        }
      }
    }
  ,
  'agile-assessment': {
    id:'agile-assessment',
    title:'Agile Competency Assessment',
    tagline:'How well is your organization actually designed to operate in an agile, adaptive, value-driven way?',
    description:'A framework-agnostic diagnostic of organizational agility. Measures the six capability dimensions that determine whether Scrum/SAFe/Kanban delivers value or just delivers theatre.',
    minutes:14, questionCount:18,
    source:'Agile Agilist Competency Framework. Capability-based, not framework-based.',
    perspectiveQuestion:{
      prompt:'What unit are you assessing?',
      subtext:'Agility scores can vary widely between teams within the same enterprise. The smaller and more specific the unit, the more actionable the diagnostic.',
      options:[{id:'self',label:'Just myself / my own practice'},{id:'team',label:'My immediate team (under ~30 people)'},{id:'bu',label:'My business unit / division'},{id:'org',label:'The whole organization'}]
    },
    dimensions:[
      {id:'ls',name:'Leadership & Strategy',color:'#E76F51',
        questions:[
          {id:'ls1',text:'Do your senior leaders model the behaviors they ask of teams - showing up to demos, taking accountability for failures, learning publicly?',probe:'Or do leaders enforce agile language while operating in old ways?'},
          {id:'ls2',text:'Is your enterprise strategy translated into clear, measurable outcomes that teams can connect their work to?',probe:'Can the average team member name 2-3 strategic objectives their work serves?'},
          {id:'ls3',text:'When the business environment shifts, does strategy actually flex within a quarter - or do you keep executing the old plan?',probe:'Last major external change: how long did strategic adjustment take?'}
        ]},
      {id:'vd',name:'Value Delivery',color:'#F4A261',
        questions:[
          {id:'vd1',text:'Do your teams measure outcomes (customer behavior, business impact) - not just outputs (features shipped, story points done)?',probe:'When a team finishes a major initiative, what evidence proves it created value?'},
          {id:'vd2',text:'Can you trace a feature from idea to validated business impact in a structured, repeatable way?',probe:'Or do features ship and you hope they were the right thing?'},
          {id:'vd3',text:'Is customer feedback systematically integrated into product decisions - not collected and ignored?',probe:'Show the loop: customer signal in - decision out.'}
        ]},
      {id:'fe',name:'Flow & Execution',color:'#E9C46A',
        questions:[
          {id:'fe1',text:'Do your teams have predictable, measured cycle time - and is reducing it an explicit priority?',probe:'Cycle time = idea acceptance to value delivered. Do you measure it?'},
          {id:'fe2',text:'Are dependencies between teams visible and actively managed - not discovered at the last possible moment?',probe:'How are cross-team dependencies surfaced and resolved?'},
          {id:'fe3',text:'When work blocks, do impediments get resolved within days - or do they sit unresolved for weeks?',probe:'Last 5 blocking impediments your team faced: average days to resolution.'}
        ]},
      {id:'ta',name:'Team Autonomy',color:'#2A9D8F',
        questions:[
          {id:'ta1',text:'Do teams have decision-making authority over how they work - tools, ceremonies, technical choices - without escalation for each call?',probe:'Or do directors approve sprint length, framework choice, tool selection?'},
          {id:'ta2',text:'Are teams aligned to durable value streams or product areas - rather than reshuffled into project teams every quarter?',probe:'Team stability matters. Reorgs every 6 months destroy autonomy.'},
          {id:'ta3',text:'Do teams have direct access to customers/users - or must they go through a 3-level approval to talk to them?',probe:'Last time your team talked to a real customer without intermediation: how recent?'}
        ]},
      {id:'le',name:'Learning & Enablement',color:'#264653',
        questions:[
          {id:'le1',text:'Is dedicated, protected time for learning, experimentation, or improving the system a real practice - not a stated value?',probe:'Calendar audit: how much time was spent on learning vs delivery this past quarter?'},
          {id:'le2',text:'Do you have functioning communities of practice that share knowledge across team boundaries?',probe:'CoPs that produce visible artifacts, not just calendar invites.'},
          {id:'le3',text:'When teams discover better practices, is there a path for adoption across the organization - or does each team rediscover the same things?',probe:'Latest practice/tool/pattern that spread from one team to many?'}
        ]},
      {id:'cc',name:'Culture & Continuous Improvement',color:'#8E44AD',
        questions:[
          {id:'cc1',text:'Do retrospectives produce real changes to how work happens - or are they cathartic-but-toothless venting sessions?',probe:'Last retro: name a single concrete change that resulted.'},
          {id:'cc2',text:'When projects fail or teams underperform, is the response systemic improvement - or is it blame, replan, and demand more effort?',probe:'Recent disappointment: what got changed about the system?'},
          {id:'cc3',text:'Is improvement work visible in the backlog with explicit capacity allocated - or is it always squeezed out by feature work?',probe:'What percent of capacity goes to non-feature improvement work?'}
        ]}
    ],
    maxPerQ:5, perDimMax:15, totalMax:90,
    bands:[
      {id:'fragile',name:'Fragile Agility',min:0,max:30,
        headline:'You have agile ceremonies. You don\'t yet have agile capability.',
        summary:'Most of the muscles that determine real agility - autonomy, flow, outcome measurement, learning at scale - are weak. The good news: you can move out of this band fast by focusing on one capability deeply, not by launching another transformation. Pick the lowest-scoring dimension and run a 90-day push.',
        hint:'Fragile-Agility orgs almost always score lowest on Value Delivery and Continuous Improvement - because both require admitting where current effort is wasted. Start there.'},
      {id:'practicing',name:'Practicing Agility',min:31,max:60,
        headline:'The disciplines exist. They\'re not yet system-level.',
        summary:'Some teams have internalized the practices. The wider org still has gaps - usually in Leadership behavior or Flow at scale. The work now is integration, not new programs. Pick the two weakest dimensions and connect them with a single 90-day initiative.',
        hint:'Most Practicing-Agility orgs are strong on Team Autonomy but weak on Leadership & Strategy. Leaders haven\'t caught up to what they delegated.'},
      {id:'mature',name:'Mature Agility',min:61,max:90,
        headline:'Agility is woven into the operating model, not bolted on.',
        summary:'You\'re in the top decile. Outcomes drive decisions, flow is measured, leaders model the behaviors. The risk now is complacency - the practices need maintenance or they erode. Institutionalize, mentor adjacent orgs, and consider the AI-age frontier with Mutation Readiness.',
        hint:'Mature-Agility orgs collapse silently when the champion leaves. Document what you do. Train successors.'}
    ],
    plans:{
      fragile:{
        d30:[{t:'Run a Value Discovery workshop on one product',d:'90 minutes. Map current work to actual customer outcomes. Surface the gap between what teams do and what customers value.'},
             {t:'Make impediments visible',d:'Stand up a shared impediment board. Track time-to-resolution. Make weekly. Senior leaders attend.'},
             {t:'Start one team practicing outcome measurement',d:'Pick one team, one initiative. Define an outcome metric before starting. Measure after shipping. Share the result.'}],
        d60:[{t:'Allocate 15% of capacity to improvement work',d:'Explicit, visible, defended. Not "we\'ll find slack". Backlog-allocated.'},
             {t:'Run a leadership behaviors workshop',d:'Senior team identifies 3 behaviors they will model. Public commitment. Quarterly self-assessment.'}],
        d90:[{t:'Restructure one team toward a value stream',d:'Pilot the Inverse Conway Maneuver. Document what changes about flow.'}],
        reading:[{a:'Mik Kersten',t:'Project to Product',y:2018},{a:'Marty Cagan',t:'Empowered',y:2020},{a:'Skelton & Pais',t:'Team Topologies',y:2019}]
      },
      practicing:{
        d30:[{t:'Identify your 2 weakest dimensions',d:'Design a single 90-day plan connecting them. Avoid running 5 parallel improvement workstreams.'},
             {t:'Measure cycle time as a leadership KPI',d:'Make it visible at the same level as revenue and headcount. Sustained attention = sustained improvement.'},
             {t:'Run a Leadership AMA on what they\'ve learned',d:'Senior team narrates what they changed their mind about. Monthly cadence.'}],
        d60:[{t:'Connect Leadership & Flow',d:'If both score medium, run a senior-leader Gemba walk through the value stream. Surface the gap between strategy and execution friction.'},
             {t:'Build a CoP for a specific capability',d:'Pick the practice you most need to spread. Build the CoP around it. Measure adoption.'}],
        d90:[{t:'Audit dimension where rhetoric > practice',d:'Where does the language sound Mature but the practice is Fragile? Fix the smaller gap first.'}],
        reading:[{a:'Mary Poppendieck',t:'Lean Software Development',y:2003},{a:'Mary Murphy',t:'Cultures of Growth',y:2024},{a:'Adam Grant',t:'Hidden Potential',y:2023}]
      },
      mature:{
        d30:[{t:'Document the operating model',d:'If the champion leaves, what survives? Write it down. Companies lose agility this way.'},
             {t:'Identify one adjacent org to mentor',d:'Partner, customer, supplier. Teach the practices. Teaching is the stress test.'},
             {t:'Schedule the Innovation Framework + Mutation Readiness',d:'Your agile foundation is solid. The cultural and AI-age frontiers are your next moves.'}],
        d60:[{t:'Train the senior team to sustain the system without you',d:'Pair the operating model with explicit succession plans.'},
             {t:'Externalize the language',d:'Investors, talent, partners - bring the operating model into how you describe yourselves.'}],
        d90:[{t:'Begin Mutation Readiness diagnostic',d:'Treat it as the AI-age extension of what you already have.'}],
        reading:[{a:'Don Reinertsen',t:'Principles of Product Development Flow',y:2009},{a:'Amy Edmondson',t:'The Fearless Organization',y:2018},{a:'Mark Saymen',t:'Mutation Readiness',y:2025}]
      }
    }
  },
  'ai-assessment': {
    id:'ai-assessment',
    title:'AI Maturity & Readiness Assessment',
    tagline:'Where does your organization actually stand on AI capability, governance, and value realization?',
    description:'A board-level diagnostic of AI maturity across 8 dimensions. Grounded in OECD, NIST AI RMF, Gartner, and McKinsey leading practices. Designed for C-suite, transformation, and audit/risk leaders.',
    minutes:18, questionCount:24,
    source:'AI Maturity & Readiness Framework. Synthesis of OECD AI Principles, NIST AI Risk Management Framework, Gartner AI Maturity, McKinsey State of AI.',
    perspectiveQuestion:{
      prompt:'What unit are you assessing?',
      subtext:'AI maturity can vary dramatically between business units. Pick the unit where you have decision authority or board-level visibility.',
      options:[{id:'bu',label:'A single business unit or division'},{id:'org',label:'The whole organization'},{id:'board',label:'Board-level view of the enterprise'},{id:'industry',label:'Comparing my org to industry peers'}]
    },
    dimensions:[
      {id:'sb',name:'Strategy & Business Alignment',color:'#E76F51',
        questions:[
          {id:'sb1',text:'Does your organization have an explicit AI strategy that ties to specific business outcomes - not just an "AI vision" statement?',probe:'Can you name three measurable outcomes your AI strategy is meant to deliver?'},
          {id:'sb2',text:'Are AI investments prioritized through a structured process that weighs value, risk, and strategic fit - not "interesting tech"?',probe:'Last 3 AI investment decisions: what criteria drove them?'},
          {id:'sb3',text:'Does your board receive structured AI updates with concrete business-outcome metrics on a regular cadence?',probe:'Or does AI come up as ad-hoc demos at the bottom of the agenda?'}
        ]},
      {id:'lc',name:'Leadership & Culture',color:'#F4A261',
        questions:[
          {id:'lc1',text:'Do your senior leaders demonstrate AI fluency - able to discuss AI tradeoffs in their own words, not from a deck?',probe:'Pop quiz the CEO and CFO on prompt engineering and model selection - what happens?'},
          {id:'lc2',text:'Is responsible AI use modeled from the top - leaders using AI in their own work, disclosing it when they do?',probe:'Or is AI use a "junior contributor" thing while leaders stay AI-distant?'},
          {id:'lc3',text:'Is there organizational permission to experiment with AI without fear of being punished for early-stage failures?',probe:'Last 3 AI pilots that failed: what happened to the teams that ran them?'}
        ]},
      {id:'om',name:'Operating Model & Ways of Working',color:'#E9C46A',
        questions:[
          {id:'om1',text:'Is AI integrated into existing business processes - or is it a separate AI/ML team that gets called in for specific projects?',probe:'AI in flow vs AI as cost center.'},
          {id:'om2',text:'Do you have clear protocols for human-AI collaboration - who decides, who reviews, when AI is consulted, when AI is in the loop?',probe:'Or does it vary by team and individual?'},
          {id:'om3',text:'Are AI workflows treated as production systems with SLAs, observability, and rollback - or as side projects?',probe:'Production-grade or experimental-forever?'}
        ]},
      {id:'dr',name:'Data Readiness',color:'#2A9D8F',
        questions:[
          {id:'dr1',text:'Is your data governance mature enough to support AI - data lineage, ownership, access controls, quality metrics?',probe:'Or do AI projects spend 70% of their time wrangling data because foundations are shaky?'},
          {id:'dr2',text:'Can your data infrastructure deliver the right data to the right model at the right time - vector stores, feature stores, real-time pipelines as needed?',probe:'Modern data architecture or 2015 data warehouse?'},
          {id:'dr3',text:'Is there a clear policy on what data can be used for AI training, fine-tuning, and inference - with audit trails?',probe:'Regulator question tomorrow: do you have the trail?'}
        ]},
      {id:'tt',name:'Technology & Tooling',color:'#264653',
        questions:[
          {id:'tt1',text:'Is your AI tech stack secure by design - identity, secrets, prompt-injection defense, data leakage controls in place?',probe:'Not "we use enterprise contracts" - actual technical controls.'},
          {id:'tt2',text:'Can you swap between foundation models without massive rework - vendor-neutral architecture?',probe:'Or are you locked in by deep dependency on one provider?'},
          {id:'tt3',text:'Do you have a sandboxed environment where employees can experiment with AI safely - or is shadow AI happening in unsanctioned tools?',probe:'How much AI work is happening on personal ChatGPT accounts right now?'}
        ]},
      {id:'gr',name:'Governance, Risk & Ethics',color:'#8E44AD',
        questions:[
          {id:'gr1',text:'Do you have an AI governance function (separate from compliance) with engineering and product leadership at its center?',probe:'Governance designs the guardrails; compliance polices them. Who owns design?'},
          {id:'gr2',text:'Is every AI deployment governed by explicit operating boundaries, recalibration cadence, and incident-response protocols?',probe:'Written boundaries, not "we trust the team".'},
          {id:'gr3',text:'Can you produce, on regulator request, an audit-quality explanation of any AI-driven decision affecting a customer or employee?',probe:'EU AI Act readiness check. What happens tomorrow if asked?'}
        ]},
      {id:'se',name:'Skills & Enablement',color:'#16A085',
        questions:[
          {id:'se1',text:'Do you have an AI literacy program that has reached - and been completed by - more than 50% of your workforce?',probe:'Not "available to" - completed by. Real reach.'},
          {id:'se2',text:'Are AI-specific skills (prompt engineering, model evaluation, AI-augmented work) explicitly in role descriptions and competency frameworks?',probe:'Or "informally encouraged"?'},
          {id:'se3',text:'Is your talent strategy actively attracting AI-native hires - across all functions, not just engineering?',probe:'AI-native finance, HR, marketing hires - not just data scientists.'}
        ]},
      {id:'vr',name:'Value Realization',color:'#D35400',
        questions:[
          {id:'vr1',text:'Can you quantify the business value AI has actually delivered in the past 12 months - cost saved, revenue generated, time recovered?',probe:'Hard numbers, audited, not anecdotes.'},
          {id:'vr2',text:'Are AI projects retired when they fail to deliver value - or do they linger as "we\'ll get there"?',probe:'Last AI project you killed: when, why, what was learned?'},
          {id:'vr3',text:'Is AI value tracking integrated into your standard business reporting - or is it a separate AI dashboard nobody reviews?',probe:'AI in the QBR or AI in the AI committee?'}
        ]}
    ],
    maxPerQ:5, perDimMax:15, totalMax:120, normalizeTo:100,
    bands:[
      {id:'aspiring',name:'AI-Aspiring',min:0,max:40,
        headline:'AI is talked about, demonstrated, and budgeted - but not yet delivering measurable business outcomes.',
        summary:'You have AI ambition without AI infrastructure. Strategy is unclear, governance is missing, talent is uneven. The risk is significant spend with little to show for it. Good news: this is the cheapest band to leave - one of the 8 dimensions, taken seriously for 90 days, will produce real proof points.',
        hint:'AI-Aspiring orgs almost always score lowest on Data Readiness and Governance. Without foundations, every AI investment costs 3x what it should. Start there.'},
      {id:'maturing',name:'AI-Maturing',min:41,max:75,
        headline:'AI is delivering value in specific use cases. Enterprise-wide value capture is the next frontier.',
        summary:'You have proof. The next phase is moving from individual wins to a portfolio approach: connect AI to strategy, build operating-model muscles, scale skills, and harden governance before scaling unlocks reputational risk. Most enterprises stall here for years - don\'t.',
        hint:'AI-Maturing orgs usually have Tech and Use-Cases strong, Operating Model and Skills weak. The bottleneck is the org, not the tech.'},
      {id:'integrated',name:'AI-Integrated',min:76,max:100,
        headline:'AI is woven into how you operate - and you can prove the business value, the safety, and the sustainability.',
        summary:'Top decile. AI delivers measurable outcomes, governance is strong, skills are widespread, and your data foundations support the next wave. The risk now: complacency in a market moving fast. Run Mutation Readiness to check whether your org can sense and respond at AI-age speed.',
        hint:'AI-Integrated orgs erode when leaders rotate out and the practices aren\'t institutionalized. Document. Train successors. Refresh annually.'}
    ],
    plans:{
      aspiring:{
        d30:[{t:'Run an AI Strategy Audit',d:'Two hours, senior team. Mark every AI claim Verified, Inherited, or Aspirational. Most orgs find 70% is aspirational.'},
             {t:'Inventory shadow AI',d:'Survey: who is using AI tools without sanction, on what data? Don\'t punish - learn.'},
             {t:'Stand up AI governance (not compliance)',d:'Engineering + product + risk together. Initial mandate: write the operating boundaries for AI deployments.'}],
        d60:[{t:'Pick one AI use case with measurable business outcome',d:'Single use case. Defined metric. Quarterly review.'},
             {t:'Launch AI literacy program for the senior team first',d:'Top-down adoption. Leaders that can\'t talk AI in their own words won\'t enable AI in their orgs.'}],
        d90:[{t:'Establish data ownership for AI-priority datasets',d:'Without ownership, AI projects die in data wrangling. Fix at the root.'}],
        reading:[{a:'Ethan Mollick',t:'Co-Intelligence',y:2024},{a:'Iansiti & Lakhani',t:'Competing in the Age of AI',y:2020},{a:'NIST',t:'AI Risk Management Framework',y:2023}]
      },
      maturing:{
        d30:[{t:'Map your AI portfolio: explore vs exploit',d:'Where are you proven? Where are you experimental? Where are you stuck? Reallocate accordingly.'},
             {t:'Audit AI governance for production-grade rigor',d:'Boundaries, recalibration, incident response. Documented and tested.'},
             {t:'Build the AI value scorecard',d:'Every AI initiative reports business value monthly. Integrated with QBR.'}],
        d60:[{t:'Distribute AI talent into every major team',d:'Centralized AI/ML COE has value but creates dependency. Embed AI-literate people directly.'},
             {t:'Launch AI literacy at scale',d:'Mandatory for managers. Optional but resourced for ICs. Tracked completion.'}],
        d90:[{t:'Connect AI strategy to enterprise strategy formally',d:'Joint board review. AI is no longer a side track.'}],
        reading:[{a:'Anthropic',t:'Mapping the Mind',y:2024},{a:'Andrew Ng',t:'Machine Learning Yearning',y:2018},{a:'Marc Andreessen',t:'Why AI Will Save the World',y:2023}]
      },
      integrated:{
        d30:[{t:'Externalize the AI operating model',d:'Investors, talent, partners. AI-Integrated becomes how you\'re described.'},
             {t:'Stress-test governance with red-team exercises',d:'Hire someone to try to break your AI controls. Pay them to find what\'s weak.'},
             {t:'Run Mutation Readiness diagnostic',d:'The AI-age frontier extends what you have. Check your sense-and-respond capability.'}],
        d60:[{t:'Mentor adjacent organizations',d:'Customer, supplier, portfolio co. Teaching is the stress test.'},
             {t:'Build the AI talent flywheel',d:'AI-native hires across functions. Internal mobility. Sustained inflow.'}],
        d90:[{t:'Establish enterprise AI safety as a board-reviewed quarterly metric',d:'Public commitment. External audit. Differentiator with regulators and customers.'}],
        reading:[{a:'Mustafa Suleyman',t:'The Coming Wave',y:2023},{a:'Mark Saymen',t:'Mutation Readiness',y:2025},{a:'Stuart Russell',t:'Human Compatible',y:2019}]
      }
    }
  },
  'product-management-assessment': {
    id:'product-management-assessment',
    title:'Product Management Maturity Assessment',
    tagline:'Are you running genuine product management - or are you a feature factory with PM titles?',
    description:'A diagnostic of product management capability across 6 dimensions. Identifies where teams are stuck shipping features that don\'t move the metric, and what needs to change for product strategy to actually drive outcomes.',
    minutes:14, questionCount:18,
    source:'Product Management Maturity Framework, drawing on Cagan, Perri, and the SVPG body of work.',
    perspectiveQuestion:{
      prompt:'What unit are you assessing?',
      subtext:'Product management maturity often varies wildly across product lines. The most useful assessment focuses on a specific product or product group.',
      options:[{id:'product',label:'A specific product or product line'},{id:'team',label:'My immediate product team'},{id:'bu',label:'A product organization or business unit'},{id:'org',label:'Product management across the whole company'}]
    },
    dimensions:[
      {id:'cd',name:'Customer & Problem Discovery',color:'#E76F51',
        questions:[
          {id:'cd1',text:'Do product teams talk to customers directly - not through proxies, not through aggregated research - on a regular cadence (weekly or biweekly)?',probe:'Last customer conversation each PM had: how recent? How frequent?'},
          {id:'cd2',text:'Is there a structured discovery process that produces validated problems - not assumed problems - before features are built?',probe:'Or do features get built because a stakeholder asked?'},
          {id:'cd3',text:'When the team uncovers a problem worth solving, can they cancel or pivot in-flight work to address it?',probe:'Or are roadmaps locked for 6-12 months regardless of what\'s learned?'}
        ]},
      {id:'sv',name:'Product Strategy & Vision',color:'#F4A261',
        questions:[
          {id:'sv1',text:'Does each product have an explicit, written, recent product strategy - distinct from a roadmap?',probe:'Roadmap = list of things to build. Strategy = the choice of where to play and how to win.'},
          {id:'sv2',text:'Can a typical product team member articulate the product vision in their own words - and connect their work to it?',probe:'Stop someone in the hall. Ask. What do they say?'},
          {id:'sv3',text:'Is the strategy revisited and updated when significant signals change - not "we have a 3-year plan, follow it"?',probe:'How often does strategy update meaningfully?'}
        ]},
      {id:'de',name:'Decision Authority & Empowerment',color:'#E9C46A',
        questions:[
          {id:'de1',text:'Do product managers have actual decision authority over what their team builds - or do they "manage" stakeholder requests?',probe:'Cagan\'s "missionary teams vs mercenary teams". Which describes yours?'},
          {id:'de2',text:'Can a PM say no to a senior executive\'s feature request - with reasoning, with respect - and not be career-punished?',probe:'Or is "alignment" code for compliance?'},
          {id:'de3',text:'Are product teams trusted to choose the technical and design solutions to problems - not just execute pre-decided solutions?',probe:'Product trio (PM/design/eng) collaborate, or does PM hand off requirements?'}
        ]},
      {id:'ev',name:'Experimentation & Validation',color:'#2A9D8F',
        questions:[
          {id:'ev1',text:'Do teams run structured experiments (A/B tests, prototypes, fake doors, concierge MVPs) to validate ideas before fully building?',probe:'Or do features go from idea to production with no validation step?'},
          {id:'ev2',text:'When experiments produce disappointing results, is the response to learn and pivot - or to ship the feature anyway because it\'s on the roadmap?',probe:'Last experiment that failed: what happened next?'},
          {id:'ev3',text:'Is there budget and time explicitly allocated to discovery and experimentation - not squeezed in around feature delivery?',probe:'What percent of capacity is allocated to discovery work?'}
        ]},
      {id:'oo',name:'Outcome vs Output Orientation',color:'#264653',
        questions:[
          {id:'oo1',text:'Are product teams measured on outcomes (customer behavior change, business impact) - or on outputs (features shipped, story points done)?',probe:'Performance reviews: which metrics matter? Outputs almost always win on paper.'},
          {id:'oo2',text:'When a feature ships, is there a defined success metric and a check-in 30/60/90 days later to see if it landed?',probe:'Or does the team move on to the next feature?'},
          {id:'oo3',text:'Are unsuccessful features sunset based on metrics - or do they linger as technical debt because nobody owns the kill decision?',probe:'Last feature you removed because it wasn\'t delivering value: when?'}
        ]},
      {id:'sa',name:'Stakeholder Alignment & Communication',color:'#8E44AD',
        questions:[
          {id:'sa1',text:'Do product reviews focus on outcomes and customer evidence - not feature status updates?',probe:'What does the quarterly product review look like?'},
          {id:'sa2',text:'Is the product roadmap communicated as a set of bets and outcomes - not as a feature factory commitment?',probe:'"Now/Next/Later" or "Q1/Q2/Q3 features delivered"?'},
          {id:'sa3',text:'When stakeholders push for features, can the product team respond with "what outcome are we trying to achieve?" - and have the conversation actually shift?',probe:'Or do you ship the feature and hope for the best?'}
        ]}
    ],
    maxPerQ:5, perDimMax:15, totalMax:90,
    bands:[
      {id:'feature-factory',name:'Feature Factory',min:0,max:30,
        headline:'You have PMs and roadmaps. You don\'t yet have product management.',
        summary:'The signs: PMs operate as project managers for stakeholder requests, success is measured in features shipped, customer contact is sparse and indirect, "strategy" is a stack-ranked backlog. The fix is not more PMs - it\'s a structural shift in how decisions are made and what gets measured.',
        hint:'Feature Factory orgs almost always score lowest on Decision Authority and Outcome Orientation. The two are linked - and both require senior leaders to actually delegate. Start by surfacing what gets rewarded.'},
      {id:'product-led',name:'Product-Led Practicing',min:31,max:60,
        headline:'You have product disciplines in pockets. You\'re not yet a product-led organization.',
        summary:'Some product teams have internalized real product management - the trio, discovery, outcomes, strategy. Most have not. The biggest gap is usually senior leadership: they sponsor product roles but still drive feature commitments from above. The work now is system-level: change the incentives, change the conversations.',
        hint:'Product-Led-Practicing orgs are often strong on Discovery within teams but weak on Stakeholder Alignment. Teams know what to do; leadership demands the feature factory.'},
      {id:'product-mature',name:'Product-Mature',min:61,max:90,
        headline:'Product management drives the company - outcomes drive decisions, evidence drives priorities, teams own their bets.',
        summary:'Top decile. PMs have authority, strategy is explicit and updated, customers are in constant contact, experiments produce real learning. Risk: complacency. Discovery muscles erode without explicit maintenance, and Cagan-vintage product practices need refreshing for AI-augmented work.',
        hint:'Mature product orgs collapse silently when senior product leadership rotates out. Document the operating model. Train successors. Refresh for AI-augmented PM.'}
    ],
    plans:{
      'feature-factory':{
        d30:[{t:'Run an Outcome Audit on your current roadmap',d:'For each major item: what customer outcome will this deliver? How will we measure it? Most teams discover 60%+ have no answer.'},
             {t:'Schedule weekly customer conversations for every PM',d:'30 min, real customer, no proxies. Track adherence at the leadership level. Cancel meetings that compete for the time.'},
             {t:'Pick one team to pilot true product autonomy',d:'PM owns the bet. Trio makes solution decisions. Outcome-measured, not output-measured.'}],
        d60:[{t:'Change one major review meeting from output to outcome',d:'Replace "what shipped" with "what changed for customers". Document the difference.'},
             {t:'Allocate 20% of team capacity to discovery',d:'Explicit, visible. Defended from being raided for feature work.'}],
        d90:[{t:'Rewrite PM job description',d:'From "translates requirements" to "owns customer outcomes". Performance reviews follow.'}],
        reading:[{a:'Marty Cagan',t:'Inspired',y:2018},{a:'Marty Cagan',t:'Empowered',y:2020},{a:'Melissa Perri',t:'Escaping the Build Trap',y:2018}]
      },
      'product-led':{
        d30:[{t:'Audit which teams are operating product-led vs feature-factory',d:'Public, honest. Use it to surface where leadership behavior needs to change.'},
             {t:'Train senior stakeholders in outcome-language',d:'PM\'s 1-day workshop. Senior team learns to ask "what outcome?" before "what feature?"'},
             {t:'Standardize the discovery cadence',d:'Every team runs at least one discovery loop per quarter. Documented. Reviewed.'}],
        d60:[{t:'Connect Discovery and Stakeholder Alignment',d:'If teams discover but stakeholders override, the discovery is wasted. Build a process for discovery insights to flow up.'},
             {t:'Make outcome metrics part of the performance system',d:'Equal weight to delivery metrics. Roll out next review cycle.'}],
        d90:[{t:'Restructure the product organization toward value streams',d:'Replace project-based teams with persistent product teams. Inverse Conway Maneuver applied to product.'}],
        reading:[{a:'Teresa Torres',t:'Continuous Discovery Habits',y:2021},{a:'Jeff Patton',t:'User Story Mapping',y:2014},{a:'Itamar Gilad',t:'Evidence-Guided',y:2024}]
      },
      'product-mature':{
        d30:[{t:'Document the product operating model',d:'If the CPO rotates out, what survives? Companies lose product maturity this way.'},
             {t:'Pilot AI-augmented product management',d:'Trio + AI as fourth seat. Test what changes about discovery cadence, experiment velocity, decision quality.'},
             {t:'Mentor one adjacent product org',d:'Customer, portfolio co, partner. Teach the practices. Teaching is the stress test.'}],
        d60:[{t:'Externalize the product operating model',d:'Investor decks, recruiting, customer narratives. Product-led becomes how you\'re described.'},
             {t:'Refresh the PM competency framework for AI-augmented work',d:'New skills: prompt design for discovery, AI-augmented research synthesis, AI-pair experimentation.'}],
        d90:[{t:'Run the Innovation Framework + Mutation Readiness diagnostics',d:'Your product foundation is strong. Test the cultural and AI-age frontiers.'}],
        reading:[{a:'Marty Cagan',t:'Transformed',y:2024},{a:'Ethan Mollick',t:'Co-Intelligence',y:2024},{a:'John Cutler',t:'The Beautiful Mess',y:2024}]
      }
    }
  }
});
/* --- QBank engine: deep-merge per-page registry override over the built-in entry --- */
function qbankMerge(base, over){
  for (var k in over) {
    if (!Object.prototype.hasOwnProperty.call(over, k)) continue;
    var v = over[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) { qbankMerge(base[k], v); }
    else { base[k] = v; } /* strings/numbers/arrays replace wholesale */
  }
  return base;
}
if (QBANK_CFG.registry && typeof QBANK_CFG.registry === 'object' && QBANK_CFG.key) {
  if (ASSESSMENTS[QBANK_CFG.key]) { qbankMerge(ASSESSMENTS[QBANK_CFG.key], QBANK_CFG.registry); }
  else { ASSESSMENTS[QBANK_CFG.key] = QBANK_CFG.registry; }
}
/* --- QBank engine: UI chrome strings (overridable via config "ui") --- */
const UI = ({
  pillFreeLive:'Free · Live',
  cardMinutes:'{n} min',
  dimensionsCount:'{n} dimensions',
  questionsCount:'{n} questions',
  startBtn:'Start &rarr;',
  notifyBtn:'Notify me &rarr;',
  landingEyebrow:'Free diagnostics',
  landingH1:'Where does your organization actually stand?',
  landingSub:'{n} live diagnostics built by Mark Saymen (Gold SPCT, author of <em>Mutation Readiness</em>). Honest scoring. Tailored 30-60-90 day plan. Zero fluff.',
  startNowBtn:'Start now &rarr;',
  trust1:'5-15 min each',
  trust2:'No login to start',
  trust3:'Personalized roadmap',
  landingUpsellH:'Want the full diagnostic for every assessment?',
  landingUpsellP:'14-day free trial unlocks the 30-60-90 day action plan, recommended reading per band, and PDF download across all assessments.',
  trialCtaBtn:'Start the 14-day free trial &rarr;',
  unknownAssessment:'Unknown assessment',
  backToAll:'Back to all assessments',
  resultBands:'3 result bands',
  introMinutes:'~{n} min',
  howItWorksLabel:'How it works:',
  howItWorksBody:'Each question accepts a short free-text answer. We\'ll suggest a 1-5 score based on what you wrote — you can override. Honest answers produce useful diagnostics; rosy answers produce rosy lies. No login required to start.',
  allAssessments:'All assessments',
  beginBtn:'Begin &rarr;',
  calibration:'Calibration',
  stepOf:'Step {n} of {total}',
  backBtn:'&larr; Back',
  crunching:'Crunching your answers...',
  qOf:'Q {n} of {total}',
  answerPlaceholder:'Type your honest answer here...',
  reflectLine:'I\'d {read} — {rationale}. Override below if needed.',
  reflectNa:'read this as <strong>N/A</strong>',
  reflectScore:'score that a <strong>{n}</strong>',
  naBtn:'N/A',
  scaleMin:'Never',
  scaleMax:'Always',
  nextBtn:'Next &rarr;',
  submitBtn:'Submit &rarr;',
  noAssessment:'No assessment.',
  noResultsH:'No results yet',
  noResultsP:'Take the {title} first.',
  startAssessmentBtn:'Start the assessment &rarr;',
  outOf:'out of {n}',
  dimHeading:'How you scored by dimension',
  diagnosticHint:'Diagnostic hint:',
  shapeHeading:'Your shape, at a glance',
  meaningHeading:'What your score means',
  plan30:'30 days',
  plan60:'60 days',
  plan90:'90 days',
  readingHeading:'Recommended reading',
  downloadPdf:'Download PDF',
  gateEyebrow:'Unlock full report',
  gateH:'Get your 30-60-90 day action plan',
  gateP:'Personalized roadmap, recommended reading, PDF download, longitudinal tracking — all unlock with the 14-day free trial. No credit card.',
  trialBtn:'Start 14-day free trial &rarr;',
  talkToMark:'Or talk to Mark',
  afterTrial:'After trial',
  priceAmount:'$149',
  pricePer:'/year · all assessments',
  priceB1:'Full 30-60-90 plan per band',
  priceB3:'PDF report',
  priceB4:'Longitudinal tracking',
  priceB5:'Email + advisor support',
  donePrompt:'Done with this one?',
  tryNext:'Try {title} &rarr;',
  gateDoneH:'All done!',
  gateDoneP:'Your {title} is scored and ready. Drop your email to see the results — and we\'ll send a copy to your inbox.',
  emailLabelGate:'Your work email',
  nameLabelGate:'Your first name (optional)',
  emailPlaceholder:'you@yourcompany.com',
  namePlaceholder:'Alex',
  seeResultsBtn:'See my results &rarr;',
  noSpam:'No spam. Unsubscribe anytime.',
  trialModalH:'Start your 14-day free trial',
  trialModalP:'Unlocks the 30-60-90 day plan, recommended reading, PDF download, and longitudinal tracking. No credit card.',
  emailLabel:'Work email',
  nameLabel:'First name (optional)',
  activateTrialBtn:'Activate trial &rarr;',
  trialFooter:'Trial ends after 14 days. No charge.',
  invalidEmail:'Please enter a valid email.',
  inferNoAnswer:'No answer yet.',
  inferNa:'Reading this as N/A.',
  inferNever:'Strong "never" signal — scoring 1.',
  inferAlways:'Strong "always" signal — scoring 5.',
  inferRarely:'Reading a "rarely" tone — scoring 2.',
  inferNoBut:'"No, but" pattern — scoring 2.',
  inferNo:'Reading this as a "no" — scoring 1.',
  inferYesBut:'"Yes but…" pattern — scoring 3.',
  inferYesScope:'Scope-limited "yes" — scoring 3.',
  inferYes:'Reading this as confident "yes" — scoring 4.',
  inferMaybe:'Hedged middle ground — scoring 3.',
  inferDefault:'Defaulting to 3 — adjust if it feels off.'
});
if (QBANK_CFG.ui && typeof QBANK_CFG.ui === 'object') {
  for (var uiK in QBANK_CFG.ui) { if (Object.prototype.hasOwnProperty.call(QBANK_CFG.ui, uiK)) UI[uiK] = QBANK_CFG.ui[uiK]; }
}
function ui(k, vars){
  var s = UI[k] != null ? UI[k] : k;
  if (vars) { for (var vK in vars) { s = s.split('{'+vK+'}').join(vars[vK]); } }
  return String(s);
}
/* AA-GROW 1: a level for every dimension, the actions needed and what we recommend at that level.
   Levels: Core under 50% of the dimension, Intermediate 50-79%, Advanced 80% and over. */
const AA_ITEMS = {
  sa:['Class','Leading SAFe® (SA)','/training/safe/sa/'],
  ssm:['Class','SAFe® Scrum Master (SSM)','/training/safe/scrum-master/'],
  sasm:['Class','SAFe® Advanced Scrum Master (SASM)','/training/safe/asm/'],
  popm:['Class','SAFe® Product Owner / Product Manager (POPM)','/training/safe/popm/'],
  devops:['Class','SAFe® DevOps','/training/safe/devops/'],
  lpm:['Class','SAFe® Lean Portfolio Management (LPM)','/training/adv-safe/lpm/'],
  apm:['Class','SAFe® Agile Product Management (APM)','/training/adv-safe/apm/'],
  rte:['Class','SAFe® Release Train Engineer (RTE)','/training/adv-safe/rte/'],
  spc:['Class','Implementing SAFe® with SPC','/training/adv-safe/spc/'],
  aspc:['Class','Advanced SAFe® Practice Consultant (ASPC)','/training/adv-safe/aspc/'],
  ainsf:['Class','AI-Native SAFe Fundamentals','/training/ai-native/ai-native-ready-certification/'],
  artl:['Class','Launching AI-Native SAFe ARTs','/training/ai-native/launching-ai-native-arts/'],
  ainf:['Class','AI-Native Foundations','/training/ai-native/ai-native-foundations/'],
  ainva:['Class','AI-Native Value Architect','/training/ai-native/ai-native-change-agent/'],
  ainorg:['Class','Leading the AI-Native Organization','/training/ai-native/ai-native-ready-certification-2/'],
  ic:['Class','Innovation Creator Certification','/training/innovation-framework/innovation-creator/'],
  ifac:['Class','Innovation Facilitator Certification','/training/innovation-framework/innovation-facilitator/'],
  il:['Class','Innovation Leader Certification','/training/innovation-framework/innovation-leader/'],
  xagile:['Assessment','Agile Competency Assessment','/assessments/agile-assessment/'],
  xai:['Assessment','AI Maturity & Readiness Assessment','/assessments/ai-assessment/'],
  xpm:['Assessment','Product Management Maturity Assessment','/assessments/product-management-assessment/'],
  xinn:['Assessment','Innovation Framework Assessment','/assessments/innovation-framework/'],
  xmut:['Assessment','Mutation Readiness Assessment','/assessments/mutation-readiness/'],
  xmat:['Assessment','Agile Maturity Assessment','/assessments/agile-maturity/'],
  path:['Tool','Career Compass: find your certification path','/career-compass/'],
  team:['Service','Private team training','/team-training/'],
  coach:['Service','Coaching and consulting','/services/']
};
const AA_LEVELS = {
  c:{n:'Core',d:'Build the foundations',fg:'#92400E',bg:'#FEF3C7'},
  i:{n:'Intermediate',d:'Make it consistent',fg:'#1E40AF',bg:'#DBEAFE'},
  a:{n:'Advanced',d:'Sustain and extend',fg:'#166534',bg:'#DCFCE7'}
};
const AA_GROW = {
  'agile-assessment':{
    ls:{c:{do:["Put leaders in the room|Have every senior leader attend one team demo each iteration and take one improvement action away from it.","Translate strategy into three outcomes|Write the top three measurable outcomes for the year and ask each team to link its backlog to one of them."],it:['sa','team']},
        i:{do:["Review strategy every quarter|Add a standing quarterly review where leaders change or stop priorities based on evidence, and publish what changed.","Fund value streams, not projects|Move one area from project funding to a persistent, outcome-funded team of teams."],it:['lpm','sa']},
        a:{do:["Coach the next layer of leaders|Make leading by example part of how managers are selected and reviewed, so the behavior outlives the current team.","Extend strategy agility to AI|Decide where AI changes your strategy and operating model, and set guardrails that leaders own."],it:['ainorg','spc']}},
    vd:{c:{do:["Define an outcome for every initiative|Before work starts, write the customer or business result expected and how it will be measured.","Close one feedback loop|Pick one product and show customer feedback reaching a backlog decision within an iteration."],it:['popm','xpm']},
        i:{do:["Trace features to results|Review each shipped feature against its expected outcome at 30 and 90 days and act on what you find.","Make outcome reviews routine|Replace status reviews with reviews of customer evidence and business results."],it:['apm','popm']},
        a:{do:["Stop work that does not pay back|Give someone the authority to retire features and initiatives that miss their outcome.","Add AI to how value is found|Use AI-assisted research and analysis to shorten the time from signal to decision."],it:['ainva','lpm']}},
    fe:{c:{do:["Measure cycle time|Track how long work takes from start to done for every team, and show the trend.","Make dependencies visible|Map cross-team dependencies on one board and review it every week."],it:['ssm','sa']},
        i:{do:["Limit work in progress|Set limits at team and program level and hold them when new work arrives.","Clear impediments in days|Give each impediment an owner and an escalation path with an agreed time limit."],it:['rte','sasm']},
        a:{do:["Optimize the whole value stream|Measure flow end to end, including the steps outside delivery teams, and remove the largest delay.","Automate the path to release|Invest in the delivery pipeline so that releasing is a business decision, not a technical event."],it:['devops','artl']}},
    ta:{c:{do:["Agree what teams decide|List the decisions teams can make without escalation and publish the list.","Stop reshuffling teams|Keep teams stable for at least a planning interval and bring the work to the team."],it:['ssm','sa']},
        i:{do:["Align teams to value streams|Organize teams around products or value streams instead of functions or projects.","Give teams direct customer access|Remove the approval steps between a team and the people who use what it builds."],it:['popm','rte']},
        a:{do:["Decentralize further, with guardrails|Move more decisions to teams and replace approvals with clear economic and technical guardrails.","Design how people and AI work together|Decide which decisions teams hand to AI agents and how those are reviewed."],it:['ainf','spc']}},
    le:{c:{do:["Protect learning time|Reserve fixed time each iteration for learning and improvement, and keep it when deadlines press.","Start one community of practice|Launch a community for one role, with a facilitator and a regular rhythm."],it:['sa','path']},
        i:{do:["Spread good practice on purpose|Create a simple route for a practice proven in one team to be adopted by others.","Build internal trainers and coaches|Develop people who can teach and coach in-house."],it:['spc','sasm']},
        a:{do:["Run a learning organization|Make learning goals part of planning and reviews at every level, leaders included.","Add AI skills to every role|Define the AI skills each role needs and build them into the learning path."],it:['ainsf','aspc']}},
    cc:{c:{do:["Make every retrospective produce one change|End each retrospective with one improvement that has an owner and a date, and check it next time.","Respond to failure with a system fix|After a miss, ask what in the system allowed it, and change that."],it:['ssm','xmat']},
        i:{do:["Give improvement real capacity|Put improvement work in the backlog with explicit capacity every planning interval.","Solve problems at program level|Hold a structured inspect-and-adapt session each interval and track the actions to done."],it:['rte','sasm']},
        a:{do:["Measure and grow every interval|Take this assessment again each planning interval and publish the trend.","Build an innovation habit|Add structured experiments and innovation time so that improvement goes beyond fixing problems."],it:['ic','xinn']}}
  },
  'ai-assessment':{
    sb:{c:{do:["Write the AI strategy as outcomes|Name the business outcomes AI must move, the owner of each and how each is measured.","Choose two or three use cases|Rank candidate uses of AI by value, risk and fit, and fund only the top few."],it:['ainsf','ainorg']},
        i:{do:["Run AI investment through the portfolio|Put AI work through the same prioritization and review as every other investment.","Report AI to the board|Give the board a regular update built on business results, not activity."],it:['ainorg','lpm']},
        a:{do:["Redesign value streams around AI|Move from adding AI to existing work to redesigning how value is delivered.","Review strategy as models change|Set a cadence for revisiting AI bets when capability or cost shifts."],it:['ainva','artl']}},
    lc:{c:{do:["Build leader fluency|Give senior leaders hands-on time with AI tools so they can discuss trade-offs in their own words.","Give permission to experiment|State clearly what is safe to try and that early experiments may fail."],it:['ainorg','ainsf']},
        i:{do:["Lead by example|Have leaders use AI in their own work and say when they do.","Recognize learning from experiments|Share what failed experiments taught in the same forum as the successes."],it:['ainorg','il']},
        a:{do:["Make AI leadership a selection criterion|Include AI fluency and responsible use in how leaders are hired and promoted.","Teach what you have learned|Mentor partners or peers. Teaching tests how deep the practice really goes."],it:['ainva','il']}},
    om:{c:{do:["Embed AI in one real process|Pick one business process and integrate AI into it with the process owner, not as a side project.","Write the human and AI protocol|Define who decides, who reviews and when AI is consulted."],it:['ainf','ainsf']},
        i:{do:["Treat AI workflows as production|Give them service levels, monitoring and a rollback plan.","Spread AI capability into teams|Move AI skills out of a central group and into product and business teams."],it:['ainf','artl']},
        a:{do:["Launch AI-native teams of teams|Organize delivery so that people and AI agents plan and deliver together.","Standardize and reuse|Turn proven AI workflows into shared patterns other teams can adopt."],it:['artl','ainva']}},
    dr:{c:{do:["Name data owners|Assign an owner and a quality measure to every data set an AI use case depends on.","Write the data-use policy|State what data may be used for training, tuning and inference."],it:['ainf','coach']},
        i:{do:["Build the pipelines AI needs|Deliver the right data to models reliably, with lineage you can show.","Add audit trails|Record which data was used by which model, and when."],it:['ainf','coach']},
        a:{do:["Treat data as a product|Give key data sets product owners, roadmaps and service levels.","Check data readiness before each new use|Make a data check a standard gate for new AI work."],it:['ainva','coach']}},
    tt:{c:{do:["Provide a safe sandbox|Give employees an approved place to try AI so they stop using unsanctioned tools.","Cover the security basics|Put identity, secrets management and data-leak controls in place before scaling."],it:['ainf','devops']},
        i:{do:["Design for model choice|Keep the architecture able to change models without major rework.","Defend against prompt injection|Add testing and controls for prompt injection and data leakage to the pipeline."],it:['devops','ainf']},
        a:{do:["Automate evaluation|Add model and agent evaluation to continuous delivery so quality is checked on every change.","Share a platform|Offer common AI services so teams build on the same secure base."],it:['ainva','devops']}},
    gr:{c:{do:["Set up AI governance|Create a governance group led by engineering and product, with legal and compliance as members.","Define operating boundaries|For each AI deployment, write what it may and may not do and who can stop it."],it:['ainsf','ainorg']},
        i:{do:["Add recalibration and incident response|Review each deployment on a cadence and rehearse what happens when it goes wrong.","Make decisions explainable|Be able to explain any AI-driven decision that affects a customer or an employee."],it:['ainorg','ainf']},
        a:{do:["Make audit readiness routine|Produce audit-quality explanations on request, and test that ability regularly.","Build guardrails into delivery|Automate governance checks in the pipeline so compliance does not depend on review meetings."],it:['ainva','xmut']}},
    se:{c:{do:["Start an AI literacy program|Give everyone a shared foundation, starting with the teams closest to the first use cases.","Name the skills per role|Write down the AI skills each role needs."],it:['ainsf','path']},
        i:{do:["Put AI skills in role descriptions|Add them to job descriptions, competency frameworks and reviews.","Certify practitioners|Build deeper skill in the people who design and deliver AI-enabled work."],it:['ainf','ainsf']},
        a:{do:["Grow AI-native talent in every function|Extend the talent strategy beyond engineering.","Develop internal experts who teach|Create a group that can train and coach everyone else."],it:['ainva','team']}},
    vr:{c:{do:["Baseline before you start|Record cost, time or revenue before an AI change so the benefit can be measured.","Give each AI project a value owner|One person accountable for the result."],it:['ainsf','xpm']},
        i:{do:["Put AI value in standard reporting|Report AI results with other business results, not on a separate dashboard.","Retire what does not deliver|Set a review date for each AI project and stop those that miss it."],it:['lpm','ainorg']},
        a:{do:["Manage AI as a portfolio|Balance bets by horizon and move funding as evidence arrives.","Measure value at value-stream level|Track the effect of AI on flow and outcomes across the whole stream."],it:['ainva','lpm']}}
  },
  'product-management-assessment':{
    cd:{c:{do:["Talk to customers every week|Schedule regular direct conversations for every product manager, with no proxies.","Validate the problem first|Write down the evidence for a problem before any solution is built."],it:['popm','apm']},
        i:{do:["Make discovery a standing practice|Run discovery continuously beside delivery, with the whole team involved.","Allow in-flight changes|Agree how a team can pivot or stop work when discovery shows a better problem."],it:['apm','ic']},
        a:{do:["Add AI to discovery|Use AI to synthesize research and widen the set of options you test.","Teach discovery to others|Have your strongest teams coach the rest."],it:['ainva','ifac']}},
    sv:{c:{do:["Write the product strategy|One page: who it is for, the problem, how you win and what you will not do. Keep it separate from the roadmap.","Test the vision|Ask team members to state the vision in their own words, then fix the gaps."],it:['popm','apm']},
        i:{do:["Connect strategy to the portfolio|Show how each product strategy supports portfolio themes and funding.","Review strategy on signals|Set triggers that prompt a strategy review, not only the calendar."],it:['apm','lpm']},
        a:{do:["Explore the next horizon|Give time and budget to options beyond the current product.","Test strategy against AI shifts|Ask how AI changes the customer problem and the economics."],it:['il','ainorg']}},
    de:{c:{do:["Clarify who decides what|Write which product decisions belong to the product manager, the team and stakeholders.","Pilot one empowered team|Give one team a problem and an outcome, not a list of features."],it:['popm','sa']},
        i:{do:["Make saying no safe|Leaders back product managers who decline a request with evidence.","Fund teams, not features|Give teams a budget and an outcome for the interval."],it:['apm','lpm']},
        a:{do:["Extend empowerment across the portfolio|Use guardrails in place of approvals for most product decisions.","Grow product leaders|Develop the next group of people who can hold decision authority well."],it:['lpm','il']}},
    ev:{c:{do:["Run one structured experiment|Write the hypothesis, the measure and the decision each result would lead to.","Reserve capacity for discovery|Set aside explicit time every iteration."],it:['ic','popm']},
        i:{do:["Decide from results|When an experiment disappoints, change course and record the decision.","Build a reusable experiment toolkit|Make prototypes, fake doors and A/B tests cheap to run."],it:['ic','apm']},
        a:{do:["Scale experimentation|Give every team the means to run experiments without central help.","Facilitate innovation across teams|Run structured sessions that turn ideas into tested bets."],it:['ifac','xinn']}},
    oo:{c:{do:["Add a success metric to every feature|Define it before build starts.","Check results after release|Review each feature 30, 60 and 90 days after it ships."],it:['popm','xagile']},
        i:{do:["Measure teams on outcomes|Change team goals from features delivered to customer and business results.","Give someone the kill decision|Name who retires features that miss their metric."],it:['apm','lpm']},
        a:{do:["Tie funding to outcomes|Move investment as outcome evidence arrives.","Publish outcome results|Share what worked and what did not across the organization."],it:['lpm','ainva']}},
    sa:{c:{do:["Change the product review|Open every review with customer evidence and outcomes, not feature status.","Ask the outcome question|When a feature is requested, agree on the outcome wanted before discussing the solution."],it:['popm','sa']},
        i:{do:["Present the roadmap as bets|Show outcomes and confidence, not delivery dates for features.","Train stakeholders|Give senior stakeholders a shared language for outcomes."],it:['sa','team']},
        a:{do:["Plan with stakeholders on a cadence|Bring business owners into regular planning and review so alignment is routine.","Keep the narrative current|Update the product story as strategy and the market change."],it:['rte','lpm']}}
  },
  'innovation-framework':{
    ff:{c:{do:["Run a first structured experiment|State the hypothesis and what you expect to learn before you start.","Debrief without blame|After a failure, record what was believed before, what is believed now and what happens next."],it:['ic','xinn']},
        i:{do:["Make experiments routine|Every team runs experiments on a regular rhythm and shares the results.","Recognize perseverance|Reward well-run experiments and iteration, not only wins."],it:['ifac','ic']},
        a:{do:["Fund learning explicitly|Judge exploration by what was learned, and protect it from short-term cuts.","Teach the practice|Have leaders run their own debriefs in public."],it:['il','xmut']}},
    oc:{c:{do:["Invite challenge|Leaders ask for dissent in every decision meeting and thank the person who gives it.","Give feedback in the moment|Agree on a simple way to give feedback straight away."],it:['ic','sa']},
        i:{do:["Engage with disagreement|When people disagree with a decision, respond with reasons and record what changed.","Train facilitators|Develop people who can run open, structured conversations."],it:['ifac','sasm']},
        a:{do:["Make candor a leadership standard|Include it in how leaders are assessed.","Open the conversation outward|Bring customers and partners into the challenge."],it:['il','ainorg']}},
    mm:{c:{do:["List your assumptions|Write the assumptions behind one major decision and test the riskiest one.","Learn first-principles reasoning|Practice breaking a hard problem down to the underlying facts."],it:['ic','path']},
        i:{do:["Retire one sacred cow|Choose a practice everyone treats as fixed and test whether it is still needed.","Bring in outside views|Add people from other fields to real decisions."],it:['ifac','ic']},
        a:{do:["Challenge the business model|Review the assumptions behind how you make money every year.","Read weak signals|Set up a regular scan for changes outside your industry."],it:['il','xmut']}},
    fs:{c:{do:["Map one value stream|Show how value reaches the customer and where functions slow it down.","Push decisions down|Name the operational decisions teams can make alone."],it:['sa','ic']},
        i:{do:["Reorganize one area around outcomes|Align its teams to a customer outcome and measure the effect.","Shorten structural change|Aim to complete structural changes within a quarter and remove the approvals that prevent it."],it:['rte','lpm']},
        a:{do:["Make restructuring routine|Review team design on a cadence and adjust without launching a program.","Design for people and AI|Plan how AI agents change the shape of teams."],it:['artl','il']}},
    gm:{c:{do:["Protect time to learn|Give every employee regular time for self-directed learning.","Leaders share what they learned|Each senior leader tells one story of changing their mind."],it:['ic','path']},
        i:{do:["Reward helping others grow|Add it to performance reviews with real weight.","Build internal teachers|Train people to pass on innovation skills."],it:['ifac','il']},
        a:{do:["Make growth part of the operating model|Include learning goals in planning and reviews.","Extend to AI-age skills|Update the capability model for AI-augmented work."],it:['il','ainsf']}}
  },
  'mutation-readiness':{
    ss:{c:{do:["Choose three outside sources|Pick three signal sources beyond your own dashboards and review them every week.","Make anomalies safe to raise|Create a regular slot where people report oddities without consequence."],it:['ic','xinn']},
        i:{do:["Link signals to decisions|Record which signals changed a decision.","Watch customer behavior directly|Spot changes in behavior before they reach the metrics."],it:['ifac','apm']},
        a:{do:["Run sensing as a capability|Give it an owner, a cadence and a route into strategy.","Use AI to widen the scan|Automate the collection and keep the judgment human."],it:['il','ainva']}},
    sf:{c:{do:["Map one value stream|Show how value reaches the customer and where functions slow it down.","Time one idea|Measure how long a new idea takes to reach validated learning."],it:['sa','ic']},
        i:{do:["Align teams to outcomes|Organize teams around streams of value instead of internal functions.","Reach learning within 90 days|Remove the steps that stop an idea reaching validated learning inside a quarter."],it:['rte','ifac']},
        a:{do:["Restructure within a quarter|When structure needs to change, act inside one quarter.","Launch AI-native teams of teams|Organize delivery so that people and AI agents plan and deliver together."],it:['artl','il']}},
    at:{c:{do:["Find your AI-literate people|Identify who already has AI skill and where they sit.","Start AI literacy|Give every team a shared foundation."],it:['ainsf','ainf']},
        i:{do:["Embed AI skill in each team|Place at least one AI-literate person in every major product or business team.","Connect AI talent to strategy|Bring AI practitioners into strategy discussions, not only implementation."],it:['ainf','ainorg']},
        a:{do:["Grow AI leaders|Develop practitioners into people who shape strategy.","Make talent self-renewing|Experts teach, and teaching is recognized."],it:['ainva','team']}},
    ac:{c:{do:["Set aside an exploration budget|Keep it separate from the core P&L, even if it is small.","Define learning yield|Agree on how exploration bets will be judged."],it:['lpm','ic']},
        i:{do:["Protect bets through reviews|Agree in advance how an experiment with no clear return survives its first business review.","Review exploration separately|Use different criteria from core business reviews."],it:['lpm','il']},
        a:{do:["Manage the portfolio by horizon|Balance investment across horizons and rebalance as evidence arrives.","Scale what works|Create a path for proven bets to move into the core business."],it:['il','lpm']}},
    eg:{c:{do:["Define operating boundaries|For each AI deployment, write what it may and may not do and who can stop it.","Set up AI governance|Create a governance group with engineering at its center."],it:['ainsf','ainorg']},
        i:{do:["Add a recalibration cadence|Review each AI deployment on a schedule and adjust its boundaries.","Make decisions explainable|Be able to explain any AI-driven decision that affects a customer."],it:['ainorg','ainf']},
        a:{do:["Test audit readiness|Produce audit-quality explanations on request, and rehearse it.","Automate guardrails|Build governance checks into delivery."],it:['ainva','xai']}},
    nc:{c:{do:["Write the current narrative|State in plain language what the organization is for in today's market.","Test it with employees|Ask people to describe it in their own words."],it:['il','sa']},
        i:{do:["Refresh it on a cadence|Review the strategic narrative at least every 18 months.","Build it into onboarding|New hires should be able to explain it after their first month."],it:['il','ainorg']},
        a:{do:["Connect narrative to decisions|Show how each major decision follows from it.","Tell it outside|Use the same narrative with customers, candidates and investors."],it:['il','lpm']}}
  }
};
const AA_GROW_EN=!/^\/(fr|es|ar)\//.test(location.pathname);
function aaLevel(s,max){const p=max?s/max:0;return p>=0.8?'a':(p>=0.5?'i':'c');}
function aaGrowCss(){
  if(document.getElementById('aa-grow-css'))return;
  const st=document.createElement('style');st.id='aa-grow-css';
  st.textContent='.aa-lv{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.03em;white-space:nowrap}'
  +'#aa-app .aa-panel .aa-dim-row{grid-template-columns:minmax(96px,150px) 1fr 100px}#aa-app .aa-panel .aa-dim-score .aa-lv{display:block;width:max-content;margin:3px 0 0 auto}'
  +'.aa-gp{margin:0 0 22px;padding:26px;border-radius:16px;background:linear-gradient(160deg,#F2FAFB 0%,#FFFFFF 55%);border:1px solid #DCEAEA}'
  +'.aa-gp-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:14px;margin-bottom:18px}'
  +'.aa-gp-eye{font:700 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:#0E8074}'
  +'.aa-gp-head h3{margin:6px 0 4px;font-size:22px;line-height:1.2;color:#053947}.aa-gp-head p{margin:0;font-size:14px;color:#475569;max-width:560px;line-height:1.55}'
  +'.aa-gp-head p a{color:#0170B9;font-weight:600;white-space:nowrap}'
  +'.aa-gp-filter{display:flex;flex-wrap:wrap;gap:6px}'
  +'.aa-gp-filter button{min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid #C7DEDE;background:#fff;color:#334155;font:600 13px/1 inherit;cursor:pointer;transition:all .2s}'
  +'.aa-gp-filter button[aria-pressed="true"]{background:#053947;border-color:#053947;color:#fff}'
  +'.aa-gp-filter button:focus-visible,.aa-gp-act:focus-visible{outline:2px solid #0170B9;outline-offset:2px}'
  +'.aa-gp-card{position:relative;background:#fff;border:1px solid #E2ECEC;border-radius:14px;padding:18px;min-width:0;animation:aagp-in .5s ease-out both;transition:box-shadow .2s,transform .2s}'
  +'.aa-gp-card:hover{box-shadow:0 14px 34px -22px rgba(5,57,71,.55);transform:translateY(-2px)}'
  +'.aa-gp-card[hidden]{display:none}'
  +'.aa-gp-focus{display:grid;grid-template-columns:200px 1fr;gap:24px;padding:22px;margin-bottom:16px;border-width:2px}'
  +'.aa-gp-focus:before{content:"Start here";position:absolute;top:-11px;left:20px;padding:3px 10px;border-radius:999px;background:#053947;color:#fff;font:700 10.5px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase}'
  +'.aa-gp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}'
  +'.aa-gp-top{display:flex;align-items:center;gap:14px;margin-bottom:12px}'
  +'.aa-gp-top strong{display:block;font-size:16px;line-height:1.25;color:#053947}.aa-gp-top small{display:block;margin-top:3px;font-size:12.5px;color:#64748b}'
  +'.aa-gp-ring{flex:none;display:block}.aa-gp-ring .v{animation:aagp-fill 1.2s cubic-bezier(.2,.7,.2,1) both}'
  +'.aa-gp-ring text{font:700 15px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;fill:#053947}'
  +'.aa-gp-side{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}'
  +'.aa-gp-side strong{font-size:19px;line-height:1.2;color:#053947}'
  +'.aa-gp-stair{display:flex;align-items:flex-end;gap:5px;height:46px}'
  +'.aa-gp-stair span{display:flex;align-items:flex-end;justify-content:center;width:46px;border-radius:6px 6px 2px 2px;background:#E6EEEE;font:700 9.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.04em;text-transform:uppercase;color:#94A3B8;padding-bottom:5px}'
  +'.aa-gp-stair span:nth-child(1){height:20px}.aa-gp-stair span:nth-child(2){height:32px}.aa-gp-stair span:nth-child(3){height:46px}'
  +'.aa-gp-stair span.on{color:#fff}.aa-gp-stair span.me{box-shadow:0 0 0 2px #fff,0 0 0 4px currentColor}'
  +'.aa-gp-h{margin:14px 0 8px;font:700 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#64748b}'
  +'.aa-gp-acts{display:grid;gap:8px}'
  +'.aa-gp-act{display:grid;grid-template-columns:26px 1fr;gap:10px;align-items:start;width:100%;text-align:left;padding:10px 12px;border:1px solid #E2ECEC;border-radius:10px;background:#FAFCFC;cursor:pointer;font:inherit;color:#334155;transition:background .2s,border-color .2s}'
  +'.aa-gp-act:hover{border-color:#9FCFD0}'
  +'.aa-gp-act i{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;border:2px solid #9FB8BC;font-style:normal;font-size:13px;font-weight:700;color:transparent;transition:all .2s}'
  +'.aa-gp-act b{display:block;font-size:14px;color:#0f172a;margin-bottom:2px}.aa-gp-act span{font-size:13px;line-height:1.5}'
  +'.aa-gp-act[aria-pressed="true"]{background:#F0FAF5;border-color:#A7DDC2}.aa-gp-act[aria-pressed="true"] i{background:#16A34A;border-color:#16A34A;color:#fff}'
  +'.aa-gp-act[aria-pressed="true"] b{text-decoration:line-through;text-decoration-color:#16A34A}'
  +'.aa-gp-prog{margin-top:8px;font-size:12px;color:#64748b}'
  +'.aa-gp-items{display:flex;flex-wrap:wrap;gap:8px}'
  +'.aa-gp-items a{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 14px 8px 10px;border-radius:999px;border:1px solid #CFE3E4;background:#fff;color:#053947;font-size:13.5px;font-weight:600;text-decoration:none;transition:all .2s}'
  +'.aa-gp-items a:hover{background:#053947;border-color:#053947;color:#fff}'
  +'.aa-gp-items em{font-style:normal;font:700 9.5px/1 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;padding:4px 7px;border-radius:999px;background:#E6F3F1;color:#0E8074}'
  +'.aa-gp-items a:hover em{background:rgba(255,255,255,.18);color:#fff}'
  +'@keyframes aagp-in{from{opacity:0;transform:translateY(10px)}}@keyframes aagp-fill{from{stroke-dashoffset:151}}'
  +'@media(max-width:700px){.aa-gp{padding:18px 14px}.aa-gp-focus{grid-template-columns:1fr;gap:14px}.aa-gp-grid{grid-template-columns:1fr}}'
  +'@media(prefers-reduced-motion:reduce){.aa-gp-card,.aa-gp-ring .v{animation:none}.aa-gp-card:hover{transform:none}}'
  +'@media print{.aa-gp-filter{display:none}.aa-gp-card{break-inside:avoid;animation:none}.aa-gp-card[hidden]{display:block}}';
  document.head.appendChild(st);
}
function aaChip(l){if(typeof AA_GROW_EN!=='undefined'&&!AA_GROW_EN)return '';const L=AA_LEVELS[l];return '<span class="aa-lv" style="background:'+L.bg+';color:'+L.fg+'">'+L.n+'</span>';}
function aaRing(s,max,l,size){const p=max?s/max:0,C=151,L=AA_LEVELS[l];
  return '<svg class="aa-gp-ring" width="'+size+'" height="'+size+'" viewBox="0 0 60 60" role="img" aria-label="'+s+' out of '+max+'">'
    +'<circle cx="30" cy="30" r="24" fill="none" stroke="#E6EEEE" stroke-width="6"/>'
    +'<circle class="v" cx="30" cy="30" r="24" fill="none" stroke="'+L.fg+'" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+(C*(1-p)).toFixed(1)+'" transform="rotate(-90 30 30)"/>'
    +'<text x="30" y="35" text-anchor="middle">'+s+'</text></svg>';}
function aaStair(l){const L=AA_LEVELS[l],at={c:0,i:1,a:2}[l];
  return '<div class="aa-gp-stair" aria-hidden="true" style="color:'+L.fg+'">'+['Core','Int.','Adv.'].map((n,k)=>'<span class="'+(k<=at?'on':'')+(k===at?' me':'')+'" style="'+(k<=at?'background:'+L.fg:'')+'">'+n+'</span>').join('')+'</div>';}
function aaDone(){try{return JSON.parse(localStorage.getItem('aa_gp_done')||'{}')||{};}catch(e){return {};}}
if(!window.AAGP){window.AAGP={
  f(btn,l){const box=btn.closest('.aa-gp');box.querySelectorAll('.aa-gp-filter button').forEach(b=>b.setAttribute('aria-pressed',b===btn?'true':'false'));
    box.querySelectorAll('.aa-gp-card').forEach(c=>{c.hidden=!(l==='all'||c.getAttribute('data-l')===l);});},
  t(btn){const k=btn.getAttribute('data-k'),d=aaDone(),on=btn.getAttribute('aria-pressed')!=='true';
    if(on){d[k]=1;}else{delete d[k];}try{localStorage.setItem('aa_gp_done',JSON.stringify(d));}catch(e){}
    btn.setAttribute('aria-pressed',on?'true':'false');
    const card=btn.closest('.aa-gp-card'),all=card.querySelectorAll('.aa-gp-act'),n=card.querySelectorAll('.aa-gp-act[aria-pressed="true"]').length,pr=card.querySelector('.aa-gp-prog');
    if(pr)pr.textContent=n===all.length?'All actions done. Take the assessment again to see your new level.':n+' of '+all.length+' actions done';}
};}
function aaGrowHtml(a,result){
  const g=AA_GROW[a.id];if(!g)return '';
  if(typeof AA_GROW_EN!=='undefined'&&!AA_GROW_EN)return '';
  aaGrowCss();
  const done=aaDone();
  const rows=a.dimensions.map(d=>{const s=result.dimScores[d.id]||0;return {d:d,s:s,l:aaLevel(s,a.perDimMax)};}).sort((x,y)=>x.s-y.s);
  const n={c:0,i:0,a:0};rows.forEach(r=>{n[r.l]++;});
  const card=(r,i,focus)=>{
    const L=g[r.d.id]&&g[r.d.id][r.l];if(!L)return '';
    let nd=0;
    const acts=L.do.map((x,k)=>{const p=x.split('|'),key=a.id+'.'+r.d.id+'.'+r.l+'.'+k,on=!!done[key];if(on)nd++;
      return '<button type="button" class="aa-gp-act" data-k="'+key+'" aria-pressed="'+(on?'true':'false')+'" onclick="AAGP.t(this)"><i>&#10003;</i><span><b>'+p[0]+'</b>'+(p[1]||'')+'</span></button>';}).join('');
    const items=L.it.map(q=>{const it=AA_ITEMS[q];return it?'<a href="'+it[2]+'"><em>'+it[0]+'</em>'+it[1]+'</a>':'';}).join('');
    const prog='<p class="aa-gp-prog">'+(nd===L.do.length?'All actions done. Take the assessment again to see your new level.':nd+' of '+L.do.length+' actions done')+'</p>';
    const body='<div class="aa-gp-h">Actions for your level</div><div class="aa-gp-acts">'+acts+'</div>'+prog
      +'<div class="aa-gp-h">Recommended for you</div><div class="aa-gp-items">'+items+'</div>';
    const st='animation-delay:'+(focus?0:80+i*70)+'ms';
    if(focus){
      return '<div class="aa-gp-card aa-gp-focus" data-l="'+r.l+'" style="'+st+';border-color:'+AA_LEVELS[r.l].fg+'">'
        +'<div class="aa-gp-side">'+aaRing(r.s,a.perDimMax,r.l,112)+'<div><strong>'+r.d.name+'</strong><div style="margin-top:8px">'+aaChip(r.l)+'</div></div>'+aaStair(r.l)
        +'<small style="color:#64748b;font-size:12.5px">'+r.s+' out of '+a.perDimMax+' · '+AA_LEVELS[r.l].d+'</small></div>'
        +'<div>'+body+'</div></div>';
    }
    return '<div class="aa-gp-card" data-l="'+r.l+'" style="'+st+'"><div class="aa-gp-top">'+aaRing(r.s,a.perDimMax,r.l,58)
      +'<div style="flex:1;min-width:0"><strong>'+r.d.name+'</strong><small>'+r.s+' out of '+a.perDimMax+' · '+AA_LEVELS[r.l].d+'</small></div>'+aaChip(r.l)+'</div>'
      +aaStair(r.l)+body+'</div>';
  };
  const levels=['c','i','a'].filter(k=>n[k]);
  const filter=levels.length>1?'<div class="aa-gp-filter" role="group" aria-label="Show dimensions by level">'
    +'<button type="button" aria-pressed="true" onclick="AAGP.f(this,&quot;all&quot;)">All '+rows.length+'</button>'
    +levels.map(k=>'<button type="button" aria-pressed="false" onclick="AAGP.f(this,&quot;'+k+'&quot;)">'+AA_LEVELS[k].n+' '+n[k]+'</button>').join('')+'</div>':'';
  return '<div class="aa-gp" id="aa-gp"><div class="aa-gp-head"><div><div class="aa-gp-eye">Your growth plan</div>'
    +'<h3>What to work on next</h3>'
    +'<p>Every dimension gets its own level from your answers, and you see only the actions and classes for that level. Start with the first card. Tick actions off as you go. <a href="/my-results/">Open my results dashboard &rarr;</a></p></div>'+filter+'</div>'
    +card(rows[0],0,true)+'<div class="aa-gp-grid">'+rows.slice(1).map((r,i)=>card(r,i,false)).join('')+'</div></div>';
}
function aaSaveResult(a,result){
  try{
    const g=AA_GROW[a.id]||{};
    const dims=a.dimensions.map(d=>{const s=result.dimScores[d.id]||0;const l=aaLevel(s,a.perDimMax);const L=g[d.id]&&g[d.id][l];return {i:d.id,n:d.name,s:s,m:a.perDimMax,l:l,a:L?L.do.map(x=>x.split('|')[0]):[],it:L?L.it.map(k=>AA_ITEMS[k]).filter(Boolean):[]};});
    const next=dims.slice().sort((x,y)=>x.s-y.s).slice(0,3).map(d=>{const L=g[d.i]&&g[d.i][d.l];return L?{n:d.n,l:d.l,t:L.do[0].split('|')[0]}:null;}).filter(Boolean);
    const rec={id:a.id,title:a.title,total:result.total,max:result.maxDisplay,band:result.band.name,bandId:result.band.id,ts:result.ts,url:location.pathname,d:dims,next:next};
    const all=JSON.parse(localStorage.getItem('aa_results')||'{}');all[a.id]=rec;localStorage.setItem('aa_results',JSON.stringify(all));
    fetch('/wp-json/aa/v1/student/assessment',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(rec)}).catch(function(){});
  }catch(e){}
}
function aaRestore(a){
  try{
    const rec=(JSON.parse(localStorage.getItem('aa_results')||'{}'))[a.id];if(!rec||!rec.d)return null;
    const ds={};rec.d.forEach(x=>{ds[x.i]=+x.s||0;});
    const band=a.bands.find(b=>b.id===rec.bandId)||a.bands.find(b=>rec.total>=b.min&&rec.total<=b.max)||a.bands[0];
    return {assessmentId:a.id,total:rec.total,maxDisplay:rec.max,dimScores:ds,band:band,ts:rec.ts};
  }catch(e){return null;}
}
const SOON_CARDS = [
  {id:'devops-dora',title:'DevOps & DORA Metrics',tag:'Coming soon · Q3 2026',desc:'Lead time, deploy frequency, change-fail rate, MTTR. The Accelerate / DORA Four Key Metrics applied as a maturity diagnostic. Aligned with SAFe DevOps Practitioner.'},
  {id:'safe-adoption',title:'SAFe Adoption Readiness',tag:'Coming soon · Q3 2026',desc:'Pre-transformation diagnostic for orgs considering SAFe. Measures cultural, structural, and capability readiness before committing budget.'},
  {id:'team-health',title:'Team Health Check',tag:'Coming soon · Q3 2026',desc:'Spotify-style lightweight team-level diagnostic. Always free. 10 questions, 5 minutes. Run per quarter to track team trajectory.'},
  {id:'coaching-maturity',title:'Coaching Maturity (ICAgile-aligned)',tag:'Coming soon · Q4 2026',desc:'For Agile Coaches and coaching collectives. Self + peer assessment against the ICAgile coaching competency model.'}
];
const STATE = { currentId:null, perspective:null, answers:{}, stepIndex:0, userTier:'free', userEmail:null };
try { const u = JSON.parse(localStorage.getItem('aa_user') || 'null'); if(u){STATE.userTier=u.tier||'free';STATE.userEmail=u.email||null;}}catch(e){}

function inferScore(text){
  if(!text||!text.trim()) return {score:null,confidence:0,rationale:ui('inferNoAnswer')};
  const t=text.trim().toLowerCase();
  if(/\b(n\/a|na|don'?t know|skip|not applicable)\b/.test(t)) return {score:'na',confidence:.9,rationale:ui('inferNa')};
  if(/\b(never|none|absolutely not|not at all)\b/.test(t)) return {score:1,confidence:.85,rationale:ui('inferNever')};
  if(/\b(always|every time|consistently|systematically)\b/.test(t)) return {score:5,confidence:.85,rationale:ui('inferAlways')};
  if(/\b(rarely|seldom|hardly|occasionally)/.test(t)) return {score:2,confidence:.75,rationale:ui('inferRarely')};
  if(/^no[\s,]+but/.test(t)) return {score:2,confidence:.7,rationale:ui('inferNoBut')};
  if(/^no\b/.test(t)) return {score:1,confidence:.7,rationale:ui('inferNo')};
  if(/^yes[\s,]+(sometimes|kind of|trying|partly|partially|mostly when)/.test(t)) return {score:3,confidence:.7,rationale:ui('inferYesBut')};
  if(/^yes[\s,]+(some teams|in part)/.test(t)) return {score:3,confidence:.7,rationale:ui('inferYesScope')};
  if(/^yes\b/.test(t)) return {score:4,confidence:.6,rationale:ui('inferYes')};
  if(/\b(sometimes|maybe|in progress|working on)\b/.test(t)) return {score:3,confidence:.6,rationale:ui('inferMaybe')};
  return {score:3,confidence:.3,rationale:ui('inferDefault')};
}

function getRoute(){
  const h=location.hash||'#/';
  const m=h.match(/^#\/(run|results)\/([^\/]+)/);
  if(m) return {view:m[1],id:m[2]};
  return {view:'landing'};
}
window.addEventListener('hashchange',render);
function qbankBoot(){
  // Auto-route from the page config key (falls back to data-aa-default-id on wrapper)
  const wrap = document.getElementById('aa-app');
  const def = QBANK_CFG.key || (wrap && wrap.getAttribute('data-aa-default-id'));
  if(def && ASSESSMENTS[def] && !location.hash.includes('/run/') && !location.hash.includes('/results/')) {
    location.hash = '#/run/' + def;
  } else { render(); }
}
if (document.readyState === 'complete') { qbankBoot(); }
else { window.addEventListener('load', qbankBoot); }

function render(){
  const r=getRoute();
  const el=document.getElementById('aa-content');
  if(r.view==='landing') el.innerHTML=renderLanding();
  else if(r.view==='run') startOrResume(r.id,el);
  else if(r.view==='results') el.innerHTML=renderResults(r.id);
  window.scrollTo({top:0,behavior:'smooth'});
}

function renderLanding(){
  const liveCards = Object.values(ASSESSMENTS).map(a => `
<div class="aa-card">
  <div class="aa-card-badge"><span class="aa-pill">${ui('pillFreeLive')}</span><span style="font-size:11px;color:#64748b;font-weight:600">${ui('cardMinutes',{n:a.minutes})}</span></div>
  <h3>${a.title}</h3>
  <p class="aa-tag">${a.tagline}</p>
  <p class="aa-desc">${a.description.substring(0,140)}…</p>
  <div class="aa-card-meta"><span>${ui('dimensionsCount',{n:a.dimensions.length})}</span><span>${ui('questionsCount',{n:a.questionCount})}</span></div>
  <div><a class="aa-btn aa-btn-primary" href="#/run/${a.id}">${ui('startBtn')}</a></div>
</div>`).join('');
  const soonCards = SOON_CARDS.map(s => `
<div class="aa-card aa-soon">
  <div class="aa-card-badge"><span class="aa-pill aa-pill-soon">${s.tag}</span></div>
  <h3>${s.title}</h3>
  <p class="aa-desc">${s.desc}</p>
  <div><a class="aa-btn aa-btn-ghost" href="https://meetings.hubspot.com/john2795">${ui('notifyBtn')}</a></div>
</div>`).join('');
  return `<div class="aa-hero"><div class="aa-inner">
<span class="aa-eyebrow" style="display:block;text-align:center;width:fit-content;margin:0 auto">${ui('landingEyebrow')}</span>
<h1>${ui('landingH1')}</h1>
<p class="aa-sub">${ui('landingSub',{n:Object.keys(ASSESSMENTS).length})}</p>
<div class="aa-hero-cta"><a class="aa-btn aa-btn-primary" href="#/run/${Object.keys(ASSESSMENTS)[0]||'innovation-framework'}">${ui('startNowBtn')}</a></div>
<div class="aa-trust-strip"><span>${ui('trust1')}</span><span>·</span><span>${ui('trust2')}</span><span>·</span><span>${ui('trust3')}</span></div>
</div></div>
<div class="aa-cards">${liveCards}${soonCards}</div>
<div style="background:linear-gradient(135deg,#053947,#0170B9);color:#fff;padding:50px 24px;text-align:center"><div style="max-width:680px;margin:0 auto">
<h2 style="font-size:26px;color:#fff;margin-bottom:10px">${ui('landingUpsellH')}</h2>
<p style="color:#cbd5e1;margin-bottom:22px">${ui('landingUpsellP')}</p>
<button class="aa-btn aa-btn-accent" onclick="AA.signupTrial()">${ui('trialCtaBtn')}</button>
</div></div>`;
}

function startOrResume(id,el){
  if(!ASSESSMENTS[id]) { el.innerHTML='<div style="padding:60px;text-align:center"><h2>'+ui('unknownAssessment')+'</h2><a href="#/" class="aa-btn aa-btn-primary">'+ui('backToAll')+'</a></div>'; return; }
  if(STATE.currentId!==id) { STATE.currentId=id; STATE.stepIndex=0; STATE.perspective=null; STATE.answers={}; }
  renderRunner(el);
}

function flatQuestions(a){const arr=[];a.dimensions.forEach(d=>d.questions.forEach(q=>arr.push({...q,dim:d})));return arr;}

function renderRunner(el){
  const a=ASSESSMENTS[STATE.currentId];
  const qs=flatQuestions(a);
  const totalSteps=qs.length+2;
  const progress=Math.round((STATE.stepIndex/totalSteps)*100);
  let inner=`<div class="aa-runner-inner"><div class="aa-progress"><div class="aa-progress-bar" style="width:${progress}%"></div></div>`;
  if(STATE.stepIndex===0){
    inner+=`<div class="aa-step"><div class="aa-step-meta"><span>${a.title}</span><span>${ui('introMinutes',{n:a.minutes})}</span></div>
<h2 style="font-size:28px;font-weight:800;margin-bottom:14px">${a.tagline}</h2>
<p style="margin-bottom:18px;font-size:15px">${a.description}</p>
<div style="display:flex;gap:14px;margin-bottom:18px;flex-wrap:wrap;font-size:13px;color:#64748b;font-weight:600">
<span>${ui('dimensionsCount',{n:a.dimensions.length})}</span><span>·</span><span>${ui('questionsCount',{n:a.questionCount})}</span><span>·</span><span>${ui('resultBands')}</span>
</div>
<div style="padding:16px;background:#f8fafc;border-radius:10px;font-size:13px;color:#475569;margin-bottom:20px">
<strong style="color:#053947">${ui('howItWorksLabel')}</strong> ${ui('howItWorksBody')}
</div>
<div class="aa-nav"><a class="aa-btn aa-btn-ghost" href="#/">${ui('allAssessments')}</a><span class="aa-spacer"></span><button class="aa-btn aa-btn-primary" onclick="AA.next()">${ui('beginBtn')}</button></div></div>`;
  } else if(STATE.stepIndex===1){
    const pq=a.perspectiveQuestion;
    inner+=`<div class="aa-step"><div class="aa-step-meta"><span>${ui('calibration')}</span><span>${ui('stepOf',{n:1,total:totalSteps-1})}</span></div>
<h2 class="aa-q-text">${pq.prompt}</h2><p class="aa-q-probe">${pq.subtext}</p>
<div style="display:grid;gap:10px;margin-top:6px">
${pq.options.map(o=>`<button onclick="AA.pickPerspective('${o.id}')" style="text-align:left;padding:14px 16px;background:#fff;border:1.5px solid var(--aa-line);border-radius:8px;cursor:pointer;font-size:15px;color:var(--aa-ink)">${o.label}</button>`).join('')}
</div>
<div class="aa-nav"><button class="aa-btn aa-btn-ghost" onclick="AA.prev()">${ui('backBtn')}</button><span class="aa-spacer"></span></div></div>`;
  } else {
    const qIdx=STATE.stepIndex-2;
    const q=qs[qIdx];
    if(!q){el.innerHTML='<div style="padding:80px;text-align:center"><div style="font-size:50px">🎯</div><h2>'+ui('crunching')+'</h2></div>';setTimeout(()=>submit(),700);return;}
    const ans=STATE.answers[q.id]||{text:'',score:null};
    const inf=inferScore(ans.text);
    const display=ans.score!==null?ans.score:inf.score;
    const showReflect=ans.text&&ans.text.trim().length>0;
    inner+=`<div class="aa-step"><div class="aa-step-meta">
<span class="aa-dim-pill" style="background:${q.dim.color}">${q.dim.name}</span><span>${ui('qOf',{n:qIdx+1,total:qs.length})}</span></div>
<h2 class="aa-q-text">${q.text}</h2>${q.probe?`<p class="aa-q-probe">${q.probe}</p>`:''}
<textarea class="aa-input" id="aa-input" placeholder="${ui('answerPlaceholder')}" oninput="AA.onAnswerChange(this.value)">${ans.text||''}</textarea>
${showReflect?`<div class="aa-reflect"><span style="font-size:18px">💬</span><div>${ui('reflectLine',{read:(inf.score==='na'?ui('reflectNa'):ui('reflectScore',{n:inf.score})),rationale:inf.rationale.replace(/—.*/,'')})}</div></div>`:''}
<div class="aa-likert">${[1,2,3,4,5].map(n=>`<button class="${display===n?'aa-sel':''}" onclick="AA.pickScore(${n})">${n}</button>`).join('')}<button class="${display==='na'?'aa-sel aa-sel-na':''}" onclick="AA.pickScore('na')">${ui('naBtn')}</button></div>
<div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-top:8px;text-transform:uppercase;letter-spacing:.6px"><span>${ui('scaleMin')}</span><span>${ui('scaleMax')}</span></div>
<div class="aa-nav"><button class="aa-btn aa-btn-ghost" onclick="AA.prev()">${ui('backBtn')}</button><span class="aa-spacer"></span><button class="aa-btn aa-btn-primary" ${display===null?'disabled':''} onclick="AA.next()">${qIdx===qs.length-1?ui('submitBtn'):ui('nextBtn')}</button></div></div>`;
  }
  inner+='</div>';
  el.innerHTML=`<div class="aa-runner">${inner}</div>`;
}

function submit(){
  const a=ASSESSMENTS[STATE.currentId];
  const dimScores={};
  a.dimensions.forEach(d=>{
    let sum=0,n=0;
    d.questions.forEach(q=>{const ans=STATE.answers[q.id];if(ans&&ans.score!=='na'&&ans.score!==null){sum+=+ans.score;n++;}});
    dimScores[d.id]=n>0?Math.round((sum/(n*5))*a.perDimMax):0;
  });
  let total=Object.values(dimScores).reduce((s,n)=>s+n,0);
  if(a.normalizeTo) total=Math.round(total*(a.normalizeTo/a.totalMax));
  const maxDisplay=a.normalizeTo||a.totalMax;
  const band=a.bands.find(b=>total>=b.min&&total<=b.max)||a.bands[0];
  const result={assessmentId:a.id,total,maxDisplay,dimScores,band,perspective:STATE.perspective,ts:Date.now()};
  aaSaveResult(a,result);
  try{sessionStorage.setItem('aa_result',JSON.stringify(result));}catch(e){}
  location.hash='#/results/'+a.id;
}

function renderResults(id){
  const a=ASSESSMENTS[id];
  if(!a) return '<div style="padding:60px;text-align:center">'+ui('noAssessment')+'</div>';
  let result=null;try{result=JSON.parse(sessionStorage.getItem('aa_result')||'null');}catch(e){}
  if(a&&(!result||result.assessmentId!==id)){result=aaRestore(a);}
  if(!result||result.assessmentId!==id) return `<div style="padding:80px;text-align:center"><h2>${ui('noResultsH')}</h2><p style="margin:16px 0">${ui('noResultsP',{title:a.title})}</p><a class="aa-btn aa-btn-primary" href="#/run/${id}">${ui('startAssessmentBtn')}</a></div>`;
  if(!STATE.userEmail) return renderEmailGate(a,result);
  const isPaid=STATE.userTier==='trial'||STATE.userTier==='paid';
  const radarSvg=buildRadar(a,result);
  const dimsHtml=a.dimensions.map(d=>{const s=result.dimScores[d.id]||0;const pct=Math.round((s/a.perDimMax)*100);return `<div class="aa-dim-row"><div style="font-size:13px;font-weight:600">${d.name}</div><div class="aa-dim-bar"><div class="aa-dim-fill" style="width:${pct}%;background:${d.color}"></div></div><div class="aa-dim-score">${s}/${a.perDimMax}${aaChip(aaLevel(s,a.perDimMax))}</div></div>`;}).join('');
  let html=`<div class="aa-results"><div class="aa-results-inner">
<div class="aa-score-hero"><div style="font-size:42px">🎉</div><div class="aa-score-num">${result.total}</div><div class="aa-score-out">${ui('outOf',{n:result.maxDisplay})}</div>
<div class="aa-score-band">${result.band.name}</div><div class="aa-score-head">${result.band.headline}</div></div>
<div class="aa-grid-2">
<div class="aa-panel"><h3>${ui('dimHeading')}</h3>${dimsHtml}<div class="aa-hint"><strong>${ui('diagnosticHint')}</strong> ${result.band.hint||''}</div></div>
<div class="aa-panel"><h3>${ui('shapeHeading')}</h3><div class="aa-radar-wrap">${radarSvg}</div></div>
</div>
<div class="aa-panel" style="margin-bottom:22px"><h3>${ui('meaningHeading')}</h3><p style="font-size:15px;line-height:1.65">${result.band.summary}</p></div>`;
  html+=aaGrowHtml(a,result);
  if(isPaid){
    const plan=a.plans[result.band.id];
    html+=`<div class="aa-plan-grid">
<div class="aa-plan-card"><h4>${ui('plan30')}</h4>${plan.d30.map(x=>`<div class="aa-plan-action"><strong>${x.t}</strong>${x.d}</div>`).join('')}</div>
<div class="aa-plan-card"><h4>${ui('plan60')}</h4>${plan.d60.map(x=>`<div class="aa-plan-action"><strong>${x.t}</strong>${x.d}</div>`).join('')}</div>
<div class="aa-plan-card"><h4>${ui('plan90')}</h4>${plan.d90.map(x=>`<div class="aa-plan-action"><strong>${x.t}</strong>${x.d}</div>`).join('')}</div></div>
<div class="aa-panel"><h3>${ui('readingHeading')}</h3><div class="aa-reading">${plan.reading.map(b=>`<div class="aa-book"><strong>${b.t}</strong>${b.a} · ${b.y}</div>`).join('')}</div></div>
<div style="text-align:center;margin-top:28px"><button class="aa-btn aa-btn-primary" onclick="window.print()">${ui('downloadPdf')}</button> <a class="aa-btn aa-btn-ghost" href="#/">${ui('allAssessments')}</a></div>`;
  } else {
    html+=`<div class="aa-gate"><div class="aa-gate-inner">
<div><span class="aa-eyebrow" style="background:rgba(251,191,36,.2);color:#fbbf24">${ui('gateEyebrow')}</span>
<h2 style="margin-top:14px">${ui('gateH')}</h2>
<p>${ui('gateP')}</p>
<button class="aa-btn aa-btn-accent" onclick="AA.signupTrial()">${ui('trialBtn')}</button> &nbsp; <a class="aa-btn aa-btn-ghost" style="color:#fff;border-color:#fff" href="https://meetings.hubspot.com/john2795">${ui('talkToMark')}</a>
</div>
<div class="aa-pricing"><div style="font-size:11px;color:#fbbf24;font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px">${ui('afterTrial')}</div>
<div class="aa-amt">${ui('priceAmount')}</div><div class="aa-per">${ui('pricePer')}</div>
<ul><li>${ui('priceB1')}</li><li>${ui('readingHeading')}</li><li>${ui('priceB3')}</li><li>${ui('priceB4')}</li><li>${ui('priceB5')}</li></ul></div>
</div></div>`;
  }
  // Cross-promote next assessment
  const otherIds=Object.keys(ASSESSMENTS).filter(x=>x!==id);
  if(otherIds.length){
    const next=ASSESSMENTS[otherIds[0]];
    html+=`<div style="text-align:center;margin-top:28px;padding:22px;background:#fff;border:1px dashed var(--aa-line);border-radius:12px">
<p style="font-size:13px;color:#64748b;margin-bottom:10px">${ui('donePrompt')}</p>
<a class="aa-btn aa-btn-ghost" href="#/run/${next.id}">${ui('tryNext',{title:next.title})}</a></div>`;
  }
  html+='</div></div>';
  return html;
}

function buildRadar(a,result){
  const dims=a.dimensions;const n=dims.length;const cx=160,cy=160,R=130;
  const angle=i=>-Math.PI/2+(i*2*Math.PI/n);
  const pt=(i,r)=>[cx+r*Math.cos(angle(i)),cy+r*Math.sin(angle(i))];
  let grid='';
  for(let g=0.25;g<=1;g+=0.25){const poly=dims.map((_,i)=>pt(i,R*g).join(',')).join(' ');grid+=`<polygon points="${poly}" fill="none" stroke="#e2e8f0" stroke-width="1"/>`;}
  let axes='',labels='';
  dims.forEach((d,i)=>{const[x,y]=pt(i,R);axes+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;const[lx,ly]=pt(i,R+18);const anchor=lx<cx-4?'end':lx>cx+4?'start':'middle';labels+=`<text x="${lx}" y="${ly+4}" font-size="10" font-weight="600" fill="#475569" text-anchor="${anchor}">${d.name.split(' ').slice(0,2).join(' ')}</text>`;});
  const dataPoly=dims.map((d,i)=>{const s=result.dimScores[d.id]||0;return pt(i,R*s/a.perDimMax).join(',');}).join(' ');
  const points=dims.map((d,i)=>{const s=result.dimScores[d.id]||0;const[x,y]=pt(i,R*s/a.perDimMax);return `<circle cx="${x}" cy="${y}" r="4" fill="${d.color}" stroke="#fff" stroke-width="2"/>`;}).join('');
  return `<svg class="aa-radar" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">${grid}${axes}<polygon points="${dataPoly}" fill="rgba(1,112,185,0.18)" stroke="#0170B9" stroke-width="2"/>${points}${labels}</svg>`;
}

function renderEmailGate(a,result){return `<div class="aa-results"><div class="aa-results-inner">
<div class="aa-score-hero" style="background:linear-gradient(135deg,#053947,#0170B9)">
<div style="font-size:42px">🎉</div>
<h2 style="color:#fff;font-size:30px;font-weight:800;margin:0 0 10px">${ui('gateDoneH')}</h2>
<p style="color:#cbd5e1;font-size:16px;max-width:540px;margin:0 auto 22px">${ui('gateDoneP',{title:a.title})}</p>
<div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:14px;padding:22px;max-width:440px;margin:0 auto;text-align:left">
<div class="aa-form-field"><label style="color:#fff">${ui('emailLabelGate')}</label><input type="email" id="aa-gate-email" placeholder="${ui('emailPlaceholder')}" style="background:rgba(255,255,255,0.15);border-color:rgba(255,255,255,0.3);color:#fff"/></div>
<div class="aa-form-field"><label style="color:#fff">${ui('nameLabelGate')}</label><input type="text" id="aa-gate-name" placeholder="${ui('namePlaceholder')}" style="background:rgba(255,255,255,0.15);border-color:rgba(255,255,255,0.3);color:#fff"/></div>
<div id="aa-gate-err" style="font-size:13px;color:#fca5a5;margin-bottom:10px;display:none"></div>
<button class="aa-btn aa-btn-accent" style="width:100%" onclick="AA.unlockResults('${a.id}')">${ui('seeResultsBtn')}</button>
<p style="font-size:11px;color:#cbd5e1;text-align:center;margin-top:10px">${ui('noSpam')}</p>
</div></div></div></div>`;}

/* ---- LEAD CAPTURE -------------------------------------------------------
   Both gates below used to write the address into localStorage and stop
   there. 84KB of engine and not one network call: every email typed into
   any of the five assessments, in any language, stayed on the visitor's
   own machine and was never seen by anyone here. The gate says "No spam.
   Unsubscribe anytime.", which implies a list that did not exist.

   This sends it to HubSpot as well. The localStorage write stays - it is
   what keeps someone's tier across page loads.

   FIRE AND FORGET, DELIBERATELY. Never await this and never let it gate
   render(): a network failure must not stop someone seeing the results
   they just spent ten minutes earning. Every failure path is swallowed.

   The HubSpot form carries email and firstname only, and HubSpot rejects
   an entire submission that names a field the form does not have - the
   email would be lost with it. So the assessment and the event ride in
   context.pageName, which HubSpot stores and shows against the
   submission. pageUri separates the language mirrors on its own. To get
   the score and band into the CRM, add one text property to the contact,
   put it on that form, and extend fields[] here. */
const HS_PORTAL = '46316757';
const HS_FORM   = 'c6f0d4c1-d233-4875-9b0c-4528cda02237';

function captureLead(email, name, event) {
  if (!HS_PORTAL || !HS_FORM || !email) { return; }
  const a = ASSESSMENTS[STATE.currentId] || {};
  const fields = [{ name: 'email', value: email }];
  if (name) { fields.push({ name: 'firstname', value: name }); }
  try {
    fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + HS_PORTAL + '/' + HS_FORM, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        fields: fields,
        context: {
          pageUri: location.href,
          pageName: (a.title || STATE.currentId || 'Assessment') + ' - ' + event
        }
      })
    }).catch(function () {});
  } catch (_) {}
}

window.AA={
  next(){const a=ASSESSMENTS[STATE.currentId];const qs=flatQuestions(a);const ts=qs.length+2;if(STATE.stepIndex>=ts-1){submit();return;}STATE.stepIndex++;renderRunner(document.getElementById('aa-content'));window.scrollTo({top:0,behavior:'smooth'});},
  prev(){if(STATE.stepIndex===0){location.hash='#/';return;}STATE.stepIndex--;renderRunner(document.getElementById('aa-content'));window.scrollTo({top:0,behavior:'smooth'});},
  pickPerspective(id){STATE.perspective=id;AA.next();},
  onAnswerChange(text){const a=ASSESSMENTS[STATE.currentId];const qs=flatQuestions(a);const q=qs[STATE.stepIndex-2];if(!q)return;const inf=inferScore(text);const e=STATE.answers[q.id]||{};STATE.answers[q.id]={text,score:e.score!=null?e.score:inf.score};renderRunner(document.getElementById('aa-content'));setTimeout(()=>{const ta=document.getElementById('aa-input');if(ta){ta.focus();ta.setSelectionRange(text.length,text.length);}},0);},
  pickScore(n){const a=ASSESSMENTS[STATE.currentId];const qs=flatQuestions(a);const q=qs[STATE.stepIndex-2];if(!q)return;const e=STATE.answers[q.id]||{text:''};STATE.answers[q.id]={text:e.text,score:n};renderRunner(document.getElementById('aa-content'));},
  openModal(html){document.getElementById('aa-modal-content').innerHTML=html;document.getElementById('aa-modal').classList.add('aa-open');},
  closeModal(){document.getElementById('aa-modal').classList.remove('aa-open');},
  signupTrial(){AA.openModal(`<h3 style="font-size:22px;font-weight:800;margin-bottom:8px">${ui('trialModalH')}</h3>
<p style="margin-bottom:16px">${ui('trialModalP')}</p>
<div class="aa-form-field"><label>${ui('emailLabel')}</label><input type="email" id="aa-trial-email" placeholder="${ui('emailPlaceholder')}"/></div>
<div class="aa-form-field"><label>${ui('nameLabel')}</label><input type="text" id="aa-trial-name" placeholder="${ui('namePlaceholder')}"/></div>
<div id="aa-trial-err" style="font-size:13px;color:#dc2626;margin-bottom:10px;display:none"></div>
<button class="aa-btn aa-btn-primary" style="width:100%" onclick="AA.activateTrial()">${ui('activateTrialBtn')}</button>
<p style="font-size:11px;color:#64748b;text-align:center;margin-top:10px">${ui('trialFooter')}</p>`);},
  unlockResults(id){const e=document.getElementById('aa-gate-email').value.trim();const err=document.getElementById('aa-gate-err');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){err.style.display='block';err.textContent=ui('invalidEmail');return;}const n=document.getElementById('aa-gate-name').value.trim();STATE.userEmail=e;try{localStorage.setItem('aa_user',JSON.stringify({tier:'free',email:e,name:n,ts:Date.now()}));}catch(_){}captureLead(e,n,'results unlocked');render();},
  activateTrial(){const e=document.getElementById('aa-trial-email').value.trim();const err=document.getElementById('aa-trial-err');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){err.style.display='block';err.textContent=ui('invalidEmail');return;}const n=document.getElementById('aa-trial-name').value.trim();STATE.userTier='trial';STATE.userEmail=e;try{localStorage.setItem('aa_user',JSON.stringify({tier:'trial',email:e,name:n,ts:Date.now(),trialEnds:Date.now()+14*24*60*60*1000}));}catch(_){}captureLead(e,n,'trial started');AA.closeModal();render();}
};
})();
