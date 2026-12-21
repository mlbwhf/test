import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CoursePayload, SchedulePayload } from "./api.js";
import { formatLabel, remainingLabel, sessionsLabel } from "./format.js";
import formatSrc from "./format.ts?raw";
import { STRINGS, localeFor, pickLang, rich, translator, type Strings } from "./i18n.js";
import { SCHEDULE_STRINGS } from "./schedule-i18n.js";
import { mountSchedule } from "./schedule.js";
import { init as initSchedule } from "./schedule-entry.js";
import scheduleSrc from "./schedule.ts?raw";
import { mount } from "./widget.js";
import widgetSrc from "./widget.ts?raw";

const API = "https://api.test";
const txt = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
const host = () => {
  const el = document.createElement("div");
  document.body.append(el);
  return el;
};

describe("choosing the language", () => {
  it("takes the explicit choice, then the page's language, then English", () => {
    expect(pickLang("fr")).toBe("fr");
    expect(pickLang(" ES-mx ")).toBe("es");
    expect(pickLang("fr_CA")).toBe("fr");
    expect(pickLang("de")).toBe("en");
    expect(pickLang(undefined)).toBe("en");
    document.documentElement.lang = "fr-CA";
    expect(pickLang(undefined, document)).toBe("fr");
    expect(pickLang("", document)).toBe("fr");
    // An English widget on a French page, when the organizer asks for it.
    expect(pickLang("en", document)).toBe("en");
    document.documentElement.lang = "";
    expect(pickLang(undefined, document)).toBe("en");
  });

  it("writes dates and money in the visitor's own variant of the language", () => {
    expect(localeFor("en")).toBeUndefined();
    vi.stubGlobal("navigator", { language: "fr-CA" });
    expect(localeFor("fr")).toBe("fr-CA");
    expect(localeFor("es")).toBe("es");
    vi.unstubAllGlobals();
  });
});

describe("looking up text", () => {
  it("fills placeholders and leaves text without a translation in English", () => {
    const fr = translator("fr", SCHEDULE_STRINGS, STRINGS);
    const es = translator("es", SCHEDULE_STRINGS, STRINGS);
    const en = translator("en", SCHEDULE_STRINGS, STRINGS);
    expect(en("Show {n} more dates", { n: 12 })).toBe("Show 12 more dates");
    expect(fr("Show {n} more dates", { n: 12 })).toBe("Afficher 12 dates de plus");
    expect(es("Pay {total}", { total: "US$850" })).toBe("Pagar US$850");
    expect(fr("Total")).toBe("Total");
    expect(fr("Not a known sentence {n}", { n: 2 })).toBe("Not a known sentence 2");
    expect(fr("toString")).toBe("toString");
  });

  it("translates the shared labels", () => {
    const fr = translator("fr", STRINGS);
    const es = translator("es", STRINGS);
    expect(formatLabel("live_virtual", fr)).toBe("En ligne, en direct");
    expect(formatLabel("in_person", es)).toBe("Presencial");
    expect(formatLabel("some_new_format", fr)).toBe("some new format");
    expect(remainingLabel(0, fr)).toBe("Complet");
    expect(remainingLabel(1, fr)).toBe("1 place restante");
    expect(remainingLabel(4, es)).toBe("Quedan 4");
    expect(remainingLabel(9, es)).toBeNull();
    expect(sessionsLabel(0, es)).toBe("Horario por anunciar");
    expect(sessionsLabel(3, fr)).toBe("3 séances");
  });

  it("puts links inside a translated sentence", () => {
    const a = document.createElement("a");
    a.textContent = "conditions";
    const parts = rich("J'accepte les {terms} d'EnrollClass.", { terms: a });
    expect(parts).toEqual(["J'accepte les ", a, " d'EnrollClass."]);
    expect(rich("No links here.", {})).toEqual(["No links here."]);
  });
});

describe("the dictionaries", () => {
  const all: Strings = { ...SCHEDULE_STRINGS, ...STRINGS };
  const sources = `${widgetSrc}\n${scheduleSrc}\n${formatSrc}`;
  const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  /** Every English sentence handed to the translator in the sources. */
  const used = new Set([...sources.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]!.replace(/\\(.)/g, "$1")));
  /** Reads the same in all three languages. */
  const SAME = new Set(["Total"]);
  /** Looked up through a variable (format codes). */
  const INDIRECT = new Set(["Live virtual", "In person", "Hybrid", "Self-paced"]);

  it("have French and Spanish for every sentence the widgets show", () => {
    expect(used.size).toBeGreaterThan(120);
    const missing = [...used].filter((key) => !(key in all) && !SAME.has(key));
    expect(missing).toEqual([]);
  });

  it("carry no sentence the widgets stopped using", () => {
    const unused = Object.keys(all).filter((key) => !used.has(key) && !INDIRECT.has(key));
    expect(unused).toEqual([]);
  });

  it("keep the placeholders of the English text and are never empty", () => {
    for (const [english, [fr, es]] of Object.entries(all)) {
      expect(fr.trim(), english).not.toBe("");
      expect(es.trim(), english).not.toBe("");
      expect(placeholders(fr), english).toBe(placeholders(english));
      expect(placeholders(es), english).toBe(placeholders(english));
      // Leading and trailing spaces matter where sentences are joined.
      expect(/^\s/.test(fr), english).toBe(/^\s/.test(english));
      expect(/\s$/.test(es), english).toBe(/\s$/.test(english));
    }
  });

  it("do not define the same sentence twice", () => {
    expect(Object.keys(SCHEDULE_STRINGS).filter((key) => key in STRINGS)).toEqual([]);
  });
});

