import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { getMe } from "@/lib/console-data";
import { changeEmailAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [me, sp] = await Promise.all([getMe(), searchParams]);
  if (!me.ok) redirect("/auth/signout?expired=1");
  const { user } = me.data;
  const changed = sp.email === "changed";

  return (
    <div className="account-page">
      <div className="page-header">
        <h1>Your account</h1>
        <span className="today-date">How you sign in to EnrollClass</span>
      </div>

      {changed && (
        <p className="notice notice-ok" role="status">
          Done. You now sign in with {user.email}.
        </p>
      )}

      <section className="card" aria-labelledby="email-title">
        <h2 id="email-title">Email</h2>
        <p>
          You sign in with <strong>{user.email}</strong>. Sign-in links, team invitations and account notices go to this address.
        </p>
        <ActionForm action={changeEmailAction} submitLabel="Send confirmation link" pendingLabel="Sending…">
          <div className="fields">
            <label>
              New email
              <input name="email" type="email" required autoComplete="email" placeholder="you@yourcompany.com" />
            </label>
          </div>
        </ActionForm>
        <p className="muted">
          We email a link to the new address. The change happens when you click it, so a typo can&apos;t lock you out. Your organizations, classes and team roles stay the same.
        </p>
      </section>
    </div>
  );
}
