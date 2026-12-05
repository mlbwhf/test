// Typed HTTP client for the EnrollClass platform's PUBLIC (learner-facing) API.
//
// Separate from lib/api.ts on purpose: this client never sends the organizer
// api key. The seat id plus the attendee's email are the only credential, so
// the pages under /my can be opened straight from a confirmation email.
//
// Server-side only (server components and server actions in app/my), so the
// base URL is resolved at request time and nothing here reaches a browser
// bundle. Only type imports are taken from lib/api.

import {
  apiBaseUrl,
  type Course,
  type Event,
  type ApiErrorInfo,
  type ApiResult,
  type Attendee,
  type EventFormat,
  type EventStatus,
  type OrganizationProfile,
  type SeatStatus,
  type Session,
} from "@/lib/api";

export type PublicSeat = {
  id: string;
  status: SeatStatus;
  attendee: Attendee;
  orderId: string;
  eventId: string;
  /** Present once this seat has been moved to another cohort. */
  transferredToSeatId?: string | null;
};

export type PublicEvent = {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  format: EventFormat;
  sessions: Session[];
  currency: string;
  status: EventStatus;
};

export type PublicCourse = { id: string; slug: string; name: string };

export type PublicOrganization = { id: string; name: string };

export type SeatPolicy = {
  transfer: { allowed: boolean; feeMinor: number; freeUntil: string | null };
  cancel: { allowed: boolean; refundBps: number; refundMinor: number; fullRefundUntil: string | null };
  substitute: { allowed: boolean; until: string | null };
};

export type TransferOption = {
  eventId: string;
  name: string;
  startsAt: string;
  endsAt: string | null;
  timezone: string;
  remaining: number;
  priceDeltaMinor: number;
  feeMinor: number;
};

export type SeatView = {
  seat: PublicSeat;
  event: PublicEvent;
  course: PublicCourse | null;
  organization: PublicOrganization;
  policy: SeatPolicy;
  transferOptions: TransferOption[];
  calendarUrl: string;
  /** Signed link to this seat's ticket page. */
  ticketUrl: string;
};

export type TicketStatus = "valid" | "checked_in" | "pending" | "cancelled" | "transferred";
export type TicketView = {
  ticket: { seatId: string; code: string; status: TicketStatus; checkedInAt: string | null; attendee: Attendee; ticketTypeName: string; orderId: string };
  event: PublicEvent;
  course: (PublicCourse & { durationDays: number | null; imageUrl: string | null; description: string | null }) | null;
  organization: PublicOrganization;
  links: { ticket: string; checkIn: string; qrSvg: string; qrPng: string; calendar: string };
};

export type SubstituteInput = { email: string; attendee: Attendee };
export type SubstituteResult = { seat: PublicSeat };

export type TransferInput = { email: string; toEventId: string };
export type TransferStatus = "completed" | "pending_payment";
export type TransferResult = {
  seat: PublicSeat | null;
  transfer: { id: string; status: TransferStatus; feeMinor: number; paymentRef?: string | null };
  clientSecret: string | null;
  /** Direct payments: the organizer's own Stripe account that takes the fee. */
  stripeAccount?: string | null;
};

export type CancelInput = { email: string; reason?: string };
export type CancelResult = {
  seat: PublicSeat;
  refund: { amountMinor: number; status: string } | null;
};

export type DevPaymentResult = { handled: boolean; reason?: string };

type ErrorEnvelope = { error?: { code?: string; message?: string; hint?: string } };

async function request<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (body !== undefined) headers["content-type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch (err) {
    return {
      ok: false,
      error: {
        kind: "unreachable",
        url: apiBaseUrl,
        message: err instanceof Error ? err.message : String(err),
      },
    };
  }

  const text = await res.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const envelope = (json ?? {}) as ErrorEnvelope;
    const info: ApiErrorInfo = {
      kind: "api",
      status: res.status,
      code: envelope.error?.code ?? `http_${res.status}`,
      message: envelope.error?.message ?? `${res.status} ${res.statusText || "Request failed"}`,
    };
    if (envelope.error?.hint) info.hint = envelope.error.hint;
    return { ok: false, error: info };
  }

  return { ok: true, data: json as T };
}

const enc = encodeURIComponent;

