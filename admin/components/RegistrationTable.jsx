"use client";

import { useMemo, useState } from "react";
import { registrationCsv } from "@/lib/registrationCsv.mjs";

function whenLabel(iso) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Vancouver",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default function RegistrationTable({ rows: initialRows, writable = false }) {
  const [rows, setRows] = useState(initialRows || []);
  const [query, setQuery] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [consent, setConsent] = useState("");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const events = useMemo(
    () => [...new Set(rows.map((row) => row.eventTitle).filter(Boolean))].sort(),
    [rows],
  );

  const shown = rows.filter((row) => {
    const haystack = `${row.name} ${row.email} ${row.businessIdea}`.toLowerCase();
    if (query && !haystack.includes(query.trim().toLowerCase())) return false;
    if (eventTitle && row.eventTitle !== eventTitle) return false;
    if (consent === "yes" && !row.consent) return false;
    if (consent === "no" && row.consent) return false;
    return true;
  });

  function exportCsv() {
    const url = URL.createObjectURL(new Blob(["\uFEFF", registrationCsv(shown)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ciba-registrations.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function remove(row) {
    if (!writable || !row) return;
    const label = row.name || row.email || "this registration";
    if (!window.confirm(`Delete registration for “${label}”? This cannot be undone.`)) return;
    setBusyId(row.id);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/registrations/${row.id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "The registration could not be deleted.");
      setRows((current) => current.filter((item) => item.id !== row.id));
      setNotice(`Deleted registration for “${label}”.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      {error && <div className="alert alert--error" role="alert">{error}</div>}
      {notice && <div className="alert alert--ok" role="status">{notice}</div>}
      <div className="form form--filters form--registration-filters" role="group" aria-label="Registration filters">
        <label>
          Search
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, email, or business idea"
          />
        </label>
        <label>
          Session
          <select value={eventTitle} onChange={(event) => setEventTitle(event.target.value)}>
            <option value="">All sessions</option>
            {events.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Updates opt-in
          <select value={consent} onChange={(event) => setConsent(event.target.value)}>
            <option value="">Yes and no</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </label>
      </div>

      <div className="toolbar registration-export">
        <p className="table-result" role="status">Showing {shown.length} of {rows.length} registrations</p>
        <button type="button" className="btn btn--ghost" disabled={!shown.length} onClick={exportCsv}>Download CSV</button>
      </div>
      <div className="table-wrap" role="region" aria-label="Registration results" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Business idea</th>
              <th>Updates opt-in</th>
              <th>Session</th>
              <th>Registered</th>
              {writable && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                <td><strong>{row.name}</strong></td>
                <td>{row.email}</td>
                <td>{row.businessIdea || "Not provided"}</td>
                <td><span className={`badge${row.consent ? " badge--ok" : ""}`}>{row.consent ? "Yes" : "No"}</span></td>
                <td>
                  {row.eventTitle}
                  {row.eventTag && <div className="hint">{row.eventTag}</div>}
                </td>
                <td style={{ whiteSpace: "nowrap" }}>{whenLabel(row.createdAt)}</td>
                {writable && (
                  <td>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      disabled={busyId === row.id}
                      onClick={() => remove(row)}
                    >
                      {busyId === row.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={writable ? 7 : 6}>
                  <p className="empty"><strong>No matching registrations.</strong><br />Try another search or choose a different session.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
