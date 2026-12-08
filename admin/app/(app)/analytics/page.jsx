import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { loadAnalytics } from "@/lib/analytics.mjs";
import { ANALYTICS_SETUP_SQL } from "@/lib/analyticsSetupSql";
import WorkspaceHeading from "@/components/WorkspaceHeading";

export const dynamic = "force-dynamic";

function formatNum(n) {
  return new Intl.NumberFormat("en-CA").format(n || 0);
}

function BarChart({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.views));
  return (
    <div className="analytics-chart" role="img" aria-label="Page views by day">
      {daily.map((d) => {
        const pct = Math.round((d.views / max) * 100);
        const label = d.date.slice(5);
        return (
          <div className="analytics-chart__col" key={d.date} title={`${d.date}: ${d.views}`}>
            <div className="analytics-chart__bar-wrap">
              <i style={{ height: `${pct}%` }} />
            </div>
            <span>{label}</span>
          </div>
        );
      })}
    </div>
  );
}

export default async function AnalyticsPage({ searchParams }) {
  const { allowed, supabase } = await requireStaff();
  if (!allowed) return null;

  const params = await searchParams;
  const days = Number(params?.days) === 7 ? 7 : Number(params?.days) === 90 ? 90 : 30;
  const { missing, error, summary } = await loadAnalytics(supabase, { days });

  return (
    <>
      <WorkspaceHeading title="Analytics" actions={
        <nav className="toolbar__actions" aria-label="Analytics date range">
          {[7, 30, 90].map((n) => (
            <Link
              key={n}
              href={n === 30 ? "/analytics" : `/analytics?days=${n}`}
              className={`btn btn--ghost${days === n ? " is-active" : ""}`}
              aria-current={days === n ? "true" : undefined}
            >
              {n}d
            </Link>
          ))}
        </nav>
      }>
        Anonymous visits, time on site, and Venture Builder plays from acceleratebusiness.ca.
      </WorkspaceHeading>

      {missing && (
        <div className="alert">
          <p style={{ marginTop: 0 }}>
            One-time setup: paste this into the{" "}
            <a
              href="https://supabase.com/dashboard/project/ptcalwijcqycajdmerky/sql/new"
              target="_blank"
              rel="noreferrer"
            >
              Supabase SQL editor
            </a>
            , run it, then refresh this page.
          </p>
          <pre className="analytics-setup-sql">{ANALYTICS_SETUP_SQL}</pre>
        </div>
      )}
      {error && <div className="alert alert--error">{error.message}</div>}

      {!missing && !error && (
        <>
          <div className="grid-stats">
            <div className="stat">
              <strong>{formatNum(summary.todayViews)}</strong>
              <span>Page views today</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.todaySessions)}</strong>
              <span>Visitors today</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.pageviews)}</strong>
              <span>Views · last {days}d</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.sessions)}</strong>
              <span>Visitors · last {days}d</span>
            </div>
          </div>

          <div className="grid-stats">
            <div className="stat">
              <strong>{summary.avgMinutes || 0}m</strong>
              <span>Avg time / visitor</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.gameStarts)}</strong>
              <span>Games started</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.gameCompletes)}</strong>
              <span>Games finished</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.gameBusts)}</strong>
              <span>Out of runway</span>
            </div>
          </div>

          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <div className="stat">
              <strong>{summary.completionRate}%</strong>
              <span>Finish rate (vs bust)</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.gameRestarts)}</strong>
              <span>Play again</span>
            </div>
            <div className="stat">
              <strong>{formatNum(summary.ctaClicks)}</strong>
              <span>Contact CTAs from game</span>
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Page views</h3>
            {summary.daily.every((d) => d.views === 0) ? (
              <p className="empty">No page views in this window yet. Browse the public site to seed data.</p>
            ) : (
              <BarChart daily={summary.daily} />
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Top pages</h3>
            {summary.topPages.length === 0 ? (
              <p className="empty">Nothing yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Page</th>
                      <th>Path</th>
                      <th>Views</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.topPages.map((p) => (
                      <tr key={p.path}>
                        <td>{p.label}</td>
                        <td>
                          <code>{p.path}</code>
                        </td>
                        <td>{formatNum(p.views)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Recent game outcomes</h3>
            {summary.recentGames.length === 0 ? (
              <p className="empty">No completed or busted runs yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Outcome</th>
                      <th>Detail</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.recentGames.map((g, i) => (
                      <tr key={`${g.at}-${i}`}>
                        <td>{new Date(g.at).toLocaleString()}</td>
                        <td>{g.outcome === "complete" ? "Finished" : "Out of runway"}</td>
                        <td>
                          {g.outcome === "complete"
                            ? g.tier || `Score ${g.score ?? "—"}`
                            : `Round ${g.round ?? "—"} · score ${g.score ?? "—"}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
