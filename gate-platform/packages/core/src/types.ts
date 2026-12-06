import type { PricingSettings } from "./fx.js";
import type { Currency, MinorUnits } from "@gate/ledger";
import type { PaymentMode, PayoutDestination, Pricing, SplitResult, SplitRule } from "@gate/pricing";
import type { ChangePolicy } from "./policy.js";
import type { CourseCategory } from "./categories.js";

export interface Organization {
  id: string;
  name: string;
  /** ISO 3166-1 alpha-2. Drives entity (US -> Delaware, EU -> Lithuania, AE -> UAE). */
  country: string;
  currency: Currency;
  payoutDestination: PayoutDestination;
  passFeeToAttendee: boolean;
  /** Connected account at the payments provider (e.g. Stripe acct_...). */
  paymentsAccountRef?: string;
  /**
   * Last known state of that account. An account exists as soon as setup starts; it is
   * only ready once the provider enables both charges and payouts.
   */
  paymentsStatus?: PaymentsStatus;
  /**
   * How card payments flow; absent = protected. Protected: EnrollClass charges learners and
   * holds the money until delivery (paymentsAccountRef receives transfers). Direct: learners
   * pay the organizer's own Stripe account (directAccountRef) and EnrollClass takes a fee.
   */
  paymentMode?: PaymentMode;
  /** The organizer's own Stripe account for Direct mode (a separate account: the organizer pays card fees and carries disputes). */
  directAccountRef?: string;
  directStatus?: PaymentsStatus;
  /** Instructor view and control; absent means DEFAULT_INSTRUCTOR_ACCESS. */
  instructorAccess?: InstructorAccess;
  /** Listed on EnrollClass's class finder (absent = listed). Bookings that come through it carry the referral fee. */
  marketplaceListing?: boolean;
  /** Learners may buy the flexible-ticket upgrade (absent = off): full refund until 24 hours before the start, backed by the organizer. */
  flexibleTickets?: boolean;
  /** Company logo (square works best) shown in Find a class, on course pages and in the schedule widget. */
  logoUrl?: string;
  /** Brand colour for the organizer's class pages and checkout (#RRGGBB). */
  accentColor?: string;
  /** Learners may ask for an invoice at checkout (seats held until it's due). Default on. */
  checkoutInvoices?: boolean;
  /** Public profile address: enrollclass.com/o/<slug>. Unique, lowercase. */
  slug?: string;
  /** What the public profile shows about the organizer. */
  profile?: OrganizationProfile;
  /** A timed sale on all the organizer's classes (e.g. Black Friday), applied to every price shown and charged. */
  sale?: OrganizationSale;
  /** Default split rules applied to every event unless the event overrides. */
  splitRules: SplitRule[];
  /** Transfer / cancel / substitute rules; courses may override. */
  changePolicy?: ChangePolicy;
  /** When organizer-side funds become payable: immediately on payment, or after the cohort is delivered. */
  releasePolicy: ReleasePolicy;
  /** Hours after the cohort ends before held funds release. */
  releaseGraceHours: number;
  /** Days before start at which a cohort below its minimum enrolment is flagged at risk. */
  minEnrollmentDecisionDays: number;
  /** Presentment currencies, FX fallback and stored rates; absent = base currency only. */
  pricing?: PricingSettings;
  /** A training company with a team, or an independent instructor (an organization of one). */
  kind?: "company" | "individual";
  apiKeyHash: string;
  createdAt: Date;
}

export type ReleasePolicy = "immediate" | "on_delivery";
export type PaymentsStatus = { ready: boolean; chargesEnabled: boolean; payoutsEnabled: boolean; detailsSubmitted: boolean; requirementsDue: string[]; disabledReason?: string; checkedAt: Date };
export type PartyKind = "venue" | "vendor" | "promoter" | "tax_reserve" | "instructor";
export interface Party {
  id: string;
  organizationId: string;
  name: string;
  kind: PartyKind;
  paymentsAccountRef?: string;
  /** Instructors: shown on class pages ("AI-Native SPCT · Founder"), with a short bio and a photo. */
  title?: string;
  bio?: string;
  photoUrl?: string;
  createdAt: Date;
}

