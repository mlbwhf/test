import { beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { InMemoryLedgerStore, Ledger } from "@gate/ledger";
import { Core, FakePaymentsAdapter, createInMemoryRepos } from "@gate/core";
import { buildApp, redactKeys } from "./app.js";

let app: FastifyInstance;
let apiKey: string;
const H = () => ({ "x-api-key": apiKey, "content-type": "application/json" });
const A = () => ({ "x-api-key": apiKey });

beforeEach(async () => {
  const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
  app = await buildApp({ core, adminKey: "admin", env: "test" });
  const res = await app.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "US", currency: "USD", releasePolicy: "immediate" } });
  expect(res.statusCode).toBe(201);
  apiKey = res.json().apiKey;
});

describe("API", () => {
  it("serves health and OpenAPI", async () => {
    expect((await app.inject("/health")).json()).toMatchObject({ ok: true, payments: "fake" });
    const spec = (await app.inject("/docs/json")).json();
    expect(spec.openapi).toBe("3.1.0");
    expect(Object.keys(spec.paths)).toEqual(expect.arrayContaining(["/v1/orders", "/v1/refunds", "/v1/ledger/balances", "/v1/webhooks/stripe"]));
    const fees = (await app.inject("/public/v1/fees")).json().currencies;
    expect(fees.USD).toMatchObject({ protected: { bps: 490, fixedMinor: 80, capMinor: null }, direct: { bps: 150, fixedMinor: 50, capMinor: null }, verifiedBadgeMinor: 100, fxMarginBps: 150, marketplaceBps: 500, earlyRelease: { bps: 200 }, flexible: { bps: 800, platformShareBps: 2_500 } });
    expect(Object.keys(fees)).toEqual(expect.arrayContaining(["USD", "CAD", "EUR", "GBP"]));
  });

  it("rejects missing/invalid api keys and admin keys", async () => {
    expect((await app.inject("/v1/events")).statusCode).toBe(401);
    expect((await app.inject({ url: "/v1/events", headers: { "x-api-key": "bad" } })).statusCode).toBe(401);
    expect((await app.inject({ method: "POST", url: "/v1/organizations", payload: { name: "x", country: "US", currency: "USD" } })).statusCode).toBe(401);
  });

  it("changes a ticket's price, optionally on every upcoming date of the course", async () => {
    const course = (await app.inject({ method: "POST", url: "/v1/courses", headers: H(), payload: { slug: "spc-reprice", name: "SPC" } })).json();
    const mk = async (startsAt: string, price: number, name = "General Admission") => {
      const ev = (await app.inject({ method: "POST", url: "/v1/events", headers: H(), payload: { name: "SPC", startsAt, courseId: course.id } })).json();
      const tt = (await app.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: H(), payload: { name, priceMinor: price, quantity: 25 } })).json();
      return { ev, tt };
    };
    const a = await mk("2099-02-01T14:00:00Z", 299_500);
    const b = await mk("2099-03-01T14:00:00Z", 299_500);
    const special = await mk("2099-04-01T14:00:00Z", 250_000);
    const past = await mk("2001-01-01T14:00:00Z", 299_500);
    const price = async (x: { ev: { id: string } }) => (await app.inject({ url: `/v1/events/${x.ev.id}/ticket-types`, headers: H() })).json().items[0].priceMinor;

    const one = await app.inject({ method: "PATCH", url: `/v1/events/${a.ev.id}/ticket-types/${a.tt.id}`, headers: H(), payload: { priceMinor: 289_900 } });
    expect(one.statusCode).toBe(200);
    expect(one.json().updated).toHaveLength(1);
    expect(await price(a)).toBe(289_900);
    expect(await price(b)).toBe(299_500);

    const all = await app.inject({ method: "PATCH", url: `/v1/events/${b.ev.id}/ticket-types/${b.tt.id}`, headers: H(), payload: { priceMinor: 289_900, upcomingDates: true } });
    expect(all.statusCode).toBe(200);
    expect(await price(b)).toBe(289_900);
    expect(await price(special)).toBe(250_000); // a different price was set on purpose
    expect(await price(past)).toBe(299_500); // past dates keep their price

    expect((await app.inject({ method: "PATCH", url: `/v1/events/${a.ev.id}/ticket-types/${b.tt.id}`, headers: H(), payload: { priceMinor: 1 } })).statusCode).toBe(404);
    expect((await app.inject({ method: "PATCH", url: `/v1/events/${a.ev.id}/ticket-types/${a.tt.id}`, headers: H(), payload: { priceMinor: -1 } })).statusCode).toBe(400);
  });

  it("edits a class for one date, or for every upcoming date that still matches it", async () => {
    const course = (await app.inject({ method: "POST", url: "/v1/courses", headers: H(), payload: { slug: "rte-edit", name: "RTE" } })).json();
    // Two days, 9-5 Toronto (EST, UTC-5), unless other hours are given.
    const mk = async (day1: string, day2: string, from = "09:00", to = "17:00", seats = 25) => {
      const sessions = [day1, day2].map((d) => ({ startsAt: `${d}T${from}:00-05:00`, endsAt: `${d}T${to}:00-05:00` }));
      const ev = (await app.inject({ method: "POST", url: "/v1/events", headers: H(), payload: { name: "RTE", courseId: course.id, timezone: "America/Toronto", sessions } })).json();
      const tt = (await app.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: H(), payload: { name: "General Admission", priceMinor: 220_000, quantity: seats } })).json();
      return { ev, tt };
    };
    const a = await mk("2099-01-12", "2099-01-13");
    const b = await mk("2099-02-09", "2099-02-10");
    const evening = await mk("2099-02-16", "2099-02-17", "18:00", "22:00");
    const small = await mk("2099-02-23", "2099-02-24", "09:00", "17:00", 10);
    const get = async (x: { ev: { id: string } }) => (await app.inject({ url: `/v1/events/${x.ev.id}`, headers: H() })).json();
    const seats = async (x: { ev: { id: string } }) => (await app.inject({ url: `/v1/events/${x.ev.id}/ticket-types`, headers: H() })).json().items[0].quantity;
    const patch = (x: { ev: { id: string } }, payload: object) => app.inject({ method: "PATCH", url: `/v1/events/${x.ev.id}`, headers: H(), payload });

    // One date: move it a day later and rename it. Nothing else changes.
    const one = await patch(a, { name: "RTE (January)", sessions: [{ startsAt: "2099-01-13T09:00:00-05:00", endsAt: "2099-01-13T17:00:00-05:00" }, { startsAt: "2099-01-14T09:00:00-05:00", endsAt: "2099-01-14T17:00:00-05:00" }] });
    expect(one.statusCode).toBe(200);
    expect(one.json().updated).toEqual([a.ev.id]);
    expect(one.json().event).toMatchObject({ name: "RTE (January)", startsAt: "2099-01-13T14:00:00.000Z", endsAt: "2099-01-14T22:00:00.000Z" });
    expect((await get(b)).name).toBe("RTE");

    // Every upcoming date: 10-6 and 30 seats. The evening batch keeps its hours, the small room its seats.
    const all = await patch(b, { sessions: [{ startsAt: "2099-02-09T10:00:00-05:00", endsAt: "2099-02-09T18:00:00-05:00" }, { startsAt: "2099-02-10T10:00:00-05:00", endsAt: "2099-02-10T18:00:00-05:00" }], seats: [{ ticketTypeId: b.tt.id, quantity: 30 }], upcomingDates: true });
    expect(all.statusCode).toBe(200);
    expect((await get(b)).startsAt).toBe("2099-02-09T15:00:00.000Z");
    // The January date keeps its own days and gets the new hours.
    expect((await get(a)).sessions).toEqual([{ startsAt: "2099-01-13T15:00:00.000Z", endsAt: "2099-01-13T23:00:00.000Z" }, { startsAt: "2099-01-14T15:00:00.000Z", endsAt: "2099-01-14T23:00:00.000Z" }]);
    expect((await get(evening)).startsAt).toBe("2099-02-16T23:00:00.000Z");
    expect((await get(small)).startsAt).toBe("2099-02-23T15:00:00.000Z");
    expect([await seats(a), await seats(b), await seats(evening), await seats(small)]).toEqual([30, 30, 30, 10]);
    expect(all.json().updated.sort()).toEqual([a.ev.id, b.ev.id, evening.ev.id, small.ev.id].sort());

    // Seats can't drop below what is sold; a day must end after it starts; a cancelled class is closed.
    const order = await app.inject({ method: "POST", url: "/v1/orders", headers: H(), payload: { ticketTypeId: small.tt.id, quantity: 3, buyerEmail: "a@b.co" } });
    expect(order.statusCode).toBe(201);
    const low = await patch(small, { seats: [{ ticketTypeId: small.tt.id, quantity: 2 }] });
    expect(low.statusCode).toBe(400);
    expect(low.json().error.message).toContain("3 seats are already sold");
    expect((await patch(a, { sessions: [{ startsAt: "2099-01-13T17:00:00-05:00", endsAt: "2099-01-13T09:00:00-05:00" }] })).statusCode).toBe(400);
    expect((await patch(a, { seats: [{ ticketTypeId: b.tt.id, quantity: 5 }] })).statusCode).toBe(404);
  });

  it("runs the full flow: event -> ticket -> order -> payment -> balances -> refund", async () => {
    const ev = await app.inject({ method: "POST", url: "/v1/events", headers: H(), payload: { name: "Leading SAFe", startsAt: "2026-11-01T09:00:00Z" } });
    expect(ev.statusCode).toBe(201);
    const eventId = ev.json().id;
    const tt = await app.inject({ method: "POST", url: `/v1/events/${eventId}/ticket-types`, headers: H(), payload: { name: "Standard", priceMinor: 100_000, quantity: 10 } });
    expect(tt.statusCode).toBe(201);

    const dry = await app.inject({ method: "POST", url: "/v1/orders?dry_run=true", headers: H(), payload: { ticketTypeId: tt.json().id, quantity: 2, buyerEmail: "a@b.co" } });
    expect(dry.statusCode).toBe(200);
    expect(dry.json().dryRun).toBe(true);
    expect(dry.json().order.pricing.totalMinor).toBe(200_000);

    const ord = await app.inject({ method: "POST", url: "/v1/orders", headers: { ...H(), "idempotency-key": "o-1" }, payload: { ticketTypeId: tt.json().id, quantity: 2, buyerEmail: "a@b.co" } });
    expect(ord.statusCode).toBe(201);
    const order = ord.json().order;
    expect(ord.json().clientSecret).toContain("secret");

    const replay = await app.inject({ method: "POST", url: "/v1/orders", headers: { ...H(), "idempotency-key": "o-1" }, payload: { ticketTypeId: tt.json().id, quantity: 2, buyerEmail: "a@b.co" } });
    expect(replay.statusCode).toBe(201);
    expect(replay.headers["idempotent-replayed"]).toBe("true");
    expect(replay.json().order.id).toBe(order.id);
    const conflict = await app.inject({ method: "POST", url: "/v1/orders", headers: { ...H(), "idempotency-key": "o-1" }, payload: { ticketTypeId: tt.json().id, quantity: 3, buyerEmail: "a@b.co" } });
    expect(conflict.statusCode).toBe(422);
    expect(conflict.json().error.code).toBe("IDEMPOTENCY_CONFLICT");

    const paid = await app.inject({ method: "POST", url: `/v1/dev/payments/${order.paymentRef}/succeed`, headers: A() });
    expect(paid.json()).toEqual({ handled: true });

    const lines = await app.inject({ url: "/v1/events/overview", headers: A() });
    expect(lines.json().items.find((l: { eventId: string }) => l.eventId === eventId)).toMatchObject({ sold: 2, capacity: 10 });
    const detail = await app.inject({ url: `/v1/events/${eventId}/overview`, headers: A() });
    expect(detail.json()).toMatchObject({ line: { eventId }, money: { grossMinor: 200_000 }, publicUrl: null });
    expect(detail.json().attendees).toHaveLength(2);
    const catalog = (await app.inject("/public/v1/catalog")).json().items;
    expect(Array.isArray(catalog)).toBe(true);
    const dup = await app.inject({ method: "POST", url: `/v1/events/${eventId}/duplicate`, headers: H(), payload: { startDate: "2026-11-08" } });
    expect(dup.statusCode).toBe(201);
    expect(dup.json().event.startsAt).toBe("2026-11-08T09:00:00.000Z");
    expect(dup.json().ticketTypes[0]).toMatchObject({ name: "Standard", quantity: 10, sold: 0 });
    expect((await app.inject({ url: `/v1/orders/${order.id}`, headers: H() })).json().status).toBe("paid");

    const bal = (await app.inject({ url: "/v1/ledger/balances", headers: H() })).json().accounts;
    expect(bal.find((a: { code: string }) => a.code.endsWith(":payable:USD")).balanceMinor).toBe(190_040);
    const entries = (await app.inject({ url: "/v1/ledger/entries", headers: H() })).json().items;
    expect(entries).toHaveLength(1);

    const rf = await app.inject({ method: "POST", url: "/v1/refunds", headers: H(), payload: { orderId: order.id, amountMinor: 100_000, reason: "one attendee cancelled" } });
    expect(rf.statusCode).toBe(201);
    expect(rf.json().refund.status).toBe("succeeded");
    expect((await app.inject({ url: `/v1/orders/${order.id}`, headers: H() })).json().status).toBe("partially_refunded");
  });

  it("returns structured validation and domain errors", async () => {
    const bad = await app.inject({ method: "POST", url: "/v1/events", headers: H(), payload: { name: "", startsAt: "not-a-date" } });
    expect(bad.statusCode).toBe(400);
    expect(bad.json().error.code).toBe("VALIDATION");
    const missing = await app.inject({ url: "/v1/events/evt_nope", headers: H() });
    expect(missing.statusCode).toBe(404);
    expect(missing.json().error).toMatchObject({ code: "NOT_FOUND" });
    const ai = await app.inject({ method: "POST", url: "/v1/copilot/triage", headers: H(), payload: { message: "hi" } });
    expect(ai.statusCode).toBe(409);
    expect(ai.json().error.hint).toContain("ANTHROPIC_API_KEY");
  });

  it("webhook route requires stripe configuration and a signature", async () => {
    const res = await app.inject({ method: "POST", url: "/v1/webhooks/stripe", headers: { "content-type": "application/json" }, payload: "{}" });
    expect(res.statusCode).toBe(409);
  });

  it("previews and applies a CSV import of cohorts", async () => {
    const csv = [
      "name,course,start,end,timezone,currency,price,seats,format",
      '"PMP Exam Prep - Nov 2099","PMP Exam Prep",2099-11-12 09:00,2099-11-14 17:00,America/Toronto,USD,1495.00,20,live_virtual',
      '"PMP Exam Prep - Jan 2100","PMP Exam Prep",2100-01-20 09:00,2100-01-22 17:00,America/Toronto,USD,1495.00,20,live_virtual',
      '"Old class",,2020-01-05 09:00,,UTC,USD,100,10,in_person',
    ].join("\n");
    const preview = await app.inject({ method: "POST", url: "/v1/imports/csv", headers: H(), payload: { csv } });
    expect(preview.statusCode).toBe(200);
    expect(preview.json().dryRun).toBe(true);
    expect(preview.json().plan.items).toHaveLength(3);
    expect(preview.json().plan.courses).toEqual([{ slug: "old-class", name: "Old class", cohorts: 1 }, { slug: "pmp-exam-prep", name: "PMP Exam Prep", cohorts: 2 }]);
    expect(preview.json().results).toEqual([]);
    expect((await app.inject({ url: "/v1/events", headers: A() })).json().items).toHaveLength(0);

    const applied = await app.inject({ method: "POST", url: "/v1/imports/csv", headers: H(), payload: { csv, dryRun: false } });
    expect(applied.statusCode).toBe(200);
    const results = applied.json().results;
    expect(results.map((r: { status: string }) => r.status)).toEqual(["skipped", "created", "created"]);
    expect(results[1]).toMatchObject({ courseCreated: true, ticketTypes: 1 });
    expect(results[2]).toMatchObject({ courseCreated: false });
    expect(results[1].courseId).toBe(results[2].courseId);
    const events = (await app.inject({ url: "/v1/events", headers: A() })).json().items;
    expect(events).toHaveLength(2);
    expect(events.map((e: { timezone: string; format: string; endsAt: string | null }) => [e.timezone, e.format, e.endsAt !== null])).toEqual([["America/Toronto", "live_virtual", true], ["America/Toronto", "live_virtual", true]]);

    // Re-running does not duplicate.
    const again = await app.inject({ method: "POST", url: "/v1/imports/csv", headers: H(), payload: { csv, dryRun: false } });
    expect(again.json().results.map((r: { status: string }) => r.status)).toEqual(["skipped", "exists", "exists"]);
  });

  it("imports from Eventbrite through an injected fetch and rejects bad tokens", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    let longText: string | null = null;
    const fetchImpl = (async (url: string, init?: RequestInit) => {
      if ((init?.headers as Record<string, string>).authorization !== "Bearer good-token-123") return new Response("{}", { status: 401 });
      if (url.endsWith("/users/me/organizations/")) return new Response(JSON.stringify({ organizations: [{ id: "eb1", name: "Agile Agilist" }] }));
      if (url.includes("/structured_content/")) return longText ? new Response(JSON.stringify({ modules: [{ type: "text", data: { body: { text: longText } } }] })) : new Response("{}", { status: 404 });
      return new Response(JSON.stringify({ events: [{ id: "e1", name: { text: "CSM Workshop - Dec 2099" }, summary: "Two days to become a Scrum Master.", start: { timezone: "America/Toronto", utc: "2099-12-03T14:00:00Z" }, end: { timezone: "America/Toronto", utc: "2099-12-04T22:00:00Z" }, currency: "CAD", online_event: true, status: "live", ticket_classes: [{ id: "t", name: "Standard", cost: { currency: "CAD", value: 99500 }, quantity_total: 16, quantity_sold: 3 }] }], pagination: { has_more_items: false } }));
    }) as unknown as typeof fetch;
    const eb = await buildApp({ core, adminKey: "admin", env: "test", fetchImpl });
    const created = await eb.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "CA", currency: "CAD" } });
    const key = created.json().apiKey as string;
    const bad = await eb.inject({ method: "POST", url: "/v1/imports/eventbrite", headers: { "x-api-key": key, "content-type": "application/json" }, payload: { token: "wrong-token-123" } });
    expect(bad.statusCode).toBe(401);
    const res = await eb.inject({ method: "POST", url: "/v1/imports/eventbrite", headers: { "x-api-key": key, "content-type": "application/json" }, payload: { token: "good-token-123", dryRun: false } });
    expect(res.statusCode).toBe(200);
    expect(res.json().eventbriteOrganization).toEqual({ id: "eb1", name: "Agile Agilist" });
    expect(res.json().plan.items[0].course.slug).toBe("csm-workshop");
    expect(res.json().results[0]).toMatchObject({ status: "created", ticketTypes: 1 });
    const tts = (await eb.inject({ url: `/v1/events/${res.json().results[0].eventId}/ticket-types`, headers: { "x-api-key": key } })).json().items;
    expect(tts[0]).toMatchObject({ name: "Standard", priceMinor: 99500, quantity: 16 });
    const desc = async () => (await eb.inject({ url: "/v1/courses", headers: { "x-api-key": key } })).json().items[0].description as string;
    expect(await desc()).toBe("Two days to become a Scrum Master.");
    // Importing again once the full description is readable fills it in; existing dates are not duplicated.
    longText = "<p>Two days to become a Scrum Master.</p><ul><li>Scrum theory</li><li>Facilitation</li></ul>";
    const again = (await eb.inject({ method: "POST", url: "/v1/imports/eventbrite", headers: { "x-api-key": key, "content-type": "application/json" }, payload: { token: "good-token-123", dryRun: false } })).json();
    expect(again.results[0].status).toBe("exists");
    expect(await desc()).toBe("Two days to become a Scrum Master.\n\n\u2022 Scrum theory\n\u2022 Facilitation");
  });

  it("serves an organizer's whole schedule and the schedule as a page for an iframe", async () => {
    const orgId = (await app.inject({ url: "/v1/organizations/me", headers: A() })).json().id as string;
    const mk = async (slug: string, name: string, dates: string[], cancel = false) => {
      const course = (await app.inject({ method: "POST", url: "/v1/courses", headers: H(), payload: { slug, name } })).json();
      for (const startsAt of dates) {
        const event = (await app.inject({ method: "POST", url: "/v1/events", headers: H(), payload: { name: `${name} ${startsAt.slice(0, 10)}`, startsAt, courseId: course.id } })).json();
        await app.inject({ method: "POST", url: `/v1/events/${event.id}/ticket-types`, headers: H(), payload: { name: "Seat", priceMinor: 85_000, quantity: 10 } });
        if (cancel) expect((await app.inject({ method: "POST", url: `/v1/events/${event.id}/cancel`, headers: H(), payload: { reason: "Not enough sign-ups" } })).statusCode).toBe(200);
      }
    };
    await mk("safe-rte", "SAFe RTE", ["2099-03-02T14:00:00Z"]);
    await mk("leading-safe", "Leading SAFe", ["2099-02-02T14:00:00Z", "2099-04-06T14:00:00Z"]);
    await mk("called-off", "Called off", ["2099-05-04T14:00:00Z"], true);
    await mk("past", "Already ran", ["2001-05-04T14:00:00Z"]);

    const res = await app.inject(`/public/v1/organizations/${orgId}/schedule`);
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.organization).toMatchObject({ id: orgId, currency: "USD" });
    // Courses by name; a course with nothing ahead (cancelled, or already run) is left out.
    expect(body.courses.map((c: { course: { slug: string }; cohorts: unknown[] }) => [c.course.slug, c.cohorts.length])).toEqual([["leading-safe", 2], ["safe-rte", 1]]);
    expect(body.courses[0].cohorts[0]).toMatchObject({ dateSlug: "2099-02-02", ticketTypes: [{ remaining: 10, prices: { USD: 85_000 } }] });
    expect((await app.inject("/public/v1/organizations/org_missing/schedule")).statusCode).toBe(404);

    const page = await buildApp({ core: new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() }), adminKey: "admin", env: "test", publicUrl: "https://api.test", stripePublishableKey: "pk_test_123" });
    // The widget on someone else's website gets the publishable key with the schedule.
    const elsewhere = (await page.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Keyed", country: "US", currency: "USD" } })).json().organization.id as string;
    expect((await page.inject(`/public/v1/organizations/${elsewhere}/schedule`)).json().organization.stripePublishableKey).toBe("pk_test_123");
    expect(body.organization.stripePublishableKey).toBeNull();
    const all = await page.inject(`/widget/v1/embed?org=${orgId}&ink=%23123456&sidebar=off&title=${encodeURIComponent('Dates "this" <year>')}`);
    expect(all.statusCode).toBe(200);
    expect(all.headers["content-type"]).toContain("text/html");
    // Nothing stops another website from framing it.
    expect(all.headers["x-frame-options"]).toBeUndefined();
    expect(all.body).toContain(`<div data-gate-schedule data-gate-api="https://api.test" data-gate-org="${orgId}" data-gate-title="Dates &quot;this&quot; &lt;year&gt;" data-gate-ink="#123456" data-gate-sidebar="off" data-gate-stripe-pk="pk_test_123"></div>`);
    expect(all.body).toContain('<script src="https://api.test/widget/v1/gate-schedule.js"></script>');
    expect(all.body).toContain("enrollclass:height");
    const one = await page.inject(`/widget/v1/embed?org=${orgId}&course=leading-safe&currency=cad`);
    expect(one.body).toContain('data-gate-course="leading-safe" data-gate-currency="CAD"');
    expect(one.body).toContain('<html lang="en">');
    expect(one.body).not.toContain("data-gate-lang");
    // In French for a French website: the page says so and the widget is told.
    const french = await page.inject(`/widget/v1/embed?org=${orgId}&lang=fr-CA`);
    expect(french.body).toContain('<html lang="fr">');
    expect(french.body).toContain('data-gate-lang="fr"');
    expect(french.body).toContain("<title>Calendrier des formations</title>");
    expect((await page.inject(`/widget/v1/embed?org=${orgId}&lang=${encodeURIComponent('fr"><script>')}`)).statusCode).toBe(400);
    // Values that could break out of the page are refused.
    expect((await page.inject(`/widget/v1/embed?org=${orgId}&accent=${encodeURIComponent('"><script>')}`)).statusCode).toBe(400);
    expect((await page.inject(`/widget/v1/embed?org=${encodeURIComponent('x" onload="y')}`)).statusCode).toBe(400);
  });

  it("localizes prices: settings, converted public prices, orders in the chosen currency", async () => {
    const fx = { name: "ecb" as const, latest: async (_b: string, q: string[]) => Object.fromEntries(q.map((c) => [c, c === "CAD" ? 1.36 : 0.92])) };
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter(), fx });
    const fxApp = await buildApp({ core, adminKey: "admin", env: "test" });
    const created = await fxApp.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } });
    const key = created.json().apiKey as string;
    const orgId = created.json().organization.id as string;
    const h = { "x-api-key": key, "content-type": "application/json" };
    const course = (await fxApp.inject({ method: "POST", url: "/v1/courses", headers: h, payload: { slug: "pmp", name: "PMP" } })).json();
    const event = (await fxApp.inject({ method: "POST", url: "/v1/events", headers: h, payload: { name: "PMP Nov", startsAt: "2099-11-12T14:00:00Z", courseId: course.id } })).json();
    const tt = (await fxApp.inject({ method: "POST", url: `/v1/events/${event.id}/ticket-types`, headers: h, payload: { name: "Seat", priceMinor: 149500, quantity: 10 } })).json();

    expect((await fxApp.inject({ url: "/v1/organizations/me", headers: h })).json().pricing).toEqual({ currencies: [], fxFallback: false, rounding: "whole", rates: {}, ratesUpdatedAt: null, ratesSource: null });
    const patched = await fxApp.inject({ method: "PATCH", url: "/v1/organizations/me/pricing", headers: h, payload: { currencies: ["CAD", "EUR"], fxFallback: true, rounding: "nine" } });
    expect([patched.statusCode, patched.json()]).toEqual([200, expect.anything()]);
    const refreshed = await fxApp.inject({ method: "POST", url: "/v1/organizations/me/pricing/refresh-rates", headers: { "x-api-key": key } });
    expect([refreshed.statusCode, refreshed.json()]).toEqual([200, expect.anything()]);
    expect(refreshed.json().pricing).toMatchObject({ rates: { CAD: 1.36, EUR: 0.92 }, ratesSource: "ecb" });

    const pub = (await fxApp.inject(`/public/v1/organizations/${orgId}/courses/pmp`)).json();
    expect(pub.organization.currencies).toEqual(["USD", "CAD", "EUR"]);
    expect(pub.cohorts[0].ticketTypes[0].prices).toEqual({ USD: 149500, CAD: 202900, EUR: 137900 });
    expect(pub.cohorts[0].ticketTypes[0].converted).toEqual(["CAD", "EUR"]);

    const order = await fxApp.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/orders`, headers: { "content-type": "application/json" }, payload: { eventId: event.id, ticketTypeId: tt.id, quantity: 1, currency: "EUR", buyerEmail: "a@b.co", attendees: [{ email: "a@b.co", name: "A" }] } });
    expect(order.statusCode).toBe(201);
    expect(order.json().order).toMatchObject({ currency: "EUR", pricing: { unitPriceMinor: 137900 } });

    const manual = await fxApp.inject({ method: "PATCH", url: "/v1/organizations/me/pricing", headers: h, payload: { rates: { CAD: 1.4 } } });
    expect(manual.json().pricing).toMatchObject({ rates: { CAD: 1.4, EUR: 0.92 }, ratesSource: "manual" });
  });

  it("stores course images: raw upload, from URL, served with long cache, rejects non-images", async () => {
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5a1d2d10000000049454e44ae426082", "hex");
    const fetchImpl = (async (url: string) => {
      if (url === "https://cdn.example.com/banner.png") return new Response(png, { headers: { "content-type": "application/octet-stream" } });
      if (url === "https://cdn.example.com/page.html") return new Response("<html>", { headers: { "content-type": "text/html" } });
      return new Response("", { status: 404 });
    }) as unknown as typeof fetch;
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", fetchImpl, publicUrl: "https://api.test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: { "x-api-key": key, "content-type": "application/json" }, payload: { slug: "rte", name: "RTE" } })).json();
    expect(course.imageUrl).toBeNull();

    const up = await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/image`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png });
    expect(up.statusCode).toBe(200);
    expect(up.json().imageUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\/[a-f0-9]{32}\.png$/);
    const servedPath = new URL(up.json().imageUrl).pathname;
    const served = await im.inject(servedPath);
    expect(served.statusCode).toBe(200);
    expect(served.headers["content-type"]).toBe("image/png");
    expect(served.headers["cache-control"]).toContain("immutable");
    expect(served.rawPayload.equals(png)).toBe(true);

    const lie = await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/image`, headers: { "x-api-key": key, "content-type": "image/jpeg" }, payload: png });
    expect(lie.statusCode).toBe(400);
    const notImage = await im.inject({ method: "POST", url: `/v1/courses/${course.id}/image/from-url`, headers: { "x-api-key": key, "content-type": "application/json" }, payload: { url: "https://cdn.example.com/page.html" } });
    expect(notImage.statusCode).toBe(400);
    const fromUrl = await im.inject({ method: "POST", url: `/v1/courses/${course.id}/image/from-url`, headers: { "x-api-key": key, "content-type": "application/json" }, payload: { url: "https://cdn.example.com/banner.png" } });
    expect(fromUrl.json().imageUrl).toBe(up.json().imageUrl);
    const removed = await im.inject({ method: "DELETE", url: `/v1/courses/${course.id}/image`, headers: { "x-api-key": key } });
    expect(removed.json().imageUrl).toBeNull();
    expect((await im.inject("/public/v1/media/../../etc/passwd")).statusCode).toBe(404);

    const pub = (await im.inject(`/public/v1/organizations/${course.organizationId}/courses/rte`)).json();
    expect(pub.course.imageUrl).toBeNull();
  });

  it("issues verified badges: Open Badges 3.0 credential, signed JWT, baked PNG, issuer DID and verification", async () => {
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5a1d2d10000000049454e44ae426082", "hex");
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test", webUrl: "https://app.test", ticketSecret: "a-test-ticket-secret-123" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "US", currency: "USD" } })).json();
    const key = created.apiKey as string;
    const orgId = created.organization.id as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "safe", name: "Leading SAFe" } })).json();
    await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/badge-image?name=SAFe%20Agilist`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png });
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-20T14:00:00Z", endsAt: "2099-11-20T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 100_000, quantity: 5 } })).json();
    // The verified badge adds its $1 to the paid seat's fee.
    const dry = (await im.inject({ method: "POST", url: "/v1/orders", headers: J, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "ada@example.com", dryRun: true } })).json();
    expect(dry.order.pricing.perTicketFeeMinor).toBe(4_900 + 80 + 100);
    const ord = (await im.inject({ method: "POST", url: "/v1/orders", headers: J, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "ada@example.com", attendees: [{ email: "ada@example.com", name: "Ada Lovelace" }] } })).json();
    await im.inject({ method: "POST", url: `/v1/dev/payments/${ord.order.paymentRef}/succeed`, headers: { "x-api-key": key } });
    const issued = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/certificates`, headers: J, payload: {} })).json().issued;
    const code = issued[0].verifyCode as string;

    const cert = (await im.inject(`/public/v1/certificates/${code}`)).json();
    expect(cert.verifiedBadge).toMatchObject({ name: "SAFe Agilist", credentialUrl: `https://api.test/public/v1/credentials/${code}`, jwtUrl: `https://api.test/public/v1/credentials/${code}/jwt`, pngUrl: `https://api.test/public/v1/credentials/${code}/badge.png` });

    const credential = await im.inject(`/public/v1/credentials/${code}`);
    expect(credential.headers["content-type"]).toContain("application/vc+ld+json");
    expect(credential.json()).toMatchObject({ type: ["VerifiableCredential", "OpenBadgeCredential"], issuer: { id: `did:web:api.test:issuers:${orgId}`, name: "Agile Agilist" }, credentialSubject: { achievement: { name: "SAFe Agilist" } } });
    const did = (await im.inject(`/issuers/${orgId}/did.json`)).json();
    expect(did.id).toBe(`did:web:api.test:issuers:${orgId}`);
    expect((await im.inject("/issuers/org_nope/did.json")).statusCode).toBe(404);
    expect((await im.inject(`/public/v1/achievements/${course.id}`)).json()).toMatchObject({ type: ["Achievement"], name: "SAFe Agilist" });

    const jwt = (await im.inject(`/public/v1/credentials/${code}/jwt`)).body;
    expect(JSON.parse(Buffer.from(jwt.split(".")[0]!, "base64url").toString())).toMatchObject({ alg: "EdDSA", kid: did.assertionMethod[0] });
    const ok = (await im.inject({ method: "POST", url: "/public/v1/credentials/verify", payload: { jwt } })).json();
    expect(ok).toMatchObject({ valid: true, issuer: "Agile Agilist", achievement: "SAFe Agilist", learner: "Ada Lovelace", certificateUrl: `https://app.test/cert/${code}` });
    const [h, , sig] = jwt.split(".");
    const forged = Buffer.from(JSON.stringify({ ...credential.json(), name: "Expert" })).toString("base64url");
    expect((await im.inject({ method: "POST", url: "/public/v1/credentials/verify", payload: { jwt: `${h}.${forged}.${sig}` } })).json().valid).toBe(false);

    const baked = await im.inject(`/public/v1/credentials/${code}/badge.png`);
    expect(baked.headers["content-type"]).toBe("image/png");
    expect((await im.inject({ method: "POST", url: "/public/v1/credentials/verify", payload: { png: baked.rawPayload.toString("base64") } })).json()).toMatchObject({ valid: true, learner: "Ada Lovelace" });
    expect((await im.inject({ method: "POST", url: "/public/v1/credentials/verify", payload: { png: png.toString("base64") } })).json()).toMatchObject({ valid: false, reason: "this image has no baked credential" });

    // Issued badges never change: editing the course afterwards leaves this credential valid.
    await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { badge: { platform: "credly", name: "SAFe", url: "https://www.credly.com/org/x/badge/safe" } } });
    expect((await im.inject({ method: "POST", url: "/public/v1/credentials/verify", payload: { jwt } })).json().valid).toBe(true);
    expect((await im.inject(`/public/v1/achievements/${course.id}`)).statusCode).toBe(404);
    expect((await im.inject("/public/v1/credentials/not-a-code")).statusCode).toBe(404);
  });

  it("class-finder referral fee, flexible tickets and the early-release quote over the API", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json();
    const J = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const orgId = created.organization.id as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "safe", name: "SAFe" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-20T14:00:00Z", endsAt: "2099-11-20T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 100_000, quantity: 5 } })).json();
    const order = (body: object) => im.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/orders`, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "l@x.co", dryRun: true, ...body } });

    expect((await order({ source: "marketplace" })).json().order.pricing).toMatchObject({ referralFeeMinor: 5_000, totalMinor: 100_000 });
    expect((await order({ flexible: true })).statusCode).toBe(400);
    const patched = (await im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: J, payload: { flexibleTickets: true, marketplaceListing: false } })).json();
    expect(patched).toMatchObject({ flexibleTickets: true, marketplaceListing: false });
    expect((await order({ flexible: true })).json().order.pricing).toMatchObject({ flexibleMinor: 8_000, totalMinor: 108_000 });
    expect((await order({ source: "marketplace" })).json().order.pricing.referralFeeMinor).toBeUndefined();
    expect((await im.inject(`/public/v1/organizations/${orgId}/courses/safe`)).json().organization.flexibleTickets).toBe(true);
    expect((await im.inject("/public/v1/catalog")).json().items[0]).toMatchObject({ slug: "safe", listed: false });

    const quote = (await im.inject({ url: `/v1/events/${ev.id}/release-early`, headers: J })).json();
    expect(quote).toMatchObject({ eligible: false, heldMinor: 0, currency: "USD" });
    expect((await im.inject({ method: "POST", url: `/v1/events/${ev.id}/release-early`, headers: J, payload: {} })).statusCode).toBe(409);
  });

  it("invoices: signed pay link, public invoice page data, card payment to paid; forged links fail", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test", webUrl: "https://app.test", ticketSecret: "invoice-test-secret-123" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "CA", currency: "CAD" } })).json();
    const key = created.apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "safe", name: "Leading SAFe" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-20T14:00:00Z", endsAt: "2099-11-20T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 100_000, quantity: 5 } })).json();
    const acct = (await im.inject({ method: "POST", url: "/v1/corporate-accounts", headers: J, payload: { name: "Big Bank", billingEmail: "ap@bigbank.ca", address: { country: "CA", region: "ON" } } })).json();
    const { invoice } = (await im.inject({ method: "POST", url: "/v1/invoice-orders", headers: J, payload: { corporateAccountId: acct.id, ticketTypeId: tt.id, quantity: 2 } })).json();

    const { url } = (await im.inject({ url: `/v1/invoices/${invoice.id}/pay-link`, headers: J })).json();
    expect(url).toMatch(/^https:\/\/app\.test\/pay\/invoice\//);
    const token = decodeURIComponent(url.split("/pay/invoice/")[1]);
    const view = (await im.inject(`/public/v1/invoices/${encodeURIComponent(token)}`)).json();
    expect(view).toMatchObject({ number: invoice.number, status: "issued", organization: "AA", account: "Big Bank", cohort: "Nov", course: "Leading SAFe", seats: 2, totalMinor: invoice.totalMinor });
    expect((await im.inject(`/public/v1/invoices/${encodeURIComponent(`${invoice.id}.forged`)}`)).statusCode).toBe(404);

    const pay = (await im.inject({ method: "POST", url: `/public/v1/invoices/${encodeURIComponent(token)}/card-payment`, payload: {} })).json();
    expect(pay.clientSecret).toBeTruthy();
    await im.inject({ method: "POST", url: `/v1/dev/payments/${pay.paymentRef}/succeed`, headers: { "x-api-key": key } });
    expect((await im.inject(`/public/v1/invoices/${encodeURIComponent(token)}`)).json().status).toBe("paid");
  });

  it("schedule builder, company logo, and logo plus badge in the class finder", async () => {
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5a1d2d10000000049454e44ae426082", "hex");
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "safe", name: "Leading SAFe" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "First", timezone: "America/New_York", sessions: [{ startsAt: "2099-01-05T14:00:00Z", endsAt: "2099-01-05T22:00:00Z" }] } })).json();
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 100_000, quantity: 10 } });
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/publish`, headers: J, payload: {} });

    const rule = { repeat: "weekly", everyWeeks: 2 };
    const preview = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/schedule`, headers: J, payload: { rule, from: "2099-01-05", count: 3, skip: ["2099-01-19"], dryRun: true } })).json();
    expect(preview.plan.map((p: { startDate: string; conflict: boolean }) => [p.startDate, p.conflict])).toEqual([["2099-01-05", true], ["2099-02-02", false], ["2099-02-16", false]]);
    expect(preview.created).toEqual([]);
    const built = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/schedule`, headers: J, payload: { rule, from: "2099-01-05", count: 3, skip: ["2099-01-19"], publish: true } })).json();
    expect(built.created.map((e: { status: string; startsAt: string }) => [e.status, e.startsAt])).toEqual([["live", "2099-02-02T14:00:00.000Z"], ["live", "2099-02-16T14:00:00.000Z"]]);
    expect((await im.inject({ method: "POST", url: `/v1/events/${ev.id}/schedule`, headers: J, payload: { rule: { repeat: "weekly", everyWeeks: 9 }, count: 2 } })).statusCode).toBe(400);

    const logo = (await im.inject({ method: "PUT", url: "/v1/organizations/me/logo", headers: { "x-api-key": key, "content-type": "image/png" }, payload: png })).json();
    expect(logo.logoUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\//);
    await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/badge-image?name=SAFe%20Agilist`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png });
    const [item] = (await im.inject("/public/v1/catalog")).json().items;
    expect(item).toMatchObject({ logoUrl: logo.logoUrl, classes: 3, digitalBadge: { name: "SAFe Agilist", platform: "own" } });
    expect(item.digitalBadge.imageUrl).toMatch(/\/media\//);
    // Per-date facts for Find a class: no meeting links or fees ride along.
    expect(item.dates).toHaveLength(3);
    expect(item.dates[1]).toMatchObject({ startsAt: "2099-02-02T14:00:00.000Z", timezone: expect.any(String), format: expect.any(String), capacity: expect.any(Number), seatsLeft: expect.any(Number), days: expect.any(Number) });
    expect(Object.keys(item.dates[0]).sort()).toEqual(["capacity", "dayEndsAt", "dayStartsAt", "days", "endsAt", "format", "priceMinor", "seatsLeft", "slug", "startsAt", "timezone"]);
    expect(item).toMatchObject({ heldUntilDelivery: true, included: [] });
    expect((await im.inject(`/public/v1/organizations/${logo.id}/courses/safe`)).json().organization.logoUrl).toBe(logo.logoUrl);
    expect((await im.inject({ method: "DELETE", url: "/v1/organizations/me/logo", headers: { "x-api-key": key } })).json().logoUrl).toBeNull();
    const cover = (await im.inject({ method: "PUT", url: "/v1/organizations/me/cover", headers: { "x-api-key": key, "content-type": "image/png" }, payload: png })).json();
    expect(cover.profile.coverUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\//);
    const teacher = (await im.inject({ method: "POST", url: "/v1/parties", headers: { "x-api-key": key, "content-type": "application/json" }, payload: { name: "Mark", kind: "instructor" } })).json();
    const photo = (await im.inject({ method: "PUT", url: `/v1/parties/${teacher.id}/photo`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png })).json();
    expect(photo.photoUrl).toMatch(/\/public\/v1\/media\//);
  });

  it("moves badge earners from Credly and issues badges outside classes", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "CA", currency: "CAD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "innovation", name: "Innovation Framework" } })).json();
    await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { badge: { platform: "own", name: "Innovation Framework Practitioner", imageUrl: "https://x.test/b.png" } } });
    const csv = "Recipient First Name,Recipient Last Name,Recipient Email,Issued At\nAda,Lovelace,ada@example.com,2024-03-05 14:02:11 UTC\nBad,Row,nope,2024-01-01";
    const preview = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/badge/import`, headers: J, payload: { csv, platform: "credly", dryRun: true } })).json();
    expect(preview).toMatchObject({ imported: 1, skipped: [{ line: 3 }], preview: [{ name: "Ada Lovelace", issuedAt: "2024-03-05T14:02:11.000Z" }] });
    expect((await im.inject({ method: "POST", url: `/v1/courses/${course.id}/badge/import`, headers: J, payload: { csv, platform: "credly" } })).json().imported).toBe(1);
    expect((await im.inject({ method: "POST", url: `/v1/courses/${course.id}/badge/issue`, headers: J, payload: { recipients: [{ name: "Linus", email: "linus@example.com" }] } })).json()).toEqual({ issued: 1, already: [] });
    const awards = (await im.inject({ url: `/v1/courses/${course.id}/badge/awards`, headers: J })).json().items;
    expect(awards.map((a: { recipientEmail: string; source: string }) => [a.recipientEmail, a.source])).toEqual([["ada@example.com", "import"], ["linus@example.com", "direct"]]);
    expect((await im.inject({ url: "/v1/badges/usage", headers: J })).json()).toMatchObject({ billable: 1, imported: 1 });
    expect((await im.inject({ url: "/v1/badges", headers: J })).json().items[0]).toMatchObject({ imported: 1, direct: 1 });
    const code = awards[0].verifyCode;
    const pub = (await im.inject(`/public/v1/certificates/${code}`)).json();
    expect(pub).toMatchObject({ valid: true, attendeeName: "Ada Lovelace", organization: "Agile Agilist", issuedAt: "2024-03-05T14:02:11.000Z", verifiedBadge: { name: "Innovation Framework Practitioner" } });
    const cred = await im.inject(`/public/v1/credentials/${code}`);
    expect(cred.statusCode).toBe(200);
    expect(cred.json()).toMatchObject({ type: ["VerifiableCredential", "OpenBadgeCredential"], validFrom: "2024-03-05T14:02:11.000Z" });
  });

  it("never shows Stripe key fragments when Stripe refuses the platform key", async () => {
    const payments = new FakePaymentsAdapter();
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments });
    const im = await buildApp({ core, adminKey: "admin", env: "test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    await im.inject({ method: "POST", url: "/v1/organizations/me/payments/connect", headers: { "x-api-key": key, "content-type": "application/json" }, payload: {} });
    payments.getAccountStatus = async () => {
      throw Object.assign(new Error("The provided key 'rk_live_*****************dHDDoV' does not have access to account 'acct_1' (or that account does not exist). Application access may have been revoked."), { type: "StripePermissionError", statusCode: 403 });
    };
    const res = await im.inject({ url: "/v1/organizations/me/payments", headers: { "x-api-key": key } });
    expect(res.statusCode).toBe(502);
    expect(res.json().error.code).toBe("PAYMENTS_UNAVAILABLE");
    expect(res.body).not.toMatch(/rk_live|dHDDoV/);
    expect(redactKeys("bad key sk_test_abc123XYZ and rk_live_****dHDDoV")).toBe("bad key [key] and [key]");
  });

  it("an organizer's sale lowers every price and shows on the public pages", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "lpm", name: "LPM" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "LPM", startsAt: "2099-03-02T14:00:00Z" } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 169_500, quantity: 20 } })).json();
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/publish`, headers: J, payload: {} });
    expect((await im.inject({ method: "PUT", url: "/v1/organizations/me/sale", headers: J, payload: { label: "Black Friday", steps: [{ until: "2099-01-01T00:00:00Z", percentOff: 70 }] } })).statusCode).toBe(400);
    const set = (await im.inject({ method: "PUT", url: "/v1/organizations/me/sale", headers: J, payload: { label: "Black Friday", steps: [{ until: "2098-12-01T00:00:00Z", percentOff: 15 }, { until: "2099-01-01T00:00:00Z", percentOff: 10 }] } })).json();
    expect(set.sale).toMatchObject({ label: "Black Friday", steps: [{ percentOff: 15 }, { percentOff: 10 }] });
    const pub = (await im.inject(`/public/v1/organizations/${set.id}/courses/lpm`)).json();
    expect(pub.organization.sale).toMatchObject({ label: "Black Friday", percentOff: 15, next: { percentOff: 10 } });
    expect(pub.cohorts[0].ticketTypes[0]).toMatchObject({ prices: { USD: 144_000 }, regularPrices: { USD: 169_500 } });
    expect((await im.inject("/public/v1/sales")).json().items).toEqual([expect.objectContaining({ organizationName: "AA", percentOff: 15 })]);
    expect((await im.inject("/public/v1/catalog")).json().items[0]).toMatchObject({ priceMinor: 144_000, sale: { label: "Black Friday", percentOff: 15 } });
    const order = (await im.inject({ method: "POST", url: `/public/v1/organizations/${set.id}/orders`, headers: { "content-type": "application/json" }, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "a@b.co", dryRun: true } })).json();
    expect(order.order.pricing.unitPriceMinor).toBe(144_000);
    expect((await im.inject({ method: "DELETE", url: "/v1/organizations/me/sale", headers: { "x-api-key": key } })).json().sale).toBeNull();
    expect((await im.inject("/public/v1/sales")).json().items).toEqual([]);
  });

  it("categories and paid promotions in the class finder", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "pmp", name: "PMP Exam Prep" } })).json();
    expect(course.category).toBeNull();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-20T14:00:00Z", endsAt: "2099-11-20T22:00:00Z" }] } })).json();
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 100_000, quantity: 5 } });
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/publish`, headers: J, payload: {} });
    let catalog = (await im.inject("/public/v1/catalog")).json();
    expect(catalog.categories.map((c: { id: string }) => c.id)).toContain("project-management");
    expect(catalog.items[0]).toMatchObject({ slug: "pmp", category: "project-management", promoted: null });
    expect((await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { category: "leadership" } })).json().category).toBe("leadership");
    expect((await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { category: "cooking" } })).statusCode).toBe(400);

    const list = (await im.inject({ url: "/v1/promotions", headers: J })).json();
    expect(list).toMatchObject({ items: [], prices: { currency: "USD", weeks: [1, 2, 4], top: [7_900, 15_800, 23_700] } });
    expect((await im.inject({ method: "POST", url: "/v1/promotions", headers: J, payload: { courseId: course.id, placement: "top", weeks: 3 } })).statusCode).toBe(400);
    const created = await im.inject({ method: "POST", url: "/v1/promotions", headers: J, payload: { courseId: course.id, placement: "top", weeks: 1 } });
    expect(created.statusCode).toBe(201);
    const { promotion, clientSecret } = created.json();
    expect(clientSecret).toBeTruthy();
    expect(promotion).toMatchObject({ status: "pending_payment", amountMinor: 7_900 });
    const ref = (await core.listPromotions((await core.authenticate(key)).id))[0]!.paymentRef!;
    await im.inject({ method: "POST", url: `/v1/dev/payments/${ref}/succeed`, headers: { "x-api-key": key } });
    catalog = (await im.inject("/public/v1/catalog")).json();
    expect(catalog.items[0]).toMatchObject({ category: "leadership", promoted: "top" });
    expect((await im.inject({ url: "/v1/promotions", headers: J })).json().items[0].status).toBe("active");
    expect((await im.inject("/public/v1/fees")).json().currencies.USD.promotion).toEqual({ categoryWeekMinor: 2_900, topWeekMinor: 7_900 });
  });

  it("moves badges from Credly to EnrollClass verified badges and awards them to past learners", async () => {
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5a1d2d10000000049454e44ae426082", "hex");
    const fetchImpl = (async (url: string) => (url.startsWith("https://images.credly.com/") ? new Response(png, { headers: { "content-type": "image/png" } }) : new Response("", { status: 404 }))) as unknown as typeof fetch;
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", fetchImpl, publicUrl: "https://api.test", webUrl: "https://app.test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };
    const mk = async (slug: string, badge: object | null) => {
      const c = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug, name: slug.toUpperCase() } })).json();
      if (badge) await im.inject({ method: "PATCH", url: `/v1/courses/${c.id}`, headers: J, payload: { badge } });
      return c.id as string;
    };
    const safe = await mk("safe", { platform: "credly", name: "SAFe Agilist", url: "https://www.credly.com/org/aa/badge/safe", imageUrl: "https://images.credly.com/safe.png" });
    const pmp = await mk("pmp", { platform: "accredible", name: "PMP Prep", url: "https://www.credential.net/pmp" });
    await mk("none", null);

    // A learner certified while the course still used Credly.
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${safe}/cohorts`, headers: J, payload: { name: "Oct", sessions: [{ startsAt: "2099-10-01T14:00:00Z", endsAt: "2099-10-01T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Free", priceMinor: 0, quantity: 5 } })).json();
    await im.inject({ method: "POST", url: "/v1/orders", headers: J, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "ada@x.co" } });
    const [old] = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/certificates`, headers: J, payload: {} })).json().issued;
    expect((await im.inject(`/public/v1/certificates/${old.verifyCode}`)).json().verifiedBadge).toBeNull();
    expect((await im.inject({ method: "POST", url: `/v1/courses/${safe}/badge/award`, headers: J, payload: {} })).statusCode).toBe(409);

    let overview = (await im.inject({ url: "/v1/badges", headers: J })).json().items;
    expect(overview.find((b: { course: { id: string } }) => b.course.id === safe)).toMatchObject({ verified: false, issued: 0, awaiting: 1 });

    const all = (await im.inject({ method: "POST", url: "/v1/badges/migrate", headers: J, payload: {} })).json().results;
    expect(all).toEqual(expect.arrayContaining([{ courseId: safe, status: "moved" }, { courseId: pmp, status: "no_image", reason: expect.any(String) }]));
    expect(all).toHaveLength(2);
    const moved = (await im.inject({ url: `/v1/courses/${safe}`, headers: J })).json().badge;
    expect(moved).toMatchObject({ platform: "own", name: "SAFe Agilist" });
    expect(moved.imageUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\//);
    expect((await im.inject({ method: "POST", url: `/v1/courses/${safe}/badge/migrate`, headers: J, payload: {} })).json().result.status).toBe("already");

    expect((await im.inject({ method: "POST", url: `/v1/courses/${safe}/badge/award`, headers: J, payload: { notify: false } })).json()).toEqual({ awarded: 1 });
    expect((await im.inject({ method: "POST", url: `/v1/courses/${safe}/badge/award`, headers: J, payload: { notify: false } })).json()).toEqual({ awarded: 0 });
    expect((await im.inject(`/public/v1/certificates/${old.verifyCode}`)).json().verifiedBadge).toMatchObject({ name: "SAFe Agilist" });
    expect((await im.inject(`/public/v1/credentials/${old.verifyCode}`)).statusCode).toBe(200);
    overview = (await im.inject({ url: "/v1/badges", headers: J })).json().items;
    expect(overview.find((b: { course: { id: string } }) => b.course.id === safe)).toMatchObject({ verified: true, issued: 1, awaiting: 0 });
  });

  it("uploads the organizer's own badge image, and imports badges, instructors, minimum, meeting link and drafts", async () => {
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f0005000201a5a1d2d10000000049454e44ae426082", "hex");
    const fetchImpl = (async (url: string) => (url === "https://cdn.example.com/agile-badge.png" ? new Response(png, { headers: { "content-type": "image/png" } }) : new Response("", { status: 404 }))) as unknown as typeof fetch;
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", fetchImpl, publicUrl: "https://api.test" });
    const key = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json().apiKey as string;
    const J = { "x-api-key": key, "content-type": "application/json" };

    // No Credly? Upload your own badge image: it becomes the course's own badge.
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "rte", name: "RTE" } })).json();
    const own = await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/badge-image?name=${encodeURIComponent("RTE Practitioner")}`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png });
    expect(own.statusCode).toBe(200);
    expect(own.json().badge).toMatchObject({ platform: "own", name: "RTE Practitioner" });
    expect(own.json().badge.imageUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\//);
    expect(own.json().badge.url).toBeUndefined();
    // With a Credly badge, the upload only replaces its image.
    await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { badge: { platform: "credly", name: "RTE", url: "https://www.credly.com/org/aa/badge/rte" } } });
    const img = (await im.inject({ method: "PUT", url: `/v1/courses/${course.id}/badge-image`, headers: { "x-api-key": key, "content-type": "image/png" }, payload: png })).json();
    expect(img.badge).toMatchObject({ platform: "credly", url: "https://www.credly.com/org/aa/badge/rte" });
    expect((await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { badge: { platform: "own", name: "No image" } } })).statusCode).toBe(400);

    const csv = [
      "Event Name,Course,Start Date,Price,Capacity,Minimum,Trainer,Zoom Link,Credly Badge,Badge Image,Certification Body,Status",
      '"PMP Prep - Dec 2099",PMP Prep,2099-12-01 09:00,1495,20,6,"Jane Doe; Ali Khan",https://zoom.us/j/1,https://www.credly.com/org/acme/badge/pmp,,PMI,active',
      '"Agile Taster - Dec 2099",Agile Taster,2099-12-03 13:00,0,40,,Ali Khan,,,https://cdn.example.com/agile-badge.png,,draft',
    ].join("\n");
    const applied = (await im.inject({ method: "POST", url: "/v1/imports/csv", headers: J, payload: { csv, dryRun: false, timezone: "America/Toronto" } })).json();
    expect(applied.results).toEqual([
      expect.objectContaining({ status: "created", badge: "set", instructors: 2, instructorsCreated: ["Jane Doe", "Ali Khan"] }),
      expect.objectContaining({ status: "created", badge: "set", instructors: 1, draft: true }),
    ]);
    expect(applied.results[1].instructorsCreated).toBeUndefined(); // Ali Khan reused
    const pmp = (await im.inject({ url: `/v1/courses/${applied.results[0].courseId}`, headers: J })).json();
    expect(pmp).toMatchObject({ certificationBody: "PMI", badge: { platform: "credly", url: "https://www.credly.com/org/acme/badge/pmp" } });
    const agile = (await im.inject({ url: `/v1/courses/${applied.results[1].courseId}`, headers: J })).json();
    expect(agile.badge).toMatchObject({ platform: "own", name: "Agile Taster" });
    expect(agile.badge.imageUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\//);
    const pmpEvent = (await im.inject({ url: `/v1/events/${applied.results[0].eventId}`, headers: J })).json();
    expect(pmpEvent).toMatchObject({ minEnrollment: 6, status: "live", meeting: { provider: "manual", joinUrl: "https://zoom.us/j/1" } });
    expect(pmpEvent.instructorIds).toHaveLength(2);
    expect((await im.inject({ url: `/v1/events/${applied.results[1].eventId}`, headers: J })).json().status).toBe("draft");
  });

  it("copies the Eventbrite event image into the course when importing", async () => {
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 1)]);
    const fetchImpl = (async (url: string) => {
      if (url.startsWith("https://img.evbuc.com/")) return new Response(jpg, { headers: { "content-type": "image/jpeg" } });
      if (url.endsWith("/users/me/organizations/")) return new Response(JSON.stringify({ organizations: [{ id: "eb1", name: "AA" }] }));
      expect(url).toContain("expand=ticket_classes%2Clogo");
      return new Response(JSON.stringify({ events: [
        { id: "e1", name: { text: "RTE - Dec 2099" }, logo: { url: "https://img.evbuc.com/small.jpg", original: { url: "https://img.evbuc.com/orig.jpg" } }, start: { timezone: "UTC", utc: "2099-12-03T14:00:00Z" }, end: null, currency: "USD", status: "live", ticket_classes: [{ id: "t", name: "Seat", cost: { currency: "USD", value: 90000 }, quantity_total: 20 }] },
        { id: "e2", name: { text: "RTE - Jan 2100" }, logo: { url: "https://img.evbuc.com/other.jpg" }, start: { timezone: "UTC", utc: "2100-01-03T14:00:00Z" }, end: null, currency: "USD", status: "live", ticket_classes: [{ id: "t", name: "Seat", cost: { currency: "USD", value: 90000 }, quantity_total: 20 }] },
      ], pagination: { has_more_items: false } }));
    }) as unknown as typeof fetch;
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", fetchImpl, publicUrl: "https://api.test" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json();
    const h = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const res = await im.inject({ method: "POST", url: "/v1/imports/eventbrite", headers: h, payload: { token: "good-token-123", dryRun: false } });
    expect(res.statusCode).toBe(200);
    expect(res.json().plan.items[0].course.imageUrl).toBe("https://img.evbuc.com/orig.jpg");
    expect(res.json().results.map((r: { image: string }) => r.image)).toEqual(["copied", "kept"]);
    const course = (await im.inject({ url: `/v1/courses/${res.json().results[0].courseId}`, headers: h })).json();
    expect(course.imageUrl).toMatch(/^https:\/\/api\.test\/public\/v1\/media\/[a-f0-9]{32}\.jpg$/);
    const served = await im.inject(new URL(course.imageUrl).pathname);
    expect(served.rawPayload.equals(jpg)).toBe(true);
  });
});

describe("turnstile", () => {
  it("checkout: EnrollClass's own pages need a token, organizers' websites do not, 'always' means everyone", async () => {
    const seen: (string | undefined)[] = [];
    const turnstile = { orders: "own-pages" as "own-pages" | "always", verify: async (t: string | undefined) => { seen.push(t); return t === "good"; } };
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.enrollclass.test", webUrl: "https://app.enrollclass.test", turnstile });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json();
    const J = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const orgId = created.organization.id as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "safe", name: "SAFe" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-20T14:00:00Z", endsAt: "2099-11-20T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 0, quantity: 50 } })).json();
    let n = 0;
    const order = (headers: Record<string, string>, body: object = {}) => {
      const email = `learner${++n}@example.com`;
      return im.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/orders`, headers: { ...headers, "content-type": "application/json" }, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: email, attendees: [{ email }], ...body } });
    };
    const own = { origin: "https://app.enrollclass.test" };
    const bare = { referer: "https://enrollclass.test/classes" };
    const theirs = { origin: "https://training.example.com" };

    // Price previews never need a token, not even from our own pages.
    expect([200, 201]).toContain((await order(own, { dryRun: true })).statusCode);
    const refused = await order(own);
    expect(refused.statusCode).toBe(400);
    expect(JSON.stringify(refused.json())).toContain("confirm you're not a robot");
    expect((await order(bare)).statusCode).toBe(400);
    expect((await order(own, { turnstileToken: "forged" })).statusCode).toBe(400);
    expect((await order(own, { turnstileToken: "good" })).statusCode).toBe(201);
    // The widget on an organizer's website: no token needed, but one that is sent is still checked.
    expect((await order(theirs)).statusCode).toBe(201);
    expect((await order(theirs, { turnstileToken: "forged" })).statusCode).toBe(400);
    expect((await order({})).statusCode).toBe(201);
    turnstile.orders = "always";
    expect((await order(theirs)).statusCode).toBe(400);
    expect((await order({})).statusCode).toBe(400);
    expect((await order(theirs, { turnstileToken: "good" })).statusCode).toBe(201);
    expect(seen).toEqual([undefined, undefined, "forged", "good", "forged", undefined, undefined, "good"]);
  });
});

