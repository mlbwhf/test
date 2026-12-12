"""Draft "AI-Native - Français (Montréal)" (owner 2026-12-12: "add AI-Native French campaign, focus on
Montreal"; all 5 AI-Native courses are taught in French, live online AND in person).
DRAFT; Phase 1, the owner applies it.

Owner budget rule (8 Dec): a new campaign gets ADDED budget and starts small; it never takes money
from another campaign. Every final URL is an approved /fr/ page. Every string passes the copy rules.
No prices. The "à Montréal / en présentiel" headlines are held until the /fr/ pages show in-person
Montreal dates (today they only say "En direct en ligne").
Writes proposals/2026-12_ai-native-fr-montreal.md plus Google Ads Editor CSVs (ads, keywords).
"""
import csv
import datetime
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
import config  # noqa: E402
from asset_generator import validate_asset, validate_final_url  # noqa: E402

CAMPAIGN = "AI-Native - Français (Montréal)"
FR = "https://agile-agilist.com/fr/"
PP, EXAM, FRH = "Partenaire SAFe Platinum", "Examen inclus", "Cours en français"
FMT = "En ligne ou en présentiel"
PREP = "Examen inclus, avec préparation à l'examen et accompagnement."
DATES = "Cours et supports en français, en ligne ou en présentiel. Voir les dates."
# Held until the /fr/ pages show in-person Montreal dates (add them to every ad then).
HELD = ["Présentiel à Montréal", "Formation IA à Montréal"]

# ad group -> (url, path1, path2, headlines, descriptions, [(keyword, match)])
GROUPS = {
    "AI-Native Foundations": (FR + "ai-native-foundations/", "Formation", "IA",
        ["Certification AI-Native", "AI-Native Foundations", "Maîtrisez l'IA au travail",
         "Productif avec l'IA", "Vos tâches, pas des exemples", "Premier titre AI-Native",
         FRH, FMT, EXAM, PP],
        ["Devenez réellement productif avec les outils d'IA dans votre propre travail.",
         "Le premier titre du parcours AI-Native, prérequis de Value Architect.",
         PREP, DATES],
        [("formation ai native", "phrase"), ("certification ai native", "phrase"),
         ("formation ia montréal", "phrase"),
         ("formation intelligence artificielle montréal", "phrase")]),
    "Launching AI-Native SAFe ARTs": (FR + "launching-ai-native-arts/", "Formation", "ART-Leader",
        ["Launching AI-Native SAFe ARTs", "Certification ART Leader", "Lancez un ART avec l'IA",
         "Relancez votre ART", "12 facteurs clés de succès", "Formateur SPC/ASPC agréé",
         FRH, FMT, EXAM, PP],
        ["Devenez ART Leader : un moteur d'exécution porté par l'IA, en deux jours.",
         "Évaluez la préparation au lancement et repartez avec votre plan de relance.",
         PREP, DATES],
        [("launching ai native arts", "phrase"), ("art leader safe", "phrase"),
         ("certification art leader", "phrase")]),
    "AI-Native Value Architect": (FR + "ai-native-change-agent/", "Formation", "Value-Architect",
        ["AI-Native Value Architect", "Conduire l'adoption de l'IA", "Au-delà des copilotes",
         "Processus, rôles, gouvernance", "Deux jours, examen inclus", FRH, FMT, PP],
        ["Conduisez l'adoption de l'IA à l'échelle : processus, rôles et gouvernance.",
         "Les copilotes ne suffisent pas. Redessinez le travail là où l'IA crée de la valeur.",
         PREP, DATES],
        [("ai native value architect", "phrase"), ("adoption de l'ia en entreprise", "phrase"),
         ("conduite du changement ia", "phrase")]),
    "Diriger l'organisation AI-Native": (FR + "ai-native-ready-certification-2/", "Dirigeants", "IA",
        ["Diriger l'organisation IA", "Atelier IA pour dirigeants", "Stratégie IA de direction",
         "Une journée pour la direction", "Investissement et gouvernance", FRH, FMT, EXAM, PP],
        ["Atelier d'une journée pour la direction : stratégie, investissement et gouvernance.",
         "Les décisions sur l'IA qui ne se délèguent pas, prises avec votre comité de direction.",
         PREP, DATES],
        [("formation ia dirigeants", "phrase"), ("formation ia pour gestionnaires", "phrase"),
         ("stratégie ia entreprise formation", "phrase")]),
}
NEGATIVES = ["gratuit", "gratuite", "pdf", "emploi", "offre d'emploi", "salaire", "youtube",
             "coursera", "udemy", "mooc", "université", "uqam", "mcgill", "concordia", "cégep",
             "chatgpt gratuit", "micro-certification", "microcertification", "micro certification",
             "ia gratuite"]
CHECK_DATES = [datetime.date(2026, 12, 12), datetime.date(2027, 2, 15)]
# Owner 12 Dec: AI-Native SAFe Fundamentals is a SAFe core course with NO ads; Launching AI-Native
# SAFe ARTs (SAFe core) MUST have ads; Foundations / Value Architect / Leading are the AI-Native line.


