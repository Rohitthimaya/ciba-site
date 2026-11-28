import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import { deletePlan } from "@/lib/programPlan/store.mjs";

export async function DELETE(_request, { params }) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to remove a plan." }, { status: 403 });
  }

  const { id } = await params;
  try {
    await deletePlan(supabase, id);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
