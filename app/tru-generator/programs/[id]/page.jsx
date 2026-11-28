import Link from "next/link";
import { notFound } from "next/navigation";
import TruShell from "@/components/tru/TruShell";
import { findImage } from "@/lib/serverImages";
import { getSiteSettings } from "@/lib/cms";
import { GENERATOR_PROGRAMS_KEY, normalizeGeneratorPrograms } from "@/lib/generatorPrograms";

export const dynamic = "force-dynamic";

async function loadProgram(id) {
  const settings = await getSiteSettings();
  const content = normalizeGeneratorPrograms(settings[GENERATOR_PROGRAMS_KEY]);
  return content.programs.find((program) => program.id === id) ?? null;
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const program = await loadProgram(id);
  if (!program) return { title: "Program — TRU Generator" };
  return {
    title: `${program.title} — TRU Generator`,
    description: program.summary || program.schedule || "A TRU Generator program.",
  };
}

export default async function GeneratorProgramPage({ params }) {
  const { id } = await params;
  const program = await loadProgram(id);
  if (!program) notFound();

  const banner = findImage("images/generator/hero") ?? undefined;

  return (
    <TruShell
      active="programs"
      title={program.title}
      truBar={false}
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Programs", href: "/tru-generator/programs" },
        { label: program.title },
      ]}
    >
      <div className="row">
        <div className="columns">
          <article className="program-block">
            <div className={program.videoUrl ? "program-split" : undefined}>
              <div className="program-split__copy">
                {program.schedule && <p className="program-kicker">{program.schedule}</p>}
                {program.summary && <p>{program.summary}</p>}
              </div>
              {program.videoUrl && (
                <figure className="program-video">
                  <video controls playsInline preload="metadata" aria-label={program.title} src={program.videoUrl} />
                </figure>
              )}
            </div>
            <div className="program-detail__rest">
              {program.sections.map((section) => (
                <div key={section.heading || section.items[0]}>
                  {section.heading && <h4>{section.heading}</h4>}
                  {section.items.length > 0 && (
                    <ul>
                      {section.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {program.note && <p>{program.note}</p>}
              {program.next && (
                <p>
                  <strong>Your next step. </strong>
                  {program.next}
                </p>
              )}
              <p className="program-back">
                <Link href="/tru-generator/programs">All programs</Link>
              </p>
            </div>
          </article>
        </div>
      </div>
    </TruShell>
  );
}
