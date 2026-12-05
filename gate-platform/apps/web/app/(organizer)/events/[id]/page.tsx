import Link from "next/link";
import {
  api,
  ATTENDANCE_STATUSES,
  MEETING_PROVIDER_LABELS,
  MEETING_PROVIDERS,
  ROSTER_FORMAT_LABELS,
  ROSTER_FORMATS,
  SEQUENCE_STEP_LABELS,
  type Course,
  type Event,
  type Meeting,
  type Party,
  type RegionalPrices,
  type TicketType,
} from "@/lib/api";
import { formatDateTimeInZone, formatMoney, formatTimeInZone, humanize, minorUnitDigits, zonedInputValues } from "@/lib/format";
import { EXTRA_DAY_ROWS, MAX_ATTENDEES, MAX_INSTRUCTOR_FEES, REGIONAL_PRICE_ROWS } from "@/lib/forms";
import { ActionForm } from "@/components/action-form";
import { createInvoiceOrderAction } from "@/app/(organizer)/money/invoice-actions";
import { RosterDownload } from "@/components/roster-download";
import { ApiNotice, Empty, StatusBadge } from "@/components/ui";
import { AccSection } from "@/components/accordion";
import { AccControls } from "@/components/acc-controls";
import { Tabs } from "@/components/tabs";
import { CopyButton } from "@/components/copy-button";
import {
  cancelCohortAction,
  createMeetingAction,
  createTicketTypeAction,
  changeTicketPriceAction,
  editClassAction,
  issueCertificatesAction,
  recordAttendanceAction,
  runSequencesAction,
  saveInstructorFeesAction,
  sellTestTicketAction,
  syncAttendanceAction,
} from "@/app/actions";

export const dynamic = "force-dynamic";

function RegionalPriceList({ prices }: { prices: RegionalPrices | null }) {
  const entries = Object.entries(prices ?? {});
  if (entries.length === 0) return <span className="muted">—</span>;
  return (
    <>
      {entries.map(([currency, minor], i) => (
        <span key={currency}>
          {i > 0 && <br />}
          {formatMoney(minor, currency)}
        </span>
      ))}
    </>
  );
}

/** Integer minor units as a plain major-unit form value, e.g. 50000 + "CAD" -> "500.00". */
function formatMajor(minor: number, currency: string): string {
  const digits = minorUnitDigits(currency);
  return (minor / 10 ** digits).toFixed(digits);
}

/** Base currency first, then every regional currency across the given ticket types. */
function sellableCurrencies(base: string, ticketTypes: TicketType[]): string[] {
  const set = new Set<string>([base]);
  for (const t of ticketTypes) {
    for (const c of Object.keys(t.prices ?? {})) set.add(c);
    for (const c of Object.keys(t.earlyBird?.prices ?? {})) set.add(c);
  }
  return [...set];
}

function RegionalPriceRows({ prefix }: { prefix: string }) {
  return (
    <div className="fields-row">
      {Array.from({ length: REGIONAL_PRICE_ROWS }, (_, i) => (
        <div key={i} className="fields-row">
          <label>
            Currency {i + 1}
            <input
              name={`${prefix}_${i}_currency`}
              maxLength={3}
              pattern="[A-Za-z]{3}"
              placeholder="USD"
              style={{ textTransform: "uppercase" }}
            />
          </label>
          <label>
            Price {i + 1}
            <input name={`${prefix}_${i}_price`} inputMode="decimal" placeholder="19.00" />
          </label>
        </div>
      ))}
    </div>
  );
}

