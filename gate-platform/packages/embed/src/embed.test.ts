import { act, createElement, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_API, embedUrl, mountRegistration, mountSchedule } from "./index.js";
import { EnrollClassRegistration, EnrollClassSchedule } from "./react.js";
import "./elements.js";

type Call = { host: HTMLElement; options: Record<string, unknown> };
const calls = { schedule: [] as Call[], registration: [] as Call[] };
const w = window as unknown as Record<string, unknown>;
const scripts = () => [...document.head.querySelectorAll("script")].map((s) => s.src);
const tick = () => new Promise((r) => setTimeout(r, 0));

/** Stands in for the browser fetching and running a widget script. */
function arrive(file: string, ok = true): void {
  const script = [...document.head.querySelectorAll("script")].find((s) => s.src.endsWith(file));
  if (!script) throw new Error(`no script for ${file}`);
  if (ok) {
    const make = (list: Call[]) => (host: HTMLElement, options: Record<string, unknown>) => {
      list.push({ host, options });
      host.innerHTML = `<div class="widget">${String(options.course ?? "all classes")}</div>`;
      return { ready: Promise.resolve() };
    };
    if (file === "gate-schedule.js") w.GateSchedule = { mountSchedule: make(calls.schedule) };
    else w.GateWidget = { mount: make(calls.registration) };
  }
  script.dispatchEvent(new Event(ok ? "load" : "error"));
}

let n = 0;
/** A different API address per test, so each starts with nothing loaded. */
const freshApi = () => `https://api${++n}.test`;
const host = () => {
  const el = document.createElement("div");
  document.body.append(el);
  return el;
};

beforeEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  calls.schedule.length = 0;
  calls.registration.length = 0;
  delete w.GateSchedule;
  delete w.GateWidget;
  (globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
});
afterEach(() => vi.restoreAllMocks());

describe("mountSchedule and mountRegistration", () => {
  it("load the script from EnrollClass once and hand the options to the widget", async () => {
    const api = freshApi();
    const a = host();
    const b = host();
    const first = mountSchedule(a, { org: "org_1", api: `${api}/`, course: "leading-safe", lang: "fr", sidebar: false, title: "" });
    const second = mountSchedule(b, { org: "org_1", api });
    expect(scripts()).toEqual([`${api}/widget/v1/gate-schedule.js`]);
    arrive("gate-schedule.js");
    await Promise.all([first.ready, second.ready]);
    expect(calls.schedule.map((c) => c.options)).toEqual([
      { org: "org_1", api, course: "leading-safe", lang: "fr", sidebar: false },
      { org: "org_1", api },
    ]);
    expect(a.textContent).toBe("leading-safe");
    expect(b.textContent).toBe("all classes");

    first.destroy();
    expect(a.innerHTML).toBe("");

    // Later mounts reuse the script that is already there.
    await mountSchedule(a, { org: "org_1", api }).ready;
    expect(scripts()).toHaveLength(1);
    expect(calls.schedule).toHaveLength(3);
  });

  it("use api.enrollclass.com unless told otherwise", () => {
    mountRegistration(host(), { org: "org_1", course: "leading-safe" });
    expect(scripts()).toEqual([`${DEFAULT_API}/widget/v1/gate-widget.js`]);
  });

  it("do nothing after destroy, even if the script arrives later", async () => {
    const api = freshApi();
    const el = host();
    const mounted = mountRegistration(el, { org: "org_1", course: "leading-safe", event: "evt_1", api });
    mounted.destroy();
    arrive("gate-widget.js");
    await mounted.ready;
    expect(calls.registration).toHaveLength(0);
    expect(el.innerHTML).toBe("");
  });

  it("report a script that could not be loaded, and try again next time", async () => {
    const api = freshApi();
    const failed = mountSchedule(host(), { org: "org_1", api });
    arrive("gate-schedule.js", false);
    await expect(failed.ready).rejects.toThrow(`could not load ${api}/widget/v1/gate-schedule.js`);
    expect(scripts()).toEqual([]);
    const again = mountSchedule(host(), { org: "org_1", api });
    arrive("gate-schedule.js");
    await again.ready;
    expect(calls.schedule).toHaveLength(1);
  });

  it("say what is missing", () => {
    expect(() => mountSchedule(host(), { org: "" })).toThrow("`org`");
    expect(() => mountRegistration(host(), { org: "org_1", course: "" })).toThrow("`course`");
  });

  it("build the address of the schedule as a page of its own", () => {
    expect(embedUrl({ org: "org_1" })).toBe("https://api.enrollclass.com/widget/v1/embed?org=org_1");
    expect(embedUrl({ org: "org_1", course: "leading-safe", lang: "es", sidebar: false, accent: "#16a34a", title: "Próximas clases" }))
      .toBe("https://api.enrollclass.com/widget/v1/embed?org=org_1&course=leading-safe&title=Pr%C3%B3ximas+clases&lang=es&accent=%2316a34a&sidebar=off");
  });
});

