"use client";

import { useEffect, useRef, useState } from "react";

let eventbriteScript;

function loadEventbrite() {
  if (window.EBWidgets) return Promise.resolve(window.EBWidgets);
  if (!eventbriteScript) {
    eventbriteScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://www.eventbrite.com/static/widgets/eb_widgets.js";
      script.async = true;
      const fail = () => {
        clearTimeout(timeout);
        script.remove();
        eventbriteScript = undefined;
        reject(new Error("Eventbrite checkout did not load."));
      };
      const timeout = setTimeout(fail, 10000);
      script.onload = () => {
        if (!window.EBWidgets) return fail();
        clearTimeout(timeout);
        resolve(window.EBWidgets);
      };
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return eventbriteScript;
}

function Checkout({ entry, onBack }) {
  const containerId = `checkout-${entry.kind}`;
  const heading = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    heading.current?.focus();
    if (!entry.eventbriteId) return;
    let active = true;
    loadEventbrite().then((widgets) => {
      if (!active) return;
      widgets.createWidget({
        widgetType: "checkout",
        eventId: entry.eventbriteId,
        iframeContainerId: containerId,
        iframeContainerHeight: 585,
        iframeAutoAdapt: false,
      });
      if (!document.querySelector(`#${containerId} iframe`)) setFailed(true);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [containerId, entry.eventbriteId]);

  return (
    <div className="launch-checkout">
      <button type="button" className="launch-text-link" onClick={onBack}>Back to details</button>
      <h3 ref={heading} tabIndex={-1}>{entry.action}</h3>
      {entry.booking ? (
        <iframe className="launch-calendly" src={`${entry.booking}?embed_domain=${encodeURIComponent(window.location.hostname)}&embed_type=Inline&hide_gdpr_banner=1`} title="Calendly appointment scheduler for Sachin Singh" />
      ) : (
        <div className="launch-eventbrite" id={containerId}>
          {!failed && <p className="launch-checkout__loading" role="status">Loading Eventbrite checkout…</p>}
        </div>
      )}
      {failed && <p role="status">Checkout could not load here. Use the link below to register on Eventbrite.</p>}
      {!failed && <p className="launch-checkout__hint">If the form doesn’t load, use the link below to continue in a new tab.</p>}
    </div>
  );
}

export default function LaunchCard({ entry, children, details }) {
  const trigger = useRef(null);
  const dialog = useRef(null);
  const close = useRef(null);
  const panel = useRef(null);
  const action = useRef(null);
  const [open, setOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const titleId = `launch-title-${entry.kind}`;

  function openDetails(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const rect = trigger.current.getBoundingClientRect();
    const element = dialog.current;
    element.style.setProperty("--launch-origin-x", `${Math.min(100, Math.max(0, (rect.left + rect.width / 2) / window.innerWidth * 100))}%`);
    element.style.setProperty("--launch-origin-y", `${Math.min(100, Math.max(0, (rect.top + rect.height / 2) / window.innerHeight * 100))}%`);
    element.showModal();
    close.current.focus({ preventScroll: true });
    setOpen(true);
  }

  function reset() {
    setCheckout(false);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function backToDetails() {
    setCheckout(false);
    panel.current.scrollTop = 0;
    requestAnimationFrame(() => action.current?.focus({ preventScroll: true }));
  }

  return (
    <article className={`launch-card launch-card--${entry.kind}`}>
      <a className="launch-card__trigger" href={entry.path} ref={trigger} onClick={openDetails} aria-haspopup="dialog">
        {children}
        <span className="launch-card__action">
          {entry.cardAction}
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
        </span>
      </a>
      <dialog ref={dialog} className="launch-dialog" aria-labelledby={titleId} onClose={reset} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}>
        <div className="launch-dialog__shell">
          <header className="launch-dialog__top">
            <a href={entry.path} className="launch-text-link">Open full page</a>
            <button type="button" className="launch-dialog__close" aria-label="Close details" ref={close} onClick={() => dialog.current.close()}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </header>
          <div className="launch-dialog__body" ref={panel}>
            <h2 id={titleId}>{entry.title}</h2>
            {open && (checkout ? <Checkout entry={entry} onBack={backToDetails} /> : <>
              <p className="launch-dialog__lead">{entry.lead}</p>
              {details}
            </>)}
          </div>
          <footer className="launch-dialog__footer">
            {checkout ? (
              <a className="launch-pill" href={entry.booking || entry.tickets} target="_blank" rel="noopener noreferrer">
                {entry.booking ? "Open Calendly in a new tab" : "Open Eventbrite in a new tab"}
              </a>
            ) : (
              <button ref={action} className="launch-pill" type="button" onClick={() => {
                panel.current.scrollTop = 0;
                setCheckout(true);
              }}>{entry.action}</button>
            )}
          </footer>
        </div>
      </dialog>
    </article>
  );
}
