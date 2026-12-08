"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import GenCalendar from "@/components/GenCalendar";
import { eventStart, getUpcomingEvents } from "@/lib/generatorEvents";
import { formatEventWhen } from "@/lib/eventWhen";
import { GENERATOR_CONTACT_FORM } from "@/components/tru/truLinks";

const PAGE_SIZE = 8;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function EventBrowser({ events, renderedAt }) {
  const [now, setNow] = useState(() => new Date(renderedAt));
  const [view, setView] = useState("upcoming");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setNow(new Date()), []);

  const upcoming = useMemo(() => getUpcomingEvents(events, events.length, now), [events, now]);
  const term = query.trim().toLowerCase();
  const matches = term
    ? upcoming.filter((event) => [event.title, event.tag, event.program, event.location].some((text) => text?.toLowerCase().includes(term)))
    : upcoming;

  return (
    <div className="event-browser">
      <div className="event-browser__heading">
        <div>
          <p className="site-label">TRU Generator sessions</p>
          <h2>Find your next event</h2>
        </div>
        <div className="event-browser__switch" role="group" aria-label="Browse events by">
          <button type="button" aria-pressed={view === "upcoming"} onClick={() => setView("upcoming")}>Upcoming</button>
          <button type="button" aria-pressed={view === "calendar"} onClick={() => setView("calendar")}>Calendar</button>
        </div>
      </div>

      {view === "calendar" ? (
        <GenCalendar events={events} renderedAt={renderedAt} />
      ) : (
        <>
          {upcoming.length > 0 && (
            <div className="event-browser__tools">
              <label>
                <span>Search upcoming events</span>
                <input type="search" value={query} placeholder="Event name, type, or location" onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE); }} />
              </label>
              <p aria-live="polite">{matches.length} {matches.length === 1 ? "event" : "events"} · Kamloops time</p>
            </div>
          )}
          {matches.length ? (
            <ul className="event-list">
              {matches.slice(0, limit).map((event) => {
                const date = eventStart(event);
                const details = `/tru-generator/events/${event.id}`;
                return (
                  <li key={event.id} className="event-list__item">
                    <time className="event-list__date" dateTime={event.start} aria-label={formatEventWhen(event)}>
                      <span>{MONTHS[date.getMonth()]}</span><strong>{date.getDate()}</strong>
                    </time>
                    <div className="event-list__body">
                      {event.tag && <p className="site-label">{event.tag}</p>}
                      <h3><Link href={details}>{event.title}</Link></h3>
                      <p>{formatEventWhen(event)}{event.location && ` · ${event.location}`}</p>
                    </div>
                    <Link className="event-list__link" href={details} aria-label={`View details: ${event.title}`}>
                      View details <span aria-hidden="true">↗</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="event-browser__empty">
              <h3>{term ? "No matching events" : "No upcoming events just yet"}</h3>
              <p>{term ? "Try a different event name, type, or location." : "You can still browse the calendar for past sessions and check back for new dates."}</p>
              <button className="generator-button" type="button" onClick={() => term ? setQuery("") : setView("calendar")}>
                {term ? "Clear search" : "Browse calendar"}
              </button>
            </div>
          )}
          {matches.length > limit && (
            <button className="generator-button event-browser__more" type="button" onClick={() => setLimit((value) => value + PAGE_SIZE)}>Show more events</button>
          )}
        </>
      )}
      <div className="event-browser__footer">
        <a href={GENERATOR_CONTACT_FORM}>Suggest an event <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  );
}