/** The QR as inline SVG markup, fetched server-side from the API (same origin rules as JSON). */
async function fetchSvg(path: string): Promise<string | null> {
  try {
    const res = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store" });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("image/svg+xml")) return null;
    const svg = await res.text();
    return svg.trimStart().startsWith("<svg") || svg.trimStart().startsWith("<?xml") ? svg : null;
  } catch {
    return null;
  }
}

export type PublicTicketType = { id: string; name: string; quantity: number; remaining: number; prices: Record<string, number>; regularPrices?: Record<string, number>; converted: string[]; earlyBirdUntil: string | null };
export type PublicInstructor = { id: string; name: string; title: string | null; bio: string | null; photoUrl: string | null };
/** An organizer sale running now: prices already include it; `until` ends this rate, `next` is the following step. */
export type PublicSale = { label: string; percentOff: number; until: string; endsAt: string; next: { percentOff: number; until: string } | null };
export type PublicCoursePage = {
  organization: { id: string; name: string; country: string; currency: string; currencies: string[]; ratesUpdatedAt: string | null; paymentMode?: "protected" | "direct"; flexibleTickets?: boolean; logoUrl?: string | null; accentColor?: string | null; profileHandle?: string; sale?: PublicSale | null; stripeAccount?: string | null };
  course: Course;
  /** Optional class page sections to show. */
  sections: Record<"banner" | "logo" | "badge" | "video" | "agenda" | "included" | "instructor" | "seats", boolean>;
  /** The same organizer's other versions of this certification (another language...) and their upcoming dates. */
  related?: { slug: string; name: string; language: string | null; dates: { dateSlug: string; startsAt: string; endsAt: string; timezone: string; format: string; full: boolean; seatsLeft: number | null }[] }[];
  /** dateSlug: the date's own page, /c/:org/:course/:dateSlug. */
  cohorts: { event: Event; dateSlug: string; ticketTypes: PublicTicketType[]; instructors: PublicInstructor[]; invoiceAvailable: boolean }[];
};

/** An organizer's public profile: /o/<slug>. */
export type PublicProfile = {
  organization: { id: string; name: string; slug: string | null; country: string; logoUrl: string | null; accentColor: string | null; profile: OrganizationProfile };
  verified: boolean;
  classes: { courseSlug: string; courseName: string; topic: string; imageUrl: string | null; eventId: string; dateSlug: string; startsAt: string; endsAt: string | null; timezone: string; format: EventFormat; currency: string; priceMinor: number | null; capacity: number; seatsLeft: number }[];
  instructors: { id: string; name: string; title: string | null; photoUrl: string | null }[];
  stats: { classesDelivered: number; learnersTrained: number };
};

/** What the page after checkout shows: tickets, sessions, where the money is. */
export type OrderSummary = {
  order: { id: string; status: string; paymentMethod: string; fundsStatus: "none" | "held" | "released"; quantity: number; currency: string; totalMinor: number; buyerEmail: string; settlement: string; createdAt: string };
  organization: { id: string; name: string; logoUrl: string | null; accentColor: string | null };
  event: Event;
  course: { slug: string; name: string; prework: string | null; badge: { platform: string; name: string; url?: string; imageUrl?: string } | null } | null;
  instructors: string[];
  capacity: number;
  delivered: boolean;
  invoice: { number: string; status: string; dueAt: string; totalMinor: number; paidMinor: number; currency: string } | null;
  seats: { id: string; status: string; attendee: Attendee; code: string; ticketUrl: string; qrSvg: string; calendarUrl: string }[];
};

export type CertificateView = {
  valid: boolean;
  attendeeName?: string;
  courseName?: string;
  cohort?: string;
  issuedAt?: string;
  organization?: string;
  kind?: "attendance" | "completion";
  hours?: number | null;
  startsAt?: string;
  endsAt?: string | null;
  timezone?: string;
  format?: string;
  instructors?: string[];
  certificationBody?: string | null;
  badge?: { platform: string; name: string; url?: string; imageUrl?: string } | null;
  /** The EnrollClass verified badge (Open Badges 3.0) issued with this certificate. */
  verifiedBadge?: { name: string; imageUrl: string; credentialUrl: string; jwtUrl: string; pngUrl: string } | null;
};