/** A course is the evergreen, canonical thing a provider teaches. Cohorts are its dated instances. */
export interface Course {
  id: string;
  organizationId: string;
  /** URL-safe, unique per organization, e.g. "leading-safe". */
  slug: string;
  name: string;
  description?: string;
  /** e.g. "Scaled Agile", "Scrum.org", "PMI". Drives roster export formats later. */
  certificationBody?: string;
  durationDays?: number;
  changePolicy?: ChangePolicy;
  /** Pre-work text sent two weeks before each cohort. */
  prework?: string;
  /** Post-class survey link sent after the cohort ends. */
  surveyUrl?: string;
  /** Cover image (2:1 banner) shown on the public page, widget and JSON-LD. */
  imageUrl?: string;
  /** Digital badge learners earn, issued on an outside platform. */
  badge?: CourseBadge;
  /** Topic in EnrollClass's class finder; guessed from the name when not set. */
  category?: CourseCategory;
  /** Teaching language, ISO 639-1 ("en", "es", "fr"). */
  language?: string;
  /** What the public class page shows beyond the basics, and the extra content for it. */
  page?: CoursePage;
  createdAt: Date;
}

/** A sale in steps: from `startsAt`, each step's percentage (basis points) applies until its `until`. */
export interface OrganizationSale {
  /** Shown to learners, e.g. "Black Friday". */
  label: string;
  startsAt: Date;
  steps: Array<{ until: Date; bps: number }>;
}

export interface OrganizationProfile {
  /** Wide cover image (1600×440); also the default class banner. */
  coverUrl?: string | undefined;
  about?: string | undefined;
  website?: string | undefined;
  /** e.g. "SAFe® Platinum SPCT Partner". */
  partnerLevel?: string | undefined;
  basedIn?: string | undefined;
  /** e.g. "Online, Toronto, Montreal". */
  teachesIn?: string | undefined;
}

/** Optional sections of the class page. Unset means: on when there is something to show. */
export type CoursePageModule = "banner" | "logo" | "badge" | "video" | "agenda" | "included" | "instructor" | "seats";
/** "seats": seats-left counts and the seat map; off shows only "Sold out" when a date is full. */
export const COURSE_PAGE_MODULES: readonly CoursePageModule[] = ["banner", "logo", "badge", "video", "agenda", "included", "instructor", "seats"];

export interface CoursePage {
  /** One line under the title; the description is used when absent. */
  tagline?: string | undefined;
  /** YouTube or Vimeo link for the preview video. */
  videoUrl?: string | undefined;
  /** Topics per day: agenda[0] is day 1. Times come from each date's sessions. */
  agenda?: string[][] | undefined;
  /** "What you leave with": certificate, badge, workbook, exam eligibility... */
  included?: Array<{ title: string; note?: string | undefined }> | undefined;
  /** Sections the organizer switched off (false) or on (true). */
  modules?: Partial<Record<CoursePageModule, boolean | undefined>> | undefined;
}

/**
 * Paid placement in the class finder. "category": first in its topic; "top": the Featured row
 * on every visit. Paid by card up front; runs for whole weeks from the moment it is paid.
 */
export interface Promotion {
  id: string;
  organizationId: string;
  courseId: string;
  placement: "category" | "top";
  weeks: number;
  amountMinor: MinorUnits;
  currency: Currency;
  status: "pending_payment" | "active" | "failed";
  paymentRef?: string;
  startsAt?: Date;
  endsAt?: Date;
  createdAt: Date;
}

