import { describe, expect, it } from "vitest";
import { InMemoryLedgerStore, Ledger } from "@gate/ledger";
import { Core, FakePaymentsAdapter, InMemoryNotifier, createInMemoryRepos } from "@gate/core";
import { buildApp } from "./app.js";
import { configuredProviders, safeReturnTo } from "./oauth.js";
import { permissionFor } from "./auth.js";

const WEB = "https://app.test";
const API = "https://api.test";

async function setup(profiles: Record<string, Record<string, unknown>> = {}) {
  const mailer = new InMemoryNotifier();
  const calls: string[] = [];
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    calls.push(url);
    if (url === "https://oauth2.googleapis.com/token") {
      const body = new URLSearchParams(String(init?.body));
      expect(body.get("client_secret")).toBe("g-secret");
      expect(body.get("code_verifier")).toBeTruthy();
      return new Response(JSON.stringify({ access_token: `at-${body.get("code")}` }));
    }
    if (url === "https://openidconnect.googleapis.com/v1/userinfo") {
      const at = String((init?.headers as Record<string, string>).authorization).replace("Bearer at-", "");
      return new Response(JSON.stringify(profiles[at] ?? {}));
    }
    return new Response("{}", { status: 404 });
  }) as unknown as typeof fetch;
  const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
  const app = await buildApp({ core, env: "test", adminKey: "admin", publicUrl: API, webUrl: WEB, mailer, fetchImpl, providers: configuredProviders({ GOOGLE_CLIENT_ID: "g-id", GOOGLE_CLIENT_SECRET: "g-secret" }) });
  return { app, mailer, calls, core };
}

