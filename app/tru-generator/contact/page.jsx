import TruShell from "@/components/tru/TruShell";
import TruIcon from "@/components/tru/TruIcon";
import { findImage } from "@/lib/serverImages";

export const metadata = {
  title: "Contact Us — TRU Generator",
  description: "Visit the TRU Generator, email hello@acceleratebusiness.ca, or follow along on Instagram and LinkedIn.",
};

const SOCIALS = [
  { icon: "instagram", label: "Instagram", href: "https://www.instagram.com/acceleratebusiness.ca/" },
  { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/c-i-b-a/" },
];

export default function TruGeneratorContactPage() {
  const banner = findImage("images/generator/hero") ?? undefined;

  return (
    <TruShell
      active="contact"
      title="Contact Us"
      truBar={false}
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Contact Us" },
      ]}
    >
      <div className="row gen-contact">
        <div className="medium-3 columns">
          <h2>Location</h2>
          <p>Old Main Building, OM 1662</p>
        </div>
        <div className="medium-3 columns">
          <h2>Email</h2>
          <p>
            <a href="mailto:hello@acceleratebusiness.ca">hello@acceleratebusiness.ca</a>
          </p>
        </div>
        <div className="medium-3 columns">
          <h2>Opening Hours</h2>
          <p>Please contact us to book an appointment.</p>
        </div>
        <div className="medium-3 columns">
          <h2>Social Media</h2>
          <ul className="gen-contact__socials">
            {SOCIALS.map((social) => (
              <li key={social.label}>
                <a href={social.href}>
                  <TruIcon name={social.icon} /> {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="row">
        <div className="columns">
          <figure className="gen-manifesto">
            <video controls preload="metadata" playsInline>
              {/* #t=4 makes browsers show a frame with the manifesto text instead of the black opening frame */}
              <source src="/videos/tru-generator-manifesto.mp4#t=4" type="video/mp4" />
            </video>
          </figure>
          <figure className="vg-quote">
            <blockquote>
              The people who are crazy enough to think they can change the world are the ones who
              do.
            </blockquote>
            <figcaption>Steve Jobs</figcaption>
          </figure>
        </div>
      </div>
    </TruShell>
  );
}
