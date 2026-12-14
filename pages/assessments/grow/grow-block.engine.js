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
  +'.aa-grow h3{margin-bottom:6px}.aa-grow-sum{font-size:14px;color:#475569;margin:0 0 16px;line-height:1.6}'
  +'.aa-grow-key{display:flex;flex-wrap:wrap;gap:8px 16px;font-size:12px;color:#475569;margin:0 0 18px}'
  +'.aa-grow-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}'
  +'.aa-grow-card{border:1px solid #e2e8f0;border-radius:12px;padding:18px;background:#fff;min-width:0}'
  +'.aa-grow-top{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:4px}'
  +'.aa-grow-top strong{font-size:15px;color:#053947;line-height:1.3}'
  +'.aa-grow-meta{font-size:12px;color:#64748b;margin-bottom:12px}'
  +'.aa-grow-h{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64748b;margin:14px 0 6px}'
  +'.aa-grow-card ol{margin:0;padding-left:18px}.aa-grow-card ol li{font-size:13.5px;line-height:1.5;margin-bottom:8px;color:#334155}'
  +'.aa-grow-card ol li b{display:block;color:#0f172a}'
  +'.aa-grow-items{list-style:none;margin:0;padding:0;display:grid;gap:6px}'
  +'.aa-grow-items a{display:flex;gap:8px;align-items:center;min-height:44px;padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:13.5px;font-weight:600;color:#053947;text-decoration:none;background:#F8FAFC}'
  +'.aa-grow-items a:hover{border-color:#0170B9;color:#0170B9}'
  +'.aa-grow-items span{flex:none;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b;min-width:74px}'
  +'.aa-grow-tier{border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-top:8px}'
  +'.aa-grow-tier.is-here{border-color:#0170B9;box-shadow:inset 3px 0 0 #0170B9;background:#F5FAFF}.aa-grow-tier.is-done{opacity:.72}'
  +'.aa-grow-tierh{display:flex;align-items:center;gap:8px;margin-bottom:8px}.aa-grow-tierh em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b}'
  +'.aa-grow-tier.is-here .aa-grow-tierh em{color:#0170B9}'
  +'.aa-grow-then{font-size:12.5px;color:#475569;margin:8px 0 0;line-height:1.5}'
  +'@media(max-width:600px){#aa-app .aa-panel .aa-dim-row{grid-template-columns:1fr 100px;row-gap:4px}#aa-app .aa-panel .aa-dim-row>div:first-child{grid-column:1/-1}.aa-grow-items span{min-width:0}}'
  +'@media print{.aa-grow-card{break-inside:avoid}}';
  document.head.appendChild(st);
}
function aaChip(l){if(!AA_GROW_EN)return '';const L=AA_LEVELS[l];return '<span class="aa-lv" style="background:'+L.bg+';color:'+L.fg+'">'+L.n+'</span>';}
function aaGrowHtml(a,result){
  const g=AA_GROW[a.id];if(!g||!AA_GROW_EN)return '';
  aaGrowCss();
  const rows=a.dimensions.map(d=>{const s=result.dimScores[d.id]||0;return {d:d,s:s,l:aaLevel(s,a.perDimMax)};}).sort((x,y)=>x.s-y.s);
  const n={c:0,i:0,a:0};rows.forEach(r=>{n[r.l]++;});
  const parts=['c','i','a'].filter(k=>n[k]).map(k=>n[k]+' at '+AA_LEVELS[k].n);
  const rank={c:0,i:1,a:2};
  const cards=rows.map(r=>{
    const G=g[r.d.id];const L=G&&G[r.l];if(!L)return '';
    const acts=L.do.map(x=>{const p=x.split('|');return '<li><b>'+p[0]+'</b>'+(p[1]||'')+'</li>';}).join('');
    const tiers=['c','i','a'].map(k=>{
      const T=G[k];const here=k===r.l;const st=here?'Your level':(rank[k]<rank[r.l]?'Covered':(rank[k]===rank[r.l]+1?'Next':'Later'));
      const items=T.it.map(q=>{const it=AA_ITEMS[q];return it?'<li><a href="'+it[2]+'"><span>'+it[0]+'</span>'+it[1]+'</a></li>':'';}).join('');
      const then=(!here&&rank[k]>rank[r.l])?'<p class="aa-grow-then">Then: '+T.do.map(x=>x.split('|')[0]).join(' · ')+'</p>':'';
      return '<div class="aa-grow-tier'+(here?' is-here':'')+(rank[k]<rank[r.l]?' is-done':'')+'"><div class="aa-grow-tierh">'+aaChip(k)+'<em>'+st+'</em></div><ul class="aa-grow-items">'+items+'</ul>'+then+'</div>';
    }).join('');
    return '<div class="aa-grow-card"><div class="aa-grow-top"><strong>'+r.d.name+'</strong>'+aaChip(r.l)+'</div>'
      +'<div class="aa-grow-meta">'+r.s+' out of '+a.perDimMax+' · '+AA_LEVELS[r.l].d+'</div>'
      +'<div class="aa-grow-h">Actions needed</div><ol>'+acts+'</ol>'
      +'<div class="aa-grow-h">Growth path and recommended items</div>'+tiers+'</div>';
  }).join('');
  const key=['c','i','a'].map(k=>'<span>'+aaChip(k)+' '+(k==='c'?'under 50%':(k==='i'?'50% to 79%':'80% and over'))+'</span>').join('');
  return '<div class="aa-panel aa-grow" style="margin-bottom:22px"><h3>Your level and next actions, by dimension</h3>'
    +'<p class="aa-grow-sum">Each dimension has its own level, set by your score in it: '+parts.join(', ')+'. Lowest first, so start at the top of this list. Under each one: what to do now, and the classes and assessments we recommend at each level. <a href="/my-results/" style="font-weight:600;color:#0170B9;white-space:nowrap">Open my results dashboard &rarr;</a></p>'
    +'<div class="aa-grow-key">'+key+'</div><div class="aa-grow-grid">'+cards+'</div></div>';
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
