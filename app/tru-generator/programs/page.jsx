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
          <p>{content.intro}</p>
          <nav className="program-jump" aria-label="Programs">
            {content.programs.map((program) => (
              <a key={program.id} href={`#${program.id}`}>
                {program.title}
              </a>
            ))}
          </nav>
          {content.programs.map((program) => (
            <article
              className={program.videoUrl ? "program-block program-block--with-video" : "program-block"}
              id={program.id}
              key={program.id}
            >
              <div className="program-block__body">
                <h3>{program.title}</h3>
                {program.schedule && <p className="program-kicker">{program.schedule}</p>}
                {program.summary && <p>{program.summary}</p>}
                {program.sections.map((section) => (
                  <div key={section.heading}>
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
