import Link from "next/link";
import { notFound } from "next/navigation";
import TruShell from "@/components/tru/TruShell";
import { getPublishedEvent } from "@/lib/cms";
import { formatEventWhen } from "@/lib/eventWhen";
import { posterSvg } from "@/lib/eventPoster.mjs";
import { scanOrigin } from "@/lib/scanOrigin";
import EventPoster from "@/components/EventPoster";
import DownloadPoster from "@/components/DownloadPoster";
import RegisterForm from "@/components/RegisterForm";
import { headers } from "next/headers";

async function pageUrl(id) {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  return `${scanOrigin(host, proto)}/tru-generator/events/${id}#register`;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getPublishedEvent(id);
  if (!event) return { title: "Event — TRU Generator" };
  return {
    title: `${event.title} — TRU Generator`,
    description: event.description || event.outcome || "TRU Generator session",
  };
}

export default async function GeneratorEventPage({ params }) {
  const { id } = await params;
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const url = await pageUrl(event.id);
  const isDeadline = event.tag === "Deadline";
  const canRegister = !isDeadline && /^[0-9a-f-]{36}$/i.test(event.id);
  const svg = await posterSvg(event, url);
  const when = formatEventWhen(event);

  return (
    <TruShell
      active="events"
      title={event.title}
      summary={event.program || undefined}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Events", href: "/tru-generator/events" },
        { label: event.title },
      ]}
    >
      <div className="booking">
        <section className="booking__details" aria-labelledby="booking-details-title">
          <p className="site-label">{event.tag || "TRU Generator session"}</p>
          <h2 id="booking-details-title">Event details</h2>
          <dl className="booking__facts">
            <div><dt>When</dt><dd><time dateTime={event.start}>{when}</time>{!event.allDay && <small>Kamloops time</small>}</dd></div>
            {event.location && <div><dt>Where</dt><dd>{event.location}</dd></div>}
          </dl>
          {canRegister && <a href="#register" className="button generator-button booking__jump">Jump to registration <span aria-hidden="true">↓</span></a>}
          {event.description && <p className="booking__description">{event.description}</p>}
          {event.programSchedule && (
            <section><h3>About this program</h3><p>{event.programSchedule}</p></section>
          )}
          {event.requirements && !event.description?.includes(event.requirements) && (
            <section><h3>What happens</h3><p>{event.requirements}</p></section>
          )}
          {event.eligibility && (
            <section><h3>Who this is for</h3><p>{event.eligibility}</p></section>
          )}
          {event.outcome && (
            <section><h3>What you leave with</h3><p>{event.outcome}</p></section>
          )}
          {event.nextStep && (
            <section><h3>Next step</h3><p>{event.nextStep}</p></section>
          )}

          <details className="booking__poster">
            <summary>View event poster</summary>
            <EventPoster svg={svg} />
            <div className="booking__poster-actions">
              <Link href={`/tru-generator/events/${event.id}/poster`}>Open printable poster</Link>
              <DownloadPoster svg={svg} title={event.title} />
            </div>
          </details>
          <Link href="/tru-generator/events" className="booking__back"><span aria-hidden="true">←</span> Back to all events</Link>
        </section>

        <aside className="booking__panel" id="register" aria-label="Event registration">
          {canRegister ? (
            <RegisterForm eventId={event.id} eventTitle={event.title} />
          ) : (
            <>
              <h2>{isDeadline ? "Application deadline" : "Event registration"}</h2>
              {event.registerUrl && !isDeadline ? (
                <a className="generator-button button" href={event.registerUrl}>Open registration <span aria-hidden="true">↗</span></a>
              ) : (
                <p>{isDeadline ? "This date is a deadline, not a bookable session." : "Online registration is not available for this session."}</p>
              )}
            </>
          )}
        </aside>
      </div>
    </TruShell>
  );
}
