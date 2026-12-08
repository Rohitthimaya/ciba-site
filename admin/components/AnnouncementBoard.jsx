"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const emptyDraft = () => ({
  id: null,
  title: "",
  body: "",
  image_path: "",
  published: true,
  sort_order: 0,
});

function publicImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("/")) return path;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  return `${base}/storage/v1/object/public/media/${path}`;
}

export default function AnnouncementBoard({ initial, siteUrl, writable, compose }) {
  const [rows, setRows] = useState(initial || []);
  const [draft, setDraft] = useState(() => writable && compose ? emptyDraft() : null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function setField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function startNew() {
    setDraft(emptyDraft());
    setError("");
    setNotice("");
  }

  function edit(row) {
    setDraft({
      id: row.id,
      title: row.title || "",
      body: row.body || "",
      image_path: row.image_path || "",
      published: row.published !== false,
      sort_order: row.sort_order || 0,
    });
    setError("");
    setNotice("");
  }

  function cancel() {
    setDraft(null);
    setError("");
    setNotice("");
  }

  async function refresh() {
    const supabase = createClient();
    const { data, error: loadError } = await supabase
      .from("generator_announcements")
      .select("*")
      .order("sort_order", { ascending: false })
      .order("created_at", { ascending: false });
    if (loadError) throw loadError;
    setRows(data || []);
    return data || [];
  }

  async function save(event) {
    event.preventDefault();
    if (!writable || !draft) return;
    const title = draft.title.trim();
    if (title.length < 2) {
      setError("Add a title.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const payload = {
        title,
        body: draft.body.trim(),
        image_path: draft.image_path || null,
        published: Boolean(draft.published),
        sort_order: Number(draft.sort_order) || 0,
      };
      let saved;
      if (draft.id) {
        const { data, error: updateError } = await supabase
          .from("generator_announcements")
          .update(payload)
          .eq("id", draft.id)
          .select("*")
          .single();
        if (updateError) throw updateError;
        saved = data;
      } else {
        const { data, error: insertError } = await supabase
          .from("generator_announcements")
          .insert(payload)
          .select("*")
          .single();
        if (insertError) throw insertError;
        saved = data;
      }
      await refresh();
      setDraft({
        id: saved.id,
        title: saved.title,
        body: saved.body || "",
        image_path: saved.image_path || "",
        published: saved.published !== false,
        sort_order: saved.sort_order || 0,
      });
      setNotice("Saved. It shows on the public Announcements page when published.");
    } catch (err) {
      setError(err.message || "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !draft || !writable) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const id = draft.id || crypto.randomUUID();
      const path = `announcements/${id}-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
        upsert: true,
        contentType: file.type,
      });
      if (uploadError) throw uploadError;
      setDraft((current) => ({ ...current, image_path: path }));
      setNotice("Image ready — save to publish it with the announcement.");
    } catch (err) {
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function clearImage() {
    if (!draft) return;
    setDraft((current) => ({ ...current, image_path: "" }));
  }

  async function remove(row) {
    if (!writable) return;
    if (!window.confirm(`Delete “${row.title}”?`)) return;
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("generator_announcements")
        .delete()
        .eq("id", row.id);
      if (deleteError) throw deleteError;
      if (draft?.id === row.id) setDraft(null);
      await refresh();
      setNotice("Deleted.");
    } catch (err) {
      setError(err.message || "Could not delete.");
    }
  }

  const preview = draft?.image_path ? publicImageUrl(draft.image_path) : "";

  return (
    <>
      <div className="toolbar" style={{ marginTop: "0.5rem" }}>
        <p className="hint" style={{ margin: 0 }}>
          {rows.length} announcement{rows.length === 1 ? "" : "s"}
        </p>
        {writable && (
          <button type="button" className="btn btn--primary btn--sm" onClick={startNew}>
            New announcement
          </button>
        )}
      </div>

      {error && <div className="alert alert--error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Image</th>
              <th>Status</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={draft?.id === row.id ? "is-selected" : undefined}>
                <td>{row.title}</td>
                <td>{row.image_path ? "Yes" : "—"}</td>
                <td>{row.published ? "Published" : "Draft"}</td>
                <td>{row.updated_at ? new Date(row.updated_at).toLocaleString() : "—"}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => edit(row)}>
                    Edit
                  </button>
                  {writable && (
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => remove(row)}
                      style={{ marginLeft: "0.35rem" }}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={5}>
                  <p className="empty">No announcements yet. Add one to show it on the Generator site.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {draft && (
        <form id="announcement-editor" className="form card" onSubmit={save} style={{ marginTop: "1rem" }}>
          <div className="toolbar">
            <h3 style={{ margin: 0 }}>{draft.id ? "Edit announcement" : "New announcement"}</h3>
            <div className="toolbar__actions">
              <a
                className="btn btn--ghost btn--sm"
                href={`${siteUrl}/tru-generator/announcements`}
                target="_blank"
                rel="noreferrer"
              >
                View page
              </a>
              <button type="button" className="btn btn--ghost btn--sm" onClick={cancel}>
                Cancel
              </button>
            </div>
          </div>

          <label>
            Title
            <input
              value={draft.title}
              onChange={(e) => setField("title", e.target.value)}
              required
              maxLength={160}
              disabled={!writable}
            />
          </label>

          <label>
            Text
            <textarea
              value={draft.body}
              onChange={(e) => setField("body", e.target.value)}
              rows={6}
              maxLength={8000}
              disabled={!writable}
              placeholder="Write the announcement. Separate paragraphs with a blank line."
            />
          </label>

          <div className="form__row">
            <label>
              Sort order
              <input
                type="number"
                value={draft.sort_order}
                onChange={(e) => setField("sort_order", e.target.value)}
                disabled={!writable}
              />
            </label>
            <label className="check" style={{ alignSelf: "end", marginBottom: "0.4rem" }}>
              <input
                type="checkbox"
                checked={Boolean(draft.published)}
                onChange={(e) => setField("published", e.target.checked)}
                disabled={!writable}
              />
              Published
            </label>
          </div>

          <div>
            <span className="form-label">Image</span>
            {preview ? (
              <div className="announce-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="" />
                {writable && (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={clearImage}>
                    Remove image
                  </button>
                )}
              </div>
            ) : (
              <p className="hint" style={{ margin: "0.35rem 0 0.6rem" }}>
                Optional. Shown above the text on the public page.
              </p>
            )}
            {writable && (
              <label className="btn btn--ghost btn--sm" style={{ cursor: "pointer" }}>
                {uploading ? "Uploading…" : preview ? "Replace image" : "Upload image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={uploadImage}
                  disabled={uploading}
                  hidden
                />
              </label>
            )}
          </div>

          {writable && (
            <div className="form__actions">
              <button type="submit" className="btn btn--primary" disabled={saving || uploading}>
                {saving ? "Saving…" : "Save announcement"}
              </button>
              {draft.id && (
                <button
                  type="button"
                  className="btn btn--danger"
                  disabled={saving || uploading}
                  onClick={() => remove(draft)}
                >
                  Delete announcement
                </button>
              )}
            </div>
          )}
        </form>
      )}
    </>
  );
}
