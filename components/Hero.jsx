import Image from "next/image";

export default function Hero() {
  return (
    <section className="home-hero" id="home" aria-labelledby="home-title">
      <div className="container">
        <div className="home-hero__grid">
          <h1 id="home-title">Build a business.<br />Build it here.</h1>
          <div className="home-hero__copy">
            <p className="home-hero__lead">Mentorship and programs for entrepreneurs in B.C.&apos;s Central Interior.</p>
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
        </div>
        <figure className="home-hero__frame">
          <div className="home-hero__photo">
            <Image
              src="/images/generator/hero.png"
              alt="Two people testing a drone in a field"
              fill
              preload
              sizes="(max-width: 1400px) 92vw, 1280px"
            />
          </div>
          <figcaption className="home-hero__caption">
            <span>Field testing a drone</span>
            <span>From the TRU Generator photo collection</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
