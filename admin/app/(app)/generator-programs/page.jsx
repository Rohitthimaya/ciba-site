import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import ProgramBoard from "@/components/ProgramBoard";
import WorkspaceHeading from "@/components/WorkspaceHeading";

export const dynamic = "force-dynamic";

export default async function GeneratorProgramsPage() {
  const { allowed, profile, supabase } = await requireStaff();
  if (!allowed) return null;
  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "generator_programs")
    .maybeSingle();

  const content = data?.value?.programs
    ? data.value
    : { intro: "", closing: "", programs: [] };
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

  return (
    <>
      <WorkspaceHeading title="Programs" actions={
        <a className="btn btn--ghost btn--sm" href={`${siteUrl}/tru-generator/programs`} target="_blank" rel="noreferrer">
          View programs page
        </a>
      }>
        Edit each program. A saved change shows the next time someone opens that page.
      </WorkspaceHeading>
      {error && <div className="alert alert--error">{error.message}</div>}
      <ProgramBoard initial={content} siteUrl={siteUrl} writable={canWriteContent(profile.role)} />
    </>
  );
}