describe("event overview", () => {
  it("Preview page opens the date's EnrollClass page, not the organizer's website", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", webUrl: "https://app.enrollclass.test", publicPageUrl: (_o, slug) => `https://agile-agilist.test/training/${slug}/` });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json();
    const J = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const orgId = created.organization.id as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "leading-safe", name: "Leading SAFe" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Dec", sessions: [{ startsAt: "2099-12-01T14:00:00Z", endsAt: "2099-12-01T22:00:00Z" }] } })).json();
    const base = `https://app.enrollclass.test/c/${orgId}/leading-safe`;
    // On sale: that date's own page.
    expect((await im.inject({ url: `/v1/events/${ev.id}/overview`, headers: J })).json().publicUrl).toBe(`${base}/2099-12-01`);
    // Cancelled, so no longer listed: the course page.
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/cancel`, headers: J, payload: { reason: "test" } });
    expect((await im.inject({ url: `/v1/events/${ev.id}/overview`, headers: J })).json().publicUrl).toBe(base);
  });
});

describe("public event data", () => {
  it("class pages, tickets and seat pages never carry meeting links, instructor fees or revenue splits", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test", webUrl: "https://app.test", ticketSecret: "public-event-test-secret" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "AA", country: "US", currency: "USD" } })).json();
    const J = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const orgId = created.organization.id as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "rte", name: "RTE" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", sessions: [{ startsAt: "2099-11-16T14:00:00Z", endsAt: "2099-11-16T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 0, quantity: 5 } })).json();
    const meeting = await im.inject({ method: "POST", url: `/v1/events/${ev.id}/meeting`, headers: J, payload: { provider: "manual", joinUrl: "https://zoom.example/j/1?pwd=JOINSECRET", hostUrl: "https://zoom.example/s/1?zak=HOSTSECRET", passcode: "PASS999" } });
    expect(meeting.statusCode).toBe(200);
    const secret = /JOINSECRET|HOSTSECRET|PASS999|instructorFees|splitRules|"meeting"/;

    const page = await im.inject(`/public/v1/organizations/${orgId}/courses/rte`);
    expect(page.statusCode).toBe(200);
    expect(page.body).not.toMatch(secret);

    const order = (await im.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/orders`, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "ada@example.com", attendees: [{ email: "ada@example.com", name: "Ada" }] } })).json();
    const seats = (await im.inject({ url: `/v1/seats?orderId=${order.order.id}`, headers: J })).json();
    const seat = (seats.items ?? seats.seats ?? seats)[0];
    const seatView = await im.inject(`/public/v1/seats/${seat.id}?email=ada@example.com`);
    expect(seatView.statusCode).toBe(200);
    expect(seatView.body).not.toMatch(secret);
    const token = decodeURIComponent(String(seatView.json().ticketUrl).split("/my/ticket/")[1]);
    const ticket = await im.inject(`/public/v1/tickets/${encodeURIComponent(token)}`);
    expect(ticket.statusCode).toBe(200);
    expect(ticket.body).not.toMatch(secret);
  });
});