/** "own": a badge image the organizer uploaded, issued with EnrollClass certificates (no outside platform). */
export type BadgePlatform = "credly" | "accredible" | "badgr" | "certopus" | "other" | "own";
export interface CourseBadge {
  platform: BadgePlatform;
  name: string;
  /** Public page of the badge (template) on the platform; optional for "own" badges. */
  url?: string;
  imageUrl?: string;
}

export interface MeetingInfo {
  provider: "zoom" | "teams" | "manual";
  meetingId: string;
  joinUrl: string;
  hostUrl?: string | undefined;
  passcode?: string | undefined;
}

export type DeliveryFormat = "live_virtual" | "in_person" | "hybrid" | "self_paced";

export interface Session {
  startsAt: Date;
  endsAt: Date;
  title?: string;
}

export type EventStatus = "draft" | "live" | "ended" | "cancelled";
/**
 * An Event is a sellable dated thing. When `courseId` is set it is a cohort
 * of that course (schema.org CourseInstance). Sessions carry the day-by-day
 * schedule in the cohort's time zone.
 */
export interface Event {
  id: string;
  organizationId: string;
  courseId?: string;
  name: string;
  startsAt: Date;
  endsAt?: Date;
  /** IANA time zone, e.g. "America/Toronto". */
  timezone: string;
  format: DeliveryFormat;
  sessions: Session[];
  /** Parties of kind "instructor" teaching this cohort. */
  instructorIds: string[];
  /** Below this, the cohort is at risk of cancellation (sprint 6 uses it). */
  minEnrollment?: number;
  meeting?: MeetingInfo;
  /** Flat fees paid to instructors (or other parties) from the organizer's share when the cohort is delivered. */
  instructorFees?: Array<{ partyId: string; amountMinor: MinorUnits }>;
  atRiskAt?: Date;
  cancelledAt?: Date;
  cancelReason?: string;
  currency: Currency;
  status: EventStatus;
  splitRules?: SplitRule[];
  createdAt: Date;
}

/** Early-bird window: until `until`, the tier price applies. */
export interface PriceTier {
  until: Date;
  priceMinor: MinorUnits;
  /** Regional prices for the tier; falls back to priceMinor in the event currency. */
  prices?: Record<string, MinorUnits>;
}

export interface TicketType {
  id: string;
  eventId: string;
  organizationId: string;
  name: string;
  /** Price in the event's base currency. */
  priceMinor: MinorUnits;
  /** Regional price list: currency -> minor units. Buyers pay in a listed currency or the base currency. */
  prices?: Record<string, MinorUnits>;
  earlyBird?: PriceTier;
  quantity: number;
  sold: number;
}

export interface Attendee {
  email: string;
  name?: string | undefined;
  company?: string | undefined;
  jobTitle?: string | undefined;
  /** IANA zone the learner joins from, for reminders and calendar invites. */
  timeZone?: string | undefined;
  /** The learner's own "ready for class" answers. Never blocks a booking. */
  readyChecks?: ReadyChecks | undefined;
}

export interface ReadyChecks {
  camera?: boolean | undefined;
  connection?: boolean | undefined;
  calendar?: boolean | undefined;
  prework?: boolean | undefined;
}

export type SeatStatus = "reserved" | "confirmed" | "cancelled" | "transferred";
/** One learner in one cohort. The unit that gets rostered, transferred, certified. */
export interface Seat {
  id: string;
  organizationId: string;
  orderId: string;
  eventId: string;
  ticketTypeId: string;
  attendee: Attendee;
  status: SeatStatus;
  createdAt: Date;
  confirmedAt?: Date;
  /** Set when this seat replaced one on another cohort. */
  transferredFromSeatId?: string;
  /** Set on the old seat after a transfer. */
  transferredToSeatId?: string;
  /** Previous attendees, most recent last. */
  substitutions?: Array<{ from: Attendee; at: Date }>;
  cancelledAt?: Date;
  attendance?: Attendance;
  /** Set when the attendee's ticket was scanned or checked in by hand at the door. */
  checkedInAt?: Date;
}

