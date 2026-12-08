"use client";

import { useEffect, useRef, useState } from "react";
import WorkspaceDialog from "@/components/WorkspaceDialog";
import { mergeEmailText } from "@/lib/emailOutreach.mjs";

const AUTOMATIONS = [
  {
    id: "welcome", title: "Welcome email", trigger: "Someone registers",
    timing: "Immediately", audience: "People who register for the session",
    subject: "You're registered for {event_title}", preview: "Here's what to know before your session.",
    body: "Hi {first_name},\n\nThanks for registering for {event_title}. We look forward to seeing you.\n\nWhen: {event_date}\nWhere: {event_location}\n\nSession details: {event_link}\n\nThe CIBA team",
  },
  {
    id: "followup", title: "What to do next", trigger: "Someone registers",
    days: 2, relative: "after registration", audience: "People who register for the session",
    subject: "Your next steps before {event_title}", preview: "A quick way to get ready for your session.",
    body: "Hi {first_name},\n\nBefore {event_title}, take a look at the session details and write down one question you'd like to discuss.\n\nSession details: {event_link}\n\nThe CIBA team",
  },
  {
    id: "reminder", title: "Event reminder", trigger: "Session start",
    days: 1, relative: "before the session", audience: "People registered for the session",
    subject: "Reminder: {event_title}", preview: "Save the date and check where to join.",
    body: "Hi {first_name},\n\nA quick reminder that {event_title} is on {event_date}.\n\nWhere: {event_location}\nSession details: {event_link}\n\nThe CIBA team",
  },
  {
    id: "announcement", title: "New event announcement", trigger: "Session published to the calendar",
    timing: "Immediately", audience: "Registrants who opted in for updates",
    subject: "New on the CIBA calendar: {event_title}", preview: "See what's coming up and how to register.",
    body: "Hi {first_name},\n\n{event_title} is now on the calendar for {event_date}.\n\nWhere: {event_location}\nView details and register: {event_link}\n\nThe CIBA team",
  },
];
const INITIAL_AUTOMATIONS = Object.fromEntries(AUTOMATIONS.map(({ id, subject, preview, body, days }) =>
  [id, { subject, preview, body, days, on: false }],
));
const INITIAL_CAMPAIGN = { scope: "all", audienceEvent: "", optedIn: true, feature: "", subject: "", preview: "", body: "" };
const FIELDS = { first_name: "First name", event_title: "Event title", event_date: "Event date", event_location: "Event location", event_link: "Event link" };
const NO_SEND = "Sending isn't connected yet.";
const dateOptions = { timeZone: "America/Vancouver", dateStyle: "long" };
const eventDate = (event) => event?.start_at ? new Intl.DateTimeFormat("en-CA", {
  ...dateOptions, ...(!event.allDay && { timeStyle: "short" }),
}).format(new Date(event.start_at)) : "Tuesday, May 11 at 10:00 a.m.";

function EventOptions({ events }) {
  return events.map((event) => <option key={event.id} value={event.id}>{event.title} ({eventDate(event)})</option>);
}

function MessageFields({ message, onChange, writable, focusSubject = false }) {
  const inputs = useRef({});
  const target = useRef("body");
  function insertField(field) {
    const name = target.current;
    const input = inputs.current[name];
    const start = input.selectionStart ?? message[name].length;
    const end = input.selectionEnd ?? start;
    const token = `{${field}}`;
    onChange(name, message[name].slice(0, start) + token + message[name].slice(end));
    input.focus();
    requestAnimationFrame(() => input.setSelectionRange(start + token.length, start + token.length));
  }

  function props(name) {
    return {
      ref: (node) => { inputs.current[name] = node; },
      value: message[name], readOnly: !writable,
      onFocus: () => { target.current = name; },
      onChange: (event) => onChange(name, event.target.value),
    };
  }

  return (
    <div className="outreach-fields">
      <label>Subject<input required {...props("subject")} data-dialog-focus={focusSubject && writable ? "" : undefined} /></label>
      <label>Preview text<input {...props("preview")} placeholder="The short line shown in the inbox" /></label>
      <label>Message<textarea rows={8} required {...props("body")} /></label>
      {writable && <div className="outreach-insert" role="group" aria-label="Insert a field">
        <p className="hint">Insert a field into the last message box you used.</p>
        {Object.entries(FIELDS).map(([name, label]) => (
          <button key={name} type="button" className="btn btn--ghost btn--sm" onClick={() => insertField(name)}>{label}</button>
        ))}
      </div>}
    </div>
  );
}