describe("class page and checkout", () => {
  async function org(now = () => new Date("2099-01-01T12:00:00Z")) {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter(), clock: { now } });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test", webUrl: "https://app.test", ticketSecret: "class-page-test-secret" });
    const created = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "CA", currency: "USD" } })).json();
    const J = { "x-api-key": created.apiKey as string, "content-type": "application/json" };
    const orgId = created.organization.id as string;
    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: J, payload: { slug: "rte", name: "AI-Empowered SAFe RTE" } })).json();
    const instructor = (await im.inject({ method: "POST", url: "/v1/parties", headers: J, payload: { name: "Mark Saymen", kind: "instructor" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: J, payload: { name: "Nov", instructorIds: [instructor.id], sessions: [{ startsAt: "2099-01-20T14:00:00Z", endsAt: "2099-01-20T22:00:00Z" }, { startsAt: "2099-01-21T14:00:00Z", endsAt: "2099-01-21T22:00:00Z" }] } })).json();
    const tt = (await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: J, payload: { name: "Seat", priceMinor: 220_000, quantity: 24 } })).json();
    return { core, im, J, orgId, course, instructor, ev, tt };
  }

  it("organizers set page sections, content, instructor profile and accent; the public page gets them", async () => {
    const { im, J, orgId, course, instructor } = await org();
    let page = (await im.inject(`/public/v1/organizations/${orgId}/courses/rte`)).json();
    expect(page.sections).toEqual({ banner: false, logo: false, badge: false, video: false, agenda: false, included: false, instructor: true, seats: true });
    expect(page.related).toEqual([]);
    expect(page.cohorts[0].instructors).toEqual([{ id: instructor.id, name: "Mark Saymen", title: null, bio: null, photoUrl: null }]);
    expect(page.cohorts[0].invoiceAvailable).toBe(true);

    expect((await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { page: { videoUrl: "https://example.com/video" } } })).statusCode).toBe(400);
    const saved = await im.inject({ method: "PATCH", url: `/v1/courses/${course.id}`, headers: J, payload: { page: {
      tagline: "  Three live days with a working RTE.  ", videoUrl: "https://youtu.be/dQw4w9WgXcQ",
      agenda: [["Introducing the RTE role", ""], ["PI Planning"], []], included: [{ title: "Certificate PDF", note: "When the class is delivered" }, { title: " " }],
      modules: { instructor: false },
    } } });
    expect(saved.statusCode).toBe(200);
    expect(saved.json().page).toEqual({ tagline: "Three live days with a working RTE.", videoUrl: "https://youtu.be/dQw4w9WgXcQ", agenda: [["Introducing the RTE role"], ["PI Planning"]], included: [{ title: "Certificate PDF", note: "When the class is delivered" }], modules: { instructor: false } });
    await im.inject({ method: "PATCH", url: `/v1/parties/${instructor.id}`, headers: J, payload: { title: "AI-Native SPCT · Founder", bio: "Trained 3,000+ professionals.", photoUrl: "https://cdn.example/mark.jpg" } });
    expect((await im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: J, payload: { accentColor: "blue" } })).statusCode).toBe(400);
    await im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: J, payload: { accentColor: "#2f45e8" } });

    page = (await im.inject(`/public/v1/organizations/${orgId}/courses/rte`)).json();
    expect(page.sections).toMatchObject({ video: true, agenda: true, included: true, instructor: false });
    expect(page.organization.accentColor).toBe("#2F45E8");
    expect(page.cohorts[0].instructors[0]).toMatchObject({ title: "AI-Native SPCT · Founder", photoUrl: "https://cdn.example/mark.jpg" });
  });

  it("browsers may send the learner's checklist from another origin (PATCH passes the CORS preflight)", async () => {
    const { im } = await org();
    const pre = await im.inject({ method: "OPTIONS", url: "/public/v1/seats/seat_x/ready", headers: { origin: "https://app.enrollclass.com", "access-control-request-method": "PATCH", "access-control-request-headers": "content-type" } });
    expect(pre.statusCode).toBe(204);
    expect(String(pre.headers["access-control-allow-methods"])).toContain("PATCH");
  });

  it("checkout keeps the learner's job title, time zone and ready checks; the learner updates them later", async () => {
    const { im, J, orgId, tt } = await org();
    const placed = (await im.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/orders`, payload: { ticketTypeId: tt.id, quantity: 2, buyerEmail: "priya@acme.test", attendees: [
      { email: "priya@acme.test", name: "Priya Raman", jobTitle: "Scrum Master", timeZone: "America/Toronto", readyChecks: { camera: true, connection: false } },
      { email: "sam@acme.test", name: "Sam Lee", timeZone: "Not/AZone" },
    ] } })).json();
    await im.inject({ method: "POST", url: `/v1/dev/payments/${placed.order.paymentRef}/succeed`, headers: { "x-api-key": J["x-api-key"] } });
    const summary = await im.inject(`/public/v1/orders/${placed.order.id}/summary?buyerEmail=priya@acme.test`);
    expect(summary.statusCode).toBe(200);
    const body = summary.json();
    expect(body.order).toMatchObject({ status: "paid", quantity: 2, totalMinor: placed.order.pricing.totalMinor });
    expect(body.instructors).toEqual(["Mark Saymen"]);
    expect(body.capacity).toBe(24);
    const priya = body.seats.find((s: { attendee: { email: string } }) => s.attendee.email === "priya@acme.test");
    expect(priya.attendee).toMatchObject({ jobTitle: "Scrum Master", timeZone: "America/Toronto", readyChecks: { camera: true, connection: false } });
    expect(body.seats.find((s: { attendee: { email: string } }) => s.attendee.email === "sam@acme.test").attendee.timeZone).toBeUndefined();
    expect(priya.qrSvg).toMatch(/^https:\/\/api\.test\/public\/v1\/tickets\/.+\/qr\.svg$/);
    expect((await im.inject(`/public/v1/orders/${placed.order.id}/summary?buyerEmail=someone@else.test`)).statusCode).toBe(404);

    expect((await im.inject({ method: "PATCH", url: `/public/v1/seats/${priya.id}/ready`, payload: { email: "sam@acme.test", readyChecks: { prework: true } } })).statusCode).toBe(404);
    const ready = await im.inject({ method: "PATCH", url: `/public/v1/seats/${priya.id}/ready`, payload: { email: "PRIYA@acme.test", readyChecks: { prework: true, connection: true } } });
    expect(ready.json().readyChecks).toEqual({ camera: true, connection: true, prework: true });
  });

  it("invoice my company: seats held, invoice to accounts payable, released if unpaid when due", async () => {
    let now = new Date("2099-01-01T12:00:00Z");
    const { core, im, J, orgId, tt } = await org(() => now);
    const ask = (payload: object) => im.inject({ method: "POST", url: `/public/v1/organizations/${orgId}/invoice-requests`, payload: { ticketTypeId: tt.id, quantity: 2, company: "Acme Inc.", billingEmail: "ap@acme.test", attendees: [{ email: "priya@acme.test", name: "Priya Raman" }, { email: "sam@acme.test" }], ...payload } });
    const res = await ask({ poNumber: "PO-77" });
    expect(res.statusCode).toBe(201);
    const { orderId, invoice } = res.json();
    expect(invoice.status).toBe("issued");
    // Class on Jan 20: due Jan 16 at the latest (3 days of margin), within 14-day terms.
    expect(invoice.dueAt.slice(0, 10)).toBe("2099-01-15");
    let seatsLeft = (await im.inject(`/public/v1/organizations/${orgId}/courses/rte`)).json().cohorts[0].ticketTypes[0].remaining;
    expect(seatsLeft).toBe(22);
    const summary = (await im.inject(`/public/v1/orders/${orderId}/summary?buyerEmail=ap@acme.test`)).json();
    expect(summary.invoice).toMatchObject({ status: "issued", number: invoice.number });
    expect(summary.seats).toHaveLength(2);

    // Organizer switched invoices off.
    await im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: J, payload: { checkoutInvoices: false } });
    expect((await ask({})).statusCode).toBe(409);
    expect((await im.inject(`/public/v1/organizations/${orgId}/courses/rte`)).json().cohorts[0].invoiceAvailable).toBe(false);
    await im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: J, payload: { checkoutInvoices: true } });

    // Not yet due: nothing released. Past due and unpaid: voided, seats back on sale.
    expect(await core.releaseUnpaidCheckoutInvoices()).toEqual({ released: 0 });
    now = new Date("2099-01-16T12:00:00Z");
    expect((await ask({})).statusCode).toBe(409); // under 5 days to the class now
    expect(await core.releaseUnpaidCheckoutInvoices()).toEqual({ released: 1 });
    seatsLeft = (await im.inject(`/public/v1/organizations/${orgId}/courses/rte`)).json().cohorts[0].ticketTypes[0].remaining;
    expect(seatsLeft).toBe(24);
  });
});

describe("organizer profile", () => {
  it("organizers pick a profile address and fill their profile; anyone can open it with upcoming classes", async () => {
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter(), clock: { now: () => new Date("2099-01-01T12:00:00Z") } });
    const im = await buildApp({ core, adminKey: "admin", env: "test", publicUrl: "https://api.test" });
    const mk = async (name: string) => {
      const c = (await im.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name, country: "CA", currency: "USD" } })).json();
      return { id: c.organization.id as string, J: { "x-api-key": c.apiKey as string, "content-type": "application/json" } };
    };
    const aa = await mk("Agile Agilist");
    const other = await mk("Other Co");
    const patch = (who: { J: Record<string, string> }, payload: object) => im.inject({ method: "PATCH", url: "/v1/organizations/me", headers: who.J, payload });

    expect((await patch(aa, { slug: "Agile Agilist" })).statusCode).toBe(400);
    expect((await patch(aa, { slug: "-aa" })).statusCode).toBe(400);
    const saved = await patch(aa, { slug: "agile-agilist", profile: { about: "SAFe Platinum partner.", website: "agile-agilist.com", partnerLevel: "SAFe® Platinum SPCT Partner", basedIn: "Toronto, ON", teachesIn: "Online, Toronto", coverUrl: "https://cdn.example/cover.jpg" } });
    expect(saved.statusCode).toBe(200);
    expect(saved.json()).toMatchObject({ slug: "agile-agilist", profile: { website: "https://agile-agilist.com", basedIn: "Toronto, ON" } });
    expect((await patch(other, { slug: "agile-agilist" })).statusCode).toBe(409);
    expect((await patch(aa, { profile: { website: "not a site" } })).statusCode).toBe(400);
    expect((await patch(aa, { profile: { basedIn: "" } })).json().profile.basedIn).toBeUndefined();

    const course = (await im.inject({ method: "POST", url: "/v1/courses", headers: aa.J, payload: { slug: "rte", name: "SAFe RTE" } })).json();
    const teacher = (await im.inject({ method: "POST", url: "/v1/parties", headers: aa.J, payload: { name: "Mark Saymen", kind: "instructor" } })).json();
    const ev = (await im.inject({ method: "POST", url: `/v1/courses/${course.id}/cohorts`, headers: aa.J, payload: { name: "Jan", sessions: [{ startsAt: "2099-01-20T14:00:00Z", endsAt: "2099-01-20T22:00:00Z" }] } })).json();
    await im.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: aa.J, payload: { name: "Seat", priceMinor: 220_000, quantity: 24 } });

    const page = await im.inject("/public/v1/profiles/agile-agilist");
    expect(page.statusCode).toBe(200);
    const body = page.json();
    expect(body.organization).toMatchObject({ name: "Agile Agilist", slug: "agile-agilist", profile: { partnerLevel: "SAFe® Platinum SPCT Partner" } });
    expect(body.classes).toEqual([expect.objectContaining({ courseSlug: "rte", topic: "agile", priceMinor: 220_000, seatsLeft: 24, capacity: 24, dateSlug: "2099-01-20" })]);
    expect(body.instructors).toEqual([{ id: teacher.id, name: "Mark Saymen", title: null, photoUrl: null }]);
    expect(body.stats).toEqual({ classesDelivered: 0, learnersTrained: 0 });
    expect((await im.inject(`/public/v1/profiles/${aa.id}`)).json().organization.slug).toBe("agile-agilist");
    expect((await im.inject("/public/v1/profiles/nobody-here")).statusCode).toBe(404);
    expect((await im.inject(`/public/v1/organizations/${aa.id}/courses/rte`)).json().organization.profileHandle).toBe("agile-agilist");
    expect((await im.inject(`/public/v1/organizations/${other.id}/courses/rte`)).statusCode).toBe(404);
  });
});
