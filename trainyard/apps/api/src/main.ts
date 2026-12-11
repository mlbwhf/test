import { ClaudeProvider, OpenAICompatibleProvider, type AssistProvider } from "@trainyard/ai-assist";
import { mailerFromEnv, senders, SmtpMailer } from "./mailer.js";
import { AdoConnector, JiraConnector, type AdoConfig, type JiraConfig } from "@trainyard/connectors";
import { FilePersistence, MemoryPersistence, PgPersistence, createPool, migrate, type StatePersistence } from "@trainyard/db";
import { buildApp } from "./app.js";
import { proxyTrust } from "./proxies.js";
import { Store, type StoreState } from "./store.js";

// Configuration is environment variables. Secrets are separate variables so they never
// end up in a config file:
//   DATABASE_URL                 Postgres; else TRAINYARD_DATA_DIR for JSON files; else memory
//   TRAINYARD_ADMIN_KEY          bootstrap admin API key (turns auth on)
//   TRAINYARD_PLATFORM_ADMINS    comma-separated emails of platform admins (support console, every workspace)
//   TRAINYARD_SECRET             encrypts Miro/Lucid/Mural/monday/Trello tokens at rest (falls back to the admin key)
//   ANTHROPIC_API_KEY            AI facilitation through Claude (model: TRAINYARD_AI_MODEL)
//   TRAINYARD_LLM_URL            or any OpenAI-compatible server, e.g. http://ollama:11434/v1
//                                (TRAINYARD_LLM_MODEL, optional TRAINYARD_LLM_KEY); free and local
//   TRAINYARD_JIRA + JIRA_API_TOKEN, TRAINYARD_ADO + ADO_PAT   tracker connections (JSON + secret)
//   TRAINYARD_SYNC_EVERY_MINUTES scheduled sync; TRAINYARD_WEBHOOK_SECRET enables /v1/webhooks/:system
//   TRAINYARD_DEMO_CLOCK=0       use the real clock instead of the demo date
async function main() {
  const env = process.env.TRAINYARD_ENV ?? "development";
  const port = Number(process.env.PORT ?? 4100);

  let persistence: StatePersistence<StoreState>;
  if (process.env.DATABASE_URL) {
    const pool = createPool(process.env.DATABASE_URL);
    const ran = await migrate(pool);
    if (ran.length) console.log(`[db] applied migrations: ${ran.join(", ")}`);
    persistence = new PgPersistence<StoreState>(pool);
    console.log("[db] postgres");
  } else if (process.env.TRAINYARD_DATA_DIR) {
    persistence = new FilePersistence<StoreState>(process.env.TRAINYARD_DATA_DIR);
    console.log(`[db] json files in ${process.env.TRAINYARD_DATA_DIR}`);
  } else {
    if (env === "production") throw new Error("set DATABASE_URL or TRAINYARD_DATA_DIR in production");
    persistence = new MemoryPersistence<StoreState>();
    console.log("[db] in-memory (set DATABASE_URL or TRAINYARD_DATA_DIR to keep data)");
  }

  const store = new Store({ persistence, ...(process.env.TRAINYARD_DEMO_CLOCK === "0" ? { now: () => new Date() } : {}) });
  console.log(`[state] ${await store.open()} workspace ${store.workspaceId} (version ${store.version})`);

  if (process.env.TRAINYARD_JIRA && process.env.JIRA_API_TOKEN) {
    const cfg = JSON.parse(process.env.TRAINYARD_JIRA) as Omit<JiraConfig, "apiToken">;
    store.connectors.set("jira", new JiraConnector({ ...cfg, apiToken: process.env.JIRA_API_TOKEN }));
    console.log(`[jira] ${cfg.baseUrl}`);
  }
  if (process.env.TRAINYARD_ADO && process.env.ADO_PAT) {
    const cfg = JSON.parse(process.env.TRAINYARD_ADO) as Omit<AdoConfig, "pat">;
    store.connectors.set("ado", new AdoConnector({ ...cfg, pat: process.env.ADO_PAT }));
    console.log(`[ado] ${cfg.organization}/${cfg.project}`);
  }
  if (store.connectors.size === 0) console.log("[trackers] none connected: serving the demo workspace");

  const adminKey = process.env.TRAINYARD_ADMIN_KEY;
  if (!adminKey && store.state.users.length === 0) {
    if (env === "production") throw new Error("set TRAINYARD_ADMIN_KEY in production, or the API runs open");
    console.log("[auth] open mode: no users and no TRAINYARD_ADMIN_KEY, every request acts as admin");
  } else console.log(`[auth] on (${store.state.users.length} users${adminKey ? ", bootstrap admin key" : ""})`);

  let assist: AssistProvider | undefined;
  if (process.env.ANTHROPIC_API_KEY) {
    assist = new ClaudeProvider({ ...(process.env.TRAINYARD_AI_MODEL ? { model: process.env.TRAINYARD_AI_MODEL } : {}) });
  } else if (process.env.TRAINYARD_LLM_URL) {
    assist = new OpenAICompatibleProvider({
      baseUrl: process.env.TRAINYARD_LLM_URL,
      model: process.env.TRAINYARD_LLM_MODEL ?? "qwen2.5:7b",
      ...(process.env.TRAINYARD_LLM_KEY ? { apiKey: process.env.TRAINYARD_LLM_KEY } : {}),
      ...(process.env.TRAINYARD_LLM_JSON_SCHEMA === "0" ? { jsonSchema: false } : {}),
    });
  }
  console.log(assist ? `[assist] ${assist.name}` : "[assist] off (set ANTHROPIC_API_KEY, or TRAINYARD_LLM_URL for a local model)");

  const platformAdminEmails = (process.env.TRAINYARD_PLATFORM_ADMINS ?? "").split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean);
  if (platformAdminEmails.length) {
    const known = platformAdminEmails.filter((e) => store.state.users.some((u) => u.email.toLowerCase() === e.toLowerCase()));
    console.log(`[auth] platform admins by email: ${platformAdminEmails.length} listed, ${known.length} with an account`);
  }

  const secret = process.env.TRAINYARD_SECRET ?? adminKey;
  if (!secret) console.log("[connections] no TRAINYARD_SECRET: board connections will not survive a restart");
  else if (!process.env.TRAINYARD_SECRET && env === "production") console.log("[connections] TRAINYARD_SECRET not set: tokens are sealed with the admin key; set a separate secret so rotating one does not break the other");

  const app = await buildApp({
    store,
    // The public read-only demo at /demo; TRAINYARD_DEMO=off leaves it out.
    demo: process.env.TRAINYARD_DEMO !== "off",
    ...(adminKey ? { bootstrapAdminKey: adminKey } : {}),
    ...(platformAdminEmails.length ? { platformAdminEmails } : {}),
    ...(secret ? { secret } : {}),
    ...(assist ? { assist } : {}),
    ...(process.env.TRAINYARD_WEBHOOK_SECRET ? { webhookSecret: process.env.TRAINYARD_WEBHOOK_SECRET } : {}),
    syncEveryMinutes: Number(process.env.TRAINYARD_SYNC_EVERY_MINUTES ?? 0),
    // One origin or a comma-separated list (canonical host plus aliases); placeholders like https://_none_ are dropped.
    corsOrigin: process.env.TRAINYARD_WEB_URL ? process.env.TRAINYARD_WEB_URL.split(",").map((o) => o.trim()).filter((o) => o && !o.includes("_none_")) : true,
    // Production sits behind Traefik and Cloudflare: trust the private socket and Cloudflare's
    // ranges, nothing a client writes (proxies.ts, docs/proxy.md). TRAINYARD_TRUSTED_PROXIES
    // swaps the edge ranges for another CDN's; TRAINYARD_TRUST_PROXY=1 trusts every hop (dev).
    trustProxy: process.env.TRAINYARD_TRUST_PROXY === "1" ? true : env === "production" ? proxyTrust(process.env.TRAINYARD_TRUSTED_PROXIES ? process.env.TRAINYARD_TRUSTED_PROXIES.split(",") : undefined) : false,
    rateLimitPerMinute: Number(process.env.TRAINYARD_RATE_LIMIT ?? 600),
    ...(process.env.TRAINYARD_SIGNUP_WEBHOOK ? { signupWebhook: process.env.TRAINYARD_SIGNUP_WEBHOOK } : {}),
    // Retention: days idle before a class is archived, days archived before it is emailed out and deleted; 0 turns either off.
    retention: { archiveDays: Number(process.env.TRAINYARD_RETENTION_ARCHIVE_DAYS ?? 180), deleteDays: Number(process.env.TRAINYARD_RETENTION_DELETE_DAYS ?? 365) },
    billing: {
      ...(process.env.STRIPE_SECRET_KEY ? { secretKey: process.env.STRIPE_SECRET_KEY } : {}),
      ...(process.env.STRIPE_PUBLISHABLE_KEY ? { publishableKey: process.env.STRIPE_PUBLISHABLE_KEY } : {}),
      ...(process.env.STRIPE_WEBHOOK_SECRET ? { webhookSecret: process.env.STRIPE_WEBHOOK_SECRET } : {}),
      prices: {
        ...(process.env.STRIPE_PRICE_TRAINER_MONTHLY ? { "trainer-monthly": process.env.STRIPE_PRICE_TRAINER_MONTHLY } : {}),
        ...(process.env.STRIPE_PRICE_TRAINER_YEARLY ? { "trainer-yearly": process.env.STRIPE_PRICE_TRAINER_YEARLY } : {}),
        ...(process.env.STRIPE_PRICE_ACADEMY_MONTHLY ? { "academy-monthly": process.env.STRIPE_PRICE_ACADEMY_MONTHLY } : {}),
        ...(process.env.STRIPE_PRICE_ACADEMY_YEARLY ? { "academy-yearly": process.env.STRIPE_PRICE_ACADEMY_YEARLY } : {}),
        ...(process.env.STRIPE_PRICE_INSIGHTS_MONTHLY ? { "insights-monthly": process.env.STRIPE_PRICE_INSIGHTS_MONTHLY } : {}),
        ...(process.env.STRIPE_PRICE_INSIGHTS_YEARLY ? { "insights-yearly": process.env.STRIPE_PRICE_INSIGHTS_YEARLY } : {}),
      },
      // Stripe sends people back to the website: the first (canonical) origin.
      ...(process.env.TRAINYARD_WEB_URL ? { webUrl: process.env.TRAINYARD_WEB_URL.split(",")[0]!.trim() } : {}),
      ...(process.env.TRAINYARD_WEB_MIRROR_URL?.trim() ? { webMirrorUrl: process.env.TRAINYARD_WEB_MIRROR_URL.trim() } : {}),
      // Every paid plan starts with a free trial; 0 turns it off.
      trialDays: Number(process.env.STRIPE_TRIAL_DAYS ?? 30),
      // Trainyard's own customer portal when the Stripe account also bills other products.
      ...(process.env.STRIPE_PORTAL_CONFIGURATION ? { portalConfiguration: process.env.STRIPE_PORTAL_CONFIGURATION } : {}),
      // Trial confirmation and the reminder 7 days before the first charge, checked hourly.
      mailer: mailerFromEnv(),
      reminderEveryMs: 60 * 60 * 1000,
    },
    // New addresses are confirmed with an emailed code whenever mail can be sent; set
    // TRAINYARD_EMAIL_VERIFICATION=off or =required to choose explicitly.
    emailVerification: process.env.TRAINYARD_EMAIL_VERIFICATION === "off" ? "off" : process.env.TRAINYARD_EMAIL_VERIFICATION === "required" || process.env.TRAINYARD_SMTP_URL ? "required" : "off",
    logger: true,
  });
  console.log(process.env.TRAINYARD_SMTP_URL ? `[mail] SMTP on: accounts and invitations from ${senders().support}, payments from ${senders().billing}` : "[mail] off (set TRAINYARD_SMTP_URL): sign-up codes, class invitations, trial confirmations and the 7-day reminder before the first charge will not be sent");
  // Log in to the mail service once at start, so a wrong token or a blocked port shows in the log
  // straight away instead of on the first sign-up.
  if (process.env.TRAINYARD_SMTP_URL) {
    const where = (() => { try { const u = new URL(process.env.TRAINYARD_SMTP_URL!); return `${u.hostname}:${u.port || (u.protocol === "smtps:" ? 465 : 587)}`; } catch { return "the SMTP server"; } })();
    void new SmtpMailer(process.env.TRAINYARD_SMTP_URL, senders()).verify().then(
      () => console.log(`[mail] logged in to ${where}: mail can be sent`),
      (e: Error) => console.error(`[mail] cannot log in to ${where}: ${e.message}`),
    );
  }
  // Catch pasted look-alikes (a key's ID, a placeholder) at start instead of on the first customer.
  const keyShape: [string, RegExp, string][] = [
    ["STRIPE_SECRET_KEY", /^(sk|rk)_(live|test)_/, "sk_live_… (Developers → API keys → Secret key; mk_… is the key's ID, not the key)"],
    ["STRIPE_PUBLISHABLE_KEY", /^pk_(live|test)_/, "pk_live_…"],
    ["STRIPE_WEBHOOK_SECRET", /^whsec_/, "whsec_… (Webhooks → your endpoint → Signing secret; we_… is the endpoint's ID)"],
  ];
  for (const [name, shape, want] of keyShape) {
    const v = process.env[name];
    if (v && !shape.test(v.trim())) console.error(`[billing] ${name} does not look right: it should start with ${want}`);
  }
  for (const [name, v] of Object.entries(process.env)) {
    if (name.startsWith("STRIPE_PRICE_") && v && !/^price_[A-Za-z0-9]{8,}$/.test(v.trim())) console.error(`[billing] ${name} does not look right ("${v.slice(0, 14)}…"): use the price ID from Stripe → Product catalog, price_…`);
  }
  console.log(process.env.STRIPE_SECRET_KEY ? `[billing] Stripe on, ${process.env.STRIPE_PUBLISHABLE_KEY ? "paid in page" : "hosted Checkout (set STRIPE_PUBLISHABLE_KEY to pay in page)"}${process.env.STRIPE_WEBHOOK_SECRET ? "" : "; no STRIPE_WEBHOOK_SECRET: renewals and cancellations will not be tracked"}` : "[billing] off (set STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET and the STRIPE_PRICE_* ids)");
  const shutdown = async () => {
    await app.close();
    await persistence.close();
    process.exit(0);
  };
  process.on("SIGTERM", () => void shutdown());
  process.on("SIGINT", () => void shutdown());
  await app.listen({ port, host: process.env.HOST ?? "0.0.0.0" });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
