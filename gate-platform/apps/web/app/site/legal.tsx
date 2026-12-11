import type { ReactNode } from "react";
import { publicApi } from "@/lib/public-api";

export const LEGAL_UPDATED = "December 11, 2026";
export const OPERATOR = "EnrollClass, operated by Agile Agilist";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <article className="legal">
      <p className="eyebrow">Legal</p>
      <h1 className="site-h1 legal-title">{title}</h1>
      <p className="mono dim">Last updated {LEGAL_UPDATED}</p>
      <p className="site-lede">{intro}</p>
      {children}
    </article>
  );
}

/** " By post: <operator>, <address>." once a postal address is set on the server; nothing before that. */
export async function PostalLine({ lead = "By post:" }: { lead?: string }) {
  const res = await publicApi.getOperator();
  if (!res.ok || !res.data.postalAddress) return null;
  return (
    <>
      {" "}
      {lead} {res.data.name}, {res.data.postalAddress}.
    </>
  );
}
