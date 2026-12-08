import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import { listCalendarEvents } from "@/lib/programPlan/store.mjs";
import { listRegistrations } from "@/lib/registrations.mjs";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import WorkspaceIcon from "@/components/WorkspaceIcon";

const dateLabel = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Vancouver", weekday: "short", month: "short", day: "numeric",
});

export default async function WorkspaceHome() {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const [{ events, error: eventError }, { rows, error: registrationError }] = await Promise.all([
    listCalendarEvents(supabase), listRegistrations(supabase),
  ]);
  const now = Date.now();
  const upcoming = events.filter((event) => Date.parse(event.end_at || event.start_at) >= now).slice(0, 5);
  const recent = rows.filter(({ createdAt }) => {
    const timestamp = Date.parse(createdAt);
    return timestamp >= now - 7 * 86400000 && timestamp <= now;
  }).length;

  return (
    <>
      <WorkspaceHeading title="Home">Manage the TRU Generator calendar, registrations, and site updates.</WorkspaceHeading>
      {canWriteContent(profile.role) && (
        <nav className="workspace-quick" aria-label="Quick actions">
          <Link className="btn btn--primary" href="/calendar/new"><WorkspaceIcon name="calendar" />Add session</Link>
          <Link className="btn btn--ghost" href="/calendar#import-plan"><WorkspaceIcon name="upload" />Import plan</Link>
          <Link className="btn btn--ghost" href="/announcements?compose=1#announcement-editor"><WorkspaceIcon name="announcements" />Post announcement</Link>
        </nav>
      )}
      <div className="workspace-overview">
        <section className="workspace-upcoming" aria-labelledby="upcoming-title">
          <header className="toolbar">
            <h2 id="upcoming-title">Upcoming sessions</h2>
            <Link className="btn btn--ghost btn--sm" href="/calendar">Open calendar</Link>
          </header>
          {eventError ? <p className="alert alert--error" role="alert">Could not load sessions. Refresh the page to try again.</p>
            : upcoming.length ? (
              <ul className="workspace-agenda">
                {upcoming.map((event) => (
                  <li key={event.id}>
                    <time dateTime={event.start_at}>{dateLabel.format(new Date(event.start_at))}</time>
                    <div><strong>{event.title}</strong>{event.location && <small>{event.location}</small>}</div>
                    <span className={`badge ${event.published ? "badge--ok" : "badge--warn"}`}>{event.published ? "Published" : "Hidden"}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="empty">No upcoming sessions. Open the calendar to review past sessions.</p>}
        </section>
        <section className="workspace-registrations" aria-labelledby="recent-signups-title">
          <h2 id="recent-signups-title">New registrations</h2>
          {registrationError ? <p role="alert">Could not load registrations.</p> : (
            <p><strong>{recent}</strong> <span>in the last 7 days</span></p>
          )}
          <Link className="btn btn--ghost btn--sm" href="/registrations">View registrations</Link>
        </section>
      </div>
    </>
  );
}