function MessagePreview({ message, event, site }) {
  const [mobile, setMobile] = useState(false);
  const fields = {
    first_name: "Jordan",
    event_title: event?.title || "Startup Workshop",
    event_date: eventDate(event),
    event_location: event ? event.location || "Location to be announced" : "TRU Generator, Kamloops",
    event_link: `${site}/tru-generator/events${event ? `/${encodeURIComponent(event.id)}` : ""}`,
  };
  return (
    <section className="outreach-preview" aria-label="Email preview">
      <div className="outreach-preview__heading">
        <h3>Email preview</h3>
        <div className="outreach-controls" role="group" aria-label="Preview size">
          <button type="button" className="btn btn--ghost btn--sm" aria-pressed={!mobile} onClick={() => setMobile(false)}>Desktop</button>
          <button type="button" className="btn btn--ghost btn--sm" aria-pressed={mobile} onClick={() => setMobile(true)}>Mobile</button>
        </div>
      </div>
      <p className="hint">Uses a sample name{event ? "" : " and event"}.</p>
      <div className={`outreach-letter${mobile ? " outreach-letter--mobile" : ""}`}>
        <div className="outreach-letter__inbox">
          <strong>{message.subject ? mergeEmailText(message.subject, fields) : "Subject appears here"}</strong>
          {message.preview && <span>{mergeEmailText(message.preview, fields)}</span>}
        </div>
        <div className="outreach-letter__brand">
          <svg viewBox="0 0 69 70" aria-hidden="true"><path d="M1 69 44 1h18L18 69z" /><path d="m41 56 13-22 14 22z" /></svg>
          <span>Central Interior<br />Business Accelerator</span>
        </div>
        <p className="outreach-letter__body">{message.body ? mergeEmailText(message.body, fields) : "Write a message to see it here."}</p>
      </div>
    </section>
  );
}

