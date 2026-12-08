import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import RegistrationTable from "@/components/RegistrationTable";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import { listRegistrations } from "@/lib/registrations.mjs";

export default async function RegistrationsPage() {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const { rows, error } = await listRegistrations(supabase);

  return (
    <>
      <WorkspaceHeading title="Registrations">
        Review sign-ups across sessions and see who opted in to receive updates.
      </WorkspaceHeading>
      {error && <div className="alert alert--error">{error.message}</div>}
      {!error && !rows.length && <div className="card"><p className="empty"><strong>No registrations yet.</strong><br />Sign-ups from the public calendar will appear here.</p></div>}
      {!error && rows.length > 0 && (
        <RegistrationTable rows={rows} writable={canWriteContent(profile.role)} />
      )}
    </>
  );
}
