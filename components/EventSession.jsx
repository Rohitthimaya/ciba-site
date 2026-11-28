"use client";

import { useEffect, useState } from "react";

export default function EventSession({ title, when, canRegister, meta, children }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (window.location.hash === "#register") setOpen(true);
  }, []);

  return (
    <>
      <h1 className="event-detail__name">{title}</h1>
      {meta}
      <div className="event-detail__when">
        <p>
          <strong>{when}</strong>
        </p>
        {canRegister && (
          <button
            type="button"
            className={`event-detail__tab${open ? " is-open" : ""}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Register
          </button>
        )}
      </div>
      {open && <div id="register">{children}</div>}
    </>
  );
}
