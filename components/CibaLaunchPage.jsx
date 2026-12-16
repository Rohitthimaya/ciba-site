import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { FundingCredit, LaunchDetails, LaunchFacts, LaunchGallery } from "@/components/CibaLaunchContent";
import "./ciba-launch.css";

export default function CibaLaunchPage({ entry }) {
  return (
    <>
      <Navbar />
      <main className="site-page launch-page">
        <div className="container launch-page__inner">
          <header className="launch-page__hero">
            <div>
              <h1>{entry.title}</h1>
              <p>{entry.lead}</p>
              <FundingCredit />
              <a className="launch-pill" href={entry.booking || entry.tickets} target="_blank" rel="noopener noreferrer">{entry.action}</a>
            </div>
            <LaunchGallery entry={entry} />
          </header>
          <LaunchFacts entry={entry} />
          <LaunchDetails entry={entry} related />
        </div>
      </main>
      <Footer />
    </>
  );
}
