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
