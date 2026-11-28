import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";

const KEY = "generator_programs";

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function videoUrl(value) {
  const url = clip(value, 500);
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function normalize(body) {
  const programs = Array.isArray(body?.programs) ? body.programs : [];
  return {
    intro: clip(body?.intro, 600),
    closing: clip(body?.closing, 400),
    programs: programs.slice(0, 8).map((program, index) => ({
      id: clip(program?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, "") || `program-${index + 1}`,
      title: clip(program?.title, 160),
      schedule: clip(program?.schedule, 240),
      summary: clip(program?.summary, 2000),
      note: clip(program?.note, 2000),
      next: clip(program?.next, 600),
      videoUrl: videoUrl(program?.videoUrl),
      sections: (Array.isArray(program?.sections) ? program.sections : []).slice(0, 8).map((section) => ({
        heading: clip(section?.heading, 120),
        items: (Array.isArray(section?.items) ? section.items : [])
          .map((item) => clip(item, 300))
          .filter(Boolean)
          .slice(0, 24),
      })).filter((section) => section.heading || section.items.length),
    })).filter((program) => program.title),
  };
}

export async function PATCH(request) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to change a program." }, { status: 403 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The program details could not be read." }, { status: 400 });
  }

  const value = normalize(body);
  if (!value.programs.length) {
    return NextResponse.json({ error: "Keep at least one program." }, { status: 400 });
  }

  const { error } = await supabase.from("site_settings").upsert({ key: KEY, value });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, content: value });
}
