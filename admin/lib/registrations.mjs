function fromNews(row) {
  const body = row.body && !Array.isArray(row.body) ? row.body : null;
  if (!body || body.kind !== "registration") return null;
  return {
    id: row.id,
    name: body.name || "",
    email: body.email || "",
    businessIdea: body.businessIdea || body.faculty || "",
    consent: Boolean(body.consent),
    eventTitle: body.eventTitle || "",
    eventTag: body.eventTag || "",
    eventStart: body.eventStart || "",
    createdAt: row.created_at,
  };
}

function fromTable(row) {
  return {
    id: row.id,
    name: row.name || "",
    email: row.email || "",
    businessIdea: row.business_idea || "",
    consent: Boolean(row.consent),
    eventTitle: row.event_title || "",
    eventTag: row.event_tag || "",
    eventStart: row.event_start || "",
    createdAt: row.created_at,
  };
}

function missingTable(error) {
  return /schema cache|does not exist|event_registrations/i.test(`${error?.code || ""} ${error?.message || ""}`);
}

export async function listRegistrations(supabase) {
  const table = await supabase
    .from("event_registrations")
    .select("id, name, email, business_idea, consent, event_title, event_tag, event_start, created_at")
    .order("created_at", { ascending: false });

  const news = await supabase
    .from("news_posts")
    .select("id, body, created_at")
    .eq("tag", "registration")
    .order("created_at", { ascending: false });

  if (table.error && !missingTable(table.error) && news.error) return { rows: [], error: table.error };
  if (!table.error && news.error && !missingTable(news.error)) {
    return { rows: (table.data || []).map(fromTable), error: null };
  }

  const rows = [
    ...(table.error ? [] : (table.data || []).map(fromTable)),
    ...((news.data || []).map(fromNews).filter(Boolean)),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return { rows, error: null };
}
