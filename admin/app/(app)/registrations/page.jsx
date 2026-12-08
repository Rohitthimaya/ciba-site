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
        Find sign-ups by name, email, or session. Use the filters to choose which rows to download.
      </WorkspaceHeading>
      {error && <p className="alert alert--error" role="alert">Could not load registrations. Refresh the page to try again.</p>}
      {!error && !rows.length && <div className="card"><p className="empty"><strong>No registrations yet.</strong><br />Sign-ups from the public calendar will appear here.</p></div>}
      {!error && rows.length > 0 && (
        <RegistrationTable rows={rows} writable={canWriteContent(profile.role)} />
      )}
    </>
  );
}
