import CibaLaunchPage, { LaunchAction, LaunchDetails, LaunchNext } from "@/components/CibaLaunchPage";
import { BUSINESS_MIXER, MASTER_CLASSES } from "@/lib/cibaLaunch";

export const metadata = { title: BUSINESS_MIXER.title, description: BUSINESS_MIXER.lead };

export default function BusinessMixerPage() {
  const action = <LaunchAction href={BUSINESS_MIXER.tickets}>Register for your free ticket</LaunchAction>;
  return (
    <CibaLaunchPage
      title={BUSINESS_MIXER.title}
      lead={BUSINESS_MIXER.lead}
      scene="networking"
      action={action}
      facts={
        <div className="launch-facts">
          <dl className="container">
            <div><dt>Date</dt><dd><time dateTime={BUSINESS_MIXER.dateTime}>{BUSINESS_MIXER.date}</time></dd></div>
            <div><dt>Time</dt><dd>{BUSINESS_MIXER.time}</dd></div>
            <div><dt>Location</dt><dd>{BUSINESS_MIXER.location}</dd></div>
            <div><dt>Cost</dt><dd>{BUSINESS_MIXER.cost}</dd></div>
          </dl>
        </div>
      }
      acknowledgements={<p>Thank you to our generous event sponsors: Paladin Security, Standard Office Space and A Groess Underground.</p>}
    >
      <section className="launch-description">
        <h2>About the mixer</h2>
        <p>Enjoy complimentary appetizers, a beverage and opportunities to build new business connections. Meet CIBA Executive Director Sachin Singh and workshop facilitator John Zubak as they introduce the Central Interior AI Adoption &amp; Micro-Team Network and its upcoming series of practical AI masterclasses.</p>
      </section>
      <LaunchDetails
        audience="Business owners, entrepreneurs, managers and professionals from Kamloops and across the Central Interior. No previous AI experience is required."
        outcome="New business connections, a better understanding of how AI can support your everyday business operations, and information on upcoming workshops and resources available through CIBA."
      />
      <LaunchNext action={action} related={<a href={MASTER_CLASSES.path}>Explore the Master Classes</a>}>
        Register for your complimentary ticket. Colleagues and team members are welcome.
      </LaunchNext>
    </CibaLaunchPage>
  );
}
