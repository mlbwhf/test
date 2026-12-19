"""The AI chasm series: six episodes, each a LinkedIn post, a blog post and a square-ish video.

One source of truth. build_series.py turns this into:
  - episodes.js           (video timelines for video.html)
  - out/blog-NN.html      (WordPress block markup, one per episode)
  - linkedin-posts.md     (the six LinkedIn posts + first comments + schedule)

Rules: book quotes are verbatim from the manuscript (src/Framework_Map_Five_States.md);
every number names its source and date; the leader questions are written in our own words.
"""

SRC = {
    "MCK25": ("McKinsey, The state of AI in 2025 (Nov 2025)",
              "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai-2025"),
    "MCK26": ("McKinsey, The state of AI in 2026 (Aug 2026)",
              "https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai"),
    "HAI": ("Stanford HAI, AI Index Report 2025, Economy chapter",
            "https://hai.stanford.edu/ai-index/2025-ai-index-report/economy"),
    "IDC": ("IDC, press release, 17 Sep 2024 (forecast)",
            "https://www.businesswire.com/news/home/20240917263850/en"),
    "BCG": ("BCG, Where's the Value in AI? (24 Oct 2024)",
            "https://www.bcg.com/press/24october2024-ai-adoption-in-2024-74-of-companies-struggle-to-achieve-and-scale-value"),
    "SP": ("S&P Global Market Intelligence (2025)",
           "https://www.spglobal.com/market-intelligence/en/news-insights/research/2025/10/generative-ai-shows-rapid-growth-but-yields-mixed-results"),
    "GARTNER": ("Gartner, press release, 29 Jul 2024 (forecast)",
                "https://www.gartner.com/en/newsroom/press-releases/2024-07-29-gartner-predicts-30-percent-of-generative-ai-projects-will-be-abandoned-after-proof-of-concept-by-end-of-2025"),
    "IBM": ("IBM, Cost of a Data Breach Report 2025 (30 Jul 2025)",
            "https://newsroom.ibm.com/2025-07-30-ibm-report-13-of-organizations-reported-breaches-of-ai-models-or-applications,-97-of-which-reported-lacking-proper-ai-access-controls"),
    "ARIS": ("Google re:Work, Project Aristotle",
             "https://rework.withgoogle.com/en/guides/understanding-team-effectiveness"),
    "DORA": ("DORA, Accelerate State of DevOps Report 2023", "https://dora.dev/report/2023"),
    "EDM": ("Edmondson, Administrative Science Quarterly (1999)",
            "https://journals.sagepub.com/doi/10.2307/2666999"),
    "MOORE": ("Moore, Crossing the Chasm (1991; 3rd ed. 2014)", "https://search.worldcat.org/title/869302056"),
}

# Verbatim manuscript quotes only.
Q = {
    "scoreboard": ("We’re not losing because our product is bad. We’re losing because we’re watching the wrong scoreboard.",
                   "Layla Sharif · The Innovation Playground"),
    "evidence": ("Experience, then evidence, then build.", "The Innovation Playground"),
    "signal": ("A lagging metric answers: what happened? A signal answers: what is about to?", "The Two Chasms books"),
    "immune": ("AI is not the threat. Speed without sense is. Your immune system is your people. Teach them to notice.",
               "The Innovation Playground"),
    "capability": ("Crossing a chasm is not an event you complete. It is a capability you keep needing.",
                   "The Two Chasms Framework"),
}

