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
PP, EXAM, FRANCAIS = "Partenaire SAFe Platinum", "Examen inclus", "Formation en français"
PREP = "Examen inclus, avec préparation à l'examen et accompagnement."
DATES = "Partenaire SAFe Platinum. Consultez les prochaines dates et inscrivez-vous."

# ad group -> (url, path1, path2, headlines, descriptions, [(keyword, match)])
GROUPS = {
    "Leading SAFe (SA)": (FR + "leading-safe-sa/", "Formation", "Leading-SAFe",
        ["Certification Leading SAFe", "Formation Leading SAFe", "Certification SAFe Agilist",
         "Formation SAFe en français", "2 jours en direct en ligne", "Diriger la transformation",
         "Vivre le PI Planning", "Coaching de carrière inclus", "Accès SAFe Studio inclus",
         EXAM, PP, FRANCAIS],
        ["Leading SAFe en français : certification SAFe Agilist, 2 jours en direct en ligne.",
         PREP,
         "Comprenez les principes SAFe, vivez le PI Planning et dirigez la transformation.",
         DATES],
        [("formation leading safe", "phrase"), ("certification safe agilist", "phrase"),
         ("formation safe agilist", "phrase"), ("certification leading safe", "exact"),
         ("formation safe en français", "phrase")]),
    "SAFe Scrum Master": (FR + "scrum-master/", "Formation", "Scrum-Master",
        ["Certification Scrum Master", "Formation SAFe Scrum Master", "SAFe Scrum Master en français",
         "2 jours en direct en ligne", "Animez des équipes Agile", EXAM, PP, FRANCAIS],
        ["Certification SAFe Scrum Master en français : 2 jours en direct en ligne.",
         PREP,
         "Dirigez des équipes Agile performantes dans une entreprise SAFe.",
         DATES],
        [("certification scrum master safe", "phrase"), ("formation scrum master safe", "phrase")]),
    "POPM": (FR + "popm/", "Formation", "POPM",
        ["Certification POPM", "Formation SAFe POPM", "Product Owner / Manager SAFe", "POPM en français",
         "2 jours en direct en ligne", EXAM, PP, FRANCAIS],
        ["Certification SAFe Product Owner / Product Manager en français, 2 jours en ligne.",
         PREP,
         "Gérez le backlog, menez le PI Planning et appliquez le Lean UX.",
         DATES],
        [("certification popm", "phrase"), ("formation product owner safe", "phrase")]),
    "RTE": (FR + "rte/", "Formation", "RTE",
        ["Certification SAFe RTE", "Release Train Engineer SAFe", "Formation RTE en français",
         "3 jours en direct en ligne", "Facilitez le PI Planning", "Coach de l'Agile Release Train",
         EXAM, PP, FRANCAIS],
        ["Devenez le leader-serviteur et le coach de l'ART : facilitez le PI Planning.",
         "Trois jours en direct en ligne avec un instructeur SAFe autorisé. Examen inclus.",
         "Préparation à l'examen et accompagnement inclus. Partenaire SAFe Platinum.",
         "Consultez les prochaines dates en français et inscrivez-vous en ligne."],
        [("formation release train engineer", "phrase"), ("certification rte safe", "phrase")]),
    "SPC": (FR + "spc/", "Formation", "SPC",
        ["Certification SPC", "Implementing SAFe (SPC)", "Formation SPC en français",
         "SAFe Practice Consultant", "4 jours en direct en ligne", "Dirigez une transformation",
         EXAM, PP, FRANCAIS],
        ["Implementing SAFe avec certification SPC, en français : 4 jours en direct en ligne.",
         "Dirigez une transformation Lean-Agile et formez vos équipes à SAFe.",
         PREP,
         DATES],
        [("certification spc safe", "phrase"), ("formation implementing safe", "phrase")]),
    "AI-Native Foundations": (FR + "ai-native-foundations/", "Formation", "AI-Native",
        ["Certification AI-Native", "AI-Native Foundations", "Formation IA en français",
         "Maîtrisez l'IA au travail", "Devenez productif avec l'IA", "Premier titre AI-Native",
         EXAM, PP, FRANCAIS],
        ["Devenez réellement productif avec les outils d'IA dans votre propre travail.",
         "Le premier titre du parcours AI-Native, prérequis de Value Architect.",
         PREP,
         "Formation en français. Consultez les prochaines dates et inscrivez-vous."],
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

**Owner decisions (2 Dec):** French **replaces** Spanish. "Certificaciones - Spanish" was already paused
in Google and isn't live in Microsoft; it stays paused (not removed, to keep its history). Budget
CA$5/day (the suggested start). Classes
are **taught in French**. Show in **Canada, France, Belgium and Switzerland**.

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
| Locations | Canada, France, Belgium, Switzerland. "Presence: people in or regularly in" |
| Language | **French** (in Microsoft too; check it isn't "All") |
| Bidding | Maximize Clicks |
| Budget | **Your decision.** Suggestion: CA$5/day to start. The Microsoft copy arrives converted to US$. |

## Before it runs (web team)
1. **The /fr/ pages must say the class is taught in French** ("Formation donnée en français"), and the
   dates on them must be French-taught sessions. The ads promise "Formation en français".
2. **AI-Native Foundations, French page** says "En présentiel" (in person); the English page says live
   online. Same open question as before.
3. **Time zones:** your sessions are scheduled for North America. Show times in ET, and check that
   European buyers see times they can attend.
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
