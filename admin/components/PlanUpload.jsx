"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import WorkspaceIcon from "@/components/WorkspaceIcon";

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
          <strong>{busy ? "Reading the document…" : "Import a program plan"}</strong>
          <span>{busy && name ? name : "Drop a Word document to publish its sessions and deadlines."}</span>
        </span>
        <span className="btn btn--primary plan-upload__button">{busy ? "Importing…" : "Choose .docx"}</span>
        <input
          type="file"
          aria-label="Choose a Word document to import"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            upload(file);
          }}
        />
      </label>
      {error && <div className="alert alert--error" role="alert">{error}</div>}
    </form>
  );
}
