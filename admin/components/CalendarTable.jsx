"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import WorkspaceDialog from "@/components/WorkspaceDialog";

const TAGS = ["Workshop", "Mentorship", "CEL", "SFT", "Assessment", "Placement", "Deadline"];

const ZONE = "America/Vancouver";

function parts(iso) {
  const bag = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  const hour = bag.hour === "24" ? "00" : bag.hour;
  return {
    date: `${bag.year}-${bag.month}-${bag.day}`,
    time: `${hour}:${bag.minute}`,
    month: `${bag.year}-${bag.month}`,
  };
}

function dateLabel(iso) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function timeLabel(iso) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function monthLabel(key) {
  const [year, month] = key.split("-");
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(Number(year), Number(month) - 1, 2)));
}

function unique(rows, key) {
  return [...new Set(rows.map((row) => row[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function draftFrom(event) {
  const start = parts(event.start_at);
  const end = parts(event.end_at || event.start_at);
  return {
    title: event.title,
    tag: event.tag,
    date: start.date,
    startTime: event.allDay ? "09:00" : start.time,
    endTime: event.allDay ? "10:30" : end.time,
    allDay: event.allDay,
    location: event.location,
    program: event.program,
    description: event.description,
    outcome: event.outcome,
    eligibility: event.eligibility,
    requirements: event.requirements,
    nextStep: event.nextStep,
    programSchedule: event.programSchedule,
    published: event.published,
  };
}

export default function CalendarTable({ events, writable, site }) {
  const [rows, setRows] = useState(events);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [program, setProgram] = useState("");
  const [month, setMonth] = useState("");
  const [location, setLocation] = useState("");
  const [visibility, setVisibility] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("date");
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const sessionHeading = useRef(null);
  const editorOpener = useRef(null);
  const deleteOpener = useRef(null);

  useEffect(() => setRows(events), [events]);

  const tags = useMemo(() => unique(rows, "tag"), [rows]);
  const programs = useMemo(() => unique(rows, "program"), [rows]);
  const locations = useMemo(() => unique(rows, "location"), [rows]);
  const months = useMemo(
    () => [...new Set(rows.map((row) => parts(row.start_at).month))].sort(),
    [rows],
  );

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      const when = parts(row.start_at);
      if (tag && row.tag !== tag) return false;
      if (program && row.program !== program) return false;
      if (month && when.month !== month) return false;
      if (location && row.location !== location) return false;
      if (visibility === "published" && !row.published) return false;
      if (visibility === "hidden" && row.published) return false;
      if (from && when.date < from) return false;
      if (to && when.date > to) return false;
      if (!needle) return true;
      const haystack = [row.title, row.tag, row.program, row.location, row.description, row.outcome]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title) || a.start_at.localeCompare(b.start_at);
      if (sort === "type") return a.tag.localeCompare(b.tag) || a.start_at.localeCompare(b.start_at);
      if (sort === "location") return a.location.localeCompare(b.location) || a.start_at.localeCompare(b.start_at);
      return a.start_at.localeCompare(b.start_at);
    });
    return sorted;
  }, [rows, query, tag, program, month, location, visibility, from, to, sort]);

  function edit(row, opener) {
    editorOpener.current = opener;
    setEditing(row.id);
    setDraft(draftFrom(row));
    setError("");
    setNotice("");
  }

  function confirmDeletion(row, opener) {
    deleteOpener.current = opener;
    setError("");
    setDeleting(row);
  }

  function setField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function closeEditor() {
    if (saving) return;
    setEditing(null);
    setDraft(null);
    setError("");
  }

  async function save(event) {
    event.preventDefault();
    if (!writable || !editing || !draft) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/events/${editing}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "The session could not be saved.");
      setRows((current) => current.map((row) => (row.id === json.event.id ? json.event : row)));
      setDraft(draftFrom(json.event));
      setNotice(json.event.published ? "Saved. This session is visible on the public calendar." : "Saved. This session is hidden from the public calendar.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(row) {
    if (!writable || !row || saving) return;
    const label = row.title || "this session";
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/events/${row.id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "The session could not be deleted.");
      setRows((current) => current.filter((item) => item.id !== row.id));
      setDeleting(null);
      if (editing === row.id) {
        setEditing(null);
        setDraft(null);
      }
      setNotice(`Deleted “${label}”.`);
      requestAnimationFrame(() => sessionHeading.current?.focus());
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const tagOptions = [...new Set([...TAGS, ...tags, draft?.tag].filter(Boolean))];

  return (
    <section className="workspace-section" aria-labelledby="sessions-title">
      <div className="toolbar toolbar--sessions">
        <h2 id="sessions-title" ref={sessionHeading} tabIndex={-1}>Sessions</h2>
        <p className="table-result" role="status">
          Showing {shown.length} of {rows.length} sessions
        </p>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>
        Search by title, place, or detail. All times are Pacific.
      </p>

      <div className="form form--filters form--calendar-filters" role="group" aria-label="Session filters">
        <label className="session-filter--wide">
          Search
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Title, place, or detail" />
        </label>
        <label>
          Type
          <select value={tag} onChange={(event) => setTag(event.target.value)}>
            <option value="">All types</option>
            {tags.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Program
          <select value={program} onChange={(event) => setProgram(event.target.value)}>
            <option value="">All programs</option>
            {programs.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          On the site
          <select value={visibility} onChange={(event) => setVisibility(event.target.value)}>
            <option value="">Published and hidden</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </label>
        <details className="session-more">
          <summary>More filters{[month, location, from, to, sort !== "date"].some(Boolean) && " (active)"}</summary>
          <div className="session-more__fields">
        <label>
          Month
          <select value={month} onChange={(event) => setMonth(event.target.value)}>
            <option value="">All months</option>
            {months.map((item) => (
              <option key={item} value={item}>
                {monthLabel(item)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Location
          <select value={location} onChange={(event) => setLocation(event.target.value)}>
            <option value="">All locations</option>
            {locations.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label>
          To
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
        <label className="session-filter--wide">
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="date">Date</option>
            <option value="title">Title</option>
            <option value="type">Type</option>
            <option value="location">Location</option>
          </select>
        </label>
          </div>
        </details>
      </div>

      {!draft && !deleting && notice && <p className="alert alert--ok" role="status">{notice}</p>}
      {draft && (
        <WorkspaceDialog label="session-editor-title" onDismiss={closeEditor} returnFocus={editorOpener} drawer>
        <form className="form session-editor" onSubmit={save}>
          <div className="toolbar">
            <h3 id="session-editor-title" data-dialog-focus tabIndex={-1}>{writable ? "Edit session" : "Session details"}</h3>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={saving}
              onClick={closeEditor}
            >
              Close
            </button>
          </div>
          {!deleting && error && <div className="alert alert--error" role="alert">{error}</div>}
          {notice && <div className="alert alert--ok" role="status">{notice}</div>}
          <label>
            Title
            <input required disabled={!writable} value={draft.title} onChange={(event) => setField("title", event.target.value)} />
          </label>
          <div className="form__row">
            <label>
              Type
              <select disabled={!writable} value={draft.tag} onChange={(event) => setField("tag", event.target.value)}>
                {tagOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Program
              <input disabled={!writable} value={draft.program} onChange={(event) => setField("program", event.target.value)} />
            </label>
          </div>
          <div className="form__row">
            <label>
              Date
              <input required type="date" disabled={!writable} value={draft.date} onChange={(event) => setField("date", event.target.value)} />
            </label>
            <label>
              Location
              <input disabled={!writable} value={draft.location} onChange={(event) => setField("location", event.target.value)} />
            </label>
          </div>
          <div className="form__row">
            <label>
              Starts
              <input type="time" disabled={!writable || draft.allDay} value={draft.startTime} onChange={(event) => setField("startTime", event.target.value)} />
            </label>
            <label>
              Ends
              <input type="time" disabled={!writable || draft.allDay} value={draft.endTime} onChange={(event) => setField("endTime", event.target.value)} />
            </label>
          </div>
          <label className="check">
            <input
              type="checkbox"
              disabled={!writable}
              checked={draft.allDay}
              onChange={(event) => setField("allDay", event.target.checked)}
            />
            All day
          </label>
          <label>
            Description
            <textarea disabled={!writable} value={draft.description} onChange={(event) => setField("description", event.target.value)} />
          </label>
          <details className="session-more">
            <summary>More session details</summary>
            <div className="form">
          <label>
            What you leave with
            <textarea disabled={!writable} value={draft.outcome} onChange={(event) => setField("outcome", event.target.value)} />
          </label>
          <div className="form__row">
            <label>
              Who this is for
              <textarea disabled={!writable} value={draft.eligibility} onChange={(event) => setField("eligibility", event.target.value)} />
            </label>
            <label>
              Requirements
              <textarea disabled={!writable} value={draft.requirements} onChange={(event) => setField("requirements", event.target.value)} />
            </label>
          </div>
          <label>
            Next step
            <textarea disabled={!writable} value={draft.nextStep} onChange={(event) => setField("nextStep", event.target.value)} />
          </label>
          <label>
            About this program
            <textarea disabled={!writable} value={draft.programSchedule} onChange={(event) => setField("programSchedule", event.target.value)} />
          </label>
            </div>
          </details>
          <label className="check">
            <input
              type="checkbox"
              disabled={!writable}
              checked={draft.published}
              onChange={(event) => setField("published", event.target.checked)}
            />
            Published on the public calendar
          </label>
          {writable && <p className="hint">Uncheck this to hide the session without deleting it.</p>}
          {writable && (
            <div className="form__actions">
              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save session"}
              </button>
              <a className="btn btn--ghost" href={`${site}/tru-generator/events/${editing}`} target="_blank" rel="noreferrer">
                View on the site
              </a>
              <button
                type="button"
                className="btn btn--danger"
                disabled={saving}
                onClick={(event) => confirmDeletion(rows.find((row) => row.id === editing), event.currentTarget)}
              >
                Delete session
              </button>
            </div>
          )}
        </form>
        </WorkspaceDialog>
      )}
      {deleting && (
        <WorkspaceDialog label="session-delete-title" returnFocus={deleteOpener} onDismiss={() => { if (!saving) { setError(""); setDeleting(null); } }}>
          <h2 id="session-delete-title">Delete this session?</h2>
          <p><strong>{deleting.title}</strong> will be removed from the calendar. You cannot undo this. To keep it off the public calendar without deleting it, edit it and uncheck “Published on the public calendar”.</p>
          {error && <p className="alert alert--error" role="alert">{error}</p>}
          <div className="form__actions">
            <button className="btn btn--ghost" data-dialog-focus type="button" disabled={saving} onClick={() => { setError(""); setDeleting(null); }}>Keep session</button>
            <button className="btn btn--danger" type="button" disabled={saving} onClick={() => remove(deleting)}>{saving ? "Deleting…" : "Delete session"}</button>
          </div>
        </WorkspaceDialog>
      )}

      <div className="table-wrap" role="region" aria-label="Calendar sessions" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Session</th>
              <th>Type</th>
              <th>Program</th>
              <th>Location</th>
              <th>On the site</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id} className={editing === row.id ? "is-selected" : undefined}>
                <td style={{ whiteSpace: "nowrap" }}>{dateLabel(row.start_at)}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {row.allDay ? "All day" : row.end_at ? `${timeLabel(row.start_at)} to ${timeLabel(row.end_at)}` : timeLabel(row.start_at)}
                </td>
                <td>
                  <strong>{row.title}</strong>
                  {row.outcome && <div className="hint">{row.outcome}</div>}
                </td>
                <td>
                  <span className="badge">{row.tag || "None"}</span>
                </td>
                <td>{row.program || "Not set"}</td>
                <td>{row.location || "Not set"}</td>
                <td><span className={`badge ${row.published ? "badge--ok" : "badge--warn"}`}>{row.published ? "Published" : "Hidden"}</span></td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--ghost btn--sm" aria-label={`${writable ? "Edit" : "View"} ${row.title}`} onClick={(event) => edit(row, event.currentTarget)}>
                    {writable ? "Edit" : "View"}
                  </button>
                  {writable && (
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      style={{ marginLeft: "0.35rem" }}
                      disabled={saving}
                      aria-label={`Delete ${row.title}`}
                      onClick={(event) => confirmDeletion(row, event.currentTarget)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={8}>
                  <p className="empty"><strong>{rows.length ? "No matching sessions." : "No sessions yet."}</strong><br />{rows.length ? "Try another search or broaden your filters." : writable ? "Import a Word program plan to add sessions to the calendar." : "Sessions will appear when a program plan is imported."}</p>
                  {rows.length > 0 && <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setQuery(""); setTag(""); setProgram(""); setMonth(""); setLocation(""); setVisibility(""); setFrom(""); setTo(""); setSort("date"); }}>Clear filters</button>}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
