#!/usr/bin/env python3
"""Builds the three Innovation Framework course pages in the SAFe course-page
template (aa-rd): sticky bar, [aa_course_hero], credential box, what's
included, outcomes, workshops, who/how, path, [aa_course_register], FAQ,
closing band. Copy comes from the pages as published on 21 Nov 2026; prices
and dates come from the register snippet, never from here."""
import json, html

UP = 'https://agile-agilist.com/wp-content/uploads/2026/11/'
BASE = 'https://agile-agilist.com/training/innovation-framework/'
WS = {
 'P1': ('Charter the Playground', 'A one-page charter: what the team protects, what it refuses, how it measures learning.'),
 'P2': ('Attention Audit', 'The team’s attention calendar, with boredom breaks and deep-work blocks.'),
 'P3': ('The Candor Contract', 'A signed contract: vulnerability first, then the feedback rules.'),
 'P4': ('First Useful Moment', 'A rebuilt demo script, redesigned around the first moment of value.'),
 'P5': ('The Cultural Wall', 'A wall map of where resistance lives, and a team redesign using Inverse Conway.'),
 'P6': ('The Innovation Matrix', 'The filled 4×4 matrix and the sentence beneath it: two cells chosen, fourteen declined.'),
 'P7': ('The Rebrand Test', 'An explore-budget governance rule for any transformation that has declared itself complete.'),
}
NAMES = {'innovation-creator': 'Innovation Creator', 'innovation-facilitator': 'Innovation Facilitator', 'innovation-leader': 'Innovation Leader'}

