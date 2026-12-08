"""Draft the French campaign "Certifications - Français" (owner 2026-12-02: classes taught in French;
show in Canada, France, Belgium, Switzerland). DRAFT for owner approval; Phase 1, the owner applies it.

Every final URL is an approved /fr/ page (validated with language="fr"); every string passes the
copy rules, including the French blocked phrases and "Platinum, never Gold". No prices (the pages
are in USD and the audience spans CA/FR/BE/CH). No delivery format for AI-Native Foundations (the
FR page says in person, the EN page says live online).
Writes proposals/2026-12_french-campaign.md plus a Google Ads Editor CSV for ads and for keywords.
"""
import csv
import datetime
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
import config  # noqa: E402
from asset_generator import validate_asset, validate_final_url  # noqa: E402

CAMPAIGN = "Certifications - Français"
FR = "https://agile-agilist.com/fr/"
PP, EXAM = "Partenaire SAFe Platinum", "Examen inclus"
# Owner, 8 Dec: ONLY RTE and ASPC are delivered in French (and English). Every other course is
# English-only: its French-language ad says so and promises no French session.
LANG_H, SESS_H = "Sessions en français", "En français ou en anglais"          # RTE, ASPC
REQ_H, ENG_H = "Cours donné en anglais", "En direct en ligne, en anglais"     # all others
DATES_REQ = "Cours en anglais. Partenaire SAFe Platinum. Consultez les dates."
PREP = "Examen inclus, avec préparation à l'examen et accompagnement."
DATES = "Sessions en français et en anglais. Consultez les dates et inscrivez-vous."

# ad group -> (url, path1, path2, headlines, descriptions, [(keyword, match)])
GROUPS = {
    "Leading SAFe (SA)": (FR + "leading-safe-sa/", "Formation", "Leading-SAFe",
        ["Certification Leading SAFe", "Formation Leading SAFe", "Certification SAFe Agilist",
         "2 jours en direct en ligne", "Diriger la transformation", "Vivre le PI Planning",
         "Coaching de carrière inclus", "Accès SAFe Studio inclus", EXAM, PP, ENG_H, REQ_H],
        ["Certification SAFe Agilist : 2 jours en direct en ligne, cours en anglais.",
         PREP,
         "Comprenez les principes SAFe, vivez le PI Planning et dirigez la transformation.",
         DATES_REQ],
        [("formation leading safe", "phrase"), ("certification safe agilist", "phrase"),
         ("formation safe agilist", "phrase"), ("certification leading safe", "exact"),]),
    "SAFe Scrum Master": (FR + "scrum-master/", "Formation", "Scrum-Master",
        ["Certification Scrum Master", "Formation SAFe Scrum Master", "2 jours en direct en ligne",
         "Animez des équipes Agile", EXAM, PP, ENG_H, REQ_H],
        ["Certification SAFe Scrum Master : 2 jours en direct en ligne, en anglais.",
         PREP,
         "Dirigez des équipes Agile performantes dans une entreprise SAFe.",
         DATES_REQ],
        [("certification scrum master safe", "phrase"), ("formation scrum master safe", "phrase")]),
    "POPM": (FR + "popm/", "Formation", "POPM",
        ["Certification POPM", "Formation SAFe POPM", "Product Owner / Manager SAFe",
         "2 jours en direct en ligne", EXAM, PP, ENG_H, REQ_H],
        ["Certification SAFe Product Owner / Product Manager : 2 jours en direct en ligne.",
         PREP,
         "Gérez le backlog, menez le PI Planning et appliquez le Lean UX.",
         DATES_REQ],
        [("certification popm", "phrase"), ("formation product owner safe", "phrase")]),
    "RTE": (FR + "rte/", "Formation", "RTE",
        ["Certification SAFe RTE", "Release Train Engineer SAFe", "3 jours en direct en ligne",
         "Facilitez le PI Planning", "Coach de l'Agile Release Train", EXAM, PP, LANG_H, SESS_H],
        ["Devenez le leader-serviteur et le coach de l'ART : facilitez le PI Planning.",
         "Trois jours en direct en ligne, en français ou en anglais. Examen inclus.",
         "Préparation à l'examen et accompagnement inclus. Partenaire SAFe Platinum.",
         DATES],
        [("formation release train engineer", "phrase"), ("certification rte safe", "phrase"),
         ("formation rte en français", "phrase")]),
        "ASPC": (FR + "aspc/", "Formation", "ASPC",
        ["Certification ASPC", "Advanced SAFe (ASPC)", "Formation ASPC", "Pour les SPC certifiés",
         "4 jours en direct en ligne", "La voie vers SPCT", EXAM, PP, LANG_H, SESS_H],
        ["Advanced SAFe Practice Consultant : l'étape suivante pour les SPC.",
         "Quatre jours en direct en ligne, en français ou en anglais. Requiert un SPC actif.",
         PREP,
         DATES],
        [("certification aspc", "phrase"), ("formation aspc safe", "phrase")]),
"SPC": (FR + "spc/", "Formation", "SPC",
        ["Certification SPC", "Implementing SAFe (SPC)", "SAFe Practice Consultant",
         "4 jours en direct en ligne", "Dirigez une transformation", EXAM, PP, ENG_H, REQ_H],
        ["Implementing SAFe avec certification SPC : 4 jours en direct en ligne, en anglais.",
         "Dirigez une transformation Lean-Agile et formez vos équipes à SAFe.",
         PREP,
         DATES_REQ],
        [("certification spc safe", "phrase"), ("formation implementing safe", "phrase"),
        ]),
    "AI-Native Foundations": (FR + "ai-native-foundations/", "Formation", "AI-Native",
        ["Certification AI-Native", "AI-Native Foundations", "Maîtrisez l'IA au travail",
         "Devenez productif avec l'IA", "Premier titre AI-Native", REQ_H, ENG_H,
         EXAM, PP],
        ["Devenez réellement productif avec les outils d'IA dans votre propre travail.",
         "Le premier titre du parcours AI-Native, prérequis de Value Architect.",
         PREP,
         DATES_REQ],
        [("formation ai native", "phrase"), ("certification ai native", "phrase")]),
}
NEGATIVES = ["gratuit", "gratuite", "pdf", "emploi", "offre d'emploi", "salaire", "cpf", "mooc",
             "youtube", "coursera"]
