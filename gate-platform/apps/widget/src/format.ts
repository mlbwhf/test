// Pure helpers: money, dates, labels, currency selection. No DOM access.

import { english, type Tr } from "./i18n.js";

const FORMAT_LABELS: Record<string, string> = {
  live_virtual: "Live virtual",
  in_person: "In person",
  hybrid: "Hybrid",
  self_paced: "Self-paced",
};

/** Human label for an event format code (unknown codes get their underscores replaced). */
export function formatLabel(format: string, t: Tr = english): string {
  const label = FORMAT_LABELS[format];
  return label ? t(label) : format.replace(/_/g, " ");
}

/** Integer minor units -> localized currency string. All currencies treated as 2-decimal. */
export function formatMoney(minor: number, currency: string, locale?: string): string {
  const major = minor / 100;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(major);
  } catch {
    return `${major.toFixed(2)} ${currency}`;
  }
}

function safeTimeZone(timeZone: string | undefined): string | undefined {
  if (!timeZone) return undefined;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone });
    return timeZone;
  } catch {
    return undefined;
  }
}

/** Date only, e.g. "Nov 1, 2026", in the given zone (falls back to the viewer's zone). */
export function formatDate(iso: string, timeZone?: string, locale?: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };
  const tz = safeTimeZone(timeZone);
  if (tz) opts.timeZone = tz;
  return new Intl.DateTimeFormat(locale, opts).format(d);
}

/**
 * Date/time range in the event's time zone with the zone's short name, e.g.
 * "Nov 20, 2026, 9:00 AM – Nov 21, 2026, 5:00 PM EST" (same-day ranges collapse the second date).
 * An unknown time zone falls back to UTC.
 */
export function formatDateRange(startIso: string, endIso: string, timeZone: string, locale?: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return `${startIso} – ${endIso}`;
  const tz = safeTimeZone(timeZone) ?? "UTC";
  const dayFmt = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: tz });
  const timeFmt = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: tz });
  const zoneName =
    new Intl.DateTimeFormat(locale, { timeZoneName: "short", timeZone: tz })
      .formatToParts(end)
      .find((p) => p.type === "timeZoneName")?.value ?? tz;
  const startDay = dayFmt.format(start);
  const endDay = dayFmt.format(end);
  const left = `${startDay}, ${timeFmt.format(start)}`;
  const right = startDay === endDay ? timeFmt.format(end) : `${endDay}, ${timeFmt.format(end)}`;
  return `${left} – ${right} ${zoneName}`;
}

/** Union of currency codes across all ticket types, in order of first appearance. */
export function currencyUnion(
  cohorts: ReadonlyArray<{ ticketTypes: ReadonlyArray<{ prices: Record<string, number> }> }>,
): string[] {
  const seen = new Set<string>();
  for (const cohort of cohorts) {
    for (const tt of cohort.ticketTypes) {
      for (const code of Object.keys(tt.prices)) seen.add(code);
    }
  }
  return [...seen];
}

/** First preferred currency that is actually available, else the first available one. */
export function pickCurrency(
  available: readonly string[],
  ...preferred: ReadonlyArray<string | null | undefined>
): string | undefined {
  for (const code of preferred) {
    if (code && available.includes(code)) return code;
  }
  return available[0];
}

/** "Sold out" at 0, "N left" when 5 or fewer remain, otherwise null (no badge). */
export function remainingLabel(remaining: number, t: Tr = english): string | null {
  if (remaining <= 0) return t("Sold out");
  if (remaining <= 5) return remaining === 1 ? t("1 left") : t("{n} left", { n: remaining });
  return null;
}

export function sessionsLabel(count: number, t: Tr = english): string {
  if (count <= 0) return t("Schedule to be announced");
  return count === 1 ? t("1 session") : t("{n} sessions", { n: count });
}

const EURO = ["AT", "BE", "CY", "DE", "EE", "ES", "FI", "FR", "GR", "HR", "IE", "IT", "LT", "LU", "LV", "MT", "NL", "PT", "SI", "SK"];
const REGION_CURRENCY: Record<string, string> = {
  US: "USD", CA: "CAD", GB: "GBP", AU: "AUD", NZ: "NZD", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK", HU: "HUF", RO: "RON", BG: "BGN",
  IN: "INR", SG: "SGD", HK: "HKD", JP: "JPY", KR: "KRW", CN: "CNY", AE: "AED", SA: "SAR", ZA: "ZAR", BR: "BRL", MX: "MXN", IL: "ILS", TR: "TRY", TH: "THB", MY: "MYR", PH: "PHP", ID: "IDR",
  ...Object.fromEntries(EURO.map((r) => [r, "EUR"])),
};

/** Currency a visitor most likely pays in, from a BCP 47 locale ("en-CA" -> CAD). */
export function currencyForLocale(locale: string | null | undefined): string | undefined {
  const region = locale?.split(/[-_]/)[1]?.toUpperCase();
  return region && region.length === 2 ? REGION_CURRENCY[region] : undefined;
}

const CURRENCY_KEY = "gate-widget-currency";

export function rememberedCurrency(): string | undefined {
  try { return globalThis.localStorage?.getItem(CURRENCY_KEY) ?? undefined; } catch { return undefined; }
}

export function rememberCurrency(code: string): void {
  try { globalThis.localStorage?.setItem(CURRENCY_KEY, code); } catch { /* private mode */ }
}
