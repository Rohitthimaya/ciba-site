import Image from "next/image";
import SitePhoto from "@/components/SitePhoto";
import { BUSINESS_MIXER, FUNDING_CREDIT, MASTER_CLASSES } from "@/lib/cibaLaunch";

const classes = [
  ["AI for HR & People Management", "Develop onboarding resources, training materials and staff documentation."],
  ["AI for Marketing & Sales", "Create reusable materials for marketing campaigns, customer communications and sales follow-up."],
  ["AI for Finance & Administration", "Develop workflows for routine reporting and administrative tasks."],
  ["AI for Operations & Data", "Build repeatable processes to address everyday operational challenges."],
  ["Leading AI Adoption & Change", "Develop a practical 90-day AI adoption plan, including team guidelines, training priorities and ways to measure progress."],
];

const MIXER_SPONSORS = [
  { name: "Paladin Security", image: "paladin-security", width: 600, height: 360, tile: "dark" },
  { name: "Standard Office Space", image: "standard-office-space", width: 720, height: 216 },
  { name: "A Groess Underground", image: "a-groess-underground", width: 343, height: 150 },
  { name: "BC Interior Holi Festival", image: "bc-interior-holi-festival", width: 480, height: 451, tile: "holi" },
];

export function MixerSponsors({ compact = false }) {
  const Label = compact ? "span" : "h2";
  return (
    <div className={compact ? "launch-sponsors launch-sponsors--compact" : "launch-sponsors"}>
      <Label className="launch-sponsors__label">{compact ? "Sponsored by" : "Thank you to our event sponsors"}</Label>
      <ul className="launch-sponsors__tiles" role="list">
        {MIXER_SPONSORS.map(({ name, image, width, height, tile }) => (
          <li key={image} className={tile ? `launch-sponsors__tile launch-sponsors__tile--${tile}` : "launch-sponsors__tile"}>
            <Image src={`/images/sponsors/${image}.webp`} alt={name} width={width} height={height} unoptimized />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FundingCredit() {
  return (
    <span className="launch-funding">
      <Image src="/images/partners/etsi-bc.png" width={500} height={131} alt="" loading="lazy" unoptimized />
      <span>{FUNDING_CREDIT}</span>
    </span>
  );
}

export function LaunchGallery({ entry }) {
  return (
    <div className="launch-gallery" aria-label="Photos from past CIBA events" role="group">
      {entry.photos.map((scene) => <SitePhoto key={scene} scene={scene} />)}
    </div>
  );
}

export function LaunchFacts({ entry }) {
  if (!entry.date) return null;
  return (
    <dl className="launch-facts">
      <div><dt>Date</dt><dd><time dateTime={entry.dateTime}>{entry.date}</time></dd></div>
      <div><dt>Time</dt><dd>{entry.time}</dd></div>
      <div><dt>Location</dt><dd>{entry.location}</dd></div>
      <div><dt>Cost</dt><dd>{entry.cost}</dd></div>
    </dl>
  );
}

export function LaunchDetails({ entry, related = false }) {
  const master = entry.kind === MASTER_CLASSES.kind;
  return (
    <div className="launch-details">
      {master ? (
        <section>
          <h2>The five Masterclasses</h2>
          <p>The Central Interior Business Accelerator (CIBA) is offering five hands-on, four-hour Masterclasses designed around specific business functions:</p>
          <ul className="launch-class-list">
            {classes.map(([title, description]) => (
              <li key={title}><h3>{title}</h3><p>{description}</p></li>
            ))}
          </ul>
          <p>Each Masterclass is designed to stand alone, allowing businesses to select the sessions most relevant to their needs.</p>
        </section>
      ) : (
        <section>
          <h2>About the mixer</h2>
          <p>Enjoy complimentary appetizers, a beverage and opportunities to build new business connections. Meet CIBA Executive Director Sachin Singh and workshop facilitator John Zubak as they introduce the Central Interior AI Adoption &amp; Micro-Team Network and its upcoming series of practical AI masterclasses.</p>
        </section>
      )}
      <section>
        <h2>Who this is for</h2>
        <p>{master ? "Business owners, managers, department leaders and employees of small and medium-sized businesses throughout Kamloops and the Central Interior. Businesses at all stages of AI adoption are welcome." : "Business owners, entrepreneurs, managers and professionals from Kamloops and across the Central Interior. No previous AI experience is required."}</p>
      </section>
      <section>
        <h2>What you leave with</h2>
        <p>{master ? "Practical AI skills, reusable tools and workflows that can be applied directly within your business. Each Masterclass is designed to help participants address a real business challenge and develop something they can take back to their workplace." : "New business connections, a better understanding of how AI can support your everyday business operations, and information on upcoming workshops and resources available through CIBA."}</p>
      </section>
      <section>
        <h2>Next step</h2>
        <p>{master ? "Book a complimentary 30-minute conversation with Sachin Singh, Executive Director of CIBA, to discuss your business needs, explore opportunities for AI adoption and identify which Masterclasses would be most beneficial for you and your team." : "Register for your complimentary ticket. Colleagues and team members are welcome."}</p>
        {related && <a className="launch-text-link" href={master ? BUSINESS_MIXER.path : MASTER_CLASSES.path}>
          {master ? "Explore the launch mixer" : "Explore the Master Classes"}
        </a>}
      </section>
      {!master && <MixerSponsors />}
    </div>
  );
}