CHECK_DATES = [datetime.date(2026, 12, 2), datetime.date(2027, 2, 15)]
AUDIENCES = ["CA", None]  # Canada + Europe (no audience-specific price rules apply: no prices)


def main() -> int:
    rules = config.load_rules()
    bad, ads, kws, sections, n = [], [], [], [], 0
    for ag, (url, p1, p2, heads, descs, keywords) in GROUPS.items():
        ok, why = validate_final_url(url, rules, language="fr")
        if not ok:
            bad.append(f"{ag}: {url} - {why}")
        if not 8 <= len(heads) <= 15 or len(descs) != 4:
            bad.append(f"{ag}: {len(heads)} headlines / {len(descs)} descriptions")
        for grp in (heads, descs):
            if len({t.lower() for t in grp}) != len(grp):
                bad.append(f"{ag}: duplicate text")
        for text, kind in [(h, "headline") for h in heads] + [(d, "description") for d in descs] + \
                          [(p1, "display_path"), (p2, "display_path")]:
            n += 1
            for aud in AUDIENCES:
                for day in CHECK_DATES:
                    ok, why = validate_asset(text, kind, rules, audience=aud, on_date=day)
                    if not ok:
                        bad.append(f"{ag} {kind} {text!r}: {why}")
        ads.append([CAMPAIGN, ag, "Responsive search ad", *(heads + [""] * (15 - len(heads))),
                    *descs, p1, p2, url, "Enabled"])
        for kw, match in keywords:
            if match not in ("phrase", "exact"):
                bad.append(f"{kw}: {match} not allowed")
            kws.append([CAMPAIGN, ag, kw, match.capitalize(), url, "Enabled"])
        sections.append(
            f"### {ag}\nFinal URL {url} · Display path `/{p1}/{p2}`  \n"
            f"Keywords: " + ", ".join(f"`[{k}]`" if m == "exact" else f'`"{k}"`' for k, m in keywords)
            + "\n\n| # | Titre | Car. |\n|---|---|---|\n"
            + "\n".join(f"| {i} | {h} | {len(h)} |" for i, h in enumerate(heads, 1))
            + "\n\n| # | Description | Car. |\n|---|---|---|\n"
            + "\n".join(f"| {i} | {d} | {len(d)} |" for i, d in enumerate(descs, 1)) + "\n")
    for w in NEGATIVES:
        kws.append([CAMPAIGN, "", w, "Campaign negative phrase", "", "Enabled"])
    if bad:
        print("FRENCH CAMPAIGN FAILED VALIDATION:\n  " + "\n  ".join(bad))
        return 1

    out = ROOT / "proposals"
    with (out / "2026-12_french_rsa_google-ads-editor.csv").open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["Campaign", "Ad group", "Ad type", *[f"Headline {i}" for i in range(1, 16)],
                    *[f"Description {i}" for i in range(1, 5)], "Path 1", "Path 2", "Final URL", "Status"])
        w.writerows(ads)
    with (out / "2026-12_french_keywords_google-ads-editor.csv").open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["Campaign", "Ad group", "Keyword", "Criterion Type", "Final URL", "Status"])
        w.writerows(kws)
    n_kw = sum(len(g[5]) for g in GROUPS.values())

    md = f"""# French campaign "{CAMPAIGN}": APPROVED 2 Dec (replaces Spanish)

**Language (owner, 8 Dec):** only **RTE and ASPC** are delivered in French (and in English). Their ads
say "Sessions en français" / "En français ou en anglais". Every other course is **English-only**: its
French-language ad says "Cours donné en anglais" and promises no French session.
**Locations (owner, 8 Dec): Canada only.**
**The /fr/ pages must show which dates are French-taught.** Today they say "en anglais, également
dispensé en français", which undersells the French sessions.

**Owner decisions (2 Dec):** French **replaces** Spanish. "Certificaciones - Spanish" was already paused
in Google and isn't live in Microsoft; it stays paused (not removed, to keep its history). Budget
CA$5/day (the suggested start). Classes
are taught in French or English (see "Language" above). Show in **Canada only** (owner, 8 Dec).

**What's in it:** {len(GROUPS)} ad groups, {len(GROUPS)} ads ({n} strings), {n_kw} keywords (phrase/exact
only), {len(NEGATIVES)} negatives. **Nothing is applied yet.**

**Validated:** every final URL is an approved `/fr/` page. Every string passes the copy rules:
- character limits;
- no "garantie de réussite", "satisfait ou remboursé" or "remboursé" ("préparation à l'examen et
  accompagnement" instead);
- "Partenaire SAFe Platinum", never "Gold";
- no prices (the pages show USD, and the audience spans four countries);
- no offer wording.

**Evidence, stated honestly:** there's no French search data in your Search Console export, so every
keyword is a P3 guess from course names. Check volumes in Keyword Planner (language French; Canada,
France, Belgium, Switzerland) before approving, and judge after 14 days on website Stripe payments.
**Negatives:** "cpf" stops France's state-funded-training searches (are your courses CPF-eligible? If
yes, remove it). "gratuit", "emploi" and "salaire" stop job and free-course searches.

## Campaign settings (Google; the daily import copies it to Microsoft)
| Setting | Value |
|---|---|
| Name | {CAMPAIGN} |
| Type / networks | Search, Google Search only (no partners, no Display, AI Max off) |
| Locations | **Canada only** (owner, 8 Dec). "Presence: people in or regularly in" |
| Language | **French** (in Microsoft too; check it isn't "All") |
| Bidding | Maximize Clicks |
| Budget | **Your decision.** Suggestion: CA$5/day to start. The Microsoft copy arrives converted to US$. |

## Before it runs (web team)
1. **Make the /fr/ pages match the owner (8 Dec): only RTE and ASPC are delivered in French.**
   - On those two pages, show the French-taught dates.
   - On the other French course pages, change "Également dispensé en espagnol, français et arabe" so
     it no longer promises French.
   - **Check the SPC listing "SPC – En Français", Monday 14 Dec, 09:00.** It contradicts the owner;
     remove it, or confirm it's real.
2. **AI-Native Foundations, French page** says "En présentiel" (in person); the English page says live
   online. Same open question as before.
3. **Time zones:** regular classes run 9:00-17:00 Eastern, which is 15:00-23:00 in Paris. Show Paris
   time next to ET (offered by the web agent; recommended).
4. Purchase tracking and ad click IDs: confirm the `/fr/` registration uses the same checkout and
   confirmation page, so French sales count too.
5. The French hub `/fr/training/` is still partly in English ("22 certifications, for the people who
   lead the change"), and some French pages still say "Gold" (`proposals/2026-11_site-fixes.md`).

## The ads
""" + "\n".join(sections) + f"""
## Negatives (phrase, campaign level)
{', '.join(f'"{w}"' for w in NEGATIVES)}, plus the existing "Competitors (approved 25 Nov)" list.
"""
    (out / "2026-12_french-campaign.md").write_text(md)
    print(f"French campaign: {len(GROUPS)} ad groups, {n} strings, {n_kw} keywords validated -> "
          "proposals/2026-12_french-campaign.md")
    return 0


if __name__ == "__main__":
    sys.exit(main())
