import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import PlanUpload from "@/components/PlanUpload";
import CalendarTable from "@/components/CalendarTable";
import DeletePlanButton from "@/components/DeletePlanButton";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import { listCalendarEvents, listPlans } from "@/lib/programPlan/store.mjs";

export default async function CalendarHomePage() {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const writable = canWriteContent(profile.role);
  const { plans, error } = await listPlans(supabase);
  const { events, error: eventError } = await listCalendarEvents(supabase);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <WorkspaceHeading title="Calendar">
        Manage the sessions and deadlines on the public TRU Generator calendar.
      </WorkspaceHeading>

      {error && <div className="alert alert--error">{error.message}</div>}
      {eventError && <div className="alert alert--error">{eventError.message}</div>}
      {writable && !error && <PlanUpload />}

      <CalendarTable events={events} writable={writable} site={site} />

      <section className="workspace-section" aria-labelledby="imported-documents-title">
        <h2 id="imported-documents-title">Imported documents</h2>
        <div className="table-wrap" role="region" aria-label="Imported documents" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Plan</th>
                <th>File</th>
                <th>Sessions</th>
                <th>Imported</th>
                {writable && <th></th>}
              </tr>
            </thead>
            <tbody>
              {(plans || []).map((plan) => {
                const counts = plan.summary?.counts || {};
                const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
                return (
                  <tr key={plan.id}>
                    <td>
                      <Link href={`/plans/${plan.id}`}>{plan.title}</Link>
                    </td>
                    <td>{plan.filename}</td>
                    <td>{total}</td>
                    <td>{new Date(plan.created_at).toLocaleString()}</td>
                    {writable && (
                      <td>
                        <DeletePlanButton id={plan.id} title={plan.title} />
                      </td>
                    )}
                  </tr>
                );
              })}
              {!error && !plans?.length && (
                <tr>
                  <td colSpan={writable ? 5 : 4}>
                    <p className="empty">Nothing on the calendar yet. Drop a Word document above.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
