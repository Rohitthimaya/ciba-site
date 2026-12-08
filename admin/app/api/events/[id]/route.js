import { spawn } from "child_process";
import path from "path";
import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import {
  deleteCalendarEvent,
  updateCalendarEvent,
  vancouverStamp,
} from "@/lib/programPlan/store.mjs";

export const runtime = "nodejs";

const TEXT_LIMITS = {
  title: 180,
  tag: 40,
  location: 240,
  description: 4000,
  program: 240,
  outcome: 2000,
  eligibility: 2000,
  requirements: 2000,
  nextStep: 2000,
  programSchedule: 2000,
};

function clean(value, max) {
  return String(value ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());
}

function validTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function refreshPoster(id) {
  const root = path.join(process.cwd(), "..");
  const child = spawn(process.execPath, [path.join(root, "scripts", "store-event-posters.mjs"), id], {
    cwd: root,
    stdio: "ignore",
  });
  child.on("error", () => {});
  child.unref();
}

export async function PATCH(request, { params }) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to change a session." }, { status: 403 });
  }

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "That session was not found." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The session details could not be read." }, { status: 400 });
  }

  const input = {};
  for (const [key, max] of Object.entries(TEXT_LIMITS)) input[key] = clean(body[key], max);
  if (!input.title) return NextResponse.json({ error: "A session needs a title." }, { status: 400 });

  const allDay = Boolean(body.allDay);
  const date = String(body.date || "");
  const startTime = allDay ? "00:00" : String(body.startTime || "");
  const endTime = allDay ? "23:59" : String(body.endTime || "");
  if (!validDate(date) || !validTime(startTime) || !validTime(endTime)) {
    return NextResponse.json({ error: "Enter a date and a start and end time." }, { status: 400 });
  }

  const start_at = vancouverStamp(date, startTime);
  const end_at = vancouverStamp(date, endTime);
  if (!allDay && new Date(end_at) <= new Date(start_at)) {
    return NextResponse.json({ error: "The end time has to be after the start time." }, { status: 400 });
  }

  try {
    const saved = await updateCalendarEvent(supabase, id, {
      ...input,
      allDay,
      published: Boolean(body.published),
      start_at,
      end_at,
    });
    if (!saved) return NextResponse.json({ error: "That session was not found." }, { status: 404 });
    refreshPoster(id);
    return NextResponse.json({
      ok: true,
      event: {
        id: saved.id,
        title: saved.title || "",
        description: saved.description || "",
        location: saved.location || "",
        tag: saved.tag || "",
        start_at: saved.start_at,
        end_at: saved.end_at,
        published: saved.published !== false,
        program: saved.details?.program || "",
        outcome: saved.details?.outcome || "",
        eligibility: saved.details?.eligibility || "",
        requirements: saved.details?.requirements || "",
        nextStep: saved.details?.nextStep || "",
        programSchedule: saved.details?.programSchedule || "",
        allDay: Boolean(saved.details?.allDay),
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || "The session could not be saved." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to delete a session." }, { status: 403 });
  }

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "That session was not found." }, { status: 404 });
  }

  try {
    const removed = await deleteCalendarEvent(supabase, id);
    if (!removed) return NextResponse.json({ error: "That session was not found." }, { status: 404 });
    return NextResponse.json({ ok: true, id: removed.id, title: removed.title || "" });
  } catch (err) {
    return NextResponse.json({ error: err.message || "The session could not be deleted." }, { status: 500 });
  }
}