/** Runs the whole Google flow and returns a session token. */
async function googleLogin(app: Awaited<ReturnType<typeof setup>>["app"], code: string, returnTo?: string) {
  const start = await app.inject(`/auth/google/start${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`);
  expect(start.statusCode).toBe(302);
  const auth = new URL(start.headers.location as string);
  expect(auth.origin + auth.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  expect(auth.searchParams.get("client_id")).toBe("g-id");
  expect(auth.searchParams.get("redirect_uri")).toBe(`${API}/auth/google/callback`);
  expect(auth.searchParams.get("code_challenge_method")).toBe("S256");
  const cb = await app.inject(`/auth/google/callback?code=${code}&state=${encodeURIComponent(auth.searchParams.get("state")!)}`);
  expect(cb.statusCode).toBe(303);
  const done = new URL(cb.headers.location as string);
  expect(done.origin + done.pathname).toBe(`${WEB}/auth/complete`);
  const ex = await app.inject({ method: "POST", url: "/auth/exchange", payload: { code: done.searchParams.get("code") } });
  expect(ex.statusCode).toBe(200);
  return ex.json() as { token: string; returnTo: string | null; me: { organization: unknown; role: string | null; permissions: string[] } };
}
const B = (t: string) => ({ authorization: `Bearer ${t}` });
const BJ = (t: string) => ({ authorization: `Bearer ${t}`, "content-type": "application/json" });

describe("sign-in", () => {
  it("lists only configured providers", async () => {
    const { app } = await setup();
    expect((await app.inject("/auth/providers")).json()).toEqual({ providers: [{ id: "google", label: "Google" }], email: true, turnstile: false });
    expect(configuredProviders({ LINKEDIN_CLIENT_ID: "x" })).toEqual([]);
  });

  it("Google: sign in, create an independent practice, then use the tenant API with the session", async () => {
    const { app } = await setup({ c1: { sub: "g-1", email: "alex@example.com", email_verified: true, name: "Alex Morgan" } });
    const { token, me, returnTo } = await googleLogin(app, "c1", "/events");
    expect(returnTo).toBe("/events");
    expect(me.organization).toBeNull();
    expect((await app.inject({ url: "/v1/events", headers: B(token) })).statusCode).toBe(403);
    const created = await app.inject({ method: "POST", url: "/auth/organizations", headers: BJ(token), payload: { kind: "individual", country: "CA", currency: "CAD" } });
    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ organization: { name: "Alex Morgan", kind: "individual", currency: "CAD", paymentsConnected: false }, role: "owner" });
    expect((await app.inject({ url: "/v1/events", headers: B(token) })).statusCode).toBe(200);
    expect((await app.inject({ url: "/v1/parties", headers: B(token) })).json().items[0]).toMatchObject({ kind: "instructor", name: "Alex Morgan" });
    await app.inject({ method: "POST", url: "/auth/logout", headers: B(token) });
    expect((await app.inject({ url: "/v1/events", headers: B(token) })).statusCode).toBe(401);
  });

  it("rejects forged or replayed state and ignores off-site return paths", async () => {
    const { app } = await setup({ c1: { sub: "g-1", email: "a@x.co", email_verified: true } });
    const bad = await app.inject("/auth/google/callback?code=c1&state=st_forged");
    expect(bad.statusCode).toBe(303);
    expect(bad.headers.location).toMatch(/^https:\/\/app\.test\/login\?error=/);
    const start = await app.inject("/auth/google/start?returnTo=%2F%2Fevil.com");
    const state = new URL(start.headers.location as string).searchParams.get("state")!;
    const ok = await app.inject(`/auth/google/callback?code=c1&state=${encodeURIComponent(state)}`);
    const code = new URL(ok.headers.location as string).searchParams.get("code");
    expect((await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json().returnTo).toBeNull();
    const replay = await app.inject(`/auth/google/callback?code=c1&state=${encodeURIComponent(state)}`);
    expect(replay.headers.location).toMatch(/\/login\?error=/);
    expect(safeReturnTo("/dashboard?x=1")).toBe("/dashboard?x=1");
    expect(safeReturnTo("https://evil.com")).toBeUndefined();
    expect(safeReturnTo("/\\evil.com")).toBeUndefined();
  });

  it("email link: with Turnstile on, the form's token is checked before any email goes out", async () => {
    const seen: (string | undefined)[] = [];
    const turnstile = { orders: "own-pages" as const, verify: async (t: string | undefined) => { seen.push(t); return t === "good"; } };
    const mailer = new InMemoryNotifier();
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments: new FakePaymentsAdapter() });
    const app = await buildApp({ core, env: "test", adminKey: "admin", publicUrl: API, webUrl: WEB, mailer, providers: [], turnstile });
    expect((await app.inject("/auth/providers")).json()).toMatchObject({ email: true, turnstile: true });
    const ask = (payload: object) => app.inject({ method: "POST", url: "/auth/email", payload: { email: "ada@example.com", ...payload } });
    const missing = await ask({});
    expect(missing.statusCode).toBe(400);
    expect(JSON.stringify(missing.json())).toContain("confirm you're not a robot");
    expect((await ask({ turnstileToken: "forged" })).statusCode).toBe(400);
    expect(mailer.sent).toHaveLength(0);
    expect((await ask({ turnstileToken: "good" })).statusCode).toBe(202);
    expect(mailer.sent).toHaveLength(1);
    expect(seen).toEqual([undefined, "forged", "good"]);
  });

  it("says the sign-in email couldn't be sent when the email service fails (no bare internal error)", async () => {
    const { app, mailer } = await setup();
    mailer.send = async () => {
      throw new Error("resend returned 403: The domain is not verified");
    };
    const res = await app.inject({ method: "POST", url: "/auth/email", payload: { email: "ada@example.com" } });
    expect(res.statusCode).toBe(502);
    expect(res.json().error).toMatchObject({ code: "EMAIL_UPSTREAM" });
    expect(res.json().error.message).toMatch(/couldn't send the sign-in email/);
    expect(res.body).not.toMatch(/resend|verified/);
  });

  it("email link: one-time, and the same answer whether or not the account exists", async () => {
    const { app, mailer } = await setup();
    const sent = await app.inject({ method: "POST", url: "/auth/email", payload: { email: "New@Person.com", returnTo: "/courses" } });
    expect(sent.statusCode).toBe(202);
    const mail = mailer.sent.at(-1)!;
    expect(mail.to).toBe("new@person.com");
    const link = mail.text.match(/https:\/\/api\.test\/auth\/email\/verify\?token=\S+/)![0];
    const path = link.replace(API, "");
    const v = await app.inject(path);
    expect(v.headers.location).toMatch(/^https:\/\/app\.test\/auth\/complete\?code=/);
    const again = await app.inject(path);
    expect(again.headers.location).toMatch(/\/login\?error=/);
    const code = new URL(v.headers.location as string).searchParams.get("code");
    const ex = (await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json();
    expect(ex.returnTo).toBe("/courses");
  });
});

