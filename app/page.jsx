import Image from "next/image";
import { Bricolage_Grotesque } from "next/font/google";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import Stats from "@/components/Stats";
import LogoTile from "@/components/LogoTile";
import SitePhoto from "@/components/SitePhoto";
import { getPublishedEvents, getPublishedNews, getSiteSettings } from "@/lib/cms";
import { BUSINESS_MIXER } from "@/lib/cibaLaunch";
import { getUpcomingEvents } from "@/lib/generatorEvents";
import { findImage } from "@/lib/serverImages";
import "./home.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const newsImg = (n) => (n.base && findImage(n.base)) || n.image || n.fallback;

const SERVICES = [
  "Market Validation",
  "Growth Strategies",
  "Technology Development",
  "Business Planning",
  "Technology Integration",
  "IP Strategy",
];

const GOALS = [
  {
    title: "Driving Success",
    description: "Help startups grow revenue, create jobs, and reach new markets.",
  },
  {
    title: "Providing Critical Knowledge",
    description: "Share practical knowledge through workshops, events, and resources.",
  },
  {
    title: "Building a Thriving Ecosystem",
    description: "Connect entrepreneurs with business leaders across the Central Interior.",
  },
  {
    title: "Local Strength, Global Impact",
    description: "Strengthen ties between local communities and industries for a more resilient regional economy.",
  },
];

const SUPPORTERS = [
  { name: "Thompson Rivers University", url: "https://www.tru.ca" },
  { name: "Discovery Foundation", url: "https://www.discoveryfoundation.ca" },
  { name: "New Ventures BC", url: "https://www.newventuresbc.com" },
  { name: "KPMG", url: "https://kpmg.com/ca" },
  { name: "ETSI-BC", url: "https://www.etsi-bc.ca" },
  { name: "PacifiCan", url: "https://www.canada.ca/en/pacific-economic-development.html" },
  { name: "Government of Canada & B.C.", url: "https://www2.gov.bc.ca" },
  { name: "Innovate BC", url: "https://www.innovatebc.ca" },
];

const DATE = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  day: "numeric",
  timeZone: "America/Vancouver",
});

const EVENTS_URL = "/tru-generator/events";

export const revalidate = 3600;

function Arrow({ diagonal = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d={diagonal ? "M6 18 18 6M7 6h11v11" : "M4 12h15m-6-6 6 6-6 6"} />
    </svg>
  );
}

