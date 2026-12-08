import TruShell from "@/components/tru/TruShell";
import GenCalendar from "@/components/GenCalendar";
import { findImage } from "@/lib/serverImages";
import { getPublishedEvents } from "@/lib/cms";

export const metadata = {
  title: "Events — TRU Generator",
  description:
    "Upcoming TRU Generator events — workshops, mentorship hours, speaker nights, and more. Browse by month, week, day, or year.",
};

export default async function TruGeneratorEventsPage() {
  const banner = findImage("images/generator/hero") ?? undefined;
  const events = await getPublishedEvents();

  return (
    <TruShell
      active="events"
      title="Events"
      truBar={false}
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Events" },
      ]}
    >
      <section id="calendar" aria-label="Events calendar">
        <p>
          Workshops, mentorship hours, speaker nights, and more — browse by month, week, day, or
          year.
        </p>
        <GenCalendar events={events} renderedAt={new Date().toISOString()} />
      </section>
    </TruShell>
  );
}
