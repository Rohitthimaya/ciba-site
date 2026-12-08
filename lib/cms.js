import { createPublicClient, isSupabaseConfigured, mediaPublicUrl } from "@/lib/supabase";
import { NEWS as FALLBACK_NEWS } from "@/lib/newsData.fallback";
import { GENERATOR_EVENTS as FALLBACK_EVENTS } from "@/lib/generatorEvents.fallback";
import { findImage } from "@/lib/serverImages";
import { dummyImage } from "@/lib/siteImages";
import { readProgramDetails } from "@/lib/programEvent";

export async function getPublishedNews() {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_NEWS;

  const { data, error } = await supabase
    .from("news_posts")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error || !data?.length) return FALLBACK_NEWS;

  return data.map(mapNewsRow);
}

export async function getNewsPost(slug) {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_NEWS.find((p) => p.slug === slug) || null;

  const { data, error } = await supabase
    .from("news_posts")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) {
    return FALLBACK_NEWS.find((p) => p.slug === slug) || null;
  }
  return mapNewsRow(data);
}

function resolveNewsImage(row) {
  const seeded = FALLBACK_NEWS.find((p) => p.slug === row.slug);
  const path = row.image_path?.trim() || null;
  const placeholder =
    seeded?.fallback || dummyImage(`ciba-news-${row.slug || "post"}`, 900, 600);

  if (!path) {
    const base = seeded?.base || null;
    return { base, image: (base && findImage(base)) || placeholder };
  }

  if (/^https?:\/\//i.test(path)) {
    return { base: null, image: path };
  }

  if (path.startsWith("/") && !path.startsWith("/images/")) {
    // Absolute public URL or Storage URL already formed
    return { base: null, image: path };
  }

  if (path.startsWith("images/") || path.startsWith("/images/")) {
    const normalized = path.replace(/^\//, "");
    const base = normalized.replace(/\.(jpe?g|png|webp|svg)$/i, "");
    return { base, image: findImage(base) || placeholder };
  }

  // Relative Storage object path (e.g. uploads/foo.jpg)
  return { base: null, image: mediaPublicUrl(path) || placeholder };
}

function mapNewsRow(row) {
  const { base, image } = resolveNewsImage(row);
  return {
    slug: row.slug,
    base,
    image,
    fallback: image,
    tag: row.tag,
    title: row.title,
    text: row.teaser,
    date: row.published_at
      ? new Date(row.published_at).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "",
    readTime: row.read_time || "",
    views: row.views || 0,
    likes: row.likes || 0,
    author: row.author || "CIBA",
    blocks: row.body || [],
    mediaContact: row.media_contact || null,
  };
}

export async function getPublishedEvents() {
  try {
    const supabase = createPublicClient();
    if (!supabase) return FALLBACK_EVENTS;

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("published", true)
      .order("start_at", { ascending: true });

    if (error || !data?.length) return FALLBACK_EVENTS;

    return data.map(mapEventRow);
  } catch {
    return FALLBACK_EVENTS;
  }
}

export async function getPublishedEvent(id) {
  if (!id) return null;
  const fallback = FALLBACK_EVENTS.find((event) => event.id === id) || null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fallback;

  try {
    const supabase = createPublicClient();
    if (!supabase) return fallback;

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("id", id)
      .eq("published", true)
      .maybeSingle();

    if (error || !data) return fallback;
    return mapEventRow(data);
  } catch {
    return fallback;
  }
}

function mapEventRow(e) {
  const packed = readProgramDetails(e.description);
  const details = {
    ...packed.details,
    ...(e.details && typeof e.details === "object" ? e.details : {}),
  };
  return {
    id: e.id,
    title: e.title,
    description: packed.description || "",
    location: e.location || "",
    tag: e.tag || "",
    start: e.start_at,
    end: e.end_at,
    registerUrl: e.register_url || details.registerUrl || "",
    allDay: Boolean(details.allDay),
    outcome: details.outcome || "",
    program: details.program || "",
    nextStep: details.nextStep || "",
    programSchedule: details.programSchedule || "",
    eligibility: details.eligibility || "",
    requirements: details.requirements || "",
    note: details.note || "",
    term: details.term || "",
  };
}

export async function getPeople() {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("people").select("*").order("sort_order");
  return data || [];
}

export async function getPartners(tier) {
  const supabase = createPublicClient();
  if (!supabase) return null;
  let q = supabase.from("partners").select("*").order("sort_order");
  if (tier) q = q.eq("tier", tier);
  const { data } = await q;
  return data || [];
}

export async function getPrograms() {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("programs").select("*").order("sort_order");
  return data || [];
}

export async function getWorkshops() {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("workshops").select("*").order("sort_order");
  return data || [];
}

export async function getFaqs() {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("faqs")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  return data || [];
}

export async function getResourceLinks() {
  const supabase = createPublicClient();
  if (!supabase) return null;
  const { data } = await supabase.from("resource_links").select("*").order("sort_order");
  return data || [];
}

export async function getSiteSettings() {
  const supabase = createPublicClient();
  if (!supabase) return {};
  const { data } = await supabase.from("site_settings").select("*");
  return Object.fromEntries((data || []).map((r) => [r.key, r.value]));
}

export async function getGeneratorAnnouncements() {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("generator_announcements")
    .select("id, title, body, image_path, created_at, sort_order")
    .eq("published", true)
    .order("sort_order", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) return [];
  return data || [];
}

export { isSupabaseConfigured, mediaPublicUrl };
