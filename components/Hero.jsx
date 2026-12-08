import Image from "next/image";

export default function Hero() {
  return (
    <section className="home-hero" id="home" aria-labelledby="home-title">
      <svg className="home-hero__contours" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <path id="ciba-contour" d="M-180 713C-32 635 64 650 166 682c141 45 212 24 268-46 75-94 107-183 239-200 130-17 232 78 346-1 92-64 95-213 205-244 82-24 137 43 258 31 73-7 143-44 227-87" />
        </defs>
        <g fill="none" stroke="currentColor">
          {Array.from({ length: 15 }, (_, i) => (
            <use key={i} href="#ciba-contour" transform={`translate(${i * 6} ${i * 17 - 75})`} />
          ))}
        </g>
      </svg>
      <div className="container home-hero__grid">
        <div className="home-hero__copy">
          <p className="home-label"><span aria-hidden="true" /> Built for the Central Interior of B.C.</p>
          <h1 id="home-title">Good ideas.<br /><em>Built here.</em></h1>
          <p className="home-hero__lead">Mentorship, programs, and people to help you start and grow a business in B.C.&apos;s Central Interior.</p>
          <div className="home-hero__actions">
            <a href="/programs" className="home-button">
              Explore programs
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
            </a>
            <a href="/tru-generator/events" className="home-link">
              Find events
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 18 18 6M7 6h11v11" /></svg>
            </a>
          </div>
        </div>
        <figure className="home-hero__frame">
          <div className="home-hero__photo">
            <Image
              src="/images/about.jpg"
              alt="Entrepreneurs taking part in a workshop around a table"
              fill
              preload
              sizes="(max-width: 760px) 92vw, (max-width: 1260px) 44vw, 550px"
            />
          </div>
          <figcaption className="home-hero__caption">
            <span>Entrepreneurship in action</span>
            <span>Kamloops, B.C.</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
