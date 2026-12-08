"use client";

import { useState } from "react";

export default function RegisterForm({ eventId, eventTitle }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.target);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          name: data.get("name"),
          email: data.get("email"),
          businessIdea: data.get("businessIdea"),
          consent: data.get("consent"),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not register.");
      setDone(true);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p className="event-register__done">
        You’re registered for {eventTitle}.
      </p>
    );
  }

  return (
    <form className="event-register" onSubmit={onSubmit}>
      <h3>Register</h3>
      <p className="event-register__required">* Required</p>
      <label>
        Name *
        <input name="name" autoComplete="name" required maxLength={120} />
      </label>
      <label>
        Email *
        <input name="email" type="email" autoComplete="email" required maxLength={180} />
      </label>
      <label>
        Business idea
        <span>Already have an idea or want to explore a new one? Both are welcome.</span>
        <textarea name="businessIdea" rows={4} maxLength={2000} />
      </label>
      <fieldset>
        <legend>
          I consent to receiving information from TRU Generator/CIBA about upcoming programs, events,
          workshops, and other activities. I would like to stay informed. *
        </legend>
        <label>
          <input type="radio" name="consent" value="yes" required /> Yes
        </label>
        <label>
          <input type="radio" name="consent" value="no" /> No
        </label>
      </fieldset>
      {error && <p className="event-register__error">{error}</p>}
      <button className="button tealbg" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Submit"}
      </button>
    </form>
  );
}
