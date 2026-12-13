/* Two Chasms — book ordering funnel → dataLayer (GTM-MR8KCB5T → GA4 G-YY041SN973).
 * Shipped inside the GTM container as the Custom HTML tag "Book tracking script" (build_gtm.py),
 * so nothing has to be installed on WordPress. Can also be loaded site-wide on its own.
 *
 * Events (GA4 recommended names where one exists):
 *   cta_click        Pre-order / Reserve buttons → /pre-order/          {cta_location, cta_text}
 *   view_item_list   /pre-order/ page with the edition buttons          ecommerce.items = all editions
 *   begin_checkout   click on a Stripe edition button (tcc_buy&sku=…)   ecommerce.items = that edition
 *   purchase         return from Stripe with ?session_id=cs_…            ecommerce.transaction_id = session id
 *   generate_lead    Contact Form 7 "Reserve my copy" sent (team copies) {lead_source, format, copies}
 */
(function () {
  "use strict";
  if (window.__tcBookTracking) return;           // load once even if included twice
  window.__tcBookTracking = true;
  var dl = (window.dataLayer = window.dataLayer || []);

  var CURRENCY = "USD";
  var BOOK = "The Innovation Playground";
  // Live editions on /pre-order/ (prices in USD, shipping and tax excluded)
  var SKUS = {
    "hardcover-ca": { variant: "Signed hardcover", ship: "CA", price: 49 },
    "hardcover-us": { variant: "Signed hardcover", ship: "US", price: 49 },
    "paperback-ca": { variant: "Signed paperback", ship: "CA", price: 29 },
    "paperback-us": { variant: "Signed paperback", ship: "US", price: 29 },
    "ebook": { variant: "Ebook", ship: "", price: 9.99 },
    "audiobook": { variant: "Audiobook", ship: "", price: 19.99 },
    // team orders (Stripe Payment Links, 10+ copies; quantity comes from the team form)
    "team-full": { variant: "Team copies, signed paperback", ship: "", price: 25 },
    "team-deposit": { variant: "Team copies, 50% deposit", ship: "", price: 12.5 },
  };

  function teamCopies() {
    try { return Math.max(10, parseInt(localStorage.getItem("tc_team_copies"), 10) || 10); } catch (_) { return 10; }
  }
  function item(sku, i) {
    var s = SKUS[sku] || { variant: sku || "unknown", ship: "", price: 0 };
    var it = { item_id: sku || "unknown", item_name: BOOK, item_brand: "Two Chasms", item_category: "Book",
      item_variant: s.variant, price: s.price, quantity: /^team-/.test(sku || "") ? teamCopies() : 1, affiliation: "twochasms.com" };
    if (s.ship) it.item_category2 = "Ships to " + s.ship;
    if (i != null) { it.index = i; it.item_list_name = "Pre-order editions"; }
    return it;
  }
  function push(evt, params, items, ecom) {
    if (items) dl.push({ ecommerce: null });      // clear the previous ecommerce object (GA4 guidance)
    var o = { event: evt }, k;
    for (k in params || {}) o[k] = params[k];
    if (items) {
      o.ecommerce = { currency: CURRENCY, items: items };
      for (k in ecom || {}) o.ecommerce[k] = ecom[k];
    }
    dl.push(o);
  }
  function value(items) { return items.reduce(function (a, i) { return a + i.price * i.quantity; }, 0); }
  function skuOf(a) {
    if (!/[?&]action=tcc_buy(&|$)/.test(a.search || "")) return null;
    var m = /[?&]sku=([^&]+)/.exec(a.search);
    return m ? decodeURIComponent(m[1]) : "unknown";
  }

  function onReady() {
    // edition list
    var seen = {}, list = [];
    Array.prototype.forEach.call(document.querySelectorAll("a[href*='action=tcc_buy']"), function (a) {
      var sku = skuOf(a);
      if (sku && !seen[sku]) { seen[sku] = 1; list.push(item(sku, list.length)); }
    });
    if (list.length) push("view_item_list", { book: BOOK }, list, { item_list_id: "pre-order", item_list_name: "Pre-order editions" });

    // return from Stripe Checkout
    var q = new URLSearchParams(location.search), sid = q.get("session_id") || "";
    if (/^cs_(live|test)_[A-Za-z0-9]+$/.test(sid)) {
      var key = "tc_purchase_" + sid, dup = false;
      try { dup = !!localStorage.getItem(key); localStorage.setItem(key, "1"); } catch (_) {}
      if (!dup) {
        var items = [item(q.get("sku"))];
        push("purchase", { book: BOOK }, items, { transaction_id: sid, value: value(items), affiliation: "twochasms.com" });
      }
    }
  }

  // clicks: one delegated listener in the capture phase
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var sku = skuOf(a);
    if (sku) {
      var items = [item(sku)];
      push("begin_checkout", { book: BOOK }, items, { value: value(items) });
      return;
    }
    if (/^\/pre-order\/?$/.test(a.pathname || "") && a.hostname === location.hostname) {
      push("cta_click", {
        cta_location: a.closest(".masthead, header") ? "masthead" : a.closest("footer, .colophon") ? "footer" : "page",
        cta_text: (a.textContent || "").trim().slice(0, 60),
        page_path: location.pathname,
      });
    }
  }, true);

  // Contact Form 7: team / reserve form actually sent
  document.addEventListener("wpcf7mailsent", function (e) {
    var f = {};
    ((e.detail && e.detail.inputs) || []).forEach(function (i) { f[i.name] = i.value; });
    var pay = f["pay-method"] || "";
    push("generate_lead", { lead_source: "team order form", book: f.book || BOOK, format: pay || f.format || "",
      copies: f.copies || "1" });
    var team = /deposit/i.test(pay) ? "team-deposit" : /in full/i.test(pay) ? "team-full" : null;
    if (team) {                                    // card choice → Stripe opens next
      try { localStorage.setItem("tc_team_copies", f.copies || "10"); } catch (_) {}
      var items = [item(team)];
      push("begin_checkout", { book: BOOK }, items, { value: value(items) });
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();
})();
