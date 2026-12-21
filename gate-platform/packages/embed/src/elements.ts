// Custom elements, for Vue, Svelte, Angular, Astro or plain HTML:
//
//   import "@enrollclass/embed/elements";
//   <enrollclass-schedule org="org_123" course="leading-safe" lang="fr"></enrollclass-schedule>
//   <enrollclass-registration org="org_123" course="leading-safe"></enrollclass-registration>
//
// They draw into the page itself (no shadow root), so the widget takes the site's font.

import { mountRegistration, mountSchedule, type Language, type Mounted, type RegistrationOptions, type ScheduleOptions } from "./index.js";

const SCHEDULE = ["org", "course", "title", "lang", "ink", "accent", "sidebar", "currency", "api"] as const;
const REGISTRATION = ["org", "course", "event", "lang", "currency", "api"] as const;

/** Importing this file where there is no browser (server rendering) must do nothing. */
const Base: typeof HTMLElement = typeof HTMLElement === "undefined" ? (class {} as unknown as typeof HTMLElement) : HTMLElement;

abstract class WidgetElement extends Base {
  private mounted: Mounted | undefined;
  private queued = false;

  protected abstract start(): Mounted;

  connectedCallback(): void {
    this.style.display ||= "block";
    this.refresh();
  }

  disconnectedCallback(): void {
    this.mounted?.destroy();
    this.mounted = undefined;
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.refresh();
  }

  /** Several attributes set in a row (a framework filling them in) make one mount. */
  private refresh(): void {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      this.queued = false;
      this.mounted?.destroy();
      this.mounted = undefined;
      if (!this.isConnected || !this.getAttribute("org")) return;
      try {
        this.mounted = this.start();
        this.mounted.ready.catch((error: unknown) => this.fail(error));
      } catch (error) {
        this.fail(error);
      }
    });
  }

  private fail(error: unknown): void {
    this.dispatchEvent(new CustomEvent("enrollclass-error", { detail: error instanceof Error ? error : new Error(String(error)) }));
  }

  protected text(name: string): string | undefined {
    return this.getAttribute(name)?.trim() || undefined;
  }
}

const language = (value: string | undefined): Language | undefined => (value === "en" || value === "fr" || value === "es" ? value : undefined);
/** Only what is set, so nothing is passed as `undefined`. */
const set = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

export class EnrollClassScheduleElement extends WidgetElement {
  static readonly observedAttributes = SCHEDULE;

  protected start(): Mounted {
    const sidebar = this.text("sidebar");
    return mountSchedule(this, set({
      org: this.text("org") ?? "", course: this.text("course"), title: this.text("title"), lang: language(this.text("lang")),
      ink: this.text("ink"), accent: this.text("accent"), currency: this.text("currency"), api: this.text("api"),
      sidebar: sidebar === "off" || sidebar === "false" ? false : undefined,
    }) as ScheduleOptions);
  }
}

export class EnrollClassRegistrationElement extends WidgetElement {
  static readonly observedAttributes = REGISTRATION;

  protected start(): Mounted {
    return mountRegistration(this, set({
      org: this.text("org") ?? "", course: this.text("course") ?? "", event: this.text("event"), lang: language(this.text("lang")),
      currency: this.text("currency"), api: this.text("api"),
    }) as RegistrationOptions);
  }
}

/** Registers the two elements. Runs on import; calling it again is harmless. */
export function defineElements(): void {
  if (typeof customElements === "undefined") return;
  if (!customElements.get("enrollclass-schedule")) customElements.define("enrollclass-schedule", EnrollClassScheduleElement);
  if (!customElements.get("enrollclass-registration")) customElements.define("enrollclass-registration", EnrollClassRegistrationElement);
}

defineElements();

declare global {
  interface HTMLElementTagNameMap {
    "enrollclass-schedule": EnrollClassScheduleElement;
    "enrollclass-registration": EnrollClassRegistrationElement;
  }
}
