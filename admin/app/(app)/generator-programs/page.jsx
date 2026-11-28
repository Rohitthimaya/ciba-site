import { requireStaff } from "@/lib/auth";
import { canWriteContent } from "@/lib/roles";
import ProgramBoard from "@/components/ProgramBoard";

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

  return (
    <>
      <div className="toolbar">
        <h2>Programs</h2>
      </div>
      <p className="hint" style={{ marginTop: 0 }}>
        Edit the public Programs page. A saved change shows the next time someone opens that page.
      </p>
      {error && <div className="alert alert--error">{error.message}</div>}
      <ProgramBoard initial={content} writable={canWriteContent(profile.role)} />
    </>
  );
}
