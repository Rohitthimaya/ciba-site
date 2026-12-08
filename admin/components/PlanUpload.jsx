"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import WorkspaceIcon from "@/components/WorkspaceIcon";

const planDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Vancouver", weekday: "short", month: "short", day: "numeric", year: "numeric",
});
const planTime = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Vancouver", hour: "numeric", minute: "2-digit",
});

export default function PlanUpload() {
  const router = useRouter();
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [over, setOver] = useState(false);
  const [selection, setSelection] = useState(null);
  const heading = useRef(null);
  const input = useRef(null);

  useEffect(() => {
    if (selection) heading.current?.focus();
  }, [selection]);

  async function upload(file, action = "preview") {
    if (!file || lock.current) return;
    if (!file.name.toLowerCase().endsWith(".docx")) {
      setError("Choose a Word document ending in .docx.");
      return;
    }
    lock.current = true;
    setBusy(action);
    setError("");
    if (action === "preview") setSelection(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("action", action);
      const res = await fetch("/api/plans/import", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "The document could not be processed. Try again.");
      if (action === "preview") setSelection({ file, plan: json });
      else {
        setSelection(null);
        router.push(`/plans/${json.id}?imported=1`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
      lock.current = false;
    }
  }

  return (
    <form
      id="import-plan"
      className="plan-upload"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <label
        className={`dropzone${over ? " is-over" : ""}${busy ? " is-busy" : ""}`}
        onDragEnter={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          upload(event.dataTransfer.files?.[0]);
        }}
      >
        <span className="plan-upload__icon"><WorkspaceIcon name="upload" /></span>
        <span className="plan-upload__copy" aria-live="polite">
          <strong>Import a program plan</strong>
          <span>Choose or drop a Word document. Review the sessions before anything is published.</span>
        </span>
        <span className="btn btn--primary plan-upload__button">Choose Word file</span>
        <input
          ref={input}
          type="file"
          aria-label="Choose a Word document to import"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          disabled={Boolean(busy)}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            upload(file);
          }}
        />
      </label>
      {busy && <p className="alert alert--info" role="status">{busy === "preview" ? "Reading the document…" : "Publishing sessions…"}</p>}
      {error && <div className="alert alert--error" role="alert">{error}</div>}
      {selection && (
        <section className="card plan-upload__review" aria-labelledby="plan-review-title">
          <h2 id="plan-review-title" ref={heading} tabIndex={-1}>Review the sessions</h2>
          <p><strong>{selection.plan.title}</strong><br />{selection.file.name}</p>
          <p>Nothing has been published yet. Check the dates and times below. Publishing will add all {selection.plan.sessions.length} sessions and deadlines to the public calendar.</p>
          {selection.plan.notes.map((note) => <p className="hint" key={note}>{note}</p>)}
          <div className="table-wrap" role="region" aria-label="Sessions to publish" tabIndex={0}>
            <table>
              <thead><tr><th>Session</th><th>Date</th><th>Pacific time</th><th>Location</th></tr></thead>
              <tbody>
                {selection.plan.sessions.map((session, index) => (
                  <tr key={index}>
                    <td><strong>{session.title}</strong><div className="hint">{session.tag}</div></td>
                    <td>{planDate.format(new Date(session.start))}</td>
                    <td>{session.allDay ? "All day" : planTime.formatRange(new Date(session.start), new Date(session.end))}</td>
                    <td>{session.location || "Not set"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="form__actions">
            <button type="button" className="btn btn--primary" disabled={Boolean(busy)} onClick={() => upload(selection.file, "publish")}>
              {busy === "publish" ? "Publishing…" : `Publish ${selection.plan.sessions.length} ${selection.plan.sessions.length === 1 ? "session" : "sessions"}`}
            </button>
            <button type="button" className="btn btn--ghost" disabled={Boolean(busy)} onClick={() => {
              setSelection(null);
              setError("");
              input.current?.focus();
            }}>Cancel import</button>
          </div>
        </section>
      )}
    </form>
  );
}
