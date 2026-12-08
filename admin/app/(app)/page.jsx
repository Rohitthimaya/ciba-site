import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import PlanUpload from "@/components/PlanUpload";
import CalendarTable from "@/components/CalendarTable";
import DeletePlanButton from "@/components/DeletePlanButton";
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
      <div className="toolbar">
        <h2>Calendar</h2>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>
        Drop in the program document. Its sessions are published on the TRU Generator calendar.
      </p>

      {error && <div className="alert alert--error">{error.message}</div>}
      {eventError && <div className="alert alert--error">{eventError.message}</div>}
      {writable && !error && <PlanUpload />}

      <div style={{ marginTop: "1.5rem" }}>
        <CalendarTable events={events} writable={writable} site={site} />
      </div>

      <h3 style={{ marginTop: "1.75rem" }}>Imported documents</h3>
      <div className="table-wrap">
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
    </>
  );
}
