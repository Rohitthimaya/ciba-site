import TruShell from "@/components/tru/TruShell";
import EventBrowser from "@/components/EventBrowser";
import { getPublishedEvents } from "@/lib/cms";

export const revalidate = 3600;

export const metadata = {
  title: "Events — TRU Generator",
  description:
    "Upcoming TRU Generator events — workshops, mentorship hours, speaker nights, and more. Browse by month, week, day, or year.",
};

export default async function TruGeneratorEventsPage() {
  const events = await getPublishedEvents();

  return (
    <TruShell
      active="events"
      title="Events"
      photo="talks"
      summary="Find hands-on workshops, mentorship sessions, speaker events, and other ways to meet the Generator community."
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Events" },
      ]}
    >
      <section id="calendar" aria-label="Events calendar">
        <EventBrowser events={events} renderedAt={new Date().toISOString()} />
      </section>
    </TruShell>
  );
}