describe("React components", () => {
  it("mount once (also in StrictMode), remount when a prop changes, and clean up", async () => {
    const api = freshApi();
    const root = createRoot(host());
    const render = (course: string) => act(async () => {
      root.render(createElement(StrictMode, null, createElement(EnrollClassSchedule, { org: "org_1", api, course, className: "classes" })));
    });
    await render("leading-safe");
    const box = document.querySelector<HTMLDivElement>("div.classes")!;
    expect(box).not.toBeNull();
    await act(async () => { arrive("gate-schedule.js"); await tick(); });
    // StrictMode mounts, unmounts and mounts again: only the mount that is still there draws.
    expect(calls.schedule).toHaveLength(1);
    expect(box.textContent).toBe("leading-safe");

    await render("leading-safe");
    await act(tick);
    expect(calls.schedule).toHaveLength(1);

    await render("safe-rte");
    await act(tick);
    expect(calls.schedule).toHaveLength(2);
    expect(box.textContent).toBe("safe-rte");

    await act(async () => root.unmount());
    expect(box.innerHTML).toBe("");
  });

  it("tell the page when the widget cannot load", async () => {
    const api = freshApi();
    const onError = vi.fn();
    const root = createRoot(host());
    await act(async () => { root.render(createElement(EnrollClassRegistration, { org: "org_1", course: "leading-safe", api, onError })); });
    await act(async () => { arrive("gate-widget.js", false); await tick(); });
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]![0].message).toContain("could not load");
    await act(async () => root.unmount());
  });
});

describe("custom elements", () => {
  it("mount from attributes, follow attribute changes, and clean up when removed", async () => {
    const api = freshApi();
    document.body.innerHTML = `<enrollclass-schedule org="org_1" api="${api}" course="leading-safe" lang="fr" sidebar="off" ink="#0b1320"></enrollclass-schedule>`;
    const el = document.querySelector("enrollclass-schedule")!;
    await tick();
    expect(el.style.display).toBe("block");
    arrive("gate-schedule.js");
    await tick();
    expect(calls.schedule.map((c) => c.options)).toEqual([{ org: "org_1", api, course: "leading-safe", lang: "fr", ink: "#0b1320", sidebar: false }]);
    expect(calls.schedule[0]!.host).toBe(el);

    // A framework setting two attributes one after the other causes one remount.
    el.setAttribute("course", "safe-rte");
    el.setAttribute("lang", "es");
    await tick();
    await tick();
    expect(calls.schedule).toHaveLength(2);
    expect(calls.schedule[1]!.options).toMatchObject({ course: "safe-rte", lang: "es" });

    el.remove();
    expect(el.innerHTML).toBe("");
  });

  it("wait for an organization ID, and report a failed load as an event", async () => {
    const api = freshApi();
    const el = document.createElement("enrollclass-registration");
    el.setAttribute("api", api);
    el.setAttribute("course", "leading-safe");
    document.body.append(el);
    await tick();
    expect(scripts()).toEqual([]);
    const onError = vi.fn();
    el.addEventListener("enrollclass-error", onError);
    el.setAttribute("org", "org_1");
    await tick();
    arrive("gate-widget.js", false);
    await tick();
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
