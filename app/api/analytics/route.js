import { NextResponse } from "next/server";
import { readFileSync } from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseUrl } from "@/lib/supabaseEnv";
import { isAnalyticsEventType } from "@/lib/analytics";

function serviceKey() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const file = readFileSync(path.join(process.cwd(), "admin/.env.local"), "utf8");
    const line = file.split("\n").find((item) => item.startsWith("SUPABASE_SERVICE_ROLE_KEY="));
    return line ? line.slice(line.indexOf("=") + 1).trim().replace(/^"|"$/g, "") : "";
  } catch {
    return "";
  }
}

function writer() {
  const key = serviceKey();
  const url = getSupabaseUrl();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

const MAX_META_KEYS = 12;
const MAX_STR = 500;

function clip(value, max = MAX_STR) {
  return String(value ?? "").slice(0, max);
}

function cleanMeta(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out = {};
  for (const [key, value] of Object.entries(raw).slice(0, MAX_META_KEYS)) {
    const k = clip(key, 40);
    if (!k) continue;
    if (typeof value === "number" && Number.isFinite(value)) {
      out[k] = value;
    } else if (typeof value === "boolean") {
      out[k] = value;
    } else if (typeof value === "string") {
      out[k] = clip(value, 200);
    }
  }
  return out;
}

export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const event_type = String(body.event_type || "");
  const session_id = clip(body.session_id, 64);
  if (!isAnalyticsEventType(event_type) || session_id.length < 8) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const saver = writer();
  if (!saver) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const row = {
    session_id,
    event_type,
    path: clip(body.path || "/", 500) || "/",
    referrer: clip(body.referrer, 500),
    title: clip(body.title, 200),
    meta: cleanMeta(body.meta),
    ua: clip(body.ua, 300),
    screen: clip(body.screen, 40),
  };

  const { error } = await saver.from("analytics_events").insert(row);
  if (error) {
    // Table missing or transient — don't break the public site.
    return NextResponse.json({ ok: true, skipped: true });
  }

  return NextResponse.json({ ok: true });
}
