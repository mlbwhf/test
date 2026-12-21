// @enrollclass/embed: an EnrollClass class schedule or registration form on any website.
//
// The widgets themselves are not in this package. They are loaded from EnrollClass when first
// used, so a site always shows the current version without a new install. This file is the typed
// way to load and mount them; ./react and ./elements build on it.

export type Language = "en" | "fr" | "es";

interface Common {
  /** Your organization ID (org_…), from the EnrollClass dashboard under Courses. */
  org: string;
  /** Language of the widget's own text. Default: the page's `<html lang>`, else English. */
  lang?: Language;
  /** Currency to show first (ISO 4217, e.g. "CAD"), when your prices include it. */
  currency?: string;
  /** Address of the EnrollClass API. Leave it out unless EnrollClass support gives you another. */
  api?: string;
}

/** The schedule: a list and month calendar of dates, with registration under the chosen date. */
export interface ScheduleOptions extends Common {
  /** Course address (e.g. "leading-safe"). Leave it out to show every course you run. */
  course?: string;
  /** Heading above the list (default "Schedules"). */
  title?: string;
  /** Colour of buttons and dark text (e.g. "#0b1320"). */
  ink?: string;
  /** Highlight colour (e.g. "#16a34a"). */
  accent?: string;
  /** false hides the next-date card beside the list. */
  sidebar?: boolean;
}

/** The registration form of one course on its own: dates, tickets and checkout. */
export interface RegistrationOptions extends Common {
  /** Course address (e.g. "leading-safe"). */
  course: string;
  /** Show only this date (evt_…). */
  event?: string;
}

/** What a mount gives back. */
export interface Mounted {
  /** Resolves once the widget has drawn its first content (or its error message). */
  ready: Promise<void>;
  /** Removes the widget from the element. */
  destroy(): void;
}

export const DEFAULT_API = "https://api.enrollclass.com";

interface Widget { ready: Promise<void> }
type Factory = (host: HTMLElement, options: Record<string, unknown>) => Widget;
interface Globals {
  GateSchedule?: { mountSchedule: Factory };
  GateWidget?: { mount: Factory };
}

const loading = new Map<string, Promise<void>>();

/** Adds a script to the page once, however many widgets ask for it. */
function load(src: string): Promise<void> {
  let pending = loading.get(src);
  if (!pending) {
    pending = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        loading.delete(src); // let a later mount try again
        script.remove();
        reject(new Error(`EnrollClass: could not load ${src}`));
      };
      document.head.append(script);
    });
    loading.set(src, pending);
  }
  return pending;
}

const base = (api: string | undefined) => (api ?? DEFAULT_API).replace(/\/+$/, "");
/** Leaves out what was not set, so the widget's own defaults apply. */
const defined = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));

function mountWith(el: HTMLElement, file: string, pick: (g: Globals) => Factory | undefined, options: Record<string, unknown>): Mounted {
  if (typeof document === "undefined") throw new Error("EnrollClass: widgets mount in a browser, not on the server.");
  if (!options.org) throw new Error("EnrollClass: `org` (your organization ID) is required.");
  let live = true;
  const ready = load(`${options.api as string}/widget/v1/${file}`).then(() => {
    if (!live) return;
    const factory = pick(window as unknown as Globals);
    if (!factory) throw new Error(`EnrollClass: ${file} loaded but did not start.`);
    return factory(el, options).ready;
  });
  return {
    ready,
    destroy() {
      live = false;
      el.replaceChildren();
    },
  };
}

/**
 * Shows the schedule in `el`: every course you run, or one course's dates.
 *
 * @example
 * const schedule = mountSchedule(document.querySelector("#classes")!, { org: "org_123" });
 */
export function mountSchedule(el: HTMLElement, options: ScheduleOptions): Mounted {
  const { api, sidebar, ...rest } = options;
  return mountWith(el, "gate-schedule.js", (g) => g.GateSchedule?.mountSchedule, defined({ ...rest, api: base(api), ...(sidebar === false ? { sidebar: false } : {}) }));
}

/**
 * Shows the registration form of one course in `el`.
 *
 * @example
 * mountRegistration(el, { org: "org_123", course: "leading-safe" });
 */
export function mountRegistration(el: HTMLElement, options: RegistrationOptions): Mounted {
  const { api, ...rest } = options;
  if (!rest.course) throw new Error("EnrollClass: `course` is required for the registration form.");
  return mountWith(el, "gate-widget.js", (g) => g.GateWidget?.mount, defined({ ...rest, api: base(api) }));
}

/** Address of the schedule as a page of its own, for an iframe or a link. */
export function embedUrl(options: ScheduleOptions): string {
  const q = new URLSearchParams({ org: options.org });
  if (options.course) q.set("course", options.course);
  if (options.title) q.set("title", options.title);
  if (options.lang) q.set("lang", options.lang);
  if (options.ink) q.set("ink", options.ink);
  if (options.accent) q.set("accent", options.accent);
  if (options.sidebar === false) q.set("sidebar", "off");
  if (options.currency) q.set("currency", options.currency);
  return `${base(options.api)}/widget/v1/embed?${q.toString()}`;
}