function MeetingCard({ eventId, meeting }: { eventId: string; meeting: Meeting | null }) {
  if (!meeting) {
    return (
      <ActionForm action={createMeetingAction} submitLabel="Create meeting" pendingLabel="Creating…">
        <input type="hidden" name="eventId" value={eventId} />
        <div className="fields">
          <label>
            Provider
            <select name="provider" required defaultValue="zoom">
              {MEETING_PROVIDERS.map((p) => (
                <option key={p} value={p}>
                  {MEETING_PROVIDER_LABELS[p]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Join URL (required for a manual link)
            <input name="joinUrl" type="url" placeholder="https://…" />
          </label>
          <label>
            Host URL (optional)
            <input name="hostUrl" type="url" placeholder="https://…" />
          </label>
          <label>
            Passcode (optional)
            <input name="passcode" autoComplete="off" />
          </label>
        </div>
        <p className="hint">
          Zoom and Microsoft Teams meetings are created through the provider; leave the link fields blank for those.
          Pick &ldquo;Manual link&rdquo; to paste a meeting you set up yourself.
        </p>
      </ActionForm>
    );
  }

  return (
    <>
      <dl className="kv">
        <dt>Provider</dt>
        <dd>
          <StatusBadge status={meeting.provider} /> <span className="muted">{MEETING_PROVIDER_LABELS[meeting.provider]}</span>
        </dd>
        <dt>Meeting ID</dt>
        <dd>
          <code>{meeting.meetingId}</code>
        </dd>
        <dt>Join link</dt>
        <dd>
          <a href={meeting.joinUrl} target="_blank" rel="noreferrer">
            {meeting.joinUrl}
          </a>
        </dd>
        <dt>Host link</dt>
        <dd>
          {meeting.hostUrl ? (
            <a href={meeting.hostUrl} target="_blank" rel="noreferrer">
              {meeting.hostUrl}
            </a>
          ) : (
            <span className="muted">—</span>
          )}
        </dd>
        <dt>Passcode</dt>
        <dd>{meeting.passcode ? <code>{meeting.passcode}</code> : <span className="muted">—</span>}</dd>
      </dl>
      <p className="hint">Learners receive the link in the day-before and day-of emails.</p>
    </>
  );
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const meRes = await api.me();
  const canMoney = meRes.ok && meRes.data.permissions.includes("money:write");
  const isTeam = meRes.ok && meRes.data.organization?.kind !== "individual";
  const [eventRes, ticketTypesRes, seatsRes, attendanceRes, certificatesRes, messagesRes, partiesRes, companiesRes] =
    await Promise.all([
      api.getEvent(id),
      api.listTicketTypes(id),
      api.listSeats(id),
      api.listAttendance(id),
      api.listCertificates(id),
      api.listMessages(id),
      api.listParties(),
      canMoney ? api.listCorporateAccounts() : Promise.resolve(null),
    ]);

  if (!eventRes.ok) {
    return (
      <>
        <div className="page-header">
          <h1>Event</h1>
          <Link href="/events">← All events</Link>
        </div>
        <ApiNotice failure={eventRes.error} />
      </>
    );
  }

  const event = eventRes.data;
  const ticketTypes = ticketTypesRes.ok ? ticketTypesRes.data.items : [];
  const seats = seatsRes.ok ? seatsRes.data.items : [];
  const timezone = event.timezone || "UTC";
  const currencies = sellableCurrencies(event.currency, ticketTypes);
  const rosterHref = `/events/${encodeURIComponent(event.id)}/roster.csv`;
  const attendance = attendanceRes.ok ? attendanceRes.data.items : [];
  const certificates = certificatesRes.ok ? certificatesRes.data.items : [];
  const messages = messagesRes.ok ? messagesRes.data.items : [];
  const meeting = event.meeting ?? null;
  const canSync = meeting !== null && meeting.provider !== "manual";
  const cancelled = event.status === "cancelled" || Boolean(event.cancelledAt);
  const instructorFees = event.instructorFees ?? [];
  const parties: Party[] = partiesRes.ok ? partiesRes.data.items : [];
  const instructors = parties.filter((p) => p.kind === "instructor");
  const partyNames = new Map(parties.map((p) => [p.id, p.name]));
  const companies = companiesRes?.ok ? companiesRes.data.items : [];

  let course: Course | null = null;
  let transferTargets: Event[] = [];
  if (event.courseId) {
    const [courseRes, cohortsRes] = await Promise.all([api.getCourse(event.courseId), api.listCohorts(event.courseId)]);
    if (courseRes.ok) course = courseRes.data;
    if (cohortsRes.ok) transferTargets = cohortsRes.data.items.filter((c) => c.id !== event.id && c.status === "live");
  }


  const [overviewRes] = await Promise.all([api.eventOverview(event.id)]);
  const overview = overviewRes.ok ? overviewRes.data : null;
  const sold = ticketTypes.reduce((a, t) => a + t.sold, 0);
  const capacity = ticketTypes.reduce((a, t) => a + t.quantity, 0);
  const checkedIn = overview ? overview.attendees.filter((a) => a.checkedIn).length : 0;
  const msToStart = new Date(event.startsAt).getTime() - Date.now();
  const startsIn = cancelled ? "Cancelled" : msToStart <= 0 ? ((event.endsAt ? new Date(event.endsAt).getTime() : 0) > Date.now() ? "Running" : "Delivered") : msToStart < 86_400_000 ? `${Math.max(1, Math.round(msToStart / 3_600_000))} h` : `${Math.round(msToStart / 86_400_000)} days`;
  const firstSession = event.sessions[0];
  const cheapest = [...ticketTypes].sort((a, b) => a.priceMinor - b.priceMinor)[0];
  const setup = [event.sessions.length > 0, ticketTypes.length > 0, meeting !== null || event.format === "in_person", event.status === "live", Boolean(course)];
  const ready = setup.filter(Boolean).length;
  const canEdit = meRes.ok && meRes.data.permissions.includes("settings");
  const instructorParties = parties.filter((p) => p.kind === "instructor");
  // One row per day of the class, then empty rows for adding days.
  const dayRows: { date: string; from: string; to: string; endDate: string; title: string; blank: boolean }[] = event.sessions.map((s) => {
    const a = zonedInputValues(s.startsAt, timezone);
    const b = zonedInputValues(s.endsAt, timezone);
    return { date: a.date, from: a.time, to: b.time, endDate: b.date !== a.date ? b.date : "", title: s.title ?? "", blank: false };
  });
  const lastRow = dayRows[dayRows.length - 1];
  for (let i = 0; i < EXTRA_DAY_ROWS; i++) dayRows.push({ date: "", from: lastRow?.from ?? "09:00", to: lastRow?.to ?? "17:00", endDate: "", title: "", blank: true });

  return (
    <div className="manage" id="manage">
      <header className="manage-head">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/events">← All events</Link>
          {event.courseId && <Link href={`/courses/${encodeURIComponent(event.courseId)}`}>← Course{course ? `: ${course.name}` : ""}</Link>}
        </nav>
        <div className="manage-title">
          <h1>{event.name}</h1>
          {event.status === "live" && !cancelled ? (
            <span className="live-pill">
              <span className="live-dot" aria-hidden="true" /> Live
            </span>
          ) : (
            <StatusBadge status={event.status} />
          )}
          {event.atRiskAt && !cancelled && <span className="badge badge-at_risk">At risk since {formatDateTimeInZone(event.atRiskAt, timezone)}</span>}
          <span className="manage-actions">
            {overview?.publicUrl && (
              <a className="m-btn" href={overview.publicUrl} target="_blank" rel="noreferrer">
                Preview page ↗
              </a>
            )}
            {overview?.publicUrl && <CopyButton text={overview.publicUrl} label="Share" className="m-btn m-btn-ink" />}
          </span>
        </div>
        <p className="manage-meta">
          {formatDateTimeInZone(event.startsAt, timezone)}
          {event.endsAt ? ` → ${formatDateTimeInZone(event.endsAt, timezone)}` : ""} · {timezone} · {humanize(event.format)} · {event.currency} · {event.id}
        </p>
      </header>

      <div className="manage-body">
        {cancelled && (
          <div className="notice notice-error" role="alert">
            <strong>Cancelled{event.cancelledAt ? ` on ${formatDateTimeInZone(event.cancelledAt, timezone)}` : ""}.</strong>
            <span className="muted"> {event.cancelReason ? `Reason: ${event.cancelReason}` : "No reason recorded."}</span>
          </div>
        )}

        <div className="stat-strip">
          <div>
            <span>SEATS SOLD</span>
            <strong>
              {sold} / {capacity}
            </strong>
          </div>
          <div>
            <span>REVENUE</span>
            <strong>{overview?.money ? formatMoney(overview.money.grossMinor, overview.money.currency).replace(/\.00$/, "") : formatMoney(0, event.currency).replace(/\.00$/, "")}</strong>
          </div>
          <div>
            <span>STARTS IN</span>
            <strong>{startsIn}</strong>
          </div>
          <div>
            <span>CHECKED IN</span>
            <strong>{checkedIn > 0 || msToStart <= 0 ? `${checkedIn} / ${sold}` : "—"}</strong>
          </div>
        </div>

        <div className="setup-row">
          <span>SETUP · {ready} OF {setup.length} READY</span>
          <AccControls scope="manage" />
        </div>

        <AccSection
          id="sessions"
          n={1}
          title="Sessions"
          summary={`${event.sessions.length} session${event.sessions.length === 1 ? "" : "s"}${firstSession ? ` · ${formatDateTimeInZone(firstSession.startsAt, timezone)}` : ""} · ${event.instructorIds.length} instructor${event.instructorIds.length === 1 ? "" : "s"}`}
          chip={event.sessions.length ? "Ready" : "No sessions"}
          tone={event.sessions.length ? "green" : "amber"}
        >
        {event.sessions.length === 0 ? (
          <Empty>No sessions scheduled. Times shown in {timezone}.</Empty>
        ) : (
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Starts ({timezone})</th>
                    <th>Ends</th>
                  </tr>
                </thead>
                <tbody>
                  {event.sessions.map((s, i) => (
                    <tr key={`${s.startsAt}-${i}`}>
                      <td className="num">{i + 1}</td>
                      <td>{s.title ?? <span className="muted">—</span>}</td>
                      <td>{formatDateTimeInZone(s.startsAt, timezone)}</td>
                      <td>{formatTimeInZone(s.endsAt, timezone)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="hint">
              {event.minEnrollment !== null ? `Minimum enrollment ${event.minEnrollment}. ` : ""}
              {event.instructorIds.length} instructor{event.instructorIds.length === 1 ? "" : "s"} assigned.
            </p>
          </>
        )}
          {canEdit && !cancelled && (
            <details className="inline-create">
              <summary className="btn">Edit class</summary>
              <div className="inline-create-body">
                <ActionForm action={editClassAction} submitLabel="Save changes" pendingLabel="Saving…" wide>
                  <input type="hidden" name="eventId" value={event.id} />
                  <input type="hidden" name="timezone" value={timezone} />
                  <input type="hidden" name="dayRows" value={dayRows.length} />
                  <div className="fields">
                    <label>
                      Class name
                      <input name="name" required maxLength={200} defaultValue={event.name} />
                    </label>
                    {ticketTypes.map((t) => (
                      <label key={t.id}>
                        Seats{ticketTypes.length > 1 ? ` · ${t.name}` : ""}
                        <input name={`seats_${t.id}`} type="number" min={Math.max(1, t.sold)} step={1} required defaultValue={t.quantity} />
                      </label>
                    ))}
                  </div>
                  <fieldset>
                    <legend>Days and hours ({timezone})</legend>
                    {dayRows.map((r, i) => (
                      <div className="fields" key={i}>
                        {r.title && <input type="hidden" name={`day_${i}_title`} value={r.title} />}
                        <label>
                          {r.blank ? "Add a day" : `Day ${i + 1}`}
                          <input name={`day_${i}_date`} type="date" defaultValue={r.date} />
                        </label>
                        <label>
                          Starts
                          <input name={`day_${i}_from`} type="time" defaultValue={r.from} />
                        </label>
                        {r.endDate && (
                          <label>
                            Ends on
                            <input name={`day_${i}_endDate`} type="date" defaultValue={r.endDate} />
                          </label>
                        )}
                        <label>
                          Ends
                          <input name={`day_${i}_to`} type="time" defaultValue={r.to} />
                        </label>
                      </div>
                    ))}
                    <p className="hint">Clear a day&apos;s date to remove that day. Changing the days here moves this date only.</p>
                  </fieldset>
                  {instructorParties.length > 0 && (
                    <fieldset>
                      <legend>Instructors</legend>
                      <input type="hidden" name="hasInstructors" value="1" />
                      {instructorParties.map((p) => (
                        <label className="label-check" key={p.id}>
                          <input type="checkbox" name="instructorIds" value={p.id} defaultChecked={event.instructorIds.includes(p.id)} /> {p.name}
                        </label>
                      ))}
                    </fieldset>
                  )}
                  {course && (
                    <fieldset>
                      <legend>Apply to</legend>
                      <label className="label-check">
                        <input type="radio" name="scope" value="one" defaultChecked /> This date only
                      </label>
                      <label className="label-check">
                        <input type="radio" name="scope" value="upcoming" /> All upcoming {course.name} dates
                      </label>
                      <p className="hint">
                        For all dates, the name, daily hours, seats and instructors you change here also change on every upcoming date that had the same as this one. Dates you set differently, such as an evening batch, keep their own, and each date keeps its own days.
                      </p>
                    </fieldset>
                  )}
                  <p className="hint">People already registered aren&apos;t emailed about a change, so tell them yourself. Moving the first day also changes this date&apos;s page link. The description, page and badge are shared by all dates and are edited on the course.</p>
                </ActionForm>
              </div>
            </details>
          )}
        </AccSection>

        <AccSection
          id="tickets"
          n={2}
          title="Tickets"
          summary={ticketTypes.length ? `${ticketTypes.length} type${ticketTypes.length === 1 ? "" : "s"}${cheapest ? ` · ${cheapest.name} ${formatMoney(cheapest.priceMinor, event.currency).replace(/\.00$/, "")}` : ""} · ${sold} of ${capacity} sold` : "No ticket types yet"}
          chip={ticketTypes.length ? "Ready" : "Add tickets"}
          tone={ticketTypes.length ? "green" : "amber"}
          open
        >
          {ticketTypes.length > 0 && (
            <ul className="ticket-rows">
              {ticketTypes.map((t) => (
                <li key={t.id}>
                  <span>
                    <strong>{t.name}</strong>
                    <span className="mono">
                      {formatMoney(t.priceMinor, event.currency).replace(/\.00$/, "")} · {t.sold} of {t.quantity} sold
                    </span>
                  </span>
                  <span className="ticket-bar" aria-hidden="true">
                    <span style={{ width: `${Math.max(2, Math.round((t.sold / Math.max(1, t.quantity)) * 100))}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
          <details className="more-table">
            <summary>Prices, early bird and IDs</summary>
        {!ticketTypesRes.ok ? (
          <ApiNotice failure={ticketTypesRes.error} />
        ) : ticketTypes.length === 0 ? (
          <Empty>No ticket types yet. Add one below.</Empty>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th className="num">Base price</th>
                  <th className="num">Regional</th>
                  <th>Early bird</th>
                  <th className="num">Quantity</th>
                  <th className="num">Sold</th>
                  <th className="num">Remaining</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {ticketTypes.map((t) => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td className="num">{formatMoney(t.priceMinor, event.currency)}</td>
                    <td className="num">
                      <RegionalPriceList prices={t.prices} />
                    </td>
                    <td>
                      {t.earlyBird ? (
                        <>
                          {formatMoney(t.earlyBird.priceMinor, event.currency)}
                          {t.earlyBird.prices && Object.keys(t.earlyBird.prices).length > 0 && (
                            <>
                              {" "}
                              (
                              {Object.entries(t.earlyBird.prices)
                                .map(([c, m]) => formatMoney(m, c))
                                .join(", ")}
                              )
                            </>
                          )}
                          <br />
                          <span className="muted">until {formatDateTimeInZone(t.earlyBird.until, timezone)}</span>
                        </>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td className="num">{t.quantity}</td>
                    <td className="num">{t.sold}</td>
                    <td className="num">{t.quantity - t.sold}</td>
                    <td className="mono">{t.id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
          </details>
          {ticketTypes.length > 0 && meRes.ok && meRes.data.permissions.includes("settings") && (
            <details className="inline-create">
              <summary className="btn">Change price</summary>
              <div className="inline-create-body">
                <ActionForm action={changeTicketPriceAction} submitLabel="Save price" pendingLabel="Saving…" wide>
                  <input type="hidden" name="eventId" value={event.id} />
                  <input type="hidden" name="currency" value={event.currency} />
                  <div className="fields">
                    <label>
                      Ticket
                      <select name="ticketTypeId" defaultValue={ticketTypes[0]!.id}>
                        {ticketTypes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} · {formatMoney(t.priceMinor, event.currency).replace(/\.00$/, "")}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      New price ({event.currency})
                      <input name="price" required inputMode="decimal" placeholder="2899" />
                    </label>
                  </div>
                  {course && (
                    <label className="label-check">
                      <input type="checkbox" name="upcomingDates" defaultChecked /> Also change it on every upcoming {course.name} date with the same ticket and price
                    </label>
                  )}
                  <p className="hint">Seats already sold keep the price they paid. Early-bird and regional prices stay as they are.</p>
                </ActionForm>
              </div>
            </details>
          )}
          <details className="inline-create">
            <summary className="btn">+ New ticket type</summary>
            <div className="inline-create-body">
        <ActionForm action={createTicketTypeAction} submitLabel="Create ticket type" pendingLabel="Creating…" wide>
          <input type="hidden" name="eventId" value={event.id} />
          <input type="hidden" name="currency" value={event.currency} />
          <input type="hidden" name="timezone" value={timezone} />
          <div className="fields">
            <label>
              Name
              <input name="name" required placeholder="General admission" />
            </label>
            <label>
              Price ({event.currency})
              <input name="price" required inputMode="decimal" placeholder="25.00" />
            </label>
            <label>
              Quantity
              <input name="quantity" type="number" min={1} step={1} required defaultValue={100} />
            </label>
          </div>

          <details className="toggle-pill">
            <summary>+ Regional prices</summary>
          <fieldset>
            <legend>Regional prices (optional)</legend>
            <p className="hint">Fixed prices in other currencies, in major units. Leave blank to sell only in {event.currency}.</p>
            <RegionalPriceRows prefix="regional" />
          </fieldset>
          </details>

          <details className="toggle-pill">
            <summary>+ Early bird</summary>
          <fieldset>
            <legend>Early bird (optional)</legend>
            <div className="fields">
              <label>
                Until (end of day, {timezone})
                <input name="earlyBirdUntil" type="date" />
              </label>
              <label>
                Early-bird price ({event.currency})
                <input name="earlyBirdPrice" inputMode="decimal" placeholder="19.00" />
              </label>
            </div>
            <p className="hint">Optional early-bird regional prices:</p>
            <RegionalPriceRows prefix="eb_regional" />
          </fieldset>
          </details>
        </ActionForm>
            </div>
          </details>
        </AccSection>

        <AccSection
          id="learners"
          n={3}
          title="Learners"
          summary={`${seats.length} seat${seats.length === 1 ? "" : "s"} · roster export for SAFe Studio, Scrum.org and more`}
          chip={seats.length ? `${seats.length} enrolled` : "None yet"}
          tone={seats.length ? "green" : "amber"}
        >
        <div className="section-actions">
          <span className="muted">
            {seatsRes.ok
              ? `${seats.length} seat${seats.length === 1 ? "" : "s"}`
              : "Seats unavailable"}
          </span>
          <RosterDownload
            href={rosterHref}
            defaultFormat="default"
            formats={ROSTER_FORMATS.map((f) => ({ value: f, label: ROSTER_FORMAT_LABELS[f] }))}
          />
          <span className="hint">Column layout follows the chosen format (SAFe Studio and Scrum.org match their import templates).</span>
        </div>
        {!seatsRes.ok ? (
          <ApiNotice failure={seatsRes.error} />
        ) : seats.length === 0 ? (
          <Empty>No seats yet. Sell a ticket below to add attendees to the roster.</Empty>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Company</th>
                  <th>Status</th>
                  <th>Order</th>
                </tr>
              </thead>
              <tbody>
                {seats.map((s) => (
                  <tr key={s.id}>
                    <td>{s.attendee.name ?? <span className="muted">—</span>}</td>
                    <td>{s.attendee.email}</td>
                    <td>{s.attendee.company ?? <span className="muted">—</span>}</td>
                    <td>
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="mono">{s.orderId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </AccSection>

        <AccSection
          id="delivery"
          n={4}
          title="Delivery"
          summary="Meeting, attendance, certificates, messages"
          chip={meeting ? "Meeting ready" : event.format === "in_person" ? "In person" : "No meeting yet"}
          tone={meeting || event.format === "in_person" ? "green" : "amber"}
        >
          <Tabs
            tabs={["Meeting", "Attendance", "Certificates", "Messages"]}
            panels={[
              <MeetingCard key="m" eventId={event.id} meeting={meeting} />,
              <div key="a">
          <div className="section-actions">
            {canSync ? (
              <ActionForm action={syncAttendanceAction} submitLabel="Sync from meeting" pendingLabel="Syncing…" inline>
                <input type="hidden" name="eventId" value={event.id} />
              </ActionForm>
            ) : (
              <>
                <button type="button" className="btn btn-primary" disabled>
                  Sync from meeting
                </button>
                <span className="hint">
                  {meeting === null
                    ? "Create a Zoom or Teams meeting first to pull attendance from the provider."
                    : "Manual meeting links have no provider report; mark attendance by hand below."}
                </span>
              </>
            )}
          </div>
          {!attendanceRes.ok ? (
            <ApiNotice failure={attendanceRes.error} />
          ) : attendance.length === 0 ? (
            <Empty>No attendance records yet. Seats appear here once tickets are sold.</Empty>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th className="num">Minutes</th>
                    <th className="num">Sessions</th>
                    <th>Status</th>
                    <th>Source</th>
                    <th>Override</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a) => (
                    <tr key={a.seatId}>
                      <td>{a.name ?? <span className="muted">—</span>}</td>
                      <td>{a.email}</td>
                      <td className="num">{a.minutes}</td>
                      <td className="num">{a.sessionsAttended}</td>
                      <td>
                        <StatusBadge status={a.status} />
                      </td>
                      <td>{a.source === "none" ? <span className="muted">—</span> : humanize(a.source)}</td>
                      <td>
                        <ActionForm action={recordAttendanceAction} submitLabel="Save" pendingLabel="Saving…" inline>
                          <input type="hidden" name="eventId" value={event.id} />
                          <input type="hidden" name="seatId" value={a.seatId} />
                          <select
                            name="status"
                            aria-label={`Attendance status for ${a.email}`}
                            defaultValue={a.status === "unknown" ? "present" : a.status}
                          >
                            {ATTENDANCE_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {humanize(st)}
                              </option>
                            ))}
                          </select>
                        </ActionForm>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
              </div>,
              <div key="c">
          {!certificatesRes.ok ? (
            <ApiNotice failure={certificatesRes.error} />
          ) : certificates.length === 0 ? (
            <Empty>No certificates issued yet.</Empty>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Issued</th>
                    <th>Verify code</th>
                    <th>Links</th>
                  </tr>
                </thead>
                <tbody>
                  {certificates.map((c) => (
                    <tr key={c.id}>
                      <td>{c.attendeeName || <span className="muted">—</span>}</td>
                      <td>{c.attendeeEmail}</td>
                      <td>{formatDateTimeInZone(c.issuedAt, timezone)}</td>
                      <td className="mono">{c.verifyCode}</td>
                      <td>
                        <a href={c.verifyUrl} target="_blank" rel="noreferrer">
                          Verify
                        </a>
                        {" · "}
                        <a href={c.viewUrl} target="_blank" rel="noreferrer">
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ActionForm action={issueCertificatesAction} submitLabel="Issue certificates" pendingLabel="Issuing…">
            <input type="hidden" name="eventId" value={event.id} />
            <label className="label-check">
              <input type="checkbox" name="onlyPresent" defaultChecked />
              Only learners marked present
            </label>
            <p className="hint">
              Learners who already hold a certificate for this cohort are skipped. Each certificate gets a verify
              code and is emailed as the &ldquo;Certificate&rdquo; sequence step.
            </p>
          </ActionForm>
              </div>,
              <div key="s">
                <p className="step-chips">
                  {["Pre-work T-14", "Reminder T-7", "Reminder T-1", "Day of", "Survey", "Certificate"].map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </p>
          {!messagesRes.ok ? (
            <ApiNotice failure={messagesRes.error} />
          ) : messages.length === 0 ? (
            <Empty>No sequence emails sent yet. Steps: pre-work (T-14), reminders (T-7, T-1), day of, survey, certificate.</Empty>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>To</th>
                    <th>Sent</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m.key}>
                      <td>{SEQUENCE_STEP_LABELS[m.step] ?? humanize(m.step)}</td>
                      <td>{m.to}</td>
                      <td>{formatDateTimeInZone(m.sentAt, timezone)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ActionForm action={runSequencesAction} submitLabel="Run due messages now" pendingLabel="Sending…">
            <input type="hidden" name="eventId" value={event.id} />
            <p className="hint">Sends every scheduled email that is due across all cohorts, instead of waiting for the next scheduled run.</p>
          </ActionForm>
              </div>,
            ]}
          />
        </AccSection>

        {canMoney && isTeam && (
          <AccSection
            id="pay"
            n={5}
            title="Instructor pay"
            summary={instructorFees.length ? instructorFees.map((f) => `${partyNames.get(f.partyId) ?? "Instructor"} ${formatMoney(f.amountMinor, event.currency).replace(/\.00$/, "")}`).join(" · ") : "No instructor pay set"}
            chip="Optional"
          >
            {!partiesRes.ok && <ApiNotice failure={partiesRes.error} />}
              <p className="hint">
                What you pay the instructors for teaching this cohort. It is subtracted from the cohort&apos;s profit on the Money page and recorded as owed to
                them until you record the payout. Learners never see it and ticket prices don&apos;t change.
              </p>
              {instructorFees.length > 0 && (
                <ul className="fees-list">
                  {instructorFees.map((f) => (
                    <li key={f.partyId}>
                      {partyNames.get(f.partyId) ?? <code>{f.partyId}</code>}: {formatMoney(f.amountMinor, event.currency)}
                    </li>
                  ))}
                </ul>
              )}
              {instructors.length === 0 ? (
                <p className="hint">
                  No instructors yet. <Link href="/instructors">Add one</Link>, or invite them from <Link href="/team">Team</Link>.
                </p>
              ) : (
                <ActionForm action={saveInstructorFeesAction} submitLabel="Save instructor pay" pendingLabel="Saving…" wide>
                  <input type="hidden" name="eventId" value={event.id} />
                  <input type="hidden" name="currency" value={event.currency} />
                  {Array.from({ length: Math.min(instructorFees.length + 1, MAX_INSTRUCTOR_FEES) }, (_, i) => {
                    const existing = instructorFees[i];
                    return (
                      <div key={i} className="fields-row">
                        <label>
                          Instructor
                          <select name={`fee_${i}_partyId`} defaultValue={existing?.partyId ?? ""}>
                            <option value="">Choose…</option>
                            {instructors.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Amount ({event.currency})
                          <input name={`fee_${i}_amount`} inputMode="decimal" placeholder="e.g. 500" defaultValue={existing ? formatMajor(existing.amountMinor, event.currency) : ""} />
                        </label>
                      </div>
                    );
                  })}
                  <p className="hint">To remove someone&apos;s pay, clear the amount and save. Up to {MAX_INSTRUCTOR_FEES} instructors per cohort.</p>
                </ActionForm>
              )}
          </AccSection>
        )}

        {canMoney && !cancelled && (
          <AccSection id="invoice" n={6} title="Invoice a company" summary="Hold seats for a company and send an invoice with a card pay link" chip="Tool">
          {ticketTypes.length === 0 ? (
            <Empty>Create a ticket type first.</Empty>
          ) : companies.length === 0 ? (
            <Empty>
              Add the company in <Link href="/money?tab=invoices">Money → Invoices</Link> first.
            </Empty>
          ) : (
            <ActionForm action={createInvoiceOrderAction} submitLabel="Issue invoice" pendingLabel="Issuing…" wide>
              <div className="fields">
                <label>
                  Company
                  <select name="corporateAccountId" required defaultValue={companies[0]?.id}>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — net {c.netTermsDays} days{c.poRequired ? ", PO required" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Ticket type
                  <select name="ticketTypeId" required defaultValue={ticketTypes[0]?.id}>
                    {ticketTypes.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {formatMoney(t.priceMinor, event.currency)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Seats
                  <input name="quantity" type="number" min={1} max={500} step={1} required defaultValue={1} />
                </label>
                <label>
                  PO number
                  <input name="poNumber" maxLength={80} />
                </label>
              </div>
              <label>
                Attendee emails (optional)
                <textarea name="attendees" rows={3} placeholder="one per line; unnamed seats go to the billing contact" />
              </label>
              <p className="hint">The seats are held now; the company gets the invoice by email with a card pay link and reminders.</p>
            </ActionForm>
          )}
          </AccSection>
        )}

        <AccSection id="test" n={7} title="Sell test ticket" summary="Create a manual order and send tickets" chip="Tool">
        {ticketTypes.length === 0 ? (
          <Empty>Create a ticket type first.</Empty>
        ) : (
          <ActionForm action={sellTestTicketAction} submitLabel="Create order" pendingLabel="Creating order…" wide>
            <input type="hidden" name="eventId" value={event.id} />
            <div className="fields">
              <label>
                Ticket type
                <select name="ticketTypeId" required defaultValue={ticketTypes[0]?.id}>
                  {ticketTypes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} — {formatMoney(t.priceMinor, event.currency)}
                      {t.prices && Object.keys(t.prices).length > 0 ? ` (+${Object.keys(t.prices).join(", ")})` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Currency
                <select name="currency" required defaultValue={event.currency}>
                  {currencies.map((c) => (
                    <option key={c} value={c}>
                      {c}
                      {c === event.currency ? " (base)" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity (1–{MAX_ATTENDEES})
                <input name="quantity" type="number" min={1} max={MAX_ATTENDEES} step={1} required defaultValue={1} />
              </label>
              <label>
                Buyer email
                <input name="buyerEmail" type="email" required placeholder="buyer@example.com" />
              </label>
            </div>

            <details className="toggle-pill">
              <summary>+ Attendee details</summary>
            <fieldset>
              <legend>Attendees</legend>
              <p className="hint">
                One row per seat; only the first <em>quantity</em> rows with an email are sent. A regional currency
                is only accepted when the chosen ticket type has a price in it.
              </p>
              {Array.from({ length: MAX_ATTENDEES }, (_, i) => (
                <div key={i} className="fields-row">
                  <label>
                    Attendee {i + 1} email
                    <input name={`attendee_${i}_email`} type="email" placeholder="attendee@example.com" />
                  </label>
                  <label>
                    Attendee {i + 1} name
                    <input name={`attendee_${i}_name`} placeholder="Full name" />
                  </label>
                </div>
              ))}
            </fieldset>
            </details>
          </ActionForm>
        )}
        </AccSection>

        {canMoney && (
          <AccSection id="cancel" n={8} title="Cancel cohort" summary={cancelled ? "This cohort is cancelled" : "Refund or transfer every paid seat"} chip="Danger" tone="coral">
          {cancelled ? (
            <Empty>This cohort is cancelled.</Empty>
          ) : (
            <div className="confirm-gate">
            <ActionForm action={cancelCohortAction} submitLabel="Cancel cohort" pendingLabel="Cancelling…" variant="danger" wide>
              <input type="hidden" name="eventId" value={event.id} />
              <input type="hidden" name="courseId" value={event.courseId ?? ""} />
              <label>
                Reason (shared with learners)
                <textarea name="reason" rows={3} required placeholder="Instructor unavailable; the cohort will not run." />
              </label>
              <label>
                Transfer learners to (optional)
                {transferTargets.length === 0 ? (
                  <span className="hint">
                    {event.courseId
                      ? "No other live cohort of this course; paid seats are refunded."
                      : "Not linked to a course; paid seats are refunded."}
                  </span>
                ) : (
                  <select name="transferToEventId" defaultValue="">
                    <option value="">— refund instead —</option>
                    {transferTargets.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} — {formatDateTimeInZone(c.startsAt, c.timezone)}
                      </option>
                    ))}
                  </select>
                )}
              </label>
              <label className="label-check">
                <input type="checkbox" name="confirm" />I understand this cancels the cohort and refunds or moves every
                paid seat.
              </label>
              <p className="hint">
                Learners are moved to the chosen cohort when one is picked; otherwise their orders are refunded. Unpaid
                seats are voided.
              </p>
            </ActionForm>
            </div>
          )}
          </AccSection>
        )}
      </div>
    </div>
  );
}
