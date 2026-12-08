import Image from "next/image";
import HeroGallery from "./HeroGallery";
import { COMPANIES_SUPPORTED } from "@/lib/siteImpact";

export default function Hero() {
  return (
    <section className="home-hero" id="home" aria-labelledby="home-title">
      <div className="home-hero__scenery" aria-hidden="true">
        <Image src="/images/generator/tru-campus.webp" alt="" fill sizes="(max-width: 640px) 100vw, 960px" loading="eager" fetchPriority="low" />
      </div>
      <div className="container">
        <div className="home-hero__grid">
          <div className="home-hero__copy">
            <h1 id="home-title">Start here. Grow here.</h1>
            <p className="home-hero__lead">Mentorship, workshops, and connections for entrepreneurs in B.C.&apos;s Central Interior.</p>
            <div className="home-hero__actions">
              <a href="#contact" className="home-button">
                Join CIBA
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
              </a>
            </div>
            <div className="home-hero__secondary">
              <a href="/programs" className="home-link">Explore programs</a>
              <a href="/tru-generator/events" className="home-link">Find events</a>
              <p className="home-hero__proof">{COMPANIES_SUPPORTED}+ companies supported</p>
            </div>
          </div>
          <HeroGallery />
        </div>
      </div>
    </section>
  );
}