export type AttendanceStatus = "present" | "partial" | "absent" | "unknown";
export interface Attendance {
  status: AttendanceStatus;
  minutes: number;
  sessionsAttended: number;
  source: "provider" | "manual" | "none";
  updatedAt: Date;
}

export interface Certificate {
  id: string;
  organizationId: string;
  seatId: string;
  eventId: string;
  courseName: string;
  attendeeName: string;
  attendeeEmail: string;
  issuedAt: Date;
  /** Unguessable public verification code. */
  verifyCode: string;
  revokedAt?: Date;
  /** "attendance" (was there) or "completion" (default). */
  kind?: "attendance" | "completion";
  /** Scheduled contact hours of the cohort, shown on the certificate. */
  hours?: number;
  /**
   * The EnrollClass verified badge awarded with this certificate, frozen at issue time so the
   * signed credential never changes when the course or organization is edited later.
   */
  badge?: CertificateBadge;
}

/**
 * A verified badge issued outside a class: imported from another badge platform (Credly,
 * Accredible, Badgr…) for someone who already holds it, or issued directly by the organizer.
 * It verifies, downloads and shares exactly like a badge earned in a class.
 */
export interface BadgeAward {
  id: string;
  organizationId: string;
  /** The course (badge program) whose verified badge this is. */
  courseId: string;
  badge: CertificateBadge;
  recipientName: string;
  recipientEmail: string;
  /** For imports, the original issue date from the other platform. */
  issuedAt: Date;
  verifyCode: string;
  revokedAt?: Date;
  source: "import" | "direct";
  /** The platform an import came from, e.g. "credly". */
  importedFrom?: string;
  /** Counts toward the badges-only fee: direct awards do, imports are free. */
  billable: boolean;
  notifiedAt?: Date;
  createdAt: Date;
}

export interface CertificateBadge {
  courseId: string;
  name: string;
  imageUrl: string;
  description: string;
  criteria: string;
  issuerName: string;
}

export type SequenceStep = "prework_t14" | "reminder_t7" | "reminder_t1" | "day_of" | "survey" | "certificate";
export interface MessageLogEntry {
  key: string;
  step: SequenceStep;
  organizationId: string;
  eventId: string;
  seatId?: string;
  to: string;
  sentAt: Date;
}

export type SeatTransferStatus = "pending_payment" | "completed" | "failed";
export interface SeatTransfer {
  id: string;
  organizationId: string;
  fromSeatId: string;
  toEventId: string;
  toTicketTypeId: string;
  /** Policy fee plus any price difference, in the order's currency. */
  feeMinor: MinorUnits;
  currency: Currency;
  status: SeatTransferStatus;
  paymentRef?: string;
  /** Set when the fee was charged on the organizer's own Stripe account (Direct mode). */
  chargeAccountRef?: string;
  toSeatId?: string;
  createdAt: Date;
  completedAt?: Date;
}

export type WaitlistStatus = "waiting" | "offered" | "converted" | "expired" | "cancelled";
export interface WaitlistEntry {
  id: string;
  organizationId: string;
  eventId: string;
  ticketTypeId: string;
  email: string;
  name?: string;
  quantity: number;
  status: WaitlistStatus;
  createdAt: Date;
  offeredAt?: Date;
  offerExpiresAt?: Date;
  convertedOrderId?: string;
}

export interface BillingAddress {
  /** ISO 3166-1 alpha-2. */
  country: string;
  /** Province / state code, e.g. "ON", "CA". */
  region?: string | undefined;
  postalCode?: string | undefined;
  city?: string | undefined;
  line1?: string | undefined;
  /** VAT / GST / TRN number; enables B2B reverse charge where applicable. */
  taxId?: string | undefined;
}

export interface CorporateAccount {
  id: string;
  organizationId: string;
  name: string;
  billingEmail: string;
  address: BillingAddress;
  /** Buyers that require a purchase order number on every invoice. */
  poRequired: boolean;
  netTermsDays: number;
  currency: Currency;
  createdAt: Date;
}

