import Image from "next/image";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import Stats from "@/components/Stats";
import LogoTile from "@/components/LogoTile";
import { getPublishedEvents, getPublishedNews, getSiteSettings } from "@/lib/cms";
import { getUpcomingEvents } from "@/lib/generatorEvents";
import { findImage } from "@/lib/serverImages";
import "./home.css";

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
    points: [
      "Elevate startups to achieve measurable success.",
      "Facilitate business growth in revenue, jobs, and market impact.",
    ],
  },
  {
    title: "Providing Critical Knowledge",
    points: [
      "Hosting knowledge-building events, workshops, and education opportunities.",
      "Mobilizing knowledge and resources vital for success.",
    ],
  },
  {
    title: "Building a Thriving Ecosystem",
    points: [
      "Growing our network throughout the Central Interior of B.C. to help you connect to a vibrant business community.",
      "Creating connections with other business leaders to help provide support and empower entrepreneurs.",
    ],
  },
  {
    title: "Local Strength, Global Impact",
    points: [
      "Strengthening ties with local communities and industries.",
      "Contributing to regional economic development and resilience.",
    ],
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
      <Navbar />
      <main className="home" id="main-content">
        <Hero />

        <section className="home-events" id="events" aria-labelledby="home-events-title">
          <div className="container home-events__inner">
            <div>
              <p className="home-label"><span aria-hidden="true" /> TRU Generator events</p>
              <h2 id="home-events-title">Get in the room.</h2>
              <p>Meet other founders, learn something useful, and put it to work. Find and register for workshops, mentorship hours, and more.</p>
              <a className="home-button home-button--dark" href={EVENTS_URL}>Browse &amp; register <Arrow /></a>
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
        </section>

        <section className="home-block home-about" id="about">
          <div className="container home-split">
            <div className="home-about__copy">
              <p className="home-label"><span aria-hidden="true" /> Who we are</p>
              <h2>Good business starts with good company.</h2>
              <p><strong>Central Interior Business Accelerator</strong> (formerly Kamloops Innovation) is a nonprofit that helps emerging and established businesses thrive across the Central Interior of British Columbia.</p>
              <p>From the first sketch of a business plan to figuring out how to scale, you don&apos;t have to go it alone.</p>
              <a className="home-link" href="/about">Meet CIBA <Arrow /></a>
            </div>
            <figure className="home-about__image">
              <Image src="/images/hero/hero-6.jpeg" alt="Members of the CIBA business community gather for a group photo" width={500} height={500} sizes="(max-width: 760px) 92vw, 48vw" />
              <figcaption>The people behind the progress</figcaption>
            </figure>
          </div>
        </section>

        <section className="home-block home-path" id="what-we-do">
          <div className="container home-split">
            <div>
              <p className="home-label"><span aria-hidden="true" /> What we do</p>
              <h2>From &ldquo;what if&rdquo; to what&apos;s next.</h2>
              <p>Whether you&apos;re validating your first idea, looking to work smarter with AI, or scaling an established business, we can help you find the right support.</p>
              <a className="home-button home-button--dark" href="/programs">Explore our programs <Arrow /></a>
            </div>
            <ul className="home-services" aria-label="Business services">
              {SERVICES.map((service, i) => (
                <li key={service}><span aria-hidden="true">{String(i + 1).padStart(2, "0")} /</span>{service}</li>
              ))}
            </ul>
          </div>
        </section>

        <Stats />

        <section className="home-block home-goals" id="goals">
          <div className="container">
            <div className="home-split home-goals__intro">
              <div>
                <p className="home-label"><span aria-hidden="true" /> Our mission</p>
                <h2>Build businesses. Strengthen communities.</h2>
              </div>
              <p>Inspire innovation, support growth, and empower the success of startups and businesses across the Central Interior of B.C.</p>
            </div>
            <div className="home-goals__grid">
              {GOALS.map(({ title, points }, i) => (
                <article key={title}>
                  <span className="home-index" aria-hidden="true">0{i + 1} /</span>
                  <h3>{title}</h3>
                  <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {featured && (
          <section className="home-block home-news" id="news">
            <div className="container">
              <div className="home-section-head">
                <div>
                  <p className="home-label"><span aria-hidden="true" /> News</p>
                  <h2>What&apos;s happening</h2>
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
                        <p>{item.text}</p>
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
                <p className="home-label"><span aria-hidden="true" /> Our supporters</p>
                <h2>Stronger together.</h2>
                <p>These partners help open doors for businesses across the Central Interior.</p>
              </div>
              <a className="home-link" href="/partners">Explore our partners <Arrow /></a>
            </div>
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
              <p className="home-label"><span aria-hidden="true" /> Get in touch</p>
              <h2>Ready to build something?</h2>
            </div>
            <div>
              <p>Tell us about your business. We&apos;ll help you find the right program, people, and path forward.</p>
              <a className="home-button" href={`mailto:${contactEmail}`}>Contact us <Arrow /></a>
            </div>
          </div>
        </section>

        <section className="home-land" aria-label="Land acknowledgment">
          <div className="container">
            <p>
              We acknowledge that Central Interior Business Accelerator operates within the
              unceded, ancestral lands of the Secwépemc, Nłeʔkepmxc, Ktunaxa, Syilx, Sníxt,
              and Nlaka&apos;pamux Nations. We are thankful to be able to work, build, and
              live on this land.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
