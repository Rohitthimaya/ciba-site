import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import PlanUpload from "@/components/PlanUpload";
import CalendarTable from "@/components/CalendarTable";
import DeletePlanButton from "@/components/DeletePlanButton";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import { listCalendarEvents, listPlans } from "@/lib/programPlan/store.mjs";

export default async function CalendarHomePage({ searchParams }) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const writable = canWriteContent(profile.role);
  const [{ plans, error }, { events, error: eventError }, { added }] = await Promise.all([
    listPlans(supabase), listCalendarEvents(supabase), searchParams,
  ]);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <WorkspaceHeading title="Calendar" actions={writable && <Link className="btn btn--primary" href="/calendar/new">Add session</Link>}>
        Find a session, change its details, or decide whether it appears on the public calendar.
      </WorkspaceHeading>

      {added === "1" && <p className="alert alert--ok" role="status">Session added to the calendar.</p>}
      {error && <p className="alert alert--error" role="alert">Could not load imported plans. Refresh the page to try again.</p>}
      {eventError && <p className="alert alert--error" role="alert">Could not load sessions. Refresh the page to try again.</p>}
      {writable && !error && <PlanUpload />}

      {!eventError && <CalendarTable events={events} writable={writable} site={site} />}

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
                    <p className="empty">No Word plans have been imported yet.</p>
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