export default async function Home() {
  const [news, settings, events] = await Promise.all([
    getPublishedNews(),
    getSiteSettings(),
    getPublishedEvents(),
  ]);
  const [featured, ...otherNews] = news;
  const upcoming = getUpcomingEvents(events, 3);
  const contactEmail = settings.contact?.email || "hello@acceleratebusiness.ca";

  return (
    <>
      <a href="#main-content" className="home-skip">Skip to content</a>
      <Navbar cinematic />
      <main className={`home ${bricolage.variable}`} id="main-content">
        <Hero />
        <Stats />

        <section className="home-events" id="events" aria-labelledby="home-events-title">
          <div className="container home-events__inner">
            <div>
              <h2 id="home-events-title">TRU Generator events</h2>
              <p>Test an idea, ask a mentor, or meet other founders. Find your next workshop or office hour and register online.</p>
              <a className="home-button home-button--dark" href={EVENTS_URL}>Browse &amp; register <Arrow /></a>
              <SitePhoto scene="talks" className="home-section-photo" />
            </div>
            <div className="home-events__board">
              <p className="home-index">On the calendar</p>
              {upcoming.length ? (
                <ul>
                  {upcoming.map((event) => (
                    <li key={event.id}>
                      <a href={`${EVENTS_URL}/${event.id}`}>
                        <time dateTime={event.start}>{DATE.format(new Date(event.start))}</time>
                        <span>{event.title}{event.tag && <small>{event.tag}</small>}</span>
                        <Arrow diagonal />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="home-events__empty">
                  <p>No upcoming events are listed right now. Check the calendar for updates.</p>
                  <a className="home-link" href={EVENTS_URL}>Open the calendar <Arrow /></a>
                </div>
              )}
            </div>
          </div>
          <article className="container home-mixer">
            <SitePhoto scene="networking" />
            <div>
              <h3>{BUSINESS_MIXER.title}</h3>
              <p><time dateTime={BUSINESS_MIXER.dateTime}>{BUSINESS_MIXER.date}</time><span>{BUSINESS_MIXER.location}</span></p>
              <a className="home-button" href={BUSINESS_MIXER.path}>View the mixer <Arrow /></a>
            </div>
          </article>
        </section>

        <section className="home-block home-about" id="about">
          <div className="container home-split">
            <div className="home-about__copy">
              <h2>Build with people who know this region.</h2>
              <p><strong>Central Interior Business Accelerator</strong> (formerly Kamloops Innovation) is a nonprofit that helps emerging and established businesses thrive across the Central Interior of British Columbia.</p>
              <p>From the first sketch of a business plan to figuring out how to scale, you don&apos;t have to go it alone.</p>
              <a className="home-link" href="/about">Meet CIBA <Arrow /></a>
            </div>
            <figure className="home-about__image">
              <Image src="/images/about.jpg" alt="Entrepreneurs discussing their work around a meeting table" width={2048} height={1536} sizes="(max-width: 760px) 92vw, 45vw" />
              <figcaption>A small-group workshop with CIBA</figcaption>
            </figure>
          </div>
        </section>

        <section className="home-block home-path" id="what-we-do">
          <div className="container home-split">
            <div>
              <h2>Programs for your next step.</h2>
              <p>Validate your first idea, put AI to work, or plan your next stage of growth. Find the program that fits where you are now.</p>
              <a className="home-button home-button--dark" href="/programs">Explore our programs <Arrow /></a>
              <SitePhoto scene="programs" className="home-section-photo" />
            </div>
            <ul className="home-services" aria-label="Business services">
              {SERVICES.map((service) => (
                <li key={service}>{service}</li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="home-goals-title">
          <div className="home-block home-goals" id="goals">
            <div className="container home-split">
              <div>
                <h2 id="home-goals-title">Build businesses. Strengthen communities.</h2>
                <div className="home-goals__grid">
                  {GOALS.map(({ title, description }) => (
                    <article key={title}>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </article>
                  ))}
                </div>
              </div>
              <SitePhoto scene="community" className="home-goals__photo" />
            </div>
          </div>
        </section>

        {featured && (
          <section className="home-block home-news" id="news">
            <div className="container">
              <div className="home-section-head">
                <div>
                  <h2>News from the network</h2>
                </div>
                <a className="home-link" href="/news">All news <Arrow /></a>
              </div>
              <div className="home-news__grid">
                <article className="home-news__feature">
                  <a href={`/news/${featured.slug}`}>
                    <div className="home-news__image"><img src={newsImg(featured)} alt="" loading="lazy" /></div>
                    <p className="home-index">{featured.tag}</p>
                    <h3>{featured.title} <Arrow diagonal /></h3>
                    <p>{featured.text}</p>
                  </a>
                </article>
                <div className="home-news__other">
                  {otherNews.slice(0, 2).map((item) => (
                    <article key={item.slug}>
                      <a href={`/news/${item.slug}`}>
                        <p className="home-index">{item.tag}</p>
                        <h3>{item.title} <Arrow diagonal /></h3>
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="home-block home-supporters" id="supporters">
          <div className="container">
            <div className="home-section-head">
              <div>
                <h2>Our supporters</h2>
                <p>These partners help open doors for businesses across the Central Interior.</p>
              </div>
              <a className="home-link" href="/partners">Explore our partners <Arrow /></a>
            </div>
            <SitePhoto scene="networking" className="home-section-photo home-partners-photo" />
            <div className="partners">
              {SUPPORTERS.map((s, i) => (
                <LogoTile
                  name={s.name}
                  url={s.url}
                  src={findImage(`images/partners/supporter-${i + 1}`)}
                  key={s.name}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="home-block home-contact" id="contact">
          <div className="container home-split">
            <div>
              <h2>Ready to build something?</h2>
            </div>
            <div>
              <p>Tell us about your business. We&apos;ll help you find the right program, people, and path forward.</p>
              <a className="home-button" href={`mailto:${contactEmail}`}>Contact us <Arrow /></a>
            </div>
          </div>
        </section>
      </main>
      <Footer showLandAcknowledgment />
    </>
  );
}
