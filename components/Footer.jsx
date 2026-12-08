import AdminSignInLink from "@/components/AdminSignInLink";
import SocialLinks from "@/components/SocialLinks";

export default function Footer({ showLandAcknowledgment = false }) {
  return (
    <footer className="footer footer--editorial">
      {showLandAcknowledgment && (
        <aside className="container home-land" aria-label="Land acknowledgment">
          <p>
            We acknowledge that Central Interior Business Accelerator operates within the
            unceded, ancestral lands of the Secwépemc, Nłeʔkepmxc, Ktunaxa, Syilx, Sníxt,
            and Nlaka&apos;pamux Nations. We are thankful to be able to work, build, and
            live on this land.
          </p>
        </aside>
      )}
      <div className="container footer__inner">
        <div className="footer__brand">
          <img src="/images/ciba-mark.svg#reverse" alt="Central Interior Business Accelerator" />
          <p>Helping Central Interior businesses launch, grow, and thrive.</p>
          <SocialLinks variant="on-dark" className="footer__socials" />
        </div>
        <div className="footer__cols">
          <div>
            <h4>Explore</h4>
            <a href="/">Home</a>
            <a href="/about">About</a>
            <a href="/programs">Programs</a>
            <a href="/tru-generator">TRU Generator</a>
            <a href="/tru-generator/events">Events</a>
          </div>
          <div>
            <h4>Connect</h4>
            <a href="/partners">Partners</a>
            <a href="/news">News</a>
            <a href="/#contact">Contact Us</a>
            <AdminSignInLink />
          </div>
        </div>
      </div>
      <div className="container footer__legal">
        <span>© 2026 Central Interior Business Accelerator. All rights reserved.</span>
      </div>
    </footer>
  );
}