/* ---------- The widgets themselves ---------- */
const session = (start: string, end: string) => ({ startsAt: start, endsAt: end });
const cohort = (id: string, slug: string, start: string, days: number, remaining: number, price: number) => ({
  dateSlug: slug,
  event: {
    id, name: slug, startsAt: start, endsAt: new Date(Date.parse(start) + (days - 1) * 86_400_000 + 8 * 3_600_000).toISOString(), timezone: "America/Toronto", format: "live_virtual", currency: "USD", status: "live",
    sessions: Array.from({ length: days }, (_, i) => session(new Date(Date.parse(start) + i * 86_400_000).toISOString(), new Date(Date.parse(start) + i * 86_400_000 + 8 * 3_600_000).toISOString())),
  },
  ticketTypes: [{ id: `tt_${id}`, name: "Seat", remaining, quantity: 20, prices: { USD: price }, earlyBirdUntil: null }],
});
const course: CoursePayload = {
  organization: { id: "org_1", name: "Agile Agilist", country: "CA", currency: "USD" },
  course: { id: "crs_1", slug: "leading-safe", name: "Leading SAFe", description: null, certificationBody: "Scaled Agile", durationDays: 2 },
  cohorts: [
    cohort("evt_sat", "2026-11-21", "2026-11-21T14:00:00.000Z", 2, 3, 85_000),
    cohort("evt_mon", "2026-11-09", "2026-11-09T14:00:00.000Z", 2, 12, 85_000),
    cohort("evt_full", "2026-12-07", "2026-12-07T14:00:00.000Z", 1, 0, 85_000),
  ],
};
const rte: CoursePayload = {
  organization: course.organization,
  course: { id: "crs_2", slug: "safe-rte", name: "SAFe Release Train Engineer", description: null, certificationBody: "Scaled Agile", durationDays: 3 },
  cohorts: [cohort("evt_rte_a", "2026-11-09", "2026-11-09T14:00:00.000Z", 3, 8, 220_000)],
};
const everything: SchedulePayload = { organization: course.organization, courses: [{ course: course.course, cohorts: course.cohorts }, { course: rte.course, cohorts: rte.cohorts }] };