EPISODES = [
    {
        "n": 1, "slug": "the-ai-chasm", "pos": "ai",
        "kicker": "The AI chasm",
        "title": "Why most organizations stall on AI",
        "h": ("Spending is up.", "Returns aren’t."),
        "dek": "Almost everyone uses AI now. Very few get much back from it. That gap has a shape, and it is the second chasm.",
        "video": [
            {"type": "hook", "k": "Part 1 of 6 · The AI chasm", "h": ["Spending is up.", "Returns aren’t."],
             "b": "Almost everyone uses AI. Very few get much back from it.", "d": 6.5},
            {"type": "stats", "k": "Reality now · the middle ledge", "rows": [
                ["88%", "of organizations use AI", "MCK25"],
                ["$252B", "corporate AI investment in 2024", "HAI"],
                ["39%", "report any EBIT impact", "MCK25"],
                ["6%", "are AI high performers, flat in 2026", "MCK26"]], "d": 11},
            {"type": "stat", "k": "The opportunity · the far ledge", "n": "$19.9T",
             "label": "IDC’s forecast of AI’s contribution to the global economy through 2030", "src": "IDC", "d": 6.5},
            {"type": "hook", "k": "The second chasm", "h": ["Adoption isn’t the problem.", "Crossing is."],
             "b": "Most organizations have the tools. Few have changed what they watch.", "d": 6.5},
        ],
        "question": None,
        "linkedin": """Spending is up. Returns aren't.

88% of organizations now use AI in at least one function (McKinsey, 2025).
Corporate AI investment hit $252 billion in 2024 (Stanford AI Index).

And yet only 39% report any EBIT impact at all. About 6% are what McKinsey calls AI high performers, and a year later that share hasn't moved.

That gap has a shape. Geoffrey Moore found one chasm, between early adopters and the early majority. Inside organizations there is a second one, and AI is where it shows.

The first chasm is control → trust. Most teams have jumped it, or think they have.
The second is metrics → signals. That's the AI chasm. You can't cross it by buying more tools, because the tools were never the gap.

Over the next five posts I'll walk the path one ledge at a time, with one question per ledge that leaders should be able to answer.

Where is your organization standing today?

#AI #Leadership #DigitalTransformation""",
        "comment": "The full post, with every source linked:",
        "blog": """
<p>Two numbers sit side by side in McKinsey’s <i>State of AI</i> survey. In 2025, 88% of organizations said they use AI in at least one business function. Only 39% said AI had any measurable effect on EBIT. A year later, in the 2026 edition, the share of “AI high performers”, firms that attribute 5% or more of EBIT to AI, was still about 6%.</p>
<p>Meanwhile the money keeps coming. Stanford’s <i>AI Index 2025</i> counts $252.3 billion in corporate AI investment in 2024. IDC forecasts that AI will contribute $19.9 trillion to the global economy through 2030.</p>
<p>So the opportunity is real, the spending is real, and for most organizations the return is not there yet. Spending is up. Returns aren’t.</p>
<h2>One chasm was known. <em>The second one is AI.</em></h2>
<p>In 1991 Geoffrey Moore described the chasm between early adopters, who buy a vision, and the early majority, who buy proof. The Two Chasms Framework applies that idea inside an organization. A team that is changing meets two gaps, not one:</p>
<ul>
<li><strong>Chasm one: control → trust.</strong> Moving from plans, approvals and dashboards as the truth to a culture where people can say what they see. This is the Playground.</li>
<li><strong>Chasm two: metrics → signals.</strong> Moving from lagging numbers that report what happened to leading signals that warn what is about to happen. This is Immune, and it is where AI programs get stuck.</li>
</ul>
<p>Measured by adoption, most organizations look as if they are standing on the middle ledge, Signal Sensing: they have the tools, the licences and the pilots, and they are spending. Whether they really crossed the trust chasm to get there is a separate question, and Part 3 is about it. Either way, the second jump is deeper, and buying more tools does not make it shorter.</p>
<h2>Adoption isn’t the problem. <em>Crossing is.</em></h2>
<p>These surveys measure AI adoption and value, not the Two Chasms states, so treat the mapping as our reading of the data, not the researchers’. But the pattern is hard to miss: use is almost universal, and value is concentrated in a small group that has changed how decisions get made, not just which software is installed.</p>
<p>Over the next five posts we walk the path one ledge at a time, from Reflex to Mutation. Each post ends with one question a leadership team should be able to answer. If you can’t answer it today, that is where your organization is standing.</p>
""",
        "sources": ["MCK25", "MCK26", "HAI", "IDC", "MOORE"],
    },
    {
        "n": 2, "slug": "the-cost-of-waiting", "pos": "reflex",
        "kicker": "Ledge 01 · Reflex",
        "title": "The cost of waiting",
        "h": ("Waiting is a decision.", "It’s the reflex."),
        "dek": "Wait-and-see feels safe because the dashboard still looks fine. That is exactly the problem.",
        "video": [
            {"type": "hook", "k": "Part 2 of 6 · Reflex", "h": ["Waiting is a decision.", "It’s the reflex."],
             "b": "Wait-and-see feels safe because the dashboard still looks fine.", "d": 7},
            {"type": "quote", "k": "From the book", "q": "scoreboard", "d": 7.5},
            {"type": "question", "k": "The question for leaders",
             "q": "If we wait and see, which signal will tell us it’s time to move, and who is watching for it?", "d": 8.5},
        ],
        "question": "If we wait and see, which signal will tell us it’s time to move, and who is watching for it?",
        "linkedin": """Waiting is a decision. It's the reflex.

"Let's wait and see how AI plays out" sounds prudent. The dashboard still looks fine. Revenue is on plan. Nobody is panicking.

That is exactly the problem. A dashboard is built from lagging metrics. It tells you what already happened. By the time it moves, the market has.

In the Two Chasms Framework this is Reflex: control by default, where plans, approvals and the dashboard are treated as the truth. Reflex isn't laziness. It's what an organization does when nothing it measures is telling it to change.

Waiting can be the right call. But only if you've decided in advance what would end the wait.

The question for your leadership team:
If we wait and see, which signal will tell us it's time to move, and who is watching for it?

If nobody can name the signal, you're not waiting. You're drifting.

#AI #Leadership #Strategy""",
        "comment": "Part 2 of 6. The full post:",
        "blog": """
<p>Most leadership teams have had the conversation. AI is moving fast, the vendors are loud, the results elsewhere are mixed. The sensible move, it seems, is to wait and see.</p>
<p>Sometimes that is right. But notice what makes waiting feel safe: the dashboard. Revenue is on plan, churn is normal, the quarterly numbers are fine. Every one of those is a lagging metric. It reports what has already happened.</p>
<h2>Control by default. <em>The dashboard is the truth.</em></h2>
<p>In the Two Chasms Framework this starting state is called Reflex. Plans, approvals and the dashboard are treated as the truth. Nothing is wrong with plans or dashboards. The trouble starts when they are the only way the organization can know anything.</p>
<blockquote><p>“We’re not losing because our product is bad. We’re losing because we’re watching the wrong scoreboard.”</p><cite>Layla Sharif, <i>The Innovation Playground</i></cite></blockquote>
<p>While one organization waits, others are not. McKinsey’s 2025 survey found 88% of organizations already using AI in at least one function. Most of them are not getting much back yet, which is the point of this series, but they are learning, and learning compounds.</p>
<h2>Waiting can be a strategy. <em>Drifting can’t.</em></h2>
<p>The difference between a deliberate wait and a reflex is one sentence: what would make us move? A deliberate wait names the trigger in advance. A competitor ships something your customers ask about. A process that takes your team three weeks takes a rival three days. Your best people start using AI tools on their own because the official ones are not there.</p>
<p>Each of those is a signal, not a metric. It shows up in conversations, support tickets and resignation letters long before it shows up in the quarterly numbers. Someone has to be assigned to notice it.</p>
<h2>The question <em>for your leadership team</em></h2>
<p><strong>If we wait and see, which signal will tell us it’s time to move, and who is watching for it?</strong></p>
<p>If the room can name the signal and the person, you are waiting on purpose. If it can’t, you are in Reflex, and the dashboard will be the last thing to tell you.</p>
""",
        "sources": ["MCK25"],
    },
    {
        "n": 3, "slug": "the-human-factor", "pos": "chasm1",
        "kicker": "Chasm one · Playground · control → trust",
        "title": "The human factor",
        "h": ("Access isn’t adoption.", "Trust is."),
        "dek": "Licences are the easy part. The first chasm is cultural, and the evidence for why it matters is strong.",
        "video": [
            {"type": "hook", "k": "Part 3 of 6 · Chasm one", "h": ["Access isn’t adoption.", "Trust is."],
             "b": "Licences are the easy part. The first chasm is cultural.", "d": 7},
            {"type": "stat", "k": "The evidence", "n": "180 teams",
             "label": "Google’s study: psychological safety was “far and away the most important” team dynamic", "src": "ARIS", "d": 7},
            {"type": "question", "k": "The question for leaders",
             "q": "Beyond licences, what is our plan for the fear, the skill gaps and the habits that keep AI out of real work?", "d": 8.5},
        ],
        "question": "Beyond licences, what is our plan for the fear, the skill gaps and the habits that keep AI out of real work?",
        "linkedin": """Access isn't adoption. Trust is.

Rolling out AI licences is the easy part. Then the usage dashboard flattens, a few enthusiasts carry on, and everyone else goes back to the old way of working.

That's not a tooling problem. It's the first chasm: control → trust.

People won't experiment with a tool if a failed experiment counts against them. They won't say "this doesn't work for my job" if candor isn't safe. And they won't admit they don't know how to use it.

The evidence on this is old and strong. Google studied 180 teams and found psychological safety was "far and away the most important" of the dynamics that set effective teams apart. DORA links generative cultures to 30% higher organizational performance.

In the Two Chasms Framework the crossing is called the Playground: attention protected, candor before feedback, safe-to-fail experiments.

The question for your leadership team:
Beyond licences, what is our plan for the fear, the skill gaps and the habits that keep AI out of real work?

#AI #Leadership #PsychologicalSafety""",
        "comment": "Part 3 of 6. The full post:",
        "blog": """
<p>The usual AI rollout goes like this. Licences are bought, a launch email goes out, a training video is recorded. For a few weeks usage climbs. Then it flattens. A handful of enthusiasts keep going, and everyone else quietly returns to the way they worked before.</p>
<p>The tool did not fail. The organization had not crossed the first chasm.</p>
<h2>Control → trust. <em>Crossed by practice.</em></h2>
<p>The first chasm in the Two Chasms Framework runs from control to trust. On the control side, the plan and the approval are the truth, and mistakes are something to avoid being seen making. On the trust side, people can say what they see, try things that might not work, and admit what they do not know.</p>
<p>AI adoption needs all three. Using a new tool well means experimenting, being candid about where it fails, and admitting a skill gap. In a control culture each of those is a risk to the person who does it.</p>
<h2>The evidence is old. <em>It still holds.</em></h2>
<ul>
<li>Google’s Project Aristotle studied 180 teams and found psychological safety was “far and away the most important” of the five dynamics that set effective teams apart.</li>
<li>DORA’s 2023 report associates generative cultures, Ron Westrum’s term for high-trust, information-seeking organizations, with 30% higher organizational performance.</li>
<li>Amy Edmondson’s 1999 study linked team psychological safety to learning behaviour, the thing every AI rollout actually depends on.</li>
</ul>
<p>The crossing is called the Playground: attention protected, candor before feedback, safe-to-fail experiments.</p>
<blockquote><p>“Experience, then evidence, then build.”</p><cite><i>The Innovation Playground</i></cite></blockquote>
<h2>The question <em>for your leadership team</em></h2>
<p><strong>Beyond licences, what is our plan for the fear, the skill gaps and the habits that keep AI out of real work?</strong></p>
<p>If the answer is “training”, ask one more: who gets in trouble when an AI experiment fails? The honest answer tells you which side of the first chasm you are on.</p>
""",
        "sources": ["ARIS", "DORA", "EDM"],
    },
    {
        "n": 4, "slug": "the-pilot-graveyard", "pos": "sensing",
        "kicker": "Ledge 03 · Signal Sensing",
        "title": "Where pilots go to stall",
        "h": ("Most pilots don’t fail.", "They stall."),
        "dek": "The middle ledge is where most AI pilots live. They aren’t cancelled. They just never reach production.",
        "video": [
            {"type": "hook", "k": "Part 4 of 6 · Signal Sensing", "h": ["Most pilots don’t fail.", "They stall."],
             "b": "The middle ledge is where most AI pilots live.", "d": 7},
            {"type": "stat", "k": "The evidence", "n": "17% → 42%",
             "label": "companies abandoning most AI initiatives before production, in one year", "src": "SP", "d": 7},
            {"type": "question", "k": "The question for leaders",
             "q": "Where will our pilots get stuck: in the data, between departments, or waiting for someone to own them?", "d": 8.5},
        ],
        "question": "Where will our pilots get stuck: in the data, between departments, or waiting for someone to own them?",
        "linkedin": """Most AI pilots don't fail. They stall.

Nobody cancels them. The demo worked. People liked it. And then it sits there for months, waiting for data from another system, a decision from another department, or an owner who never quite appears.

S&P Global found the share of companies abandoning most of their AI initiatives before production rose from 17% to 42% in a single year. Gartner had predicted at least 30% of GenAI projects would be dropped after proof of concept.

In the Two Chasms Framework this is the middle ledge, Signal Sensing. The culture has changed: people experiment and notice things. But the organization still steers by the old scoreboard, so what people notice has nowhere to go.

Pilots stall at the seams: fragmented data, siloed units, no one accountable for the step from demo to production.

The question for your leadership team:
Where will our pilots get stuck: in the data, between departments, or waiting for someone to own them?

Name the seam before it names you.

#AI #Leadership #Innovation""",
        "comment": "Part 4 of 6. The full post:",
        "blog": """
<p>Ask a large organization how many AI pilots it is running and you will often get a proud number. Ask how many reached production and the room goes quiet. Most pilots are not killed. They stall.</p>
<p>S&amp;P Global Market Intelligence found that the share of companies abandoning most of their AI initiatives before production rose from 17% to 42% in a single year. Gartner had already forecast that at least 30% of generative AI projects would be abandoned after proof of concept by the end of 2025.</p>
<h2>People notice first. <em>Most teams stop here.</em></h2>
<p>The middle ledge of the Two Chasms Framework is Signal Sensing. An organization arrives here after crossing the first chasm: people trust each other enough to experiment, and they start noticing things early. That is real progress.</p>
<p>But the organization still steers by lagging metrics. What people notice has no route into decisions. So pilots that work in a demo get stuck at the seams between systems, budgets and departments.</p>
<blockquote><p>“A lagging metric answers: what happened? A signal answers: what is about to?”</p><cite>The Two Chasms books</cite></blockquote>
<h2>Three seams <em>where pilots stall</em></h2>
<ul>
<li><strong>The data seam.</strong> The pilot ran on a clean extract. Production needs live data from three systems owned by three teams.</li>
<li><strong>The department seam.</strong> The pilot saves time in one unit and adds work in another. Neither budget wants to carry it.</li>
<li><strong>The ownership seam.</strong> The innovation team built it. Operations was never asked. Nobody owns the step from demo to daily use.</li>
</ul>
<p>None of these show up on the pilot dashboard, which usually measures accuracy, usage or satisfaction. They show up as delays, and delays are signals.</p>
<h2>The question <em>for your leadership team</em></h2>
<p><strong>Where will our pilots get stuck: in the data, between departments, or waiting for someone to own them?</strong></p>
<p>Pick your three most promising pilots and answer it for each. If the answer is “we’ll find out”, you already have.</p>
""",
        "sources": ["SP", "GARTNER"],
    },
    {
        "n": 5, "slug": "crossing-the-ai-chasm", "pos": "chasm2",
        "kicker": "Chasm two · Immune · metrics → signals",
        "title": "Crossing the AI chasm",
        "h": ("Metrics → signals.", "That’s the crossing."),
        "dek": "Pilots measured by pilot metrics stay pilots. The second chasm is crossed by changing what you watch.",
        "video": [
            {"type": "hook", "k": "Part 5 of 6 · The AI chasm", "h": ["Metrics → signals.", "That’s the crossing."],
             "b": "Pilots measured by pilot metrics stay pilots.", "d": 7},
            {"type": "stats", "k": "The evidence", "rows": [
                ["74%", "have yet to show tangible value from AI", "BCG"],
                ["4%", "consistently generate significant value", "BCG"],
                ["63%", "of breached organizations had no AI governance policy", "IBM"]], "d": 8},
            {"type": "question", "k": "The question for leaders",
             "q": "Which early signal tells us an AI experiment is heading for real value, before the quarterly numbers can?", "d": 8.5},
            {"type": "quote", "k": "From the book", "q": "immune", "d": 7},
        ],
        "question": "Which early signal tells us an AI experiment is heading for real value, before the quarterly numbers can?",
        "linkedin": """Metrics → signals. That's the crossing.

Here's how most AI experiments are judged: accuracy, usage, a satisfaction score, and eventually ROI. Every one of those is a lagging metric. By the time ROI is measurable, the budget decision has already been made.

BCG found 74% of companies have yet to show tangible value from AI, and only 4% consistently generate significant value. IBM found 63% of breached organizations had no AI governance policy at all.

That's the second chasm, the AI chasm: from metrics to signals.

Crossing it means pairing every lagging metric with a leading signal. A frontline team quietly stops using the old process. Customers start asking for the new thing by name. A risk shows up in a support ticket before it shows up in an audit. And someone is named to listen for each one.

In the Two Chasms Framework this is Immune: an immune system instead of a perimeter.

The question for your leadership team:
Which early signal tells us an AI experiment is heading for real value, before the quarterly numbers can?

#AI #Leadership #AIGovernance""",
        "comment": "Part 5 of 6. The full post:",
        "blog": """
<p>Most organizations already ask how to measure success for AI experiments. The usual answer is a list of metrics: accuracy, adoption, time saved, satisfaction, and eventually return on investment. It sounds rigorous. It is also why so many experiments never cross.</p>
<p>Every item on that list is a lagging metric. It tells you what happened after the fact. ROI in particular arrives long after the decision to fund, scale or kill the experiment has already been made.</p>
<h2>The AI chasm <em>is a measurement chasm.</em></h2>
<p>BCG’s 2024 study found that 74% of companies had yet to show tangible value from AI, and only 4% consistently generated significant value. IBM’s 2025 breach report found that 63% of breached organizations had no AI governance policy, and 97% of those with AI-related breaches lacked proper AI access controls.</p>
<p>Read together, the numbers describe organizations that adopted quickly but cannot yet see what their AI is doing: not its value, and not its risk. That is the second chasm in the Two Chasms Framework, from metrics to signals.</p>
<h2>Metrics → signals. <em>An immune system, not a perimeter.</em></h2>
<p>Crossing means pairing each lagging metric with a leading signal that moves first, and naming a person to listen for it:</p>
<ul>
<li><strong>Value:</strong> a frontline team stops using the old process without being told to. Customers ask for the new capability by name.</li>
<li><strong>Risk:</strong> a strange output shows up in a support ticket long before an audit would find it.</li>
<li><strong>Drift:</strong> the people closest to the work start double-checking results they used to trust.</li>
</ul>
<p>A perimeter tries to keep every threat out. An immune system assumes things will get in and relies on many small sensors noticing early. In an organization, those sensors are people.</p>
<blockquote><p>“AI is not the threat. Speed without sense is. Your immune system is your people. Teach them to notice.”</p><cite><i>The Innovation Playground</i></cite></blockquote>
<h2>The question <em>for your leadership team</em></h2>
<p><strong>Which early signal tells us an AI experiment is heading for real value, before the quarterly numbers can?</strong></p>
<p>For every experiment you fund, write the signal next to the metric, and the name of the person listening for it. If there is no name, there is no signal.</p>
""",
        "sources": ["BCG", "IBM"],
    },
    {
        "n": 6, "slug": "upgrade-or-reinvent", "pos": "mutation",
        "kicker": "Ledge 05 · Mutation",
        "title": "Upgrade or reinvent?",
        "h": ("Upgrade or reinvent?", "Only one crosses."),
        "dek": "Making today’s process faster is an IT upgrade. Asking whether the process should exist is Mutation.",
        "video": [
            {"type": "hook", "k": "Part 6 of 6 · Mutation", "h": ["Upgrade or reinvent?", "Only one crosses."],
             "b": "Faster is an upgrade. Different is Mutation.", "d": 7},
            {"type": "stat", "k": "The evidence", "n": "~3×",
             "label": "AI high performers are nearly three times as likely to have fundamentally redesigned workflows", "src": "MCK25", "d": 7.5},
            {"type": "question", "k": "The question for leaders",
             "q": "Are we using AI to make today’s process faster, or to ask whether the process should exist?", "d": 8},
            {"type": "quote", "k": "The landing", "q": "capability", "d": 7},
        ],
        "question": "Are we using AI to make today’s process faster, or to ask whether the process should exist?",
        "linkedin": """Upgrade or reinvent? Only one crosses.

There are two ways to treat AI.

One is as an IT upgrade: the same process, a bit faster. The weekly report writes itself. The ticket gets triaged in seconds instead of minutes.

The other is to ask whether the process should exist at all. When a multi-week cycle can run in minutes, the question isn't "how do we speed it up?" It's "what would we do if this were free?"

McKinsey found that AI high performers, about 6% of organizations, are nearly three times as likely as others to have fundamentally redesigned their workflows. They didn't just add AI. They changed the model.

In the Two Chasms Framework this is Mutation: the capacity to change the model itself, not just adapt inside the one you have. And it isn't a finish line.

The question for your leadership team:
Are we using AI to make today's process faster, or to ask whether the process should exist?

That's the end of the series. Where is your team on the path? The 12-minute assessment will tell you.

#AI #Leadership #Transformation""",
        "comment": "Part 6 of 6. The full post, and the assessment:",
        "blog": """
<p>There are two ways to put AI to work. The first treats it as an upgrade: the same process, a little faster. The weekly report drafts itself. Tickets are triaged in seconds. Useful, and almost always worth doing.</p>
<p>The second asks a harder question. When a cycle that took weeks can run in minutes, the interesting question is no longer how to speed it up. It is whether the process should exist in its current form at all.</p>
<h2>Change the model itself. <em>Then keep doing it.</em></h2>
<p>The far ledge of the Two Chasms Framework is Mutation: the capacity to change the model itself, not just adapt inside the one you have. An organization gets there by crossing both chasms, trust first and then signals, because reinvention needs people who will say what they see and a way to sense what is about to change.</p>
<p>McKinsey’s 2025 survey points the same way. The roughly 6% of organizations it classes as AI high performers are nearly three times as likely as others to say they have fundamentally redesigned individual workflows. They did not just add AI to the old way of working. They changed the way of working.</p>
<h2>Faster is an upgrade. <em>Different is Mutation.</em></h2>
<ul>
<li><strong>Upgrade:</strong> “How do we do this step faster?”</li>
<li><strong>Mutation:</strong> “If this step were free and instant, what would we stop doing, and what would we start?”</li>
</ul>
<p>Both questions are legitimate. Only the second one crosses. And Mutation is not a place you arrive and stay. The model you redesign today becomes the reflex you will need to question tomorrow.</p>
<blockquote><p>“Crossing a chasm is not an event you complete. It is a capability you keep needing.”</p><cite>The Two Chasms Framework</cite></blockquote>
<h2>The question <em>for your leadership team</em></h2>
<p><strong>Are we using AI to make today’s process faster, or to ask whether the process should exist?</strong></p>
<p>That closes the series: Reflex, the first chasm, Signal Sensing, the AI chasm, and Mutation. If you want to know where your own team stands, the <a href="/assess/">12-minute assessment</a> places you on the path and names the chasm in front of you.</p>
""",
        "sources": ["MCK25", "MCK26"],
    },
]
