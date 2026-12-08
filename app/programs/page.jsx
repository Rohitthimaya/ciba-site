import Navbar from "@/components/Navbar";
import PageIntro from "@/components/PageIntro";
import SitePhoto from "@/components/SitePhoto";
import Footer from "@/components/Footer";
import { findImage } from "@/lib/serverImages";

function ProgramLogo({ slug, alt = "" }) {
  const src = findImage(`images/programs/${slug}`);
  if (!src) return null;
  return (
    <div className="program-card__logo">
      <img src={src} alt={alt} />
    </div>
  );
}

export const metadata = {
  title: "Programs — Central Interior Business Accelerator",
  description:
    "Programs and services offered by the Central Interior Business Accelerator — TRU Generator, Road to Web Summit Vancouver, AccelerateIP, ThreeSixty & Delta, and Applied AI Implementation Clinics.",
};

const WORKSHOPS = [
  {
    date: "November 10, 2026",
    title: "Fall Session 1 – Find Your AI Opportunity",
    href: "https://www.eventbrite.ca/e/fall-session-1-find-your-ai-opportunity-tickets-2003386574173",
  },
  {
    date: "November 17, 2026",
    title: "Fall Session 2 – Design and Test Your AI Workflow",
    href: "https://www.eventbrite.ca/e/fall-session-2-design-and-test-your-ai-workflow-tickets-2003924049777",
  },
  {
    date: "November 24, 2026",
    title: "Fall Session 3 – Prove the Value and Plan the Rollout",
    href: "https://www.eventbrite.ca/e/fall-session-3-prove-the-value-and-plan-the-rollout-tickets-2003925838126",
  },
];

export default function ProgramsPage() {
  return (
    <>
      <Navbar />
      <main className="site-page site-page--programs">
        <PageIntro label="Programs" title="Support at every stage." aside={<SitePhoto scene="workshop" />}>
          Mentorship, practical training, and connections for Central Interior businesses, from the first idea to the next stage of growth.
        </PageIntro>

        <section className="section">
          <div className="container">
            <p className="eyebrow">Programs and workshops</p>
            <h2>Find the right support.</h2>
            <div className="program-grid">

              <article className="program-card program-card--featured">
                <SitePhoto scene="campus" className="program-card__photo" />
                <div className="program-card__body">
                  <ProgramLogo slug="tru-generator" alt="TRU Generator" />
                  <h3>TRU Generator Program</h3>
                  <p>
                    TRU Generator is an on-campus accelerator based in Kamloops, jointly
                    operated by Thompson Rivers University and Central Interior Business
                    Accelerator to support students, faculty, staff, and alumni with
                    mentorship, workshops, and events.
                  </p>
                  <p className="program-card__cta">
                    <a className="program-next" href="/tru-generator">Explore TRU Generator <span aria-hidden="true">↗</span></a>
                    <a href="mailto:generator@acceleratebusiness.ca">Email TRU Generator</a>
                  </p>
                </div>
              </article>

              <article className="program-card">
                <ProgramLogo slug="innovate-bc" alt="Innovate BC" />
                <h3>Road to Web Summit Vancouver</h3>
                <p>
                  CIBA is proud to partner with Innovate BC on the Road to Web Summit
                  Vancouver (R2WSV) program, supporting Interior BC startups preparing to
                  pitch at Web Summit Vancouver.
                </p>
                <p>
                  Interested in showcasing your venture? Contact CIBA to ask about the program.
                </p>
                <p className="program-card__cta">
                  <a className="program-next" href="mailto:info@acceleratebusiness.ca?subject=R2WSV">Ask about Web Summit <span aria-hidden="true">↗</span></a>
                </p>
              </article>

              <article className="program-card">
                <ProgramLogo slug="accelerate-ip" alt="AccelerateIP" />
                <h3>AccelerateIP Program</h3>
                <p>
                  In collaboration with New Ventures BC and Innovate BC, Central Interior
                  Business Accelerator offers support to protect, develop, and implement
                  your Intellectual Property, and is designed to support hundreds of
                  innovative startups throughout the Central Interior of B.C. to grow and
                  protect their ideas and intellectual assets.
                </p>
                <p className="program-card__cta">
                  <a className="program-next" href="https://www.accelerateip.ca" target="_blank" rel="noopener noreferrer">
                    Explore AccelerateIP <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </article>

              <article className="program-card">
                <ProgramLogo slug="accelerate-okanagan" alt="Accelerate Okanagan" />
                <h3>ThreeSixty &amp; Delta Programs</h3>
                <p>
                  <strong>CIBA</strong> is a regional delivery partner for Accelerate
                  Okanagan&apos;s PacifiCan-funded scale-up programs, supporting
                  tech-enabled companies across BC&apos;s Interior. Founders gain access to
                  strategic mentorship, expert advisors, peer networks, and co-investment
                  opportunities to accelerate growth and navigate key inflection points.
                </p>
                <p className="program-card__cta">
                  <a
                    className="program-next"
                    href="https://www.accelerateokanagan.com/programs/threesixty/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore ThreeSixty <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href="https://www.accelerateokanagan.com/programs/delta/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore Delta <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </article>

              <article className="program-card">
                <ProgramLogo slug="discovery-foundation" alt="Discovery Foundation" />
                <h3>Applied AI Implementation Clinics Program</h3>
                <p>
                  <strong>CIBA</strong> is pleased to launch the Discovery Foundation
                  Applied AI Implementation Clinics Program, helping SMEs identify,
                  evaluate, and implement practical AI solutions that improve productivity
                  and competitiveness.
                </p>
                <p>
                  Ask CIBA about future workshops. The fall 2026 series covered finding an AI
                  opportunity, testing a workflow, and planning a rollout.
                </p>
                <p className="program-card__cta">
                  <a className="program-next" href="mailto:info@acceleratebusiness.ca?subject=AI%20Workshops%20Fall%20Series">Ask about AI clinics <span aria-hidden="true">↗</span></a>
                </p>
              </article>

              <article className="program-card program-card--promo">
                <h3>Fall 2026 Workshop Series</h3>
                <p>Applied AI Implementation Clinics for Interior B.C.</p>
                <ul className="workshops">
                  {WORKSHOPS.map((w) => (
                    <li key={w.title}>
                      <span className="workshops__date">{w.date}</span>
                      <a href={w.href} target="_blank" rel="noopener noreferrer">
                        {w.title}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="program-card__cta">
                  <a className="program-next" href="mailto:info@acceleratebusiness.ca?subject=AI%20Workshops%20Fall%20Series">Ask about future workshops <span aria-hidden="true">↗</span></a>
                </p>
              </article>

            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
