import { FundingCredit, LaunchDetails, LaunchFacts, LaunchGallery, MixerSponsors } from "@/components/CibaLaunchContent";
import LaunchCard from "@/components/LaunchCard";
import SitePhoto from "@/components/SitePhoto";
import { BUSINESS_MIXER, MASTER_CLASSES } from "@/lib/cibaLaunch";
import "./ciba-launch.css";

export default function CibaLaunchAnnouncements() {
  return (
    <section className="launch-board" aria-labelledby="launch-board-title">
      <div className="container">
        <h2 id="launch-board-title">What’s coming up at CIBA</h2>
        <div className="launch-board__cards">
          {[MASTER_CLASSES, BUSINESS_MIXER].map((entry) => (
            <LaunchCard key={entry.kind} entry={entry} details={<>
              <FundingCredit />
              <LaunchFacts entry={entry} />
              <LaunchGallery entry={entry} />
              <LaunchDetails entry={entry} />
            </>}>
              <div className="launch-card__photo">
                <SitePhoto scene={entry.photos[0]} decorative />
                <span className="launch-card__tag">{entry.date ? <time dateTime={entry.dateTime}>Jan 21, 2027</time> : "Five hands-on classes"}</span>
              </div>
              <div className="launch-card__copy">
                <h3>{entry.title}</h3>
                <p>{entry.date ? <>{entry.location}<br />{entry.cost}</> : "Build practical tools for everyday business tasks."}</p>
                <FundingCredit />
                {entry.kind === BUSINESS_MIXER.kind && <MixerSponsors compact />}
              </div>
            </LaunchCard>
          ))}
        </div>
      </div>
    </section>
  );
}