P = {
 'innovation-creator': dict(
  price='$1,500',   # fallback only: the site-fixes plugin prints the register's price here
  level='Level 1', length='2 days', days_word='two', iso='P2D', prereq='None',
  lede='Run the Innovation Framework with your own team. Read the assessment, facilitate the flagship Innovation Matrix, and leave with three artifacts the team keeps.',
  who='Team members, Scrum Masters, Product Owners and anyone who will run innovation work with a team.',
  can=[('Read the assessment', 'Run the Innovation Framework Assessment for a real unit and read its five Principles: Fail Forward, Open Communication, Challenging Mental Models, Flexible Structure and Growth Mindset at Scale.'),
       ('Facilitate the Innovation Matrix', 'Facilitate the flagship Innovation Matrix: evidence rounds, a populated 4×4, and a leadership decision that circles two cells and says no to fourteen.'),
       ('Set the conditions', 'Set the conditions the Playground needs: a team charter and a candor contract, before any experiment starts.')],
  earn=['Complete the two-day course, live and instructor-led.',
        'Run the Innovation Framework Assessment for a real unit: yourself, your team, a business unit or the organization.',
        'Produce the three workshop artifacts in class: the charter (P1), the signed Candor Contract (P3) and the filled Innovation Matrix (P6).'],
  earn_note='',
  ws=['P1', 'P3', 'P6'],
  incl=[('Live, instructor-led', 'Two days, live with an instructor. Not a recording.'),
        ('Three workshops, run in class', 'Charter the Playground, the Candor Contract and the Innovation Matrix, from Crossing one of the Two Chasms Framework.'),
        ('Three artifacts you keep', 'The team charter, the signed Candor Contract and the filled Innovation Matrix.'),
        ('The assessment, on a real unit', 'You run the Innovation Framework Assessment for yourself, your team, a business unit or the organization.'),
        ('Digital badge', 'Earned by producing the workshop artifacts in class. Share it on LinkedIn.'),
        ('Built on the book', 'The practice from <em>The Innovation Playground</em> by Mark Saymen, taught as workshops.')],
  nxt=('innovation-facilitator', 'Facilitate all seven Crossing-one workshops inside your organization.'),
 ),
 'innovation-facilitator': dict(
  price='$2,300',   # fallback only: the site-fixes plugin prints the register's price here
  level='Level 2', length='3 days', days_word='three', iso='P3D', prereq='Innovation Creator (recommended)',
  lede='Facilitate all seven Crossing-one workshops of the Two Chasms Framework inside your own organization, administer the assessment end to end, and turn the results into a 30-60-90 day plan.',
  who='Agile coaches, RTEs, SPCs, innovation leads and internal facilitators who will run the workshops across teams.',
  can=[('Facilitate all seven workshops', 'Facilitate each of the seven Playground workshops and produce its artifact with a real team.'),
       ('Administer the assessment', 'Administer the Innovation Framework Assessment across units and read the gap between them.'),
       ('Write the 30-60-90 day plan', 'Turn the results into a 30-60-90 day plan: one principle, one owner, no parallel initiatives.')],
  earn=['Complete the three-day course, live and instructor-led.',
        'Facilitate each Crossing-one workshop in class and produce its artifact.',
        'Pass the capstone simulation.'],
  earn_note='Includes the licence to facilitate the seven workshops inside your own organization.',
  ws=['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'],
  incl=[('Live, instructor-led', 'Three days, live with an instructor. Not a recording.'),
        ('All seven workshops', 'You facilitate each Crossing-one workshop in class and produce its artifact.'),
        ('The assessment, end to end', 'Administer the Innovation Framework Assessment across units and read the gap between them.'),
        ('A 30-60-90 day plan', 'One principle, one owner, no parallel initiatives.'),
        ('Licence to facilitate', 'The licence to facilitate the seven workshops inside your own organization.'),
        ('Digital badge', 'Earned by facilitating the workshops and passing the capstone simulation. Share it on LinkedIn.')],
  nxt=('innovation-leader', 'Bring your sponsor: the executive day makes the decisions the workshops ask for.'),
 ),
 'innovation-leader': dict(
  price='$899',   # fallback only: the site-fixes plugin prints the register's price here
  level='Executive', length='1 day', days_word='one', iso='P1D', prereq='None',
  lede='For the executives who sponsor innovation. Protect the explore budget with governance instead of goodwill, make the two-out-of-sixteen choice, and test a transformation that has declared itself complete.',
  who='Executives and senior leaders who sponsor innovation and own the explore budget.',
  can=[('Make the leadership decision', 'Make the leadership decision on a real Innovation Matrix: two cells chosen, fourteen declined, and the sentence beneath it.'),
       ('Write the governance rule', 'Write the explore-budget governance rule that keeps innovation funded through the quarterly review.'),
       ('Run the Rebrand Test', 'Run the Rebrand Test on your own transformation, before the organization renames itself finished.')],
  earn=['Attend the one-day executive session.',
        'Make the leadership decision on a real Innovation Matrix (P6).',
        'Write the explore-budget governance rule (P7 The Rebrand Test).'],
  earn_note='',
  ws=['P6', 'P7'],
  incl=[('Live, instructor-led', 'A one-day executive session, live with an instructor. Not a recording.'),
        ('The Innovation Matrix decision', 'You make the leadership decision on a real matrix: two cells chosen, fourteen declined.'),
        ('The governance rule', 'You write the explore-budget rule that keeps innovation funded through the quarterly review.'),
        ('The Rebrand Test', 'Run on your own transformation, before the organization renames itself finished.'),
        ('Digital badge', 'Earned by making the decision and writing the rule in the session. Share it on LinkedIn.'),
        ('Built on the book', 'The practice from <em>The Innovation Playground</em> by Mark Saymen, taught as workshops.')],
  nxt=('innovation-facilitator', 'Certify the people who will run the workshops for your teams.'),
 ),
}

