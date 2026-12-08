"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeletePlanButton({ id, title }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    const label = title || "this plan";
    if (
      !window.confirm(
        `Remove “${label}” and the calendar sessions that came from it? This cannot be undone.`,
      )
    ) {
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch(`/api/plans/${id}`, { method: "DELETE" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || "Could not remove the plan.");
      setBusy(false);
      return;
    }
    router.refresh();
  }

  return (
    <>
      <button type="button" className="btn btn--danger btn--sm" onClick={remove} disabled={busy}>
        {busy ? "Removing…" : "Delete"}
      </button>
      {error && <div className="hint" style={{ color: "var(--danger)" }}>{error}</div>}
    </>
  );
}