export type PublicInvoice = {
  number: string; status: "issued" | "partially_paid" | "paid" | "void"; currency: string; poNumber: string | null;
  totalMinor: number; paidMinor: number; taxMinor: number; dueAt: string; issuedAt: string;
  organization: string; account: string | null; cohort: string; course: string | null; startsAt: string; seats: number;
};

export type CredentialCheck = { valid: boolean; reason?: string; issuer?: string; achievement?: string; learner?: string; issuedAt?: string; certificateUrl?: string };

/** One fee component: basis points + fixed minor units per paid seat, optional cap. */
export type Fee = { bps: number; fixedMinor: number; capMinor: number | null };
export type FeeTable = { currencies: Record<string, { protected: Fee; direct: Fee; verifiedBadgeMinor: number; fxMarginBps: number; marketplaceBps: number; earlyRelease: { bps: number; minMinor: number }; flexible: { bps: number; platformShareBps: number }; promotion: { categoryWeekMinor: number; topWeekMinor: number } }> };

export const publicApi = {
  /** Who operates the service and where, for the legal pages. */
  getOperator: () => request<{ name: string; postalAddress: string | null; copyrightAgentEmail: string }>("GET", "/public/v1/operator"),
  /** EnrollClass's published fees per currency (protected: all-in; direct: our share only). */
  getFees: () => request<FeeTable>("GET", "/public/v1/fees"),
  /** A corporate invoice by its signed link token. */
  getInvoice: (token: string) => request<PublicInvoice>("GET", `/public/v1/invoices/${enc(token)}`),
  startInvoicePayment: (token: string) => request<{ clientSecret: string | null; paymentRef: string }>("POST", `/public/v1/invoices/${enc(token)}/card-payment`, {}),
  /** Checks a verified badge: its signed credential (vc+jwt) or a baked badge PNG (base64). */
  verifyCredential: (input: { jwt?: string; png?: string }) => request<CredentialCheck>("POST", "/public/v1/credentials/verify", input),
  /** Public verification of a certificate by its code. */
  getCertificate: (code: string) => request<CertificateView>("GET", `/public/v1/certificates/${enc(code)}`),
  /** A course's public page data: upcoming live cohorts with seats left and prices. */
  getCourse: (orgId: string, slug: string) => request<PublicCoursePage>("GET", `/public/v1/organizations/${enc(orgId)}/courses/${enc(slug)}`),

  /** An organizer's public profile by its address or organization id; 404 when there's none. */
  getProfile: (handle: string) => request<PublicProfile>("GET", `/public/v1/profiles/${enc(handle)}`),

  /** The post-checkout summary for the buyer who placed the order; 404 when the email doesn't match. */
  getOrderSummary: (orderId: string, buyerEmail: string) => request<OrderSummary>("GET", `/public/v1/orders/${enc(orderId)}/summary?buyerEmail=${enc(buyerEmail)}`),

  /** Ticket view by its signed token; 404 for unknown or forged tokens. */
  getTicket: (token: string) => request<TicketView>("GET", `/public/v1/tickets/${enc(token)}`),
  getTicketQrSvg: (token: string) => fetchSvg(`/public/v1/tickets/${enc(token)}/qr.svg`),

  /** Seat + cohort + policy bundle; 404 when `email` does not match the seat's attendee. */
  getSeat: (seatId: string, email: string) =>
    request<SeatView>("GET", `/public/v1/seats/${enc(seatId)}?email=${enc(email)}`),

  substitute: (seatId: string, input: SubstituteInput) =>
    request<SubstituteResult>("POST", `/public/v1/seats/${enc(seatId)}/substitute`, input),

  transfer: (seatId: string, input: TransferInput) =>
    request<TransferResult>("POST", `/public/v1/seats/${enc(seatId)}/transfer`, input),

  cancel: (seatId: string, input: CancelInput) =>
    request<CancelResult>("POST", `/public/v1/seats/${enc(seatId)}/cancel`, input),

  /** Non-production only: marks a pending payment as succeeded (no publishable key configured). */
  devSucceedPayment: (paymentRef: string) =>
    request<DevPaymentResult>("POST", `/public/v1/dev/payments/${enc(paymentRef)}/succeed`),
};

/** Path of the learner self-service page for a seat. */
export function seatPagePath(seatId: string, email: string): string {
  return `/my/seat/${enc(seatId)}?email=${enc(email)}`;
}