def faq(slug, name):
    return [
     ('Is this a SAFe® certification?', 'No. The Innovation Framework certifications are issued by Agile Agilist and built on the Two Chasms Framework from Mark Saymen’s books. They sit on layer 02 of our five-layer operating model and work alongside SAFe: the workshops run inside the cadence a SAFe organization already has.'),
     ('How do I earn the badge?', 'By doing the work in class, not by memorizing it. Each certification is earned by producing the workshop artifacts listed on its page. You receive a digital badge you can share on LinkedIn.'),
     ('When are the dates, and what does it cost?', 'There are two classes a month. Pick a date in the schedule on this page; the price shown there is per seat and you pay securely online. Teams can request a private cohort.'),
     ('Can I move my date or cancel?', 'Yes. Rescheduling carries no fee. You can cancel for a full refund if you tell us at least 7 days before the first day of your class; the details are in our <a href="/refund/">refund policy</a>.'),
     ('Do I need to read the books first?', 'No. The course teaches the practice. The Innovation Playground carries the same practice as a story, and many participants read it afterwards with their team.'),
    ]

def strip(s):
    import re
    return html.unescape(re.sub(r'<[^>]+>', '', s))

def page(slug):
    d = P[slug]; name = NAMES[slug]; url = BASE + slug + '/'
    badge = UP + slug + '-440.webp'
    fq = faq(slug, name)
    ld = {"@context": "https://schema.org", "@graph": [
      {"@type": "Course", "@id": url + "#course", "name": name + " certification", "description": d['lede'],
       "provider": {"@type": "Organization", "name": "Agile Agilist", "url": "https://agile-agilist.com/"},
       "url": url, "educationalCredentialAwarded": name + " (digital badge)", "timeRequired": d['iso'],
       "image": UP + slug + ".png", "isPartOf": {"@id": BASE + "#track"}},
      {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://agile-agilist.com/"},
        {"@type": "ListItem", "position": 2, "name": "Training", "item": "https://agile-agilist.com/training/"},
        {"@type": "ListItem", "position": 3, "name": "Innovation Framework", "item": BASE},
        {"@type": "ListItem", "position": 4, "name": name, "item": url}]}]}
    o = []
    o.append('<!-- wp:group {"tagName":"div","className":"aa-rd","layout":{"type":"default"}} -->\n<div class="wp-block-group aa-rd" id="top">\n')
    o.append('<!-- wp:html -->\n<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n<!-- /wp:html -->\n')
    # sticky bar
    o.append('<!-- wp:html -->\n<div class="aa-bar aa-coursebar"><div class="aa-bar-in">\n'
      '<div style="display:flex;align-items:center;gap:13px">\n'
      f'<img class="aa-badge-img" src="{badge}" alt="{name} badge" width="52" height="52" decoding="async" style="width:52px;height:52px;object-fit:contain;flex:none">\n'
      '<div style="display:flex;flex-direction:column;line-height:1.15">\n'
      f'<span class="nr" style="font-style:italic;font-size:16px;color:#0E3A44">{name}</span>\n'
      '<span class="mono" style="font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#88A0A4">Innovation Framework Cert.</span>\n'
      '</div></div>\n'
      '<div class="aa-bar-nav coh-hide">\n'
      '<a href="#included" class="lnk">Includes</a><a href="#outcomes" class="lnk">Outcomes</a><a href="#curriculum" class="lnk">Workshops</a><a href="#badge" class="lnk">Badge</a><a href="#path" class="lnk">Path</a><a href="#faq" class="lnk">FAQ</a><a href="#enroll" class="lnk">Register</a>\n'
      '</div>\n'
      '<div class="aa-bar-cta">\n'
      f'<div style="text-align:right;line-height:1.05"><div class="aa-price">{d["price"]} <span class="mono" style="font-size:10px;color:#88A0A4">USD</span></div><div class="mono" style="font-size:10px;color:#88A0A4">BADGE INCLUDED</div></div>\n'
      '<a href="#enroll" class="btn-teal">Enroll now ⟶</a>\n'
      '</div></div></div>\n<!-- /wp:html -->\n')
    o.append('<!-- wp:html -->\n<div class="aa-corp"><div class="aa-corp-in">\n'
      '<span class="mono" style="font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#BFE1E1">Teams</span>\n'
      '<span style="font-weight:500">Training a team of 5+? Save with group pricing and private cohorts.</span>\n'
      f'<a href="/team-training/?course={slug}#quote">Request a team quote ⟶</a>\n'
      '</div></div>\n<!-- /wp:html -->\n')
    o.append(f'<!-- wp:shortcode -->\n[aa_course_hero course="{slug}"]\n<!-- /wp:shortcode -->\n')
    # credential
    o.append('<!-- wp:html -->\n<div class="aa-cred"><div class="aa-cred-in"><div class="aa-cred-box">\n'
      f'<img src="{badge}" alt="{name} certification badge" width="72" height="72" loading="lazy" decoding="async" style="width:72px;height:72px;object-fit:contain;flex:none">\n'
      '<div style="position:relative">\n'
      '<div class="mono" style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#8FCFCF">The credential you earn</div>\n'
      f'<h3 class="aa-cred-h">The <em>{name}</em> digital badge, issued by Agile Agilist and earned by doing the work in class. Share it on LinkedIn.</h3>\n'
      '</div>\n<div class="aa-cred-stats">\n'
      f'<div><div class="aa-cred-n">{d["level"]}</div><div class="aa-cred-l">INNOVATION FRAMEWORK</div></div>\n'
      f'<div><div class="aa-cred-n">{d["length"]}</div><div class="aa-cred-l">LIVE, INSTRUCTOR-LED</div></div>\n'
      '</div></div></div></div>\n<!-- /wp:html -->\n')
    def sec(id_, eyebrow, h2, sub, body):
        s  = '<!-- wp:group {"tagName":"section","className":"aa-sec","layout":{"type":"default"}} -->\n'
        s += f'<section class="wp-block-group aa-sec" id="{id_}">\n'
        s += '<!-- wp:group {"tagName":"div","className":"aa-sechead","layout":{"type":"default"}} -->\n<div class="wp-block-group aa-sechead">\n'
        s += f'<!-- wp:paragraph {{"className":"aa-eyebrow"}} --><p class="aa-eyebrow">{eyebrow}</p><!-- /wp:paragraph -->\n'
        s += f'<!-- wp:heading {{"level":2,"className":"aa-h2"}} --><h2 class="wp-block-heading aa-h2">{h2}</h2><!-- /wp:heading -->\n'
        if sub: s += f'<!-- wp:paragraph {{"className":"aa-sub"}} --><p class="aa-sub">{sub}</p><!-- /wp:paragraph -->\n'
        s += '</div>\n<!-- /wp:group -->\n' + body + '</section>\n<!-- /wp:group -->\n'
        return s
    # included
    cards = ''.join(f'<div class="aa-incl-c{" dark" if i == 5 else ""}"><span class="aa-incl-n">{i+1:02d}</span><h3 class="aa-incl-h">{t}</h3><p class="aa-incl-p">{p}</p></div>\n' for i, (t, p) in enumerate(d['incl']))
    glance = ('<div class="aa-exam">\n<div class="mono" style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#127E88">At a glance</div>\n<div class="aa-exam-grid">\n'
      f'<div><div class="aa-exam-k">LEVEL</div><div class="aa-exam-v">{d["level"]}</div></div>\n'
      f'<div><div class="aa-exam-k">LENGTH</div><div class="aa-exam-v">{d["length"]}</div></div>\n'
      '<div><div class="aa-exam-k">FORMAT</div><div class="aa-exam-v">Live, instructor-led</div></div>\n'
      f'<div><div class="aa-exam-k">PREREQUISITE</div><div class="aa-exam-v">{d["prereq"]}</div></div>\n'
      '<div><div class="aa-exam-k">CREDENTIAL</div><div class="aa-exam-v">Digital badge</div></div>\n'
      '</div></div>\n')
    o.append(sec('included', '( 01 ) — What’s included', 'One price. Everything to earn the badge <em>and use it.</em>',
      'No hidden fees. The tuition covers the class, the workshops and the badge.',
      '<!-- wp:html -->\n<div class="aa-incl">\n' + cards + '</div>\n' + glance + '<!-- /wp:html -->\n'))
    # outcomes
    mods = ''.join(f'<div class="aa-mod"><span class="aa-mod-n">{i+1:02d}</span><div><h3 class="aa-mod-h">{t}</h3><p class="aa-mod-p">{p}</p></div></div>\n' for i, (t, p) in enumerate(d['can']))
    o.append(sec('outcomes', '( 02 ) — Outcomes', 'What you will <em>be able to do.</em>', '', '<!-- wp:html -->\n<div>\n' + mods + '</div>\n<!-- /wp:html -->\n'))
    # workshops
    mods = ''.join(f'<div class="aa-mod"><span class="aa-mod-n">{c}</span><div><h3 class="aa-mod-h">{WS[c][0]}</h3><p class="aa-mod-p">{WS[c][1]}</p></div></div>\n' for c in d['ws'])
    o.append(sec('curriculum', f'( 03 ) — From the book · {d["length"]}', 'The workshops <em>you run.</em>',
      'From Crossing one of the Two Chasms Framework. Each ends with an artifact the team keeps.',
      '<!-- wp:html -->\n<div>\n' + mods + '</div>\n<p style="font-size:13px;color:#88A0A4;margin-top:16px"><a href="https://twochasms.com/workshops/" class="teal" style="font-weight:600">All fourteen workshops on twochasms.com &rarr;</a></p>\n<!-- /wp:html -->\n'))
    # who / how
    steps = ''.join(f'<div class="aa-row"><span>{i+1}. {t}</span></div>' for i, t in enumerate(d['earn']))
    note = f'<p style="font-size:13px;line-height:1.55;color:#0E3A44;font-weight:600;margin-top:14px">{d["earn_note"]}</p>' if d['earn_note'] else ''
    o.append(sec('badge', '( 04 ) — The badge', 'Who it is for, and <em>how you earn it.</em>', '',
      '<!-- wp:html -->\n<div class="aa-enr2">\n'
      '<div class="aa-enr-card"><span class="mono" style="font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#88A0A4">How you earn the badge</span>'
      f'<div style="margin-top:14px;display:flex;flex-direction:column;gap:11px">{steps}</div>{note}</div>\n'
      '<div class="aa-enr-card soft"><div style="display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#0E3A44"><span class="teal">✦</span>Who it is for</div>'
      f'<p style="font-size:13px;line-height:1.55;color:#5E7378;margin-top:9px">{d["who"]}</p>'
      '<div style="margin-top:16px;display:flex;align-items:center;gap:10px;font-size:14px;font-weight:600;color:#0E3A44"><span class="teal">✦</span>Before you start</div>'
      '<p style="font-size:13px;line-height:1.55;color:#5E7378;margin-top:9px">Take the free <a href="/assessments/innovation-framework/" class="teal" style="font-weight:600">Innovation Framework Assessment</a> (15 questions) and bring your result to class: it is the unit you will work on.</p></div>\n'
      '</div>\n<!-- /wp:html -->\n'))
    # path
    def pcard(s2, label=None):
        return (f'<a href="/training/innovation-framework/{s2}/" class="aa-pcard" style="flex-direction:column;align-items:center;text-align:center;gap:12px;padding:22px 14px;min-height:0">'
                f'<img class="aa-pcard-badge" width="48" height="48" src="{UP}{s2}-440.webp" alt="{NAMES[s2]} badge" loading="lazy" decoding="async" style="width:48px!important;height:48px!important">'
                f'<h3 class="aa-pcard-h" style="margin:0;font-size:16px;line-height:1.25;font-weight:400">{NAMES[s2]}</h3></a>\n')
    others = [s2 for s2 in NAMES if s2 != slug]
    nx, nxt_text = d['nxt']
    o.append(sec('path', '( 05 ) — Where this leads', 'The Innovation Framework <em>path.</em>', '',
      '<!-- wp:html -->\n'
      f'<p class="aa-sub" style="max-width:620px;margin-top:12px">Three certifications on layer 02 of the five-layer operating model. Next: <a href="/training/innovation-framework/{nx}/" class="teal" style="font-weight:600">{NAMES[nx]}</a>. {nxt_text}</p>\n'
      '<div class="aa-pathcap">The other two certifications</div>\n'
      '<div class="aa-pathgrid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px">\n' + ''.join(pcard(s2) for s2 in others) + '</div>\n'
      '<p style="font-size:13px;color:#88A0A4;margin-top:16px"><a href="/training/innovation-framework/" class="teal" style="font-weight:600">All Innovation Framework certifications &rarr;</a></p>\n'
      '<!-- /wp:html -->\n'))
    # enroll
    o.append(sec('enroll', 'Upcoming classes', 'Pick a date. <em>Reserve your seat.</em>',
      'Two classes a month, live and instructor-led. Pay securely online; your confirmation and invoice arrive by email.', ''))
    o.append(f'<!-- wp:shortcode -->\n[aa_course_register course="{slug}"]\n<!-- /wp:shortcode -->\n')
    # FAQ
    half = (len(fq) + 1) // 2
    def col(items):
        s = '<!-- wp:group {"tagName":"div","className":"aa-faqcol","layout":{"type":"default"}} -->\n<div class="wp-block-group aa-faqcol">\n'
        for q, a in items:
            s += f'<!-- wp:details {{"className":"aa-faq aa-faq--before"}} --><details class="wp-block-details aa-faq aa-faq--before"><summary>{q}</summary><!-- wp:paragraph --><p>{a}</p><!-- /wp:paragraph --></details><!-- /wp:details -->\n'
        return s + '</div>\n<!-- /wp:group -->\n'
    o.append('<!-- wp:group {"tagName":"section","className":"aa-sec aa-faqsec","layout":{"type":"default"}} -->\n<section class="wp-block-group aa-sec aa-faqsec" id="faq">\n'
      '<!-- wp:heading {"level":2,"textAlign":"center","className":"nr aa-faqh"} --><h2 class="wp-block-heading has-text-align-center nr aa-faqh">Frequently asked questions</h2><!-- /wp:heading -->\n'
      '<!-- wp:group {"tagName":"div","className":"aa-faqwrap","layout":{"type":"default"}} -->\n<div class="wp-block-group aa-faqwrap">\n'
      + col(fq[:half]) + col(fq[half:]) + '</div>\n<!-- /wp:group -->\n</section>\n<!-- /wp:group -->\n')
    o.append('%%CLOSING%%')
    o.append('<!-- wp:html -->\n<p style="font-size:12.5px;color:#88A0A4;max-width:1180px;margin:18px auto 0;padding:0 24px">Built on the Two Chasms Framework from <em>The Innovation Playground</em> by Mark Saymen. Issued by Agile Agilist; not a Scaled Agile certification.</p>\n<!-- /wp:html -->\n')
    o.append('\n</div>\n<!-- /wp:group -->')
    closing = ('<!-- wp:html -->\n<div class="aa-final"><div class="aa-final-box">\n<div style="position:relative;display:flex;align-items:center;gap:28px">\n'
      f'<img class="aa-badge-img" src="{badge}" alt="{name} badge" width="84" height="84" loading="lazy" decoding="async" style="width:84px;height:84px;object-fit:contain;flex:none">\n'
      f'<div style="max-width:520px">\n<h2 class="aa-final-h">Your <em>{name}</em> credential is within reach.</h2>\n'
      '<p class="aa-final-p">Join the next class. Live and instructor-led, digital badge included.</p>\n</div></div>\n'
      '<div class="aa-final-cta">\n<a href="#enroll" class="btn-white" style="display:block">Enroll now</a>\n<a href="/about/contact/" class="btn-wghost" style="display:block">Talk to an advisor</a>\n</div></div></div>\n<!-- /wp:html -->\n')
    body = ''.join(o)
    return body.replace('%%CLOSING%%', ''), body.replace('%%CLOSING%%', closing)

for slug in P:
    a, b = page(slug)
    open(slug + '.stage1.html', 'w').write(a)
    open(slug + '.html', 'w').write(b)
    print(slug, len(a), len(b), 'exam' in b.lower(), 'aa-final' in a)
