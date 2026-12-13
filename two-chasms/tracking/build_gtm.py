"""Generate gtm-twochasms-books.json — a GTM container export to import into the twochasms.com container.
GTM: Admin → Import Container → choose file → workspace → Merge (Rename conflicting) → Confirm.
Then set the "Const - GA4 Measurement ID" variable to the real G-… id (or rerun with it)."""
import json, sys
from pathlib import Path

GA4 = sys.argv[1] if len(sys.argv) > 1 else "G-XXXXXXXXXX"
T = lambda k, v: {"type": "TEMPLATE", "key": k, "value": v}
B = lambda k, v: {"type": "BOOLEAN", "key": k, "value": "true" if v else "false"}

DLV = ["retailer", "book", "link_url", "cta_location", "cta_text", "lead_source"]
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
    ev_trigger(10, "CE - ecommerce funnel", "^(view_item_list|select_item|begin_checkout|purchase)$", regex=True),
    ev_trigger(11, "CE - retailer_click", "retailer_click"),
    ev_trigger(12, "CE - generate_lead", "generate_lead"),
    ev_trigger(13, "CE - cta_click", "cta_click"),
]

def params(*names):
    return {"type": "LIST", "key": "eventSettingsTable", "list": [{"type": "MAP", "map": [
        T("parameter", n), T("parameterValue", "{{DLV - %s}}" % n)]} for n in names]}

def ga4_event(tid, name, event, trig, names=(), ecommerce=False):
    p = [T("eventName", event), T("measurementIdOverride", "{{Const - GA4 Measurement ID}}")]
    if ecommerce:
        p += [B("sendEcommerceData", True), T("getEcommerceDataFrom", "dataLayer")]
    if names:
        p.append(params(*names))
    return {"tagId": str(tid), "name": name, "type": "gaawe", "parameter": p,
            "firingTriggerId": [str(trig)], "tagFiringOption": "ONCE_PER_EVENT"}

tags = [
    {"tagId": "20", "name": "Google Tag - GA4 (twochasms.com)", "type": "googtag",
     "parameter": [T("tagId", "{{Const - GA4 Measurement ID}}")],
     "firingTriggerId": ["2147479573"], "tagFiringOption": "ONCE_PER_EVENT"},  # built-in Initialization - All Pages
    ga4_event(21, "GA4 Event - Book funnel (ecommerce)", "{{Event}}", 10, ("book",), ecommerce=True),
    ga4_event(22, "GA4 Event - retailer_click (Amazon/KDP)", "retailer_click", 11, ("retailer", "book", "link_url"), ecommerce=True),
    ga4_event(23, "GA4 Event - generate_lead (notify me)", "generate_lead", 12, ("lead_source", "book")),
    ga4_event(24, "GA4 Event - cta_click (Pre-order)", "cta_click", 13, ("cta_location", "cta_text", "link_url")),
]

container = {
    "exportFormatVersion": 2,
    "exportTime": "2026-12-13 00:00:00",
    "containerVersion": {
        "accountId": "0", "containerId": "0", "containerVersionId": "0",
        "container": {"accountId": "0", "containerId": "0", "name": "twochasms.com", "usageContext": ["WEB"]},
        "tag": [dict(t, accountId="0", containerId="0") for t in tags],
        "trigger": [dict(t, accountId="0", containerId="0") for t in triggers],
        "variable": [dict(v, accountId="0", containerId="0") for v in variables],
        "builtInVariable": [{"accountId": "0", "containerId": "0", "type": t, "name": n} for t, n in
                            [("PAGE_URL", "Page URL"), ("PAGE_HOSTNAME", "Page Hostname"), ("PAGE_PATH", "Page Path"),
                             ("REFERRER", "Referrer"), ("EVENT", "Event")]],
    },
}
out = Path(__file__).with_name("gtm-twochasms-books.json")
out.write_text(json.dumps(container, indent=2, ensure_ascii=False) + "\n")
print(out, len(tags), "tags", len(triggers), "triggers", len(variables), "variables")
