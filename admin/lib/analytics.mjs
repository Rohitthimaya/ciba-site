/** Aggregate first-party analytics for the admin dashboard. */

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function isoDaysAgo(days) {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

function labelPath(path) {
  if (!path || path === "/") return "Home";
  if (path.startsWith("/tru-generator")) {
    const rest = path.slice("/tru-generator".length) || "/";
    if (rest === "/" || rest === "") return "TRU Generator";
    return `TRU ${rest.replace(/^\//, "").replace(/\?.*$/, "")}`;
  }
  return path.replace(/\?.*$/, "") || "/";
}

/**
 * @param {import("@supabase/supabase-js").SupabaseClient} supabase
 * @param {{ days?: number }} [opts]
 */
export async function loadAnalytics(supabase, opts = {}) {
  const days = Math.min(Math.max(Number(opts.days) || 30, 1), 90);
  const since = isoDaysAgo(days);

  const { data, error } = await supabase
    .from("analytics_events")
    .select("created_at, session_id, event_type, path, meta")
    .gte("created_at", since)
    .order("created_at", { ascending: true })
    .limit(25000);

  if (error) {
    const missing =
      error.code === "42P01" ||
      /analytics_events|does not exist|schema cache/i.test(error.message || "");
    return {
      ready: !missing,
      error: missing
        ? null
        : error,
      missing,
      days,
      summary: emptySummary(days),
    };
  }

  const rows = data || [];
  return {
    ready: true,
    missing: false,
    error: null,
    days,
    summary: summarize(rows, days),
  };
}

function emptySummary(days) {
  return {
    days,
    pageviews: 0,
    sessions: 0,
    avgMinutes: 0,
    gameStarts: 0,
    gameCompletes: 0,
    gameBusts: 0,
    gameRestarts: 0,
    ctaClicks: 0,
    completionRate: 0,
    todayViews: 0,
    todaySessions: 0,
    topPages: [],
    daily: [],
    recentGames: [],
  };
}

function summarize(rows, days) {
  const sessions = new Set();
  const today = startOfDay(new Date());
  const todaySessions = new Set();
  let pageviews = 0;
  let todayViews = 0;
  let gameStarts = 0;
  let gameCompletes = 0;
  let gameBusts = 0;
  let gameRestarts = 0;
  let ctaClicks = 0;

  /** @type {Map<string, number>} */
  const pathCounts = new Map();
  /** @type {Map<string, number>} session|path -> max ms */
  const engage = new Map();
  /** @type {Map<string, number>} day key -> views */
  const dailyMap = new Map();
  /** @type {Array<object>} */
  const recentGames = [];

  for (let i = 0; i < days; i++) {
    const d = startOfDay(new Date(Date.now() - (days - 1 - i) * DAY_MS));
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }

  for (const row of rows) {
    const sid = row.session_id || "";
    if (sid) sessions.add(sid);
    const created = new Date(row.created_at);
    const dayKey = startOfDay(created).toISOString().slice(0, 10);
    const isToday = created >= today;
    const path = (row.path || "/").split("?")[0] || "/";
    const meta = row.meta && typeof row.meta === "object" ? row.meta : {};

    if (row.event_type === "pageview") {
      pageviews += 1;
      pathCounts.set(path, (pathCounts.get(path) || 0) + 1);
      if (dailyMap.has(dayKey)) dailyMap.set(dayKey, dailyMap.get(dayKey) + 1);
      if (isToday) {
        todayViews += 1;
        if (sid) todaySessions.add(sid);
      }
    }

    if (row.event_type === "heartbeat") {
      const ms = Number(meta.ms) || 0;
      if (ms > 0 && sid) {
        const key = `${sid}|${path}`;
        engage.set(key, Math.max(engage.get(key) || 0, ms));
      }
    }

    if (row.event_type === "game_start" && !meta.restart) gameStarts += 1;
    if (row.event_type === "game_start" && meta.restart) gameRestarts += 1;
    if (row.event_type === "game_restart") gameRestarts += 1;
    if (row.event_type === "game_complete") {
      gameCompletes += 1;
      recentGames.push({
        at: row.created_at,
        outcome: "complete",
        tier: meta.tier || "",
        score: meta.score,
        round: meta.round,
      });
    }
    if (row.event_type === "game_bust") {
      gameBusts += 1;
      recentGames.push({
        at: row.created_at,
        outcome: "bust",
        score: meta.score,
        round: meta.round,
      });
    }
    if (row.event_type === "cta_click") ctaClicks += 1;
  }

  // Avoid double-counting restarts if both game_restart and game_start{restart} fire
  // (we fire both). Prefer game_restart count only from game_restart events:
  gameRestarts = rows.filter((r) => r.event_type === "game_restart").length;

  let totalEngage = 0;
  for (const ms of engage.values()) totalEngage += ms;
  const sessionCount = sessions.size || 0;
  const avgMinutes =
    sessionCount > 0 ? Math.round((totalEngage / sessionCount / 60000) * 10) / 10 : 0;

  const finishes = gameCompletes + gameBusts;
  const completionRate =
    finishes > 0 ? Math.round((gameCompletes / finishes) * 100) : 0;

  const topPages = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, views]) => ({ path, label: labelPath(path), views }));

  const daily = [...dailyMap.entries()].map(([date, views]) => ({ date, views }));

  recentGames.sort((a, b) => new Date(b.at) - new Date(a.at));

  return {
    days,
    pageviews,
    sessions: sessionCount,
    avgMinutes,
    gameStarts,
    gameCompletes,
    gameBusts,
    gameRestarts,
    ctaClicks,
    completionRate,
    todayViews,
    todaySessions: todaySessions.size,
    topPages,
    daily,
    recentGames: recentGames.slice(0, 12),
  };
}
