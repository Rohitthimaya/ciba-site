import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { planToPdf, planToXlsx } from "@/lib/programPlan/exportPlan.mjs";
import { getPlan } from "@/lib/programPlan/store.mjs";

export const runtime = "nodejs";

function filename(title, ext) {
  const base = String(title || "program-plan")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  return `${base || "program-plan"}.${ext}`;
}

export async function GET(request, { params }) {
  const { allowed, supabase } = await requireStaff();
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const format = new URL(request.url).searchParams.get("format");
  const { plan, events } = await getPlan(supabase, id);
  if (!plan) return NextResponse.json({ error: "Plan not found" }, { status: 404 });

  if (format === "xlsx") {
    const body = await planToXlsx(plan, events || []);
    return new NextResponse(new Uint8Array(body), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename(plan.title, "xlsx")}"`,
      },
    });
  }
  if (format === "pdf") {
    const body = await planToPdf(plan, events || []);
    return new NextResponse(new Uint8Array(body), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename(plan.title, "pdf")}"`,
      },
    });
  }
  return NextResponse.json({ error: "Use format=xlsx or format=pdf" }, { status: 400 });
}
