import CibaLaunchPage, { LaunchAction, LaunchDetails, LaunchNext } from "@/components/CibaLaunchPage";
import { BUSINESS_MIXER, MASTER_CLASSES } from "@/lib/cibaLaunch";

export const metadata = { title: MASTER_CLASSES.title, description: MASTER_CLASSES.lead };

const classes = [
  ["AI for HR & People Management", "Develop onboarding resources, training materials and staff documentation."],
  ["AI for Marketing & Sales", "Create reusable materials for marketing campaigns, customer communications and sales follow-up."],
  ["AI for Finance & Administration", "Develop workflows for routine reporting and administrative tasks."],
  ["AI for Operations & Data", "Build repeatable processes to address everyday operational challenges."],
  ["Leading AI Adoption & Change", "Develop a practical 90-day AI adoption plan, including team guidelines, training priorities and ways to measure progress."],
];

export default function MasterClassesPage() {
  const action = <LaunchAction href={MASTER_CLASSES.booking}>Book a Meeting with Sachin</LaunchAction>;
  return (
    <CibaLaunchPage title={MASTER_CLASSES.title} lead={MASTER_CLASSES.lead} scene="workshop" action={action}>
      <section className="launch-classes" aria-labelledby="class-list">
        <h2 id="class-list">The five Masterclasses</h2>
        <p>The Central Interior Business Accelerator (CIBA) is offering five hands-on, four-hour Masterclasses designed around specific business functions:</p>
        <ul className="launch-class-list">
          {classes.map(([title, description]) => (
            <li key={title}><h3>{title}</h3><p>{description}</p></li>
          ))}
        </ul>
        <p>Each Masterclass is designed to stand alone, allowing businesses to select the sessions most relevant to their needs.</p>
      </section>
      <LaunchDetails
        audience="Business owners, managers, department leaders and employees of small and medium-sized businesses throughout Kamloops and the Central Interior. Businesses at all stages of AI adoption are welcome."
        outcome="Practical AI skills, reusable tools and workflows that can be applied directly within your business. Each Masterclass is designed to help participants address a real business challenge and develop something they can take back to their workplace."
      />
      <LaunchNext action={action} related={<a href={BUSINESS_MIXER.path}>Explore the launch mixer</a>}>
        Book a complimentary 30-minute conversation with Sachin Singh, Executive Director of CIBA, to discuss your business needs, explore opportunities for AI adoption and identify which Masterclasses would be most beneficial for you and your team.
      </LaunchNext>
    </CibaLaunchPage>
  );
}
