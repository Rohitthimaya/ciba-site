import { spawn } from "child_process";
import path from "path";
import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import { docxParagraphs } from "@/lib/programPlan/docx.mjs";
import { parsePlan } from "@/lib/programPlan/parsePlan.mjs";
import { saveImportedPlan } from "@/lib/programPlan/store.mjs";

export const runtime = "nodejs";

function storePosterImages(ids) {
  const root = path.join(process.cwd(), "..");
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(root, "scripts", "store-event-posters.mjs"), ...ids], {
      cwd: root,
      stdio: "ignore",
    });
    child.on("error", () => resolve());
    child.on("close", () => resolve());
  });
}

export async function POST(request) {
  const { allowed, profile, user, supabase } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to import a program plan." }, { status: 403 });
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Choose the Word document again." }, { status: 400 });
  }
  const action = form.get("action");
  if (action !== "preview" && action !== "publish") {
    return NextResponse.json({ error: "Choose Preview or Publish to continue." }, { status: 400 });
  }
  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Choose a Word document (.docx)." }, { status: 400 });
  }
  const name = file.name || "program-plan.docx";
  if (!name.toLowerCase().endsWith(".docx")) {
    return NextResponse.json({ error: "Upload the program plan as a .docx file." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!buffer.length || buffer.length > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "That file is empty or larger than 8 MB." }, { status: 400 });
  }

  let plan;
  let paragraphs;
  try {
    paragraphs = await docxParagraphs(buffer);
    plan = parsePlan(paragraphs);
  } catch (err) {
    return NextResponse.json({ error: err.message || "Could not read that document." }, { status: 400 });
  }
  if (!plan.sessions.length) {
    return NextResponse.json(
      { error: "No dated sessions were found in that document. Use a program plan with a proposed calendar." },
      { status: 400 },
    );
  }

  if (action === "preview") {
    return NextResponse.json({
      title: plan.title,
      notes: plan.notes,
      sessions: plan.sessions.map(({ title, start, end, allDay, tag, location }) => (
        { title, start, end, allDay, tag, location }
      )),
    });
  }

  try {
    const saved = await saveImportedPlan(supabase, {
      plan,
      paragraphs,
      filename: name,
      userId: user?.id || null,
    });
    if (saved.eventIds?.length) {
      await storePosterImages(saved.eventIds);
    }
    return NextResponse.json(saved);
  } catch (err) {
    return NextResponse.json({ error: err.message || "Could not save the plan." }, { status: 500 });
  }
}
