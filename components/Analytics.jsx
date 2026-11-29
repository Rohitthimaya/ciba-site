"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SESSION_KEY = "ciba_asid";
const HEARTBEAT_MS = 15000;

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (id && id.length >= 8 && id.length <= 64) return id;
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return `s_${Date.now().toString(36)}`;
  }
}

function screenLabel() {
  if (typeof window === "undefined") return "";
  const w = window.innerWidth || 0;
  const h = window.innerHeight || 0;
  return w && h ? `${w}x${h}` : "";
}

function send(event_type, extra = {}, opts = {}) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({
    session_id: sessionId(),
    event_type,
    path: window.location.pathname + window.location.search,
    referrer: document.referrer || "",
    title: document.title || "",
    ua: navigator.userAgent || "",
    screen: screenLabel(),
    meta: extra.meta || {},
    ...extra,
  });

  const url = "/api/analytics";
  if (opts.keepalive && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(url, blob)) return;
    } catch {
      /* fall through */
    }
  }

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: Boolean(opts.keepalive),
    credentials: "same-origin",
  }).catch(() => {});
}

/** Fire a custom analytics event from anywhere on the public site. */
export function track(event_type, meta = {}) {
  send(event_type, { meta });
}

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const started = useRef(Date.now());
  const lastPath = useRef("");

  useEffect(() => {
    const qs = searchParams?.toString();
    const path = pathname + (qs ? `?${qs}` : "");
    if (path === lastPath.current) return;
    lastPath.current = path;
    started.current = Date.now();
    send("pageview");
  }, [pathname, searchParams]);

  useEffect(() => {
    const tick = () => {
      const ms = Date.now() - started.current;
      if (ms < 3000) return;
      send("heartbeat", { meta: { ms } }, { keepalive: true });
    };

    const id = window.setInterval(tick, HEARTBEAT_MS);
    const onHide = () => {
      if (document.visibilityState === "hidden") tick();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", tick);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", tick);
      tick();
    };
  }, [pathname, searchParams]);

  return null;
}
