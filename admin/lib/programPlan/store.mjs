import { randomUUID } from "crypto";

const MARKER = "\n---\n";
const PLAN_TAG = "program-plan";

function sessionDetails(session) {
  return {
    program: session.program,
    outcome: session.outcome,
    eligibility: session.eligibility,
    requirements: session.requirements,
    nextStep: session.nextStep,
    programSchedule: session.programSchedule,
    term: session.term,
    allDay: session.allDay,
    note: session.note,
    eventCode: session.eventCode || "",
    date: session.date,
    registerUrl: session.registerUrl || "",
    source: "program_plan",
  };
}

export function packDescription(session) {
  return `${session.description || ""}${MARKER}${JSON.stringify(sessionDetails(session))}`;
}

export function unpackEvent(row) {
  const text = row?.description || "";
  const at = text.lastIndexOf(MARKER);
  let description = text;
  let extra = {};
  if (at >= 0) {
    try {
      const parsed = JSON.parse(text.slice(at + MARKER.length));
      if (parsed?.source === "program_plan") {
        description = text.slice(0, at).trim();
        extra = parsed;
      }
    } catch {
      /* keep the original description */
    }
  }
  const details = {
    ...extra,
    ...(row.details && typeof row.details === "object" ? row.details : {}),
  };
  return {
    ...row,
    description,
    details,
    register_url: row.register_url || details.registerUrl || null,
  };
}

function missingRelation(error) {
  return /schema cache|program_plans|plan_id|does not exist/i.test(error?.message || "");
}

async function plansTableReady(supabase) {
  const { error } = await supabase.from("program_plans").select("id").limit(1);
  return !error;
}

function summaryFor(plan) {
  const counts = {};
  for (const session of plan.sessions) counts[session.tag] = (counts[session.tag] || 0) + 1;
  return {
    year: plan.year,
    programs: plan.programs,
    operations: plan.operations,
    renewal: plan.renewal,
    reporting: plan.reporting,
    measures: plan.measures,
    notes: plan.notes,
    counts,
  };
}

export async function listPlans(supabase) {
  if (await plansTableReady(supabase)) {
    const { data, error } = await supabase
      .from("program_plans")
      .select("id, title, filename, summary, created_at")
      .order("created_at", { ascending: false });
    return { plans: data || [], error };
  }

  const { data, error } = await supabase
    .from("news_posts")
    .select("id, title, body, created_at")
    .eq("tag", PLAN_TAG)
    .order("created_at", { ascending: false });
  if (error) return { plans: [], error };
  return {
    plans: (data || []).map((row) => ({
      id: row.id,
      title: row.title,
      filename: row.body?.filename || "",
      summary: row.body?.summary || {},
      created_at: row.created_at,
    })),
    error: null,
  };
}

async function eventsFor(supabase, ids) {
  if (!ids?.length) return [];
  const { data, error } = await supabase.from("events").select("*").in("id", ids);
  if (error) throw error;
  return (data || [])
    .map(unpackEvent)
    .sort((a, b) => new Date(a.start_at) - new Date(b.start_at));
}

export async function getPlan(supabase, id) {
  if (await plansTableReady(supabase)) {
    const { data: plan } = await supabase.from("program_plans").select("*").eq("id", id).maybeSingle();
    if (plan) {
      const { data: events, error } = await supabase
        .from("events")
        .select("*")
        .eq("plan_id", id)
        .order("start_at", { ascending: true });
      if (error && missingRelation(error)) {
        const stored = await eventsFor(supabase, plan.summary?.event_ids);
        return { plan, events: stored };
      }
      if (error) throw error;
      return { plan, events: (events || []).map(unpackEvent) };
    }
  }

  const { data: post } = await supabase
    .from("news_posts")
    .select("*")
    .eq("id", id)
    .eq("tag", PLAN_TAG)
    .maybeSingle();
  if (!post) return { plan: null, events: [] };
  const body = post.body || {};
  return {
    plan: {
      id: post.id,
      title: post.title,
      filename: body.filename || "",
      summary: body.summary || {},
      storage_path: null,
      created_at: post.created_at,
    },
    events: await eventsFor(supabase, body.event_ids),
  };
}

export async function saveImportedPlan(supabase, { plan, paragraphs, filename, userId }) {
  const summary = summaryFor(plan);
  const ready = await plansTableReady(supabase);

  if (ready) {
    const { data: created, error } = await supabase
      .from("program_plans")
      .insert({
        title: plan.title,
        filename,
        raw_text: paragraphs.join("\n"),
        summary,
        uploaded_by: userId || null,
      })
      .select("id")
      .single();
    if (error) throw error;

    const rows = plan.sessions.map((session) => ({
      title: session.title,
      description: session.description || null,
      location: session.location || null,
      tag: session.tag || null,
      start_at: session.start,
      end_at: session.end,
      published: true,
      plan_id: created.id,
      register_url: session.registerUrl || null,
      details: sessionDetails(session),
    }));
    const { data: inserted, error: eventError } = await supabase.from("events").insert(rows).select("id");
    if (eventError && missingRelation(eventError)) {
      await supabase.from("program_plans").delete().eq("id", created.id);
    } else if (eventError) {
      await supabase.from("program_plans").delete().eq("id", created.id);
      throw eventError;
    } else {
      return {
        id: created.id,
        sessions: rows.length,
        counts: summary.counts,
        eventIds: (inserted || []).map((event) => event.id),
      };
    }
  }

  const { data: post, error: postError } = await supabase
    .from("news_posts")
    .insert({
      slug: `program-plan-${randomUUID()}`,
      title: plan.title,
      tag: PLAN_TAG,
      teaser: filename,
      status: "draft",
      author: "CIBA",
      body: {
        kind: "program_plan",
        filename,
        raw_text: paragraphs.join("\n"),
        summary,
        event_ids: [],
      },
    })
    .select("id, body")
    .single();
  if (postError) throw postError;

  const rows = plan.sessions.map((session) => ({
    title: session.title,
    description: packDescription(session),
    location: session.location || null,
    tag: session.tag || null,
    start_at: session.start,
    end_at: session.end,
    published: true,
  }));
  const { data: events, error: eventError } = await supabase.from("events").insert(rows).select("id");
  if (eventError) {
    await supabase.from("news_posts").delete().eq("id", post.id);
    throw eventError;
  }

  const { error: updateError } = await supabase
    .from("news_posts")
    .update({
      body: { ...post.body, event_ids: (events || []).map((event) => event.id) },
    })
    .eq("id", post.id);
  if (updateError) throw updateError;

  return {
    id: post.id,
    sessions: rows.length,
    counts: summary.counts,
    eventIds: (events || []).map((event) => event.id),
  };
}

export async function deletePlan(supabase, id) {
  if (await plansTableReady(supabase)) {
    const { data: plan } = await supabase.from("program_plans").select("id, storage_path").eq("id", id).maybeSingle();
    if (plan) {
      if (plan.storage_path) {
        await supabase.storage.from("program-plans").remove([plan.storage_path]);
      }
      const { error } = await supabase.from("program_plans").delete().eq("id", id);
      if (error) throw error;
      return;
    }
  }

  const { data: post } = await supabase
    .from("news_posts")
    .select("id, body")
    .eq("id", id)
    .eq("tag", PLAN_TAG)
    .maybeSingle();
  if (!post) return;
  const ids = post.body?.event_ids || [];
  if (ids.length) await supabase.from("events").delete().in("id", ids);
  const { error } = await supabase.from("news_posts").delete().eq("id", id);
  if (error) throw error;
}