/** Signs in through an emailed link and returns the session. */
async function emailLogin(app: Awaited<ReturnType<typeof setup>>["app"], mailer: Awaited<ReturnType<typeof setup>>["mailer"], email: string) {
  await app.inject({ method: "POST", url: "/auth/email", payload: { email } });
  const link = mailer.sent.at(-1)!.text.match(/https:\/\/api\.test\/auth\/email\/verify\?token=\S+/)![0];
  const v = await app.inject(link.replace(API, ""));
  const code = new URL(v.headers.location as string).searchParams.get("code");
  return (await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json() as { token: string; me: { user: { id: string; email: string } } };
}

describe("testing email delivery (operator)", () => {
  it("sends a test email, or says why the email service refused and what to do", async () => {
    const { app, mailer } = await setup();
    const J = { "content-type": "application/json" };
    expect((await app.inject({ method: "POST", url: "/v1/email/test", headers: J, payload: { to: "me@agile-agilist.com" } })).statusCode).toBe(401);
    const ok = await app.inject({ method: "POST", url: "/v1/email/test", headers: { ...J, "x-admin-key": "admin" }, payload: { to: "me@agile-agilist.com" } });
    expect(ok.json()).toEqual({ sent: true });
    expect(mailer.sent.at(-1)).toMatchObject({ to: "me@agile-agilist.com", subject: "EnrollClass email is working" });

    mailer.send = async () => {
      throw new Error('resend returned 403: {"statusCode":403,"message":"The enrollclass.com domain is not verified. Please, add and verify your domain"}');
    };
    const bad = (await app.inject({ method: "POST", url: "/v1/email/test", headers: { ...J, "x-admin-key": "admin" }, payload: { to: "me@agile-agilist.com" } })).json();
    expect(bad.sent).toBe(false);
    expect(bad.reason).toContain("not verified");
    expect(bad.fix).toContain("sending domain is not verified");
    mailer.send = async () => {
      throw new Error('resend returned 401: {"message":"API key is invalid"}');
    };
    expect((await app.inject({ method: "POST", url: "/v1/email/test", headers: { ...J, "x-admin-key": "admin" }, payload: { to: "me@agile-agilist.com" } })).json().fix).toContain("set-secret.sh RESEND_API_KEY");
  });
});

describe("changing the account email", () => {
  it("confirms by a link sent to the new address; the old address stops signing in", async () => {
    const { app, mailer } = await setup();
    const a = await emailLogin(app, mailer, "your-email@example.com");
    const before = mailer.sent.length;

    expect((await app.inject({ method: "POST", url: "/auth/me/email", headers: BJ(a.token), payload: { email: "not-an-email" } })).statusCode).toBe(400);
    expect((await app.inject({ method: "POST", url: "/auth/me/email", headers: BJ(a.token), payload: { email: "your-email@example.com" } })).statusCode).toBe(400);
    expect((await app.inject({ method: "POST", url: "/auth/me/email", payload: { email: "x@y.com" } })).statusCode).toBe(401);

    const req = await app.inject({ method: "POST", url: "/auth/me/email", headers: BJ(a.token), payload: { email: " Owner@Agile-Agilist.com " } });
    expect(req.statusCode).toBe(202);
    expect(req.json()).toEqual({ sent: true, email: "owner@agile-agilist.com" });
    const mail = mailer.sent.at(-1)!;
    expect(mail.to).toBe("owner@agile-agilist.com");
    // Nothing changes until the link is opened.
    expect((await app.inject({ url: "/auth/me", headers: B(a.token) })).json().user.email).toBe("your-email@example.com");

    const link = mail.text.match(/https:\/\/api\.test\/auth\/email\/change\?token=\S+/)![0].replace(API, "");
    const v = await app.inject(link);
    expect(v.headers.location).toMatch(/^https:\/\/app\.test\/auth\/complete\?code=/);
    const code = new URL(v.headers.location as string).searchParams.get("code");
    const ex = (await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json();
    expect(ex.returnTo).toBe("/account?email=changed");
    expect(ex.me.user).toMatchObject({ id: a.me.user.id, email: "owner@agile-agilist.com" });
    // The reserved example.com address is not mailed a "your email changed" notice.
    expect(mailer.sent.slice(before).map((m) => m.to)).toEqual(["owner@agile-agilist.com"]);
    // One use only.
    expect((await app.inject(link)).headers.location).toMatch(/\/login\?error=.*expired/);

    // The new address signs in to the same account; the old one no longer does.
    expect((await emailLogin(app, mailer, "owner@agile-agilist.com")).me.user.id).toBe(a.me.user.id);
    expect((await emailLogin(app, mailer, "your-email@example.com")).me.user.id).not.toBe(a.me.user.id);
  });

  it("refuses an address another account already uses", async () => {
    const { app, mailer } = await setup();
    const a = await emailLogin(app, mailer, "a@person.com");
    await emailLogin(app, mailer, "b@person.com");
    const res = await app.inject({ method: "POST", url: "/auth/me/email", headers: BJ(a.token), payload: { email: "B@person.com" } });
    expect(res.statusCode).toBe(409);
    expect(res.json().error.message).toMatch(/another account already uses b@person.com/);
  });

  it("tells the old address when it is a real one", async () => {
    const { app, mailer } = await setup();
    const a = await emailLogin(app, mailer, "old@person.com");
    await app.inject({ method: "POST", url: "/auth/me/email", headers: BJ(a.token), payload: { email: "new@person.com" } });
    const link = mailer.sent.at(-1)!.text.match(/https:\/\/api\.test\/auth\/email\/change\?token=\S+/)![0].replace(API, "");
    await app.inject(link);
    const notice = mailer.sent.at(-1)!;
    expect(notice.to).toBe("old@person.com");
    expect(notice.text).toMatch(/changed from old@person.com to new@person.com/);
  });

  it("operator can change it directly with the admin key (email delivery down)", async () => {
    const { app, mailer } = await setup();
    const a = await emailLogin(app, mailer, "your-email@example.com");
    const J = { "content-type": "application/json" };
    expect((await app.inject({ method: "POST", url: "/v1/users/change-email", headers: J, payload: { from: "your-email@example.com", to: "me@agile-agilist.com" } })).statusCode).toBe(401);
    expect((await app.inject({ method: "POST", url: "/v1/users/change-email", headers: { ...J, "x-admin-key": "admin" }, payload: { from: "nobody@x.com", to: "me@agile-agilist.com" } })).statusCode).toBe(404);
    const res = await app.inject({ method: "POST", url: "/v1/users/change-email", headers: { ...J, "x-admin-key": "admin" }, payload: { from: "Your-Email@example.com", to: "me@agile-agilist.com" } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ userId: a.me.user.id, email: "me@agile-agilist.com" });
    expect((await app.inject({ url: "/auth/me", headers: B(a.token) })).json().user.email).toBe("me@agile-agilist.com");
  });
});

describe("teams and roles", () => {
  it("company owner invites instructor and finance; each role sees only what it should", async () => {
    const { app, mailer } = await setup({
      o: { sub: "g-o", email: "owner@acme.com", email_verified: true, name: "Olive" },
      i: { sub: "g-i", email: "teacher@gmail.com", email_verified: true, name: "Ivan" },
      f: { sub: "g-f", email: "books@acme.com", email_verified: true, name: "Fay" },
    });
    const owner = (await googleLogin(app, "o")).token;
    await app.inject({ method: "POST", url: "/auth/organizations", headers: BJ(owner), payload: { kind: "company", name: "Acme Training", country: "US", currency: "USD" } });

    const inv = await app.inject({ method: "POST", url: "/v1/invitations", headers: BJ(owner), payload: { email: "teacher@gmail.com", role: "instructor" } });
    expect(inv.statusCode).toBe(201);
    expect(inv.json()).toMatchObject({ emailed: true, invitation: { role: "instructor" } });
    expect(mailer.sent.at(-1)!.subject).toBe("Join Acme Training on EnrollClass");
    const token = decodeURIComponent(inv.json().acceptUrl.split("/invite/")[1]);
    await app.inject({ method: "POST", url: "/v1/invitations", headers: BJ(owner), payload: { email: "books@acme.com", role: "finance" } });

    const teacher = (await googleLogin(app, "i")).token;
    const accepted = await app.inject({ method: "POST", url: "/auth/invitations/accept", headers: BJ(teacher), payload: { token } });
    expect(accepted.json()).toMatchObject({ role: "instructor", organization: { name: "Acme Training" }, permissions: ["classes:write", "classes:read"] });

    // Finance joins automatically: signed in with the invited, verified address.
    const fin = await googleLogin(app, "f");
    expect(fin.me).toMatchObject({ role: "finance" });

    const status = async (t: string, method: string, url: string, payload?: unknown) => (await app.inject({ method: method as "GET", url, headers: payload ? BJ(t) : B(t), ...(payload ? { payload } : {}) })).statusCode;
    expect(await status(teacher, "POST", "/v1/courses", { slug: "pmp", name: "PMP" })).toBe(201);
    expect(await status(teacher, "GET", "/v1/orders")).toBe(403);
    expect(await status(teacher, "GET", "/v1/members")).toBe(403);
    expect(await status(teacher, "PATCH", "/v1/organizations/me", { name: "Hijack" })).toBe(403);
    expect(await status(fin.token, "GET", "/v1/orders")).toBe(200);
    expect(await status(fin.token, "GET", "/v1/ledger/balances")).toBe(200);
    expect(await status(teacher, "GET", "/v1/ledger/balances")).toBe(403);
    expect(await status(fin.token, "GET", "/v1/courses")).toBe(200);
    expect(await status(fin.token, "POST", "/v1/courses", { slug: "x", name: "X" })).toBe(403);
    expect(await status(owner, "GET", "/v1/members")).toBe(200);
    const members = (await app.inject({ url: "/v1/members", headers: B(owner) })).json();
    expect(members.members.map((m: { role: string }) => m.role).sort()).toEqual(["finance", "instructor", "owner"]);
    expect(members.invitations).toEqual([]);

    // Today: the instructor gets cohorts but no money and no setup chores; finance gets money.
    const home = async (t: string) => (await app.inject({ url: "/v1/home", headers: B(t) })).json();
    expect(await home(teacher)).toMatchObject({ money: null, attention: [] });
    expect((await home(fin.token)).money).toEqual([{ currency: "USD", grossMinor: 0, netMinor: 0, feesMinor: 0, heldMinor: 0, paidOrders: 0 }]);
    expect((await home(owner)).attention.map((a: { kind: string }) => a.kind)).toContain("payments_setup");

    // Instructor view and control.
    const J = async (t: string, method: string, url: string, payload?: unknown) => app.inject({ method: method as "GET", url, headers: payload ? BJ(t) : B(t), ...(payload ? { payload } : {}) });
    const mine = (await J(teacher, "POST", "/v1/events", { name: "Ivan's class", startsAt: "2026-11-02T14:00:00Z" })).json();
    const ivanParty = mine.instructorIds[0];
    expect(mine).toMatchObject({ status: "live", instructorIds: [expect.stringMatching(/^party_/)] });
    const theirs = (await J(owner, "POST", "/v1/events", { name: "Olive's class", startsAt: "2026-11-03T14:00:00Z" })).json();
    expect((await J(teacher, "GET", "/v1/events")).json().items.map((e: { name: string }) => e.name)).toEqual(["Ivan's class"]);
    expect((await J(teacher, "GET", "/v1/events/overview")).json().items).toHaveLength(1);
    expect((await J(teacher, "GET", `/v1/events/${theirs.id}`)).statusCode).toBe(404);
    expect((await J(teacher, "GET", `/v1/seats`)).statusCode).toBe(403);
    expect((await J(teacher, "GET", `/v1/seats?eventId=${theirs.id}`)).statusCode).toBe(404);
    expect((await J(teacher, "POST", `/v1/checkins`, { code: "EC-AAAA-BBBB", eventId: theirs.id })).statusCode).toBe(404);
    expect((await J(owner, "GET", "/v1/events")).json().items).toHaveLength(2);

    expect((await J(owner, "PATCH", "/v1/organizations/me/instructor-access", { publish: "approval" })).json().instructorAccess).toEqual({ scope: "own", publish: "approval" });
    expect((await J(teacher, "PATCH", "/v1/organizations/me/instructor-access", { scope: "all" })).statusCode).toBe(403);
    const draft = (await J(teacher, "POST", "/v1/events", { name: "Needs approval", startsAt: "2026-11-09T14:00:00Z" })).json();
    expect(draft.status).toBe("draft");
    expect((await home(owner)).attention.map((a: { kind: string }) => a.kind)).toContain("approval");
    expect((await J(teacher, "POST", `/v1/events/${draft.id}/publish`, {})).statusCode).toBe(403);
    expect((await J(owner, "POST", `/v1/events/${draft.id}/publish`, {})).json().status).toBe("live");

    expect((await J(owner, "PUT", `/v1/events/${theirs.id}/instructors`, { instructorIds: [ivanParty] })).json().instructorIds).toEqual([ivanParty]);
    expect((await J(teacher, "GET", `/v1/events/${theirs.id}`)).statusCode).toBe(200);
    await J(owner, "PATCH", "/v1/organizations/me/instructor-access", { scope: "all" });
    expect((await J(owner, "POST", "/v1/events", { name: "Another", startsAt: "2026-11-10T14:00:00Z" })).statusCode).toBe(201);
    expect((await J(teacher, "GET", "/v1/events")).json().items).toHaveLength(4);
  });

  it("maps routes to permissions", () => {
    expect(permissionFor("PATCH", "/v1/parties/party_1")).toBe("settings");
    expect(permissionFor("PUT", "/v1/parties/party_1/photo")).toBe("settings");
    expect(permissionFor("GET", "/v1/parties")).toBe("classes:read");
    expect(permissionFor("PUT", "/v1/organizations/me/cover")).toBe("settings");
    expect(permissionFor("GET", "/v1/events")).toBe("classes:read");
    expect(permissionFor("POST", "/v1/events/evt_1/ticket-types")).toBe("classes:write");
    expect(permissionFor("POST", "/v1/events/evt_1/release")).toBe("money:write");
    expect(permissionFor("POST", "/v1/seats/s/cancel")).toBe("money:write");
    expect(permissionFor("GET", "/v1/ledger/balances?x")).toBe("money:read");
    expect(permissionFor("POST", "/v1/organizations/me/payments/connect")).toBe("settings");
    expect(permissionFor("POST", "/v1/badges/migrate")).toBe("settings");
    expect(permissionFor("POST", "/v1/courses/c1/badge/award")).toBe("settings");
    expect(permissionFor("GET", "/v1/badges")).toBe("classes:read");
    expect(permissionFor("GET", "/v1/organizations/me")).toBe("classes:read");
    expect(permissionFor("DELETE", "/v1/members/u1")).toBe("team");
    expect(permissionFor("POST", "/v1/checkins")).toBe("classes:write");
  });

  it("operator owner link: needs the admin key, signs in the owner of an existing organization", async () => {
    const { app } = await setup();
    const org = (await app.inject({ method: "POST", url: "/v1/organizations", headers: { "x-admin-key": "admin", "content-type": "application/json" }, payload: { name: "Agile Agilist", country: "CA", currency: "USD" } })).json().organization;
    expect((await app.inject({ method: "POST", url: `/v1/organizations/${org.id}/owner-link`, payload: { email: "me@agile-agilist.com" } })).statusCode).toBe(401);
    const res = await app.inject({ method: "POST", url: `/v1/organizations/${org.id}/owner-link`, headers: { "x-admin-key": "admin" }, payload: { email: "me@agile-agilist.com" } });
    expect(res.statusCode).toBe(200);
    const v = await app.inject(res.json().signInUrl.replace(API, ""));
    const code = new URL(v.headers.location as string).searchParams.get("code");
    const ex = (await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json();
    expect(ex.returnTo).toBe("/dashboard");
    expect(ex.me).toMatchObject({ role: "owner", organization: { id: org.id, name: "Agile Agilist" } });
  });

  it("Stripe counts as connected only once Stripe enables the account, and the button resumes setup", async () => {
    const payments = new FakePaymentsAdapter();
    payments.requireOnboarding = true;
    const core = new Core({ repos: createInMemoryRepos(), ledger: new Ledger({ store: new InMemoryLedgerStore() }), payments });
    const mailer = new InMemoryNotifier();
    const app = await buildApp({ core, env: "test", publicUrl: API, webUrl: WEB, mailer });
    await app.inject({ method: "POST", url: "/auth/email", payload: { email: "solo@x.co" } });
    const link = mailer.sent.at(-1)!.text.match(/https:\/\/api\.test\S+/)![0].replace(API, "");
    const code = new URL((await app.inject(link)).headers.location as string).searchParams.get("code");
    const token = (await app.inject({ method: "POST", url: "/auth/exchange", payload: { code } })).json().token as string;
    await app.inject({ method: "POST", url: "/auth/organizations", headers: BJ(token), payload: { kind: "individual", country: "CA", currency: "CAD" } });
    const me = async () => (await app.inject({ url: "/auth/me", headers: B(token) })).json().organization;
    expect(await me()).toMatchObject({ paymentsConnected: false, paymentsSetup: "none" });
    // Self-serve organizers start with the booking fee on the learner.
    expect((await app.inject({ url: "/v1/organizations/me", headers: B(token) })).json()).toMatchObject({ passFeeToAttendee: true, marketplaceListing: true, flexibleTickets: false });

    const c1 = (await app.inject({ method: "POST", url: "/v1/organizations/me/payments/connect", headers: BJ(token), payload: {} })).json();
    expect(c1).toMatchObject({ ready: false });
    expect(c1.onboardingUrl).toBeTruthy();
    expect(await me()).toMatchObject({ paymentsConnected: false, paymentsSetup: "incomplete" });
    const c2 = (await app.inject({ method: "POST", url: "/v1/organizations/me/payments/connect", headers: BJ(token), payload: {} })).json();
    expect(c2.onboardingUrl).toContain("resume=1");

    payments.completeOnboarding(c1.paymentsAccountRef);
    const refreshed = (await app.inject({ url: "/v1/organizations/me/payments", headers: B(token) })).json();
    expect(refreshed).toMatchObject({ mode: "protected", setup: "ready", status: { ready: true }, direct: { setup: "none" } });
    expect(await me()).toMatchObject({ paymentMode: "protected", paymentsConnected: true, paymentsSetup: "ready" });

    // Direct mode: the organizer's own Stripe account, connected separately; Protected stays connected.
    const switched = await app.inject({ method: "PUT", url: "/v1/organizations/me/payments/mode", headers: BJ(token), payload: { mode: "direct" } });
    expect(switched.json()).toMatchObject({ mode: "direct", setup: "none", protected: { setup: "ready" } });
    expect(await me()).toMatchObject({ paymentMode: "direct", paymentsConnected: false, paymentsSetup: "none" });
    const d = (await app.inject({ method: "POST", url: "/v1/organizations/me/payments/connect", headers: BJ(token), payload: {} })).json();
    expect(d).toMatchObject({ mode: "direct", ready: false });
    expect(d.paymentsAccountRef).toMatch(/^acct_fake_direct_/);
    payments.completeOnboarding(d.paymentsAccountRef);
    expect((await app.inject({ url: "/v1/organizations/me/payments", headers: B(token) })).json()).toMatchObject({ mode: "direct", setup: "ready" });
    const orgOut = (await app.inject({ url: "/v1/organizations/me", headers: B(token) })).json();
    expect(orgOut).toMatchObject({ paymentMode: "direct", directAccountRef: d.paymentsAccountRef, directStatus: { ready: true } });
    expect((await app.inject({ method: "PUT", url: "/v1/organizations/me/payments/mode", headers: BJ(token), payload: { mode: "wire" } })).statusCode).toBe(400);
    const ev = (await app.inject({ method: "POST", url: "/v1/events", headers: BJ(token), payload: { name: "Direct class", startsAt: "2027-01-10T14:00:00Z" } })).json();
    const tt = (await app.inject({ method: "POST", url: `/v1/events/${ev.id}/ticket-types`, headers: BJ(token), payload: { name: "Seat", priceMinor: 100_000, quantity: 5 } })).json();
    const bought = await app.inject({ method: "POST", url: `/public/v1/organizations/${orgOut.id}/orders`, payload: { ticketTypeId: tt.id, quantity: 1, buyerEmail: "learner@x.co" } });
    expect(bought.statusCode).toBe(201);
    expect(bought.json()).toMatchObject({ stripeAccount: d.paymentsAccountRef, order: { settlement: "direct", pricing: { platformFeeMinor: 1_500 + 60 } } });
  });
});

describe("integrations", () => {
  it("owner makes keys; keys work as header or Bearer, read-only keys only read; webhooks; hosted MCP", async () => {
    const { app } = await setup({ o: { sub: "g-int", email: "owner@int.com", email_verified: true, name: "Ola" } });
    const owner = (await googleLogin(app, "o")).token;
    await app.inject({ method: "POST", url: "/auth/organizations", headers: BJ(owner), payload: { kind: "company", name: "Int Co", country: "CA", currency: "CAD" } });

    const full = (await app.inject({ method: "POST", url: "/v1/api-keys", headers: BJ(owner), payload: { name: "Zapier", access: "full" } })).json();
    expect(full.secret).toMatch(/^eck_/);
    const read = (await app.inject({ method: "POST", url: "/v1/api-keys", headers: BJ(owner), payload: { name: "Reports", access: "read" } })).json();
    expect((await app.inject({ url: "/v1/api-keys", headers: B(owner) })).json().items.map((k: { name: string }) => k.name).sort()).toEqual(["Reports", "Zapier"]);

    expect((await app.inject({ url: "/v1/events", headers: { "x-api-key": full.secret } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/v1/events", headers: BJ(full.secret), payload: { name: "Via key", startsAt: "2026-11-02T14:00:00Z" } })).statusCode).toBe(201);
    expect((await app.inject({ url: "/v1/events", headers: B(read.secret) })).json().items).toHaveLength(1);
    expect((await app.inject({ method: "POST", url: "/v1/events", headers: BJ(read.secret), payload: { name: "Nope", startsAt: "2026-11-02T14:00:00Z" } })).statusCode).toBe(403);
    // Keys can't mint keys.
    expect((await app.inject({ method: "POST", url: "/v1/api-keys", headers: BJ(full.secret), payload: { name: "x", access: "full" } })).statusCode).toBe(403);

    const hook = await app.inject({ method: "POST", url: "/v1/webhooks", headers: BJ(owner), payload: { url: "https://hooks.example.com/in", events: ["order.paid"], description: "Make" } });
    expect(hook.statusCode).toBe(201);
    expect(hook.json()).toMatchObject({ enabled: true, events: ["order.paid"], secret: expect.stringMatching(/^whsec_/) });
    expect((await app.inject({ method: "POST", url: "/v1/webhooks", headers: BJ(owner), payload: { url: "https://x.example.com", events: ["nope"] } })).statusCode).toBe(400);
    expect((await app.inject({ method: "PATCH", url: `/v1/webhooks/${hook.json().id}`, headers: BJ(owner), payload: { enabled: false } })).json().enabled).toBe(false);
    expect((await app.inject({ url: "/v1/webhooks", headers: B(owner) })).json().events).toContain("checkin.created");

    // Hosted MCP: initialize, list tools, call one, all with the key.
    const mcp = (key: string | null, body: unknown) => app.inject({ method: "POST", url: "/mcp", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...(key ? { authorization: `Bearer ${key}` } : {}) }, payload: body });
    expect((await mcp(null, { jsonrpc: "2.0", id: 1, method: "initialize", params: {} })).statusCode).toBe(401);
    const init = await mcp(full.secret, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
    expect(init.statusCode).toBe(200);
    expect(init.json().result.serverInfo.name).toBe("gate-platform");
    const list = await mcp(full.secret, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
    expect(list.json().result.tools.map((t: { name: string }) => t.name)).toEqual(expect.arrayContaining(["today", "events_overview", "duplicate_event", "check_in", "issue_certificates"]));
    const call = await mcp(full.secret, { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "events_overview", arguments: {} } });
    expect(JSON.parse(call.json().result.content[0].text).items[0]).toMatchObject({ name: "Via key" });

    await app.inject({ method: "DELETE", url: `/v1/api-keys/${full.key.id}`, headers: B(owner) });
    expect((await app.inject({ url: "/v1/events", headers: B(full.secret) })).statusCode).toBe(401);
    expect((await mcp(full.secret, { jsonrpc: "2.0", id: 4, method: "tools/list", params: {} })).statusCode).toBe(401);
  });
});

