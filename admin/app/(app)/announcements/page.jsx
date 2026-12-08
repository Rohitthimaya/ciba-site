import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import AnnouncementBoard from "@/components/AnnouncementBoard";
import WorkspaceHeading from "@/components/WorkspaceHeading";

export const dynamic = "force-dynamic";

export default async function AnnouncementsAdminPage({ searchParams }) {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const { compose } = await searchParams;

  const { data, error } = await supabase
    .from("generator_announcements")
    .select("*")
    .order("sort_order", { ascending: false })
    .order("created_at", { ascending: false });

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const missing =
    error &&
    (error.code === "42P01" || /generator_announcements|does not exist|schema cache/i.test(error.message || ""));

  return (
    <>
      <WorkspaceHeading title="Announcements" actions={
        <a
          className="btn btn--ghost btn--sm"
          href={`${siteUrl}/tru-generator/announcements`}
          target="_blank"
          rel="noreferrer"
        >
          View announcements page
        </a>
      }>
        Post updates for the TRU Generator site. Each one has a title, text, and optional image.
      </WorkspaceHeading>
      {missing && (
        <div className="alert">
          The announcements table is not set up yet. Ask to apply the{" "}
          <code>generator_announcements</code> migration, then refresh.
        </div>
      )}
      {error && !missing && <div className="alert alert--error">{error.message}</div>}
      {!missing && (
        <AnnouncementBoard
          key={compose}
          compose={compose === "1"}
          initial={data || []}
          siteUrl={siteUrl}
          writable={canWriteContent(profile.role)}
        />
      )}
    </>
  );
}
