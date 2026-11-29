import Link from "next/link";
import TruShell from "@/components/tru/TruShell";
import { findImage } from "@/lib/serverImages";
import { getSiteSettings } from "@/lib/cms";
import { GENERATOR_PROGRAMS_KEY, normalizeGeneratorPrograms } from "@/lib/generatorPrograms";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Programs — TRU Generator",
  description:
    "Business Essentials, mentorship, Career and Experiential Learning workshops, and Startup Foundation Training at the TRU Generator.",
};

export default async function TruGeneratorProgramsPage() {
  const banner = findImage("images/generator/hero") ?? undefined;
  const settings = await getSiteSettings();
  const content = normalizeGeneratorPrograms(settings[GENERATOR_PROGRAMS_KEY]);

  return (
    <TruShell
      active="programs"
      title="Programs"
      truBar={false}
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Programs" },
      ]}
    >
      <div className="row">
        <div className="columns">
          {content.intro && <p>{content.intro}</p>}
          {!content.programs.length && <p>No programs are listed right now. Check back soon.</p>}
          {content.programs.map((program) => (
            <article
              className={program.videoUrl ? "program-block program-split" : "program-block"}
              key={program.id}
            >
              <div className="program-split__copy">
                <h3>
                  <Link href={`/tru-generator/programs/${program.id}`}>{program.title}</Link>
                </h3>
                {program.schedule && <p className="program-kicker">{program.schedule}</p>}
                {program.summary && <p className="program-teaser">{program.summary}</p>}
                <p className="program-more">
                  <Link className="button tealbg" href={`/tru-generator/programs/${program.id}`}>
                    Read more
                  </Link>
                </p>
              </div>
              {program.videoUrl && (
                <figure className="program-video">
                  <video controls playsInline preload="metadata" aria-label={program.title} src={program.videoUrl} />
                </figure>
              )}
            </article>
          ))}
          {content.closing && <p>{content.closing}</p>}
        </div>
      </div>
    </TruShell>
  );
}
