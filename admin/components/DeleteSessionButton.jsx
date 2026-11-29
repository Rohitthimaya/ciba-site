"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteSessionButton({ id, title }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    const label = title || "this session";
    if (!window.confirm(`Delete “${label}” from the calendar? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || "Could not delete.");
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button type="button" className="btn btn--danger btn--sm" onClick={remove} disabled={busy}>
        {busy ? "Deleting…" : "Delete"}
      </button>
      {error && <div className="hint" style={{ color: "var(--danger)" }}>{error}</div>}
    </>
  );
}
