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

export default function RegistrationTable({ rows }) {
  const [query, setQuery] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [consent, setConsent] = useState("");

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

  return (
    <>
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
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={6}>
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
