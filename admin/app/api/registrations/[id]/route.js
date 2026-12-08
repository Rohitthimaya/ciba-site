import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import { createServiceClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function DELETE(_request, { params }) {
  const { allowed, profile } = await requireStaff();
  if (!allowed || !canWriteContent(profile?.role)) {
    return NextResponse.json({ error: "You need editor access to delete a registration." }, { status: 403 });
  }

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "That registration was not found." }, { status: 404 });
  }

  try {
    const supabase = createServiceClient();

    const table = await supabase.from("event_registrations").delete().eq("id", id).select("id");
    if (!table.error && table.data?.length) {
      return NextResponse.json({ ok: true, id });
    }

    const news = await supabase
      .from("news_posts")
      .delete()
      .eq("id", id)
      .eq("tag", "registration")
      .select("id");
    if (!news.error && news.data?.length) {
      return NextResponse.json({ ok: true, id });
    }

    if (table.error && !/schema cache|does not exist|event_registrations/i.test(table.error.message || "")) {
      return NextResponse.json({ error: table.error.message }, { status: 500 });
    }
    if (news.error) {
      return NextResponse.json({ error: news.error.message }, { status: 500 });
    }

    return NextResponse.json({ error: "That registration was not found." }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message || "The registration could not be deleted." }, { status: 500 });
  }
}
