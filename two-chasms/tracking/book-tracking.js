/* Two Chasms — book ordering funnel → dataLayer (GTM / GA4).
 * Load site-wide, after the GTM container snippet (WPCode: "Site wide footer", or inline in the masthead).
 *
 * Funnel events pushed (GA4 recommended names where one exists):
 *   cta_click        Pre-order buttons (masthead, home)            {cta_location, cta_text}
 *   view_item_list   /books page loaded                            ecommerce.items = both books
 *   select_item      a book's Notify / Buy button clicked          ecommerce.items = that book
 *   retailer_click   outbound click to Amazon / KDP                {retailer, book, link_url} + ecommerce
 *   begin_checkout   click to our own Stripe checkout              ecommerce (value, currency, items)
 *   purchase         thank-you page after Stripe (cs_ session id)  ecommerce (transaction_id = Stripe session)
 *   generate_lead    pushed by the /books notify form itself (build_pages.py) {lead_source, book}
 *
 * Buy buttons: any <a> to amazon.* / amzn.to / buy.stripe.com is picked up automatically.
 * For exact data, mark them up:  <a href="…" data-buy data-book="mutation-age" data-format="ebook">
 */
(function () {
  "use strict";
  var dl = (window.dataLayer = window.dataLayer || []);

  // ---- catalogue: fill in prices once they are set (used for value on begin_checkout / purchase)
  var CURRENCY = "USD";
  var BOOKS = {
    "innovation-playground": { item_name: "The Innovation Playground", price: 0 },
    "mutation-age": { item_name: "The Mutation Age", price: 0 },
  };
  var BY_NAME = {};
  Object.keys(BOOKS).forEach(function (id) { BY_NAME[BOOKS[id].item_name.toLowerCase()] = id; });

  function bookId(v) {
    if (!v) return null;
    v = String(v).trim();
    if (BOOKS[v]) return v;
    return BY_NAME[v.toLowerCase()] || null;
  }
  function item(id, extra) {
    var b = BOOKS[id], it = { item_id: id, item_name: b.item_name, item_brand: "Two Chasms",
      item_category: "Book", price: b.price, quantity: 1 };
    for (var k in extra || {}) if (extra[k] != null && extra[k] !== "") it[k] = extra[k];
    return it;
  }
  function push(evt, params, items, ecomExtra) {
    if (items) dl.push({ ecommerce: null }); // clear the previous ecommerce object (GA4 guidance)
    var o = { event: evt };
    for (var k in params || {}) o[k] = params[k];
    if (items) {
      o.ecommerce = { currency: CURRENCY, items: items };
      for (var e in ecomExtra || {}) o.ecommerce[e] = ecomExtra[e];
    }
    dl.push(o);
  }
  function sum(items) { return items.reduce(function (a, i) { return a + (i.price || 0) * (i.quantity || 1); }, 0); }
  function bookFor(el) {
    var host = el.closest("[data-book]");
    var id = bookId(el.getAttribute("data-book")) || (host && bookId(host.getAttribute("data-book")));
    if (id) return id;
    var card = el.closest(".book"), h = card && card.querySelector("h2");
    if (h) for (var n in BY_NAME) if (h.textContent.toLowerCase().indexOf(n) === 0) return BY_NAME[n];
    return null;
  }
  function retailerOf(a) {
    var r = a.getAttribute("data-retailer");
    if (r) return r;
    var h = a.hostname || "";
    if (/(^|\.)amazon\.|(^|\.)amzn\.to$/.test(h)) return "amazon";
    if (/(^|\.)buy\.stripe\.com$|(^|\.)checkout\.stripe\.com$/.test(h)) return "stripe";
    return null;
  }

  // ---- /books: list view
  function onReady() {
    if (document.querySelector(".tc .books")) {
      var items = Object.keys(BOOKS).map(function (id, i) { return item(id, { index: i, item_list_name: "Books page" }); });
      push("view_item_list", {}, items, { item_list_id: "books", item_list_name: "Books page" });
    }
    thankYou();
  }

  // ---- clicks (one delegated listener, capture phase so it runs before navigation)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var text = (a.textContent || "").trim().slice(0, 60);

    // Pre-order CTAs
    if (a.matches(".mh-cta, [data-cta]") || (/\/books\/?$/.test(a.pathname || "") && /pre-?order/i.test(text))) {
      push("cta_click", {
        cta_location: a.getAttribute("data-cta") || (a.closest(".masthead") ? "masthead" : a.closest(".tc") ? "page" : "other"),
        cta_text: text, link_url: a.href,
      });
      return;
    }

    var id = bookFor(a), retailer = retailerOf(a);
    var fmt = { item_variant: a.getAttribute("data-format") };

    // Buy: Amazon / KDP (outbound)
    if (retailer && retailer !== "stripe") {
      var ri = id ? [item(id, { affiliation: retailer, item_variant: fmt.item_variant })] : null;
      push("retailer_click", { retailer: retailer, book: id ? BOOKS[id].item_name : "unknown", link_url: a.href },
        ri, ri ? { value: sum(ri) } : null);
      return;
    }
    // Buy: own Stripe checkout
    if (retailer === "stripe") {
      var si = id ? [item(id, { affiliation: "twochasms.com", item_variant: fmt.item_variant })] : [];
      push("begin_checkout", { book: id ? BOOKS[id].item_name : "unknown" }, si, { value: sum(si) });
      return;
    }
    // Notify-me buttons on a book card
    if (id && a.hasAttribute("data-book")) {
      push("select_item", {}, [item(id, { item_list_name: "Books page" })], { item_list_id: "books", item_list_name: "Books page" });
    }
  }, true);

  // ---- thank-you page after Stripe Checkout / Payment Link
  // Set the Stripe success / confirmation URL to:
  //   https://twochasms.com/books/thank-you/?book=<book-id>&format=<ebook|hardcover>&session_id={CHECKOUT_SESSION_ID}
  function thankYou() {
    var q = new URLSearchParams(location.search), sid = q.get("session_id") || "";
    if (!/^cs_(live|test)_[A-Za-z0-9]+$/.test(sid)) return;          // only real Stripe Checkout sessions
    var key = "tc_purchase_" + sid;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, "1"); } catch (_) { /* fire anyway */ }
    var id = bookId(q.get("book"));
    var items = id ? [item(id, { affiliation: "twochasms.com", item_variant: q.get("format") })] : [];
    push("purchase", { book: id ? BOOKS[id].item_name : "unknown" }, items,
      { transaction_id: sid, value: sum(items), affiliation: "twochasms.com" });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();
})();
