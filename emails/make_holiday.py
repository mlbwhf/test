"""Builds the holiday + AI-Native SAFe launch email (Dec 2026).
Two outputs from one design:
  holiday-2026-site.html     greeting placeholder {{greeting}} + CASL footer (site outbox)
  holiday-2026-hubspot.html  HubSpot first-name token, no footer (HubSpot adds its own)
Email-safe: 600px table layout, inline styles, bulletproof buttons, no web fonts."""
import pathlib
NAVY, TEAL, MINT, INK, MUTED, CREAM = '#053947', '#0a6b78', '#87c8cb', '#1f2a30', '#5d6b72', '#f4f8f8'
LOGO = 'https://agile-agilist.com/wp-content/uploads/2026/08/cropped-AA-SAFe-Brankd-color.png'
SITE = 'https://agile-agilist.com'

def button(href, label, bg=NAVY):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto"><tr>'
            f'<td align="center" bgcolor="{bg}" style="border-radius:6px">'
            f'<a href="{href}" style="display:inline-block;padding:14px 30px;font-family:Arial,Helvetica,sans-serif;'
            f'font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:6px">{label}</a>'
            f'</td></tr></table>')

def course(tag, title, text, href):
    return (f'<td class="col" width="50%" valign="top" style="padding:8px">'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" '
            f'style="background:#ffffff;border:1px solid #d7e6e7;border-radius:10px">'
            f'<tr><td style="padding:20px 20px 22px 20px;font-family:Arial,Helvetica,sans-serif">'
            f'<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:{TEAL};font-weight:bold">{tag}</div>'
            f'<div style="font-size:17px;line-height:23px;color:{NAVY};font-weight:bold;padding:6px 0 8px 0">{title}</div>'
            f'<div style="font-size:14px;line-height:21px;color:{MUTED};padding-bottom:14px">{text}</div>'
            f'<a href="{href}" style="font-size:14px;font-weight:bold;color:{TEAL};text-decoration:none">See dates &rarr;</a>'
            f'</td></tr></table></td>')

def email(greeting, footer):
    foot = ''
    if footer:
        foot = (f'<tr><td style="padding:22px 32px 30px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;'
                f'line-height:18px;color:#8a979d;text-align:center">{footer}</td></tr>')
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting"><title>Happy holidays from Agile Agilist</title>
<style>
@media only screen and (max-width:620px){{
 .wrap{{width:100% !important}} .col{{display:block !important;width:100% !important;box-sizing:border-box}}
 .pad{{padding-left:20px !important;padding-right:20px !important}} .hero h1{{font-size:28px !important;line-height:34px !important}}
}}
</style></head>
<body style="margin:0;padding:0;background:{CREAM}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Our best wishes for 2027, and a first look at AI-Native SAFe.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{CREAM}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden">

<tr><td align="center" style="padding:26px 32px 22px 32px;background:#ffffff">
 <a href="{SITE}/"><img src="{LOGO}" width="190" alt="Agile Agilist" style="display:block;width:190px;max-width:190px;height:auto;border:0"></a>
</td></tr>

<tr><td class="hero" align="center" bgcolor="{NAVY}" style="background:{NAVY};background-image:linear-gradient(135deg,{NAVY} 0%,{TEAL} 100%);padding:46px 32px 44px 32px">
 <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:3px;color:{MINT};text-transform:uppercase">&#10052;&nbsp; Season&rsquo;s greetings &nbsp;&#10052;</div>
 <h1 style="margin:14px 0 10px 0;font-family:Georgia,'Times New Roman',serif;font-size:34px;line-height:40px;color:#ffffff;font-weight:normal">Merry Christmas<br>&amp; a Happy New Year</h1>
 <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:22px;color:#d8eeef">Thank you for learning, building and growing with us in 2026.</div>
</td></tr>

<tr><td class="pad" style="padding:34px 40px 8px 40px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:25px;color:{INK}">
 <p style="margin:0 0 16px 0">{greeting},</p>
 <p style="margin:0 0 16px 0">As 2026 comes to a close, thank you for being part of the Agile Agilist community. From all of us, we wish you and your family a warm holiday season and a happy, healthy New Year.</p>
</td></tr>

<tr><td class="pad" style="padding:18px 32px 6px 32px">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{CREAM};border-radius:12px">
 <tr><td style="padding:28px 24px 6px 24px;font-family:Arial,Helvetica,sans-serif;text-align:center">
  <div style="display:inline-block;background:{MINT};color:{NAVY};font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;padding:5px 12px;border-radius:20px">Coming in January</div>
  <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:32px;color:{NAVY};padding:14px 0 8px 0">Introducing AI-Native SAFe</div>
  <div style="font-size:15px;line-height:23px;color:{MUTED};padding:0 10px">For teams and leaders bringing AI into how scaled organizations plan, build and deliver.</div>
 </td></tr>
 <tr><td style="padding:14px 16px 6px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
  {course('Start here &middot; 1 day', 'AI-Native SAFe Fundamentals', 'Live online certification. No prerequisites, exam included.', SITE + '/training/ai-native/ai-native-ready-certification/')}
  {course('For ART leaders &middot; 2 days', 'Launching AI-Native SAFe ARTs', 'Turn your Lean-Agile foundation into an engine for AI-driven execution.', SITE + '/training/ai-native/launching-ai-native-arts/')}
 </tr></table></td></tr>
 <tr><td align="center" style="padding:16px 24px 30px 24px">{button(SITE + '/training/ai-native/', 'Explore AI-Native SAFe')}</td></tr>
 </table>
</td></tr>

<tr><td class="pad" style="padding:26px 40px 34px 40px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:25px;color:{INK}">
 <p style="margin:0">Warm wishes,</p>
 <p style="margin:4px 0 0 0"><b style="color:{NAVY}">John Scott</b><br><span style="color:{MUTED};font-size:14px">Agile Agilist &middot; <a href="mailto:info@agile-agilist.com" style="color:{TEAL};text-decoration:none">info@agile-agilist.com</a></span></p>
</td></tr>

<tr><td bgcolor="{NAVY}" style="background:{NAVY};height:6px;line-height:6px;font-size:0">&nbsp;</td></tr>
{foot}
</table>
</td></tr></table>
</body></html>
'''

SITE_FOOT = ('You are receiving this because you contacted, subscribed to or trained with Agile Agilist.<br>'
             'Prefer not to receive emails like this? Simply reply with &ldquo;unsubscribe&rdquo;.<br>'
             'Agile Agilist Inc &middot; 55 Village Centre Place, Suite 200 &middot; Mississauga, ON L4Z 1V9 &middot; Canada')
here = pathlib.Path(__file__).parent
(here / 'holiday-2026-site.html').write_text(email('{{greeting}}', SITE_FOOT))
(here / 'holiday-2026-hubspot.html').write_text(
    '<!-- HubSpot marketing email: paste into a custom HTML email / HTML module.\n'
    '     Subject: Happy holidays from Agile Agilist, and what\'s coming in January\n'
    '     Preview text: Our best wishes for 2027, and a first look at AI-Native SAFe.\n'
    '     Audience: all contacts; HubSpot skips unsubscribed and bounced. Exclude contacts created on or after June 24, 2026 (emailed from the site). -->\n'
    + email("Hi {{ personalization_token('contact.firstname', 'there') }}", ''))
print('ok')
