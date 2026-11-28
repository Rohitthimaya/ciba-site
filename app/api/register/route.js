import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { readFileSync } from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { createPublicClient } from "@/lib/supabase";
import { getSupabaseUrl } from "@/lib/supabaseEnv";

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

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const runtime = "nodejs";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the registration as JSON." }, { status: 400 });
  }

  const eventId = String(body.eventId || "");
  const name = String(body.name || "").replace(/\s+/g, " ").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const businessIdea = String(body.businessIdea || "").replace(/\s+/g, " ").trim();
  const consent = body.consent === "yes" ? true : body.consent === "no" ? false : null;

  if (!/^[0-9a-f-]{36}$/i.test(eventId)) {
    return NextResponse.json({ error: "Choose a session to register for." }, { status: 400 });
  }
  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: "Enter your full name." }, { status: 400 });
  }
  if (!EMAIL.test(email) || email.length > 180) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }
  if (businessIdea.length > 2000) {
    return NextResponse.json({ error: "The business idea is too long." }, { status: 400 });
  }
  if (consent === null) {
    return NextResponse.json({ error: "Choose yes or no for updates." }, { status: 400 });
  }

  const reader = createPublicClient();
  const saver = writer();
  if (!reader || !saver) {
    return NextResponse.json({ error: "Registration is not available right now." }, { status: 500 });
  }

  const { data: event, error: eventError } = await reader
    .from("events")
    .select("id, title, tag, start_at")
    .eq("id", eventId)
    .eq("published", true)
    .maybeSingle();
  if (eventError || !event) {
    return NextResponse.json({ error: "That session is not open for registration." }, { status: 404 });
  }
  if (event.tag === "Deadline") {
    return NextResponse.json({ error: "That date is a deadline, not a session to register for." }, { status: 400 });
  }

  const row = {
    event_id: event.id,
    event_title: event.title,
    event_tag: event.tag || "",
    event_start: event.start_at,
    name,
    email,
    business_idea: businessIdea,
    consent,
  };
  const saved = await saver.from("event_registrations").insert(row);
  const missingTable =
    saved.error &&
    /schema cache|does not exist|event_registrations/i.test(`${saved.error.code || ""} ${saved.error.message || ""}`);
  if (saved.error && !missingTable) {
    return NextResponse.json({ error: "Could not save that registration." }, { status: 500 });
  }
  if (missingTable) {
    const { error } = await saver.from("news_posts").insert({
      slug: `registration-${randomUUID()}`,
      title: name,
      tag: "registration",
      teaser: email,
      status: "draft",
      author: "CIBA",
      body: {
        kind: "registration",
        eventId: event.id,
        eventTitle: event.title,
        eventTag: event.tag || "",
        eventStart: event.start_at,
        name,
        email,
        businessIdea,
        consent,
      },
    });
    if (error) {
      return NextResponse.json({ error: "Could not save that registration." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}