def main() -> int:
    rules = config.load_rules()
    bad, ads, kws, sections, n = [], [], [], [], 0
    no_ads = set(rules["owner_directives"].get("no_ads_courses", []))
    bad += [f"{ag}: owner said no ads for this course" for ag in GROUPS if ag in no_ads]
    for ag, (url, p1, p2, heads, descs, keywords) in GROUPS.items():
        ok, why = validate_final_url(url, rules, language="fr")
        if not ok:
            bad.append(f"{ag}: {url} - {why}")
        if not 8 <= len(heads) <= 15 or len(descs) != 4:
            bad.append(f"{ag}: {len(heads)} headlines / {len(descs)} descriptions")
        for grp in (heads, descs):
            if len({t.lower() for t in grp}) != len(grp):
                bad.append(f"{ag}: duplicate text")
        for text, kind in [(h, "headline") for h in heads + HELD] + \
                          [(d, "description") for d in descs] + \
                          [(p1, "display_path"), (p2, "display_path")]:
            n += 1
            for day in CHECK_DATES:
                ok, why = validate_asset(text, kind, rules, audience="CA", on_date=day)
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
            "Keywords: " + ", ".join(f"`[{k}]`" if m == "exact" else f'`"{k}"`' for k, m in keywords)
            + "\n\n| # | Titre | Car. |\n|---|---|---|\n"
            + "\n".join(f"| {i} | {h} | {len(h)} |" for i, h in enumerate(heads, 1))
            + "\n\n| # | Description | Car. |\n|---|---|---|\n"
            + "\n".join(f"| {i} | {d} | {len(d)} |" for i, d in enumerate(descs, 1)) + "\n")
    for w in NEGATIVES:
        kws.append([CAMPAIGN, "", w, "Campaign negative phrase", "", "Enabled"])
    if bad:
        print("AI-NATIVE FR MONTREAL FAILED VALIDATION:\n  " + "\n  ".join(bad))
        return 1

    out = ROOT / "proposals"
    with (out / "2026-12_ai-native-fr-montreal_rsa_google-ads-editor.csv").open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["Campaign", "Ad group", "Ad type", *[f"Headline {i}" for i in range(1, 16)],
                    *[f"Description {i}" for i in range(1, 5)], "Path 1", "Path 2", "Final URL", "Status"])
        w.writerows(ads)
    with (out / "2026-12_ai-native-fr-montreal_keywords_google-ads-editor.csv").open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["Campaign", "Ad group", "Keyword", "Criterion Type", "Final URL", "Status"])
        w.writerows(kws)
    n_kw = sum(len(g[5]) for g in GROUPS.values())

    md = f"""# "{CAMPAIGN}": DRAFT for owner approval (12 Dec)

**Owner (12 Dec):** "add AI-Native French campaign, focus on Montreal". All AI-Native courses are
**taught in French**, **live online and in person**.

**What's in it:** {len(GROUPS)} ad groups, {len(GROUPS)} ads ({n} strings checked), {n_kw} keywords
(phrase only), {len(NEGATIVES)} negatives. **Nothing is applied yet.**

**Course line-up (owner, 12 Dec):** SAFe Certifications, core: *AI-Native SAFe Fundamentals* (**no
ads**) and *Launching AI-Native SAFe ARTs* (**must have ads**). AI-Native: *AI-Native Foundations*,
*AI-Native Value Architect*, *Leading the AI-Native Organization*. So this campaign has 4 ad groups.

**Validated:** every final URL is an approved `/fr/` page (all load, with December dates). Every
string passes the copy rules: character limits; no "garantie de réussite" or "remboursé"; "Partenaire
SAFe Platinum", never "Gold"; no prices; no offer wording.

## Campaign settings (Google first; the daily import copies it to Microsoft)
| Setting | Value |
|---|---|
| Name | {CAMPAIGN} |
| Type / networks | Search, Google Search only (no partners, no Display, AI Max off) |
| Locations | **Montréal, QC + 40 km radius** (covers Laval, Longueuil, the South Shore). "Presence: people in or regularly in" |
| Language | French |
| Bidding | Maximize Clicks |
| Budget | **CA$5/day, ADDED budget** (owner rule: a new campaign never takes from another). Microsoft: about US$3.60 |
| Negatives | The {len(NEGATIVES)} below + the "Competitors (approved 25 Nov)" list |

## Do at the same time
- **Certifications - Français:** pause the **"AI-Native Foundations"** ad group. Its ad says "Cours donné
  en anglais", which is now wrong, and it would compete with this campaign for the same searches.

## Held until the web team updates the pages
The /fr/ AI-Native pages only say "En direct en ligne". They don't show Montreal in-person dates or a
venue. Until they do, the ads say "**{FMT}**" but never "à Montréal". Once the pages list in-person
Montreal dates, add these headlines to every ad: {", ".join(f'"{h}"' for h in HELD)} (validated).

## Evidence, stated honestly
- GA4 (12 Nov - 9 Dec): Montreal is the #6 city with 59 users, the 2nd in Canada after Toronto.
- There's no French search-volume data yet, so the keywords are P3 guesses from the course names, plus
  2 local tests ("formation ia montréal", "formation intelligence artificielle montréal"). Generic
  terms bring Coursera and university searchers, which is what the negatives are for.
- Judge on 22 Dec and after 14 days, by clicks and website Stripe payments (French registrations use
  the same checkout).

## The ads
""" + "\n".join(sections) + f"""
## Negatives (phrase, campaign level)
{', '.join(f'"{w}"' for w in NEGATIVES)}
"""
    (out / "2026-12_ai-native-fr-montreal.md").write_text(md)
    print(f"{CAMPAIGN}: {len(GROUPS)} ad groups, {n} strings, {n_kw} keywords validated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
