import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/PrintButton";
import { getPublishedEvent } from "@/lib/cms";
import { posterSvg } from "@/lib/eventPoster.mjs";
import { scanOrigin } from "@/lib/scanOrigin";
import EventPoster from "@/components/EventPoster";
import DownloadPoster from "@/components/DownloadPoster";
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
  return { title: event ? `${event.title} poster — TRU Generator` : "Poster — TRU Generator" };
}

export default async function EventPosterPage({ params }) {
  const { id } = await params;
  const event = await getPublishedEvent(id);
  if (!event) notFound();

  const url = await pageUrl(event.id);
  const svg = await posterSvg(event, url);

  return (
    <div className="tru tru-editorial">
      <main className="container event-print" aria-label={`Poster: ${event.title}`}>
        <div className="event-poster-actions no-print">
          <Link href={`/tru-generator/events/${event.id}`}>Back to details</Link>
          <DownloadPoster svg={svg} title={event.title} />
          <PrintButton className="generator-button" />
        </div>
        <EventPoster svg={svg} />
      </main>
    </div>
  );
}
