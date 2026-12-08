"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function PlanActions({ id }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm("Remove this plan and the calendar sessions that came from it?")) return;
    setBusy(true);
    setError("");
    const res = await fetch(`/api/plans/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || "Could not remove the plan");
      setBusy(false);
      return;
    }
    router.push("/calendar");
    router.refresh();
  }

  return (
    <div className="form__actions">
      <a className="btn btn--teal btn--sm" href={`/api/plans/${id}/export?format=xlsx`}>
        Download Excel
      </a>
      <a className="btn btn--primary btn--sm" href={`/api/plans/${id}/export?format=pdf`}>
        Download PDF
      </a>
      <button type="button" className="btn btn--danger btn--sm" onClick={remove} disabled={busy}>
        {busy ? "Removing…" : "Remove plan"}
      </button>
      {error && <span className="hint">{error}</span>}
    </div>
  );
}
