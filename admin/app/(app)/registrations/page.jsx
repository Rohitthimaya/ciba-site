import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import RegistrationTable from "@/components/RegistrationTable";
import { listRegistrations } from "@/lib/registrations.mjs";

export default async function RegistrationsPage() {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const { rows, error } = await listRegistrations(supabase);

  return (
    <>
      <div className="toolbar">
        <h2>Registrations</h2>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>
        Each session asks for name, email, business idea, and whether they want to stay informed. Filter the answers here.
      </p>
      {error && <div className="alert alert--error">{error.message}</div>}
      {!error && !rows.length && <p className="empty">No registrations yet.</p>}
      {!error && rows.length > 0 && (
        <RegistrationTable rows={rows} writable={canWriteContent(profile.role)} />
      )}
    </>
  );
}
