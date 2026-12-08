// Server-side knowledge of where this deployment lives. Read per request so one image
// serves any domain; the fallbacks match the default VPS hostnames.

export function siteUrl(): string {
  return (process.env.TRAINYARD_PUBLIC_WEB_URL ?? process.env.NEXT_PUBLIC_TRAINYARD_WEB_URL ?? "https://trainyard.app").replace(/\/$/, "");
}

export function apiUrl(): string {
  return process.env.TRAINYARD_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_TRAINYARD_API_URL ?? "";
}

export const REPO_URL = "https://github.com/mlbwhf/test/tree/claude/confident-cray-JTbgD/trainyard";

/**
 * IndexNow key (Bing, Yandex, Seznam, Naver; Bing feeds ChatGPT search and Copilot). The key is
 * public by design: it is served at /<key>.txt to prove the site owns the submissions.
 */
export const INDEXNOW_KEY = "7c1e4b9a2f6d48e3b05a9c7d3e1f2a64";

/** Where support requests go; set TRAINYARD_SUPPORT_EMAIL on the server to change it. */
export function supportEmail(): string {
  return process.env.TRAINYARD_SUPPORT_EMAIL ?? "support@trainyard.app";
}

/** The business postal address, for the terms page (TRAINYARD_POSTAL_ADDRESS); empty when not set. */
export function postalAddress(): string {
  return process.env.TRAINYARD_POSTAL_ADDRESS?.trim() ?? "";
}

/** Where copyright (DMCA) notices go: the designated agent's registered email. */
export function copyrightEmail(): string {
  return process.env.TRAINYARD_COPYRIGHT_EMAIL?.trim() || supportEmail();
}

export const SECURITY_EMAIL = "support@trainyard.app";
export const ISSUES_URL = "https://github.com/mlbwhf/test/issues";

/** JSON for an inline <script>: "<" is escaped so no value can close the tag early. */
export const inlineJson = (x: unknown): string => JSON.stringify(x).replace(/</g, "\\u003c");

/** Who runs trainyard.app, for the privacy policy and terms. */
export const LEGAL = {
  operator: "Agile Agilist LLC",
  /** Where the operator is registered (its Canadian company is Agile Agilist Inc.). */
  registered: "Wyoming, United States; its Canadian affiliate is Agile Agilist Inc.",
  /** Whose laws govern the terms, and whose courts hear disputes. */
  jurisdiction: "the Province of Ontario and the federal laws of Canada that apply there",
  courts: "the courts of Ontario, Canada",
  /** When the current versions took effect. */
  effective: "December 8, 2026",
};
