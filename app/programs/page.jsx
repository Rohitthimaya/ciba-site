import Navbar from "@/components/Navbar";
import Image from "next/image";
import PageIntro from "@/components/PageIntro";
import SitePhoto from "@/components/SitePhoto";
import Footer from "@/components/Footer";
import { MASTER_CLASSES } from "@/lib/cibaLaunch";
import { findImage } from "@/lib/serverImages";

const CLINICS_CONTACT = "mailto:info@acceleratebusiness.ca?subject=AI%20Workshops%20Fall%20Series";
const COVER_SIZES = "(max-width: 680px) 92vw, (max-width: 960px) 45vw, (max-width: 1390px) 30vw, 410px";

function ProgramCard({ title, action, href, external, photo, position, logo, partner, children }) {
  const mark = logo && findImage(`images/programs/${logo}`);
  return (
    <article className="program-card">
      <a className="program-card__link" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
        <div className="program-card__media">
          <div className="program-card__cover">
            <Image src={photo} alt="" fill sizes={COVER_SIZES} style={{ objectPosition: position }} />
            {mark && <span className="program-card__mark"><img src={mark} alt={partner} loading="lazy" /></span>}
          </div>
          <span className="program-card__notch" aria-hidden="true">
            <span className="program-card__arrow">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 18 18 6M7 6h11v11" /></svg>
            </span>
          </span>
        </div>
        <h3>{title}</h3>
        <span className="program-card__action">{action}</span>
      </a>
      <div className="program-card__body">{children}</div>
    </article>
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
            <h2>Find the right support.</h2>
            <div className="program-grid">

              <ProgramCard title={MASTER_CLASSES.title} action="Explore the Master Classes" href={MASTER_CLASSES.path}
                photo="/images/about.jpg" position="center 58%">
                <p>{MASTER_CLASSES.lead}</p>
              </ProgramCard>

              <ProgramCard title="TRU Generator Program" action="Explore TRU Generator" href="/tru-generator"
                photo="/images/generator/tru-campus.webp" position="60% center" logo="tru-generator" partner="TRU Generator">
                <p>
                  TRU Generator is an on-campus accelerator based in Kamloops, jointly
                  operated by Thompson Rivers University and Central Interior Business
                  Accelerator to support students, faculty, staff, and alumni with
                  mentorship, workshops, and events.
                </p>
                <p><a href="mailto:generator@acceleratebusiness.ca">Email TRU Generator</a></p>
              </ProgramCard>

              <ProgramCard title="Road to Web Summit Vancouver" action="Ask about Web Summit" href="mailto:info@acceleratebusiness.ca?subject=R2WSV"
                photo="/images/hero/hero-8.jpeg" position="center 44%" logo="innovate-bc" partner="Innovate BC">
                <p>
                  CIBA is proud to partner with Innovate BC on the Road to Web Summit
                  Vancouver (R2WSV) program, supporting Interior BC startups preparing to
                  pitch at Web Summit Vancouver.
                </p>
                <p>
                  Interested in showcasing your venture? Contact CIBA to ask about the program.
                </p>
              </ProgramCard>

              <ProgramCard title="AccelerateIP Program" action="Explore AccelerateIP" href="https://www.accelerateip.ca" external
                photo="/images/generator/drone-field.webp" position="center top" logo="accelerate-ip" partner="AccelerateIP">
                <p>
                  In collaboration with New Ventures BC and Innovate BC, Central Interior
                  Business Accelerator offers support to protect, develop, and implement
                  your Intellectual Property, and is designed to support hundreds of
                  innovative startups throughout the Central Interior of B.C. to grow and
                  protect their ideas and intellectual assets.
                </p>
              </ProgramCard>

              <ProgramCard title="ThreeSixty &amp; Delta Programs" action="Explore ThreeSixty" href="https://www.accelerateokanagan.com/programs/threesixty/" external
                photo="/images/hero/hero-1.jpeg" position="center 58%" logo="accelerate-okanagan" partner="Accelerate Okanagan">
                <p>
                  <strong>CIBA</strong> is a regional delivery partner for Accelerate
                  Okanagan&apos;s PacifiCan-funded scale-up programs, supporting
                  tech-enabled companies across BC&apos;s Interior. Founders gain access to
                  strategic mentorship, expert advisors, peer networks, and co-investment
                  opportunities to accelerate growth and navigate key inflection points.
                </p>
                <p>
                  <a
                    href="https://www.accelerateokanagan.com/programs/delta/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore Delta <span aria-hidden="true">↗</span>
                  </a>
                </p>
              </ProgramCard>

              <ProgramCard title="Applied AI Implementation Clinics Program" action="Ask about AI clinics" href={CLINICS_CONTACT}
                photo="/images/about.jpg" position="center 58%" logo="discovery-foundation" partner="Discovery Foundation">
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
              </ProgramCard>

              <ProgramCard title="Fall 2026 Workshop Series" action="Ask about future workshops" href={CLINICS_CONTACT}
                photo="/images/hero/hero-3.jpeg" position="center 46%">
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
              </ProgramCard>

            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
