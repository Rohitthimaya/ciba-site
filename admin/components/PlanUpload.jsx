"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function PlanUpload() {
  const router = useRouter();
  const lock = useRef(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [name, setName] = useState("");

  async function upload(file) {
    if (!file || lock.current) return;
    if (!file.name.toLowerCase().endsWith(".docx")) {
      setError("Drop a Word document (.docx).");
      return;
    }
    lock.current = true;
    setBusy(true);
    setError("");
    setName(file.name);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/plans/import", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Import failed");
      router.push(`/plans/${json.id}`);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
      lock.current = false;
    }
  }

  return (
    <form
      className="card"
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
        <strong>{busy ? "Reading the document…" : "Drop the Word document here"}</strong>
        <span>
          {busy && name
            ? name
            : "Or click to choose a .docx. Sessions, deadlines, and details go straight onto the calendar."}
        </span>
        <input
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            upload(file);
          }}
        />
      </label>
      {error && <div className="alert alert--error">{error}</div>}
    </form>
  );
}
