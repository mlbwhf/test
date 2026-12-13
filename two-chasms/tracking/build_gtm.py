"""Generate gtm-twochasms-books.json, an import file for the twochasms.com GTM container (GTM-MR8KCB5T).
GTM → Admin → Import Container → this file → existing workspace → Merge (Rename conflicting) → Preview → Submit.

GA4 (G-YY041SN973) page views already come from Site Kit's gtag, so the Google Tag here has
send_page_view=false: no double page views. The funnel script itself ships as a Custom HTML tag."""
import json, sys
from pathlib import Path

HERE = Path(__file__).parent
GA4 = sys.argv[1] if len(sys.argv) > 1 else "G-YY041SN973"
T = lambda k, v: {"type": "TEMPLATE", "key": k, "value": v}
B = lambda k, v: {"type": "BOOLEAN", "key": k, "value": "true" if v else "false"}
ALL_PAGES, INIT_ALL_PAGES = "2147479553", "2147479573"   # GTM built-in triggers

DLV = ["book", "cta_location", "cta_text", "page_path", "lead_source", "format", "copies"]
variables = [{"variableId": "1", "name": "Const - GA4 Measurement ID", "type": "c", "parameter": [T("value", GA4)]}]
for i, n in enumerate(DLV, start=2):
    variables.append({"variableId": str(i), "name": f"DLV - {n}", "type": "v", "parameter": [
        {"type": "INTEGER", "key": "dataLayerVersion", "value": "2"}, B("setDefaultValue", False), T("name", n)]})


def ev_trigger(tid, name, event, regex=False):
    # GTM stores a regex custom-event match as the MATCH_REGEX filter type
    return {"triggerId": str(tid), "name": name, "type": "CUSTOM_EVENT", "customEventFilter": [{
        "type": "MATCH_REGEX" if regex else "EQUALS",
        "parameter": [T("arg0", "{{_event}}"), T("arg1", event)]}]}


triggers = [
    ev_trigger(10, "CE - book ecommerce", "^(view_item_list|begin_checkout|purchase)$", regex=True),
    ev_trigger(12, "CE - generate_lead", "generate_lead"),
    ev_trigger(13, "CE - cta_click", "cta_click"),
]


def table(key, rows, k="parameter", v="parameterValue"):
    return {"type": "LIST", "key": key, "list": [{"type": "MAP", "map": [T(k, a), T(v, b)]} for a, b in rows]}


def ga4_event(tid, name, event, trig, names=(), ecommerce=False):
    p = [T("eventName", event), T("measurementIdOverride", "{{Const - GA4 Measurement ID}}")]
    if ecommerce:
        p += [B("sendEcommerceData", True), T("getEcommerceDataFrom", "dataLayer")]
    if names:
        p.append(table("eventSettingsTable", [(n, "{{DLV - %s}}" % n) for n in names]))
    return {"tagId": str(tid), "name": name, "type": "gaawe", "parameter": p,
            "firingTriggerId": [str(trig)], "tagFiringOption": "ONCE_PER_EVENT"}


script = (HERE / "book-tracking.js").read_text()
assert "{{" not in script, "GTM would read {{…}} in the script as a variable"
tags = [
    {"tagId": "20", "name": "Google Tag - GA4 - no page view (Site Kit sends it)", "type": "googtag",
     "parameter": [T("tagId", "{{Const - GA4 Measurement ID}}"),
                   table("configSettingsTable", [("send_page_view", "false")])],
     "firingTriggerId": [INIT_ALL_PAGES], "tagFiringOption": "ONCE_PER_EVENT"},
    {"tagId": "25", "name": "Book tracking script - dataLayer funnel", "type": "html",
     "parameter": [T("html", "<script>\n" + script + "</script>"), B("supportDocumentWrite", False)],
     "firingTriggerId": [ALL_PAGES], "tagFiringOption": "ONCE_PER_LOAD"},
    ga4_event(21, "GA4 Event - book ecommerce", "{{Event}}", 10, ("book",), ecommerce=True),
    ga4_event(23, "GA4 Event - generate_lead - pre-order form", "generate_lead", 12, ("lead_source", "book", "format", "copies")),
    ga4_event(24, "GA4 Event - cta_click - Pre-order", "cta_click", 13, ("cta_location", "cta_text", "page_path")),
]

import re
for o in tags + triggers + variables:   # GTM rejects names with ; , / and similar
    assert re.fullmatch(r"[A-Za-z0-9 _()-]+", o["name"]), o["name"]

ids = {"accountId": "6198042426", "containerId": "0"}
container = {
    "exportFormatVersion": 2,
    "exportTime": "2026-12-13 00:00:00",
    "containerVersion": dict(ids, containerVersionId="0",
        container=dict(ids, name="twochasms.com", publicId="GTM-MR8KCB5T", usageContext=["WEB"]),
        tag=[dict(t, **ids) for t in tags],
        trigger=[dict(t, **ids) for t in triggers],
        variable=[dict(v, **ids) for v in variables],
        builtInVariable=[dict(ids, type=t, name=n) for t, n in
                         [("PAGE_URL", "Page URL"), ("PAGE_HOSTNAME", "Page Hostname"), ("PAGE_PATH", "Page Path"),
                          ("REFERRER", "Referrer"), ("EVENT", "Event")]]),
}
out = HERE / "gtm-twochasms-books.json"
out.write_text(json.dumps(container, indent=2, ensure_ascii=False) + "\n")
print(out, len(tags), "tags", len(triggers), "triggers", len(variables), "variables")
