// React components for the EnrollClass widgets. Safe to render on the server: the widget mounts
// in the browser, after the first render.

import { createElement, useEffect, useRef, type CSSProperties, type ReactElement } from "react";
import { mountRegistration, mountSchedule, type Mounted, type RegistrationOptions, type ScheduleOptions } from "./index.js";

interface Box {
  className?: string;
  style?: CSSProperties;
  /** Called if the widget could not be loaded (for example, the visitor is offline). */
  onError?: (error: Error) => void;
}

export type EnrollClassScheduleProps = ScheduleOptions & Box;
export type EnrollClassRegistrationProps = RegistrationOptions & Box;

function useWidget<O extends object>(mount: (el: HTMLElement, options: O) => Mounted, options: O, onError: Box["onError"]) {
  const ref = useRef<HTMLDivElement>(null);
  const failed = useRef(onError);
  failed.current = onError;
  // Remount when an option changes, not on every render.
  const key = JSON.stringify(options);
  useEffect(() => {
    if (!ref.current) return;
    let mounted: Mounted | undefined;
    try {
      mounted = mount(ref.current, JSON.parse(key) as O);
      mounted.ready.catch((error: unknown) => failed.current?.(error instanceof Error ? error : new Error(String(error))));
    } catch (error) {
      failed.current?.(error instanceof Error ? error : new Error(String(error)));
    }
    return () => mounted?.destroy();
  }, [mount, key]);
  return ref;
}

/**
 * The schedule: every course you run, or one course's dates, with registration.
 *
 * @example
 * <EnrollClassSchedule org="org_123" course="leading-safe" lang="fr" />
 */
export function EnrollClassSchedule({ className, style, onError, ...options }: EnrollClassScheduleProps): ReactElement {
  const ref = useWidget(mountSchedule, options, onError);
  return createElement("div", { ref, className, style });
}

/**
 * The registration form of one course.
 *
 * @example
 * <EnrollClassRegistration org="org_123" course="leading-safe" />
 */
export function EnrollClassRegistration({ className, style, onError, ...options }: EnrollClassRegistrationProps): ReactElement {
  const ref = useWidget(mountRegistration, options, onError);
  return createElement("div", { ref, className, style });
}
