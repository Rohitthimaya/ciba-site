"use client";

import { useEffect, useRef, useState } from "react";

export default function RegisterForm({ eventId, eventTitle }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const confirmation = useRef(null);

  useEffect(() => {
    if (done) confirmation.current?.focus({ preventScroll: true });
  }, [done]);

  async function onSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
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
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error || "We couldn't save your registration. Please try again.");
      } else {
        setDone(true);
      }
    } catch {
      setError("We couldn't reach the registration service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="booking-form__done" ref={confirmation} tabIndex={-1}>
        <p className="site-label">Registration complete</p>
        <h2>You&apos;re registered.</h2>
        <p>We&apos;ve saved your spot for <strong>{eventTitle}</strong>.</p>
        <a href="/tru-generator/events">Browse more events <span aria-hidden="true">↗</span></a>
      </div>
    );
  }

  return (
    <form className="booking-form" onSubmit={onSubmit} aria-busy={busy}>
      <p className="site-label">Save your spot</p>
      <h2>Register for this event</h2>
      <p className="booking-form__hint">Fields marked with an asterisk are required.</p>
      <label>
        Full name *
        <input name="name" autoComplete="name" required minLength={2} maxLength={120} />
      </label>
      <label>
        Email *
        <input name="email" type="email" autoComplete="email" required maxLength={180} />
      </label>
      <label>
        Business idea <span className="booking-form__optional">(optional)</span>
        <span id="booking-idea-hint" className="booking-form__hint">Already have an idea or looking to explore one? Both are welcome.</span>
        <textarea name="businessIdea" rows={3} maxLength={2000} aria-describedby="booking-idea-hint" />
      </label>
      <fieldset>
        <legend>
          Would you like to receive updates from TRU Generator and CIBA about upcoming programs, events, workshops, and other activities? *
        </legend>
        <label>
          <input type="radio" name="consent" value="yes" required /> Yes
        </label>
        <label>
          <input type="radio" name="consent" value="no" /> No
        </label>
      </fieldset>
      {error && <p className="booking-form__error" role="alert">{error}</p>}
      <button className="generator-button" type="submit" disabled={busy}>
        {busy ? "Saving your spot…" : "Confirm registration"} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
