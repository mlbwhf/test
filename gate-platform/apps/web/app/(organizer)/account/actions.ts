"use server";

import { api, describeFailure } from "@/lib/api";
import type { ActionState } from "@/components/action-form";

/** Sends a confirmation link to the new address; the email changes when it's clicked. */
export async function changeEmailAction(_prev: ActionState, d: FormData): Promise<ActionState> {
  const email = String(d.get("email") ?? "").trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { status: "error", message: "Enter the new email address, without < > around it." };
  const r = await api.requestEmailChange(email);
  if (!r.ok) return { status: "error", message: describeFailure(r.error) };
  return { status: "ok", message: `Check ${r.data.email}: click the link in the email we just sent to finish the change. Until then you keep signing in with your current address.` };
}
