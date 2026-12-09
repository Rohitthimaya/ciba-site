import EmailWorkspace from "@/components/EmailWorkspace";
import WorkspaceHeading from "@/components/WorkspaceHeading";
import { requireStaff } from "@/lib/auth";
import { summarizeAudiences } from "@/lib/emailOutreach.mjs";
import { listCalendarEvents } from "@/lib/programPlan/store.mjs";
import { listRegistrations } from "@/lib/registrations.mjs";
import { canWriteContent } from "@/lib/roles";
import "./outreach.css";

export default async function EmailPage() {
  const { allowed, user, profile, supabase } = await requireStaff();
  if (!allowed) return null;

  const [calendar, registrations] = await Promise.all([
    listCalendarEvents(supabase),
    listRegistrations(supabase),
  ]);
  const events = calendar.events.map(({ id, title, start_at, location, published, allDay }) => ({
    id, title, start_at, location, published, allDay,
  }));
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <WorkspaceHeading title="Email outreach">
        Draft welcome emails, event reminders, and one-off updates for your audience.
      </WorkspaceHeading>
      <EmailWorkspace
        key={user.id}
        storageKey={`ciba:email-outreach:v1:${user.id}`}
        writable={canWriteContent(profile.role)}
        events={events}
        calendarUnavailable={Boolean(calendar.error)}
        audiences={registrations.error ? null : summarizeAudiences(registrations.rows, events)}
        site={site}
      />
    </>
  );
}