export type PaymentMethod = "card" | "invoice";
export type OrderStatus = "pending" | "paid" | "refunded" | "partially_refunded" | "failed" | "cancelled";
export interface Order {
  id: string;
  organizationId: string;
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  buyerEmail: string;
  attendees: Attendee[];
  currency: Currency;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  corporateAccountId?: string;
  billingAddress?: BillingAddress;
  pricing: Pricing;
  splits: SplitResult;
  paymentRef?: string;
  /** Direct: the card payment lives on the organizer's own Stripe account; nothing is held or transferred. */
  settlement?: "direct";
  /** The connected account that took the charge (Direct mode), for refunds. */
  chargeAccountRef?: string;
  transferRefs: Record<string, string>;
  refundedMinor: MinorUnits;
  /** Organizer-side money (organizer + split parties) still held pending delivery. */
  heldMinor: MinorUnits;
  fundsStatus: "none" | "held" | "released";
  releasedAt?: Date;
  idempotencyKey?: string;
  /** When the buyer ticked "18 or older and agree to the terms" at checkout. */
  termsAcceptedAt?: Date;
  createdAt: Date;
  paidAt?: Date;
}

export type PayoutMethod = "bank_transfer" | "wire" | "cheque" | "other";
/** Money leaving the platform to the organizer or a party, recorded against their payable. */
export interface Payout {
  id: string;
  organizationId: string;
  /** Absent = the organizer itself. */
  partyId?: string;
  currency: Currency;
  amountMinor: MinorUnits;
  method: PayoutMethod;
  reference?: string;
  createdAt: Date;
}

export type InvoiceStatus = "issued" | "partially_paid" | "paid" | "void";
export type InvoicePaymentMethod = "bank_transfer" | "wire" | "ach" | "card" | "cheque" | "other";
export interface InvoicePayment {
  id: string;
  amountMinor: MinorUnits;
  method: InvoicePaymentMethod;
  reference?: string | undefined;
  receivedAt: Date;
}
/** A B2B invoice for one order. Cash is recognised in the ledger as it arrives. */
export interface Invoice {
  id: string;
  organizationId: string;
  orderId: string;
  corporateAccountId?: string;
  /** Human number, sequential per organization: INV-2026-0001. */
  number: string;
  poNumber?: string;
  currency: Currency;
  subtotalMinor: MinorUnits;
  taxMinor: MinorUnits;
  totalMinor: MinorUnits;
  paidMinor: MinorUnits;
  status: InvoiceStatus;
  issuedAt: Date;
  dueAt: Date;
  payments: InvoicePayment[];
  /** Card payment attempt in flight (provider ref), if any. */
  cardPaymentRef?: string;
  /** Payment reminders already emailed to the billing contact. */
  reminders?: Array<{ step: InvoiceReminderStep; sentAt: Date }>;
  /** Asked for by a learner at checkout: voided and its seats released if unpaid when due. */
  selfService?: boolean;
  createdAt: Date;
}

/** When EnrollClass chases an open invoice: 3 days before it's due, on the day, then 7, 14 and 30 days late. */
export type InvoiceReminderStep = "due_soon" | "due" | "overdue_7" | "overdue_14" | "overdue_30";

export type RefundStatus = "pending" | "succeeded" | "failed";
export interface Refund {
  id: string;
  orderId: string;
  organizationId: string;
  amountMinor: MinorUnits;
  reason: string;
  status: RefundStatus;
  paymentRefundRef?: string;
  createdAt: Date;
}

/**
 * scope "own": instructors see and run only the classes they are assigned to; "all": every class.
 * publish "approval": classes an instructor creates start as drafts until an owner or admin publishes them.
 */
export interface InstructorAccess {
  scope: "own" | "all";
  publish: "direct" | "approval";
}
export const DEFAULT_INSTRUCTOR_ACCESS: InstructorAccess = { scope: "own", publish: "direct" };