export default function EmailWorkspace({ writable, events, calendarUnavailable, audiences, site, storageKey }) {
  const [view, setView] = useState("Automations");
  const [automations, setAutomations] = useState(INITIAL_AUTOMATIONS);
  const [campaign, setCampaign] = useState(INITIAL_CAMPAIGN);
  const [editor, setEditor] = useState(null);
  const [draft, setDraft] = useState(null);
  const [status, setStatus] = useState("");
  const opener = useRef(null);
  const savedCampaign = useRef(INITIAL_CAMPAIGN);
  const featured = events.filter((event) => event.published);
  const featuredEvent = featured.find((event) => event.id === campaign.feature);
  const audienceEvent = events.find((event) => event.id === campaign.audienceEvent);
  const counts = campaign.scope === "all" ? audiences?.all : audiences?.byEvent[audienceEvent?.id];
  const recipients = counts?.[campaign.optedIn ? "optedIn" : "total"];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.automations) setAutomations({ ...INITIAL_AUTOMATIONS, ...saved.automations });
      if (saved?.campaign) {
        savedCampaign.current = { ...INITIAL_CAMPAIGN, ...saved.campaign };
        setCampaign(savedCampaign.current);
      }
    } catch {
      setStatus("Browser drafts could not be loaded.");
    }
  }, [storageKey]);

  function save(nextAutomations, nextCampaign, message) {
    if (!writable) return false;
    try {
      localStorage.setItem(storageKey, JSON.stringify({ automations: nextAutomations, campaign: nextCampaign }));
    } catch {
      setStatus("Could not save on this browser. Your changes are still open.");
      return false;
    }
    setStatus(message);
    return true;
  }

  function toggle(item) {
    const value = !automations[item.id].on;
    const next = { ...automations, [item.id]: { ...automations[item.id], on: value } };
    if (save(next, savedCampaign.current, `${item.title} set to ${value ? "On" : "Draft"} on this browser. ${NO_SEND}`)) setAutomations(next);
  }

  function openEditor(event, item) {
    opener.current = event.currentTarget;
    setDraft({ ...automations[item.id] });
    setEditor(item);
    setStatus("");
  }

  function updateCampaign(name, value) {
    setCampaign((current) => ({ ...current, [name]: value }));
    setStatus("");
  }

  return (
    <div className="outreach">
      <p className="alert alert--info"><strong>{NO_SEND}</strong> Nothing is sent or scheduled. Saved changes stay on this browser.</p>
      {!writable && <p className="hint">You have view-only access to email outreach.</p>}
      <nav className="outreach-nav" aria-label="Email workspace">
        {["Automations", "Campaign", "Activity"].map((name) => (
          <button type="button" key={name} aria-current={view === name ? "page" : undefined} onClick={() => { setView(name); setStatus(""); }}>{name}</button>
        ))}
      </nav>
      <p className="outreach-status" role="status">{!editor && status}</p>
      {view === "Automations" && (
        <ul className="outreach-automations" aria-label="Email automations">
          {AUTOMATIONS.map((item) => {
            const automation = automations[item.id];
            return <li className="outreach-automation" key={item.id}>
              <div className="outreach-automation__title">
                <h2>{item.title}</h2>
                <span className={automation.on ? "outreach-state outreach-state--on" : "outreach-state"}>{automation.on ? "On" : "Draft"}</span>
              </div>
              <dl>
                <div><dt>Trigger</dt><dd>{item.trigger}</dd></div>
                <div><dt>Timing</dt><dd>{item.relative ? `${automation.days} ${Number(automation.days) === 1 ? "day" : "days"} ${item.relative}` : item.timing}</dd></div>
                <div><dt>Audience</dt><dd>{item.audience}</dd></div>
              </dl>
              <div className="outreach-controls">
                <button type="button" className="btn btn--ghost btn--sm" aria-label={`${writable ? "Edit" : "View"} ${item.title} template`} onClick={(event) => openEditor(event, item)}>{writable ? "Edit template" : "View template"}</button>
                {writable && <label className="outreach-check"><input type="checkbox" checked={automation.on} onChange={() => toggle(item)} aria-label={`Turn on ${item.title} draft`} />On in draft</label>}
              </div>
            </li>;
          })}
        </ul>
      )}
      {view === "Campaign" && (
        <div className="outreach-compose">
          <form className="form outreach-fields" onSubmit={(event) => {
            event.preventDefault();
            if (save(automations, campaign, "Campaign draft saved on this browser.")) savedCampaign.current = campaign;
          }}>
            <h2>Campaign draft</h2>
            <label>Audience
              <select value={campaign.scope} onChange={(event) => updateCampaign("scope", event.target.value)} disabled={!writable}>
                <option value="all">All registrations</option><option value="event">Registrations for one event</option>
              </select>
            </label>
            {campaign.scope === "event" && <label>Audience event
              <select value={audienceEvent?.id || ""} onChange={(event) => updateCampaign("audienceEvent", event.target.value)} disabled={!writable || !events.length}>
                <option value="">Choose an event</option>
                <EventOptions events={events} />
              </select>
            </label>}
            <label className="outreach-check"><input type="checkbox" checked={campaign.optedIn} onChange={(event) => updateCampaign("optedIn", event.target.checked)} disabled={!writable} />Only people who opted in for updates</label>
            <p className="outreach-count" aria-live="polite">{recipients === undefined ? (!audiences ? "Recipient count unavailable" : "Choose an audience event to see the count") : `${recipients} unique ${recipients === 1 ? "recipient" : "recipients"}`}</p>
            {!campaign.optedIn && <p className="hint">This count includes people who did not opt in. Use opted-in contacts for marketing emails.</p>}
            <label>Featured event
              <select value={featuredEvent?.id || ""} onChange={(event) => updateCampaign("feature", event.target.value)} disabled={!writable || !featured.length}>
                <option value="">No event selected</option><EventOptions events={featured} />
              </select>
            </label>
            {calendarUnavailable ? <p className="hint">The calendar could not be loaded. Refresh to try again.</p> : !featured.length && <p className="hint">No published events are available to feature.</p>}
            <MessageFields message={campaign} onChange={updateCampaign} writable={writable} />
            <div className="outreach-controls">
              {writable && <button className="btn btn--primary" type="submit">Save draft</button>}
              <button className="btn btn--ghost" type="button" disabled>Schedule</button>
              <button className="btn btn--ghost" type="button" disabled>Send</button>
            </div>
            <p className="hint">{NO_SEND}</p>
          </form>
          <MessagePreview message={campaign} event={featuredEvent} site={site} />
        </div>
      )}
      {view === "Activity" && (
        <section className="outreach-activity">
          <h2>No email activity yet</h2>
          <p>Sent and scheduled emails will appear here once sending is connected.</p>
        </section>
      )}
      {editor && (
        <WorkspaceDialog drawer label="outreach-template-title" returnFocus={opener} onDismiss={() => { setEditor(null); setStatus(""); }}>
          <div className="outreach-preview__heading">
            <h2 id="outreach-template-title">{editor.title}</h2>
            <button className="btn btn--ghost btn--sm" type="button" data-dialog-focus={!writable ? "" : undefined} onClick={() => { setEditor(null); setStatus(""); }}>Close</button>
          </div>
          <div className="outreach-compose outreach-template">
            <form className="form outreach-fields" onSubmit={(event) => {
              event.preventDefault();
              const next = { ...automations, [editor.id]: draft };
              if (save(next, savedCampaign.current, "Template saved on this browser.")) {
                setAutomations(next);
                setEditor(null);
              }
            }}>
              {editor.relative && <label>Days {editor.relative}
                <input type="number" min={1} step={1} required readOnly={!writable} value={draft.days} onChange={(event) => setDraft({ ...draft, days: event.target.value })} />
              </label>}
              <MessageFields message={draft} onChange={(name, value) => setDraft((previous) => ({ ...previous, [name]: value }))} writable={writable} focusSubject />
              <div className="outreach-controls">
                {writable && <button type="submit" className="btn btn--primary">Save template</button>}
                <button type="button" className="btn btn--ghost" disabled>Send test</button>
              </div>
              <p className="hint">{NO_SEND}</p>
              <p className="outreach-status" role="status">{status}</p>
            </form>
            <MessagePreview message={draft} event={featured[0]} site={site} />
          </div>
        </WorkspaceDialog>
      )}
    </div>
  );
}
