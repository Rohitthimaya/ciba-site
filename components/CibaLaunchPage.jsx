import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SitePhoto from "@/components/SitePhoto";
import "./ciba-launch.css";

export function LaunchAction({ href, children }) {
  return <a className="btn btn--dark launch-action" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function LaunchDetails({ audience, outcome }) {
  return (
    <div className="launch-details">
      <section>
        <h2>Who this is for</h2>
        <p>{audience}</p>
      </section>
      <section>
        <h2>What you leave with</h2>
        <p>{outcome}</p>
      </section>
    </div>
  );
}

export function LaunchNext({ children, action, related }) {
  return (
    <section className="launch-next">
      <h2>Next step</h2>
      <p>{children}</p>
      <div className="launch-next__actions">{action}{related}</div>
    </section>
  );
}

export default function CibaLaunchPage({ title, lead, scene, action, facts, children, acknowledgements }) {
  return (
    <>
      <Navbar />
      <main className="site-page launch-page">
        <header className="site-intro site-intro--media launch-hero">
          <div className="container site-intro__inner">
            <div className="launch-hero__copy">
              <h1>{title}</h1>
              <p className="site-intro__lead">{lead}</p>
              {action}
            </div>
            <SitePhoto scene={scene} priority />
          </div>
        </header>
        {facts}
        <div className="container launch-content">
          {children}
          <div className="launch-credits">
            {acknowledgements}
            <p>We gratefully acknowledge the financial support of ETSI-BC.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
