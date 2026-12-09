import Link from "next/link";
import { notFound } from "next/navigation";
import { scanOrigin } from "@/lib/scanOrigin.mjs";
import { requireStaff } from "@/lib/auth";
import { getPlan } from "@/lib/programPlan/store.mjs";

export default async function PlanPosterPage({ params }) {
  const { id, eventId } = await params;
  const { allowed, supabase } = await requireStaff();
  if (!allowed) return null;

  const { events } = await getPlan(supabase, id);
  const event = (events || []).find((item) => item.id === eventId);
  if (!event) notFound();

  const url = `${scanOrigin()}/tru-generator/events/${event.id}/poster`;

  return (
    <>
      <div className="toolbar no-print">
        <h2>Poster</h2>
        <Link className="btn btn--ghost btn--sm" href={`/plans/${id}`}>
          Back to plan
        </Link>
      </div>
      <iframe title={`${event.title} poster`} src={url} style={{ width: "100%", height: "1100px", border: 0, background: "var(--linen)" }} />
    </>
  );
}