describe("the widgets in French and Spanish", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-02T12:00:00Z"));
    vi.stubGlobal("fetch", vi.fn(async (url: unknown, request?: { method?: string }) => {
      const u = String(url);
      if (u === `${API}/public/v1/organizations/org_1/courses/leading-safe`) return { ok: true, status: 200, json: async () => course };
      if (u === `${API}/public/v1/organizations/org_1/courses/safe-rte`) return { ok: true, status: 200, json: async () => rte };
      if (u === `${API}/public/v1/organizations/org_1/schedule`) return { ok: true, status: 200, json: async () => everything };
      if (u.endsWith("/orders") && request?.method === "POST") {
        return { ok: true, status: 200, json: async () => ({ order: { id: "ord_1", status: "pending", currency: "USD", pricing: { unitPriceMinor: 85_000, quantity: 1, subtotalMinor: 85_000, attendeeFeeMinor: 0, totalMinor: 85_000 } }, clientSecret: null }) };
      }
      throw new Error(`unexpected ${u}`);
    }));
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    document.documentElement.lang = "";
    window.history.replaceState(null, "", "/formations");
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.documentElement.lang = "";
  });

  it("shows the schedule in French, dates and prices included", async () => {
    const el = host();
    const w = mountSchedule(el, { api: API, org: "org_1", lang: "fr", currency: "USD" });
    await w.ready;
    expect(w.lang).toBe("fr");
    expect(txt(el.querySelector(".gs-head h2"))).toBe("Prochaines dates");
    expect(txt(el.querySelector(".gs-count"))).toBe("4 résultats");
    expect([...el.querySelectorAll(".gs-filters .gs-pill")].map(txt)).toEqual(["Ce mois-ci", "Mois prochain", "Week-end", "En semaine", "● En ligne, en direct", "Réinitialiser"]);
    expect(txt(el.querySelector(".gs-select-course option"))).toBe("Toutes les formations");
    const first = el.querySelector(".gs-card")!;
    // The organizer's own words stay as written.
    expect(txt(first.querySelector(".gs-course"))).toBe("Leading SAFe");
    expect(txt(first.querySelector(".gs-badge"))).toBe("☀ Matin");
    expect(txt(first.querySelector(".gs-date"))).toMatch(/^9\s?–\s?10 nov\. 2026$/);
    expect(txt(first.querySelector(".gs-meta"))).toBe("◍En ligne, en direct · Session en semaine · 2 jours");
    expect(txt(first.querySelector(".gs-price"))).toMatch(/^850,00\s\$US$/);
    expect(txt(first.querySelector(".gs-price-sub"))).toBe("par place · USD");
    expect(txt(first.querySelector(".gs-enroll"))).toBe("S'inscrire");
    const full = el.querySelector('[data-event="evt_full"]')!;
    expect(txt(full.querySelector(".gs-soldout"))).toBe("Complet");
    expect(txt(full.querySelector(".gs-enroll"))).toBe("Liste d'attente");
    expect(txt(el.querySelector(".gs-side-title"))).toBe("Prochaine date disponible");
    expect(el.textContent).not.toMatch(/Enroll Now|Results|Weekday Batch|seats left/);
  });

  it("shows the calendar in Spanish and opens registration in Spanish too", async () => {
    const el = host();
    const w = mountSchedule(el, { api: API, org: "org_1", course: "leading-safe", lang: "es", currency: "USD" });
    await w.ready;
    (el.querySelectorAll(".gs-toggle button")[1] as HTMLButtonElement).click();
    expect(txt(el.querySelector(".gs-toggle"))).toBe("▤ Lista▦ Calendario");
    expect(txt(el.querySelector(".gs-cal-head span"))).toBe("noviembre de 2026");
    expect([...el.querySelectorAll(".gs-cal-dow span")].map(txt)).toEqual(["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]);
    expect(el.querySelector(".gs-cal-head button")!.getAttribute("aria-label")).toBe("Mes anterior");
    expect(txt(el.querySelector(".gs-cal-hint"))).toBe("Los días resaltados tienen clase. Elige uno para inscribirte.");
    (el.querySelector(".gs-cal-cell.gs-has") as HTMLButtonElement).click();
    await w.openCheckout!.ready;
    await vi.waitFor(() => expect(el.querySelector(".gw-form")).not.toBeNull());
    expect(w.openCheckout!.lang).toBe("es");
    expect(el.querySelector(".gs-enroll-holder")!.getAttribute("aria-label")).toBe("Inscripción");
    const form = el.querySelector(".gw-form")!;
    expect([...form.querySelectorAll(".gw-label")].map(txt)).toEqual(["Plazas", "Tu correo electrónico (recibo y confirmación)", "Correo electrónico", "Nombre (opcional)", "Empresa (opcional)"]);
    expect(txt(form.querySelector(".gw-legend"))).toBe("Asistente");
    expect(txt(form.querySelector(".gw-agree"))).toBe("Tengo 18 años o más y acepto los términos y la política de privacidad de EnrollClass.");
    expect([...form.querySelectorAll(".gw-agree a")].map((a) => a.getAttribute("href"))).toEqual(["https://enrollclass.com/terms", "https://enrollclass.com/privacy"]);
    expect(txt(form.querySelector('button[type="submit"]'))).toBe("Continuar al pago");
    (form as HTMLFormElement).dispatchEvent(new Event("submit", { cancelable: true }));
    expect(txt(form.querySelector(".gw-error"))).toBe("Introduce un correo electrónico válido para el comprador.");
  });

  it("follows the page's language, unless the organizer chose one", async () => {
    document.documentElement.lang = "fr-CA";
    const auto = host();
    const a = mount(auto, { api: API, org: "org_1", course: "leading-safe" });
    await a.ready;
    expect(a.lang).toBe("fr");
    expect(txt(auto.querySelector(".gw-muted"))).toBe("Scaled Agile · Formation de 2 jours · Agile Agilist");
    expect(txt(auto.querySelector(".gw-badge-format"))).toBe("En ligne, en direct");
    expect(txt(auto.querySelector(".gw-cohort-sessions"))).toBe("2 séances");
    expect([...auto.querySelectorAll(".gw-ticket .gw-btn")].map(txt)).toEqual(["S'inscrire", "S'inscrire", "Rejoindre la liste d'attente"]);
    expect(txt(auto.querySelector(".gw-badge-left"))).toBe("3 places restantes");

    document.body.innerHTML = '<div data-gate-schedule data-gate-api="https://api.test" data-gate-org="org_1" data-gate-course="leading-safe" data-gate-lang="en"></div>';
    const [forced] = initSchedule();
    await forced!.ready;
    expect(forced!.lang).toBe("en");
    expect(txt(document.querySelector(".gs-head h2"))).toBe("Schedules");
    expect(txt(document.querySelector(".gs-enroll"))).toBe("Enroll Now");
  });
});
