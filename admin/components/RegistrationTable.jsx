"use client";

import { useMemo, useState } from "react";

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
      {error && <div className="alert alert--error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}
      <div className="form form--wide" style={{ marginBottom: "1rem" }}>
        <div className="form__row">
          <label>
            Search
            <input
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
        </div>
        <div className="form__row">
          <label>
            Stay informed
            <select value={consent} onChange={(event) => setConsent(event.target.value)}>
              <option value="">Yes and no</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
        </div>
      </div>

      <p className="hint">
        {shown.length} of {rows.length}
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Business idea</th>
              <th>Stay informed</th>
              <th>Session</th>
              <th>Registered</th>
              {writable && <th></th>}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.email}</td>
                <td>{row.businessIdea || "—"}</td>
                <td>{row.consent ? "Yes" : "No"}</td>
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
                  <p className="empty">No registrations match those filters.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
