import Link from "next/link";
import { notFound } from "next/navigation";
import TruShell from "@/components/tru/TruShell";
import { getPublishedEvent } from "@/lib/cms";
import { formatEventWhen } from "@/lib/eventWhen";
import { posterSvg } from "@/lib/eventPoster.mjs";
import { qrSvg } from "@/lib/qrSvg";
import { scanOrigin } from "@/lib/scanOrigin";
import EventPoster from "@/components/EventPoster";
import DownloadPoster from "@/components/DownloadPoster";
import RegisterForm from "@/components/RegisterForm";
import EventSession from "@/components/EventSession";
import { findImage } from "@/lib/serverImages";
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

  const banner = findImage("images/generator/hero") ?? undefined;
  const url = await pageUrl(event.id);
  const canRegister = event.tag !== "Deadline";
  const svg = await posterSvg(event, url);
  const qr = canRegister ? await qrSvg(url) : "";
  const when = formatEventWhen(event);

  return (
    <TruShell
      active="events"
      title={event.title}
      hideTitle
      banner={banner}
      truBar={false}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: event.title },
      ]}
    >
      <div className="row event-detail">
        <div className="medium-8 columns">
          <EventSession
            title={event.title}
            when={when}
            canRegister={canRegister}
            meta={
              <p className="event-detail__meta">
                {event.tag && <span className="gcal-card__tag">{event.tag}</span>}
                {event.program && <span>{event.program}</span>}
              </p>
            }
          >
            {canRegister && <RegisterForm eventId={event.id} eventTitle={event.title} />}
          </EventSession>
          {event.location && <p>{event.location}</p>}
          {event.description && <p>{event.description}</p>}
          {event.programSchedule && (
            <>
              <h3>About this program</h3>
              <p>{event.programSchedule}</p>
            </>
          )}
          {event.requirements && !event.description?.includes(event.requirements) && (
            <>
              <h3>What happens</h3>
              <p>{event.requirements}</p>
            </>
          )}
          {event.eligibility && (
            <>
              <h3>Who this is for</h3>
              <p>{event.eligibility}</p>
            </>
          )}
          {event.outcome && (
            <>
              <h3>What you leave with</h3>
              <p>{event.outcome}</p>
            </>
          )}
          {event.nextStep && (
            <>
              <h3>Next step</h3>
              <p>{event.nextStep}</p>
            </>
          )}
          <p className="event-detail__actions">
            <Link href="/tru-generator#calendar">Back to the calendar</Link>
          </p>
        </div>
        <div className="medium-4 columns">
          <aside className="event-flyer">
            {canRegister && (
              <div className="event-poster">
                <p className="event-poster__kicker">TRU Generator</p>
                <h4>{event.title}</h4>
                <p>{when}</p>
                <div className="event-poster__qr" dangerouslySetInnerHTML={{ __html: qr }} />
                <p>Register via phone</p>
              </div>
            )}
            <EventPoster svg={svg} />
            <DownloadPoster svg={svg} title={event.title} />
          </aside>
        </div>
      </div>
    </TruShell>
  );
}
