"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

function linesToItems(text) {
  return text.split("\n").map((line) => line.trim()).filter(Boolean);
}

function draftFrom(program) {
  return {
    ...program,
    sections: (program.sections || []).map((section) => ({
      heading: section.heading,
      itemsText: (section.items || []).join("\n"),
    })),
  };
}

function programFromDraft(draft) {
  return {
    id: draft.id,
    title: draft.title,
    schedule: draft.schedule,
    summary: draft.summary,
    note: draft.note,
    next: draft.next,
    videoUrl: draft.videoUrl || "",
    sections: draft.sections
      .map((section) => ({
        heading: section.heading,
        items: linesToItems(section.itemsText || ""),
      }))
      .filter((section) => section.heading || section.items.length),
  };
}

export default function ProgramBoard({ initial, siteUrl, writable }) {
  const [content, setContent] = useState(initial);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function persist(next) {
    const res = await fetch("/api/generator-programs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "The programs could not be saved.");
    setContent(json.content);
    return json.content;
  }

  function edit(program) {
    setEditing(program.id);
    setDraft(draftFrom(program));
    setError("");
    setNotice("");
  }

  function setField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function setSection(index, key, value) {
    setDraft((current) => ({
      ...current,
      sections: current.sections.map((section, i) => (i === index ? { ...section, [key]: value } : section)),
    }));
  }

  function addSection() {
    setDraft((current) => ({
      ...current,
      sections: [...current.sections, { heading: "", itemsText: "" }],
    }));
  }

  function removeSection(index) {
    setDraft((current) => ({
      ...current,
      sections: current.sections.filter((_, i) => i !== index),
    }));
  }

  function pageHref(id) {
    return `${siteUrl}/tru-generator/programs/${id}`;
  }

  async function saveProgram(event) {
    event.preventDefault();
    if (!writable || !draft) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const nextProgram = programFromDraft(draft);
      const next = {
        ...content,
        programs: content.programs.map((program) => (program.id === nextProgram.id ? nextProgram : program)),
      };
      const saved = await persist(next);
      const fresh = saved.programs.find((program) => program.id === nextProgram.id);
      if (fresh) setDraft(draftFrom(fresh));
      setNotice("Saved. The public Programs page uses this copy.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function uploadVideo(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !draft || !writable) return;
    if (!file.type.startsWith("video/")) {
      setError("Choose a video file.");
      return;
    }
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const path = `program-videos/${draft.id}.mp4`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
        upsert: true,
        contentType: file.type || "video/mp4",
      });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      const videoUrl = `${data.publicUrl}?v=${Date.now()}`;
      const nextDraft = { ...draft, videoUrl };
      setDraft(nextDraft);
      const next = {
        ...content,
        programs: content.programs.map((program) =>
          program.id === draft.id ? programFromDraft(nextDraft) : program,
        ),
      };
      await persist(next);
      setNotice("Video replaced on the public page.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function clearVideo() {
    if (!draft || !writable) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const nextDraft = { ...draft, videoUrl: "" };
      setDraft(nextDraft);
      const next = {
        ...content,
        programs: content.programs.map((program) =>
          program.id === draft.id ? programFromDraft(nextDraft) : program,
        ),
      };
      await persist(next);
      setNotice("Video removed from the public page.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeProgram(program) {
    if (!writable || !program) return;
    const label = program.title || "this program";
    if (!window.confirm(`Delete “${label}” from the public Programs page? This cannot be undone.`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const next = {
        ...content,
        programs: content.programs.filter((item) => item.id !== program.id),
      };
      await persist(next);
      if (editing === program.id) {
        setEditing(null);
        setDraft(null);
      }
      setNotice(`Deleted “${label}”.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Program</th>
              <th>Schedule</th>
              <th>Video</th>
              <th>Page</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {content.programs.map((program) => (
              <tr key={program.id} className={editing === program.id ? "is-selected" : undefined}>
                <td>{program.title}</td>
                <td>{program.schedule || "—"}</td>
                <td>{program.videoUrl ? "Yes" : "—"}</td>
                <td>
                  <a className="btn btn--ghost btn--sm" href={pageHref(program.id)} target="_blank" rel="noreferrer">
                    View
                  </a>
                </td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => edit(program)}>
                    Edit
                  </button>
                  {writable && (
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      style={{ marginLeft: "0.35rem" }}
                      disabled={saving}
                      onClick={() => removeProgram(program)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {draft && (
        <form className="form card session-editor" onSubmit={saveProgram} style={{ marginTop: "1rem" }}>
          <div className="toolbar">
            <h3 style={{ margin: 0 }}>Edit program</h3>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <a className="btn btn--ghost btn--sm" href={pageHref(draft.id)} target="_blank" rel="noreferrer">
                View page
              </a>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  setEditing(null);
                  setDraft(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
          {error && <div className="alert alert--error">{error}</div>}
          {notice && <div className="alert alert--ok">{notice}</div>}
          <label>
            Title
            <input required disabled={!writable} value={draft.title} onChange={(event) => setField("title", event.target.value)} />
          </label>
          <label>
            Schedule line
            <input disabled={!writable} value={draft.schedule} onChange={(event) => setField("schedule", event.target.value)} />
          </label>
          <label>
            Summary
            <textarea disabled={!writable} value={draft.summary} onChange={(event) => setField("summary", event.target.value)} />
          </label>
          {draft.sections.map((section, index) => (
            <div key={`${draft.id}-section-${index}`} className="program-editor-section">
              <div className="toolbar">
                <strong>Section {index + 1}</strong>
                {writable && (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => removeSection(index)}>
                    Remove section
                  </button>
                )}
              </div>
              <label>
                Section heading
                <input disabled={!writable} value={section.heading} onChange={(event) => setSection(index, "heading", event.target.value)} />
              </label>
              <label>
                Points, one per line
                <textarea disabled={!writable} value={section.itemsText} onChange={(event) => setSection(index, "itemsText", event.target.value)} />
              </label>
            </div>
          ))}
          {writable && (
            <div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={addSection}>
                Add section
              </button>
            </div>
          )}
          <label>
            Note
            <textarea disabled={!writable} value={draft.note} onChange={(event) => setField("note", event.target.value)} />
          </label>
          <label>
            Next step
            <textarea disabled={!writable} value={draft.next} onChange={(event) => setField("next", event.target.value)} />
          </label>
          <label>
            Promotional video
            <input disabled={!writable || uploading} type="file" accept="video/mp4,video/webm" onChange={uploadVideo} />
          </label>
          {draft.videoUrl && (
            <video src={draft.videoUrl} controls playsInline preload="metadata" style={{ width: "100%", maxWidth: 420, borderRadius: 8 }} />
          )}
          {writable && draft.videoUrl && (
            <div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearVideo} disabled={saving || uploading}>
                Remove video
              </button>
            </div>
          )}
          {writable && (
            <div className="form__actions">
              <button className="btn btn--primary" type="submit" disabled={saving || uploading}>
                {saving ? "Saving…" : uploading ? "Uploading…" : "Save program"}
              </button>
              <button
                type="button"
                className="btn btn--danger"
                disabled={saving || uploading}
                onClick={() => removeProgram(draft)}
              >
                Delete program
              </button>
            </div>
          )}
        </form>
      )}
    </>
  );
}
