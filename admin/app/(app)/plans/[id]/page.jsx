import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import PlanActions from "@/components/PlanActions";
import DeleteSessionButton from "@/components/DeleteSessionButton";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import { getPlan } from "@/lib/programPlan/store.mjs";

function whenLabel(event) {
  const allDay = Boolean(event.details?.allDay);
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(event.start_at));
  if (allDay) return `${date} · all day`;
  const time = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(event.start_at));
  return `${date} · ${time}`;
}

export default async function PlanDetailPage({ params, searchParams }) {
  const { id } = await params;
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const writable = canWriteContent(profile.role);
  const { imported } = await searchParams;

  const { plan, events } = await getPlan(supabase, id);
  if (!plan) notFound();

  const summary = plan.summary || {};
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <WorkspaceHeading title={plan.title} actions={
        <Link className="btn btn--ghost btn--sm" href="/calendar">
          Back to calendar
        </Link>
      }>
        {plan.filename}, {(events || []).length} sessions on the calendar
      </WorkspaceHeading>

      {imported === "1" && <p className="alert alert--ok" role="status">Plan imported. Its sessions are now on the public calendar.</p>}

      {writable && <PlanActions id={plan.id} />}

      {(summary.notes || []).length > 0 && (
        <div className="alert alert--info" style={{ marginTop: "1rem" }}>
          {summary.notes.map((note) => (
            <p key={note} style={{ margin: "0.25rem 0" }}>
              {note}
            </p>
          ))}
        </div>
      )}

      {(summary.programs || []).length > 0 && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h3 style={{ marginTop: 0 }}>Programs</h3>
          {summary.programs.map((program) => (
            <div key={program.title} style={{ marginBottom: "0.9rem" }}>
              <strong>{program.title}</strong>
              <p style={{ margin: "0.25rem 0" }}>{program.schedule}</p>
              <p className="hint" style={{ margin: 0 }}>
                Student next step: {program.nextStep}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="table-wrap" role="region" aria-label="Imported sessions" tabIndex={0} style={{ marginTop: "1rem" }}>
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Session</th>
              <th>Program</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(events || []).map((event) => (
              <tr key={event.id}>
                <td style={{ whiteSpace: "nowrap" }}>{whenLabel(event)}</td>
                <td>
                  <a href={`${site}/tru-generator/events/${event.id}`} target="_blank" rel="noreferrer">
                    {event.title}
                  </a>
                  <div className="hint">{event.details?.outcome}</div>
                </td>
                <td>
                  <span className="badge">{event.tag}</span>
                  <div className="hint">{event.details?.program}</div>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <Link className="btn btn--ghost btn--sm" href={`/plans/${plan.id}/poster/${event.id}`}>
                    Poster
                  </Link>{" "}
                  <a className="btn btn--ghost btn--sm" href={`${site}/tru-generator/events/${event.id}`} target="_blank" rel="noreferrer">
                    On the site
                  </a>
                  {writable && (
                    <>
                      {" "}
                      <DeleteSessionButton id={event.id} title={event.title} />
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
