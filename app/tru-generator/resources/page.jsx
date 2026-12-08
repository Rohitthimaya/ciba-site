import { Fragment } from "react";
import Link from "next/link";
import TruShell from "@/components/tru/TruShell";
import TruAccordion from "@/components/tru/TruAccordion";
import { findImage } from "@/lib/serverImages";

/*
 * TRU Generator resources — rebuild of https://www.tru.ca/generator/resources.html
 * (FAQ accordion + "Startup resources" sidebar) inside the shared TRU page shell.
 */

export const metadata = {
  title: "Resources — TRU Generator",
  description:
    "Frequently asked questions about the TRU Generator and the Central Interior Business Accelerator, plus startup resources.",
};

const FAQS = [
  {
    q: "What is the TRU Generator?",
    a: "We provide mentorship, education, and entrepreneurial support, as well as helping identify possible grant opportunities for TRU students, alumni, faculty, and staff. We help turn their passions into paychecks! We also host educational events and workshops, inspirational speakers, and startup coffees. Not to mention, we're a pretty cool place to study. Come and visit us!",
  },
  {
    q: "What is the TRU Generator space?",
    a: "It's a great place to come work on projects (school or entrepreneurial), meet other likeminded individuals, and hang out. We have comfy couches and a quiet place to study!",
  },
  {
    q: "Can you help me start my business?",
    a: "Definitely! We can provide a business mentor to help get you started and connect you with available resources in the community.",
  },
  {
    q: "I have an idea, where do I start?",
    a: "Here! The Generator offers workshops to help you build on your ideas, a mentor network for you to connect with for advice, and space for you to work and collaborate with other students. Come on down and talk to us! Or follow us on Facebook, Twitter, and Instagram to stay up to date!",
  },
  {
    q: "How can the TRU Generator help students?",
    a: "Talk with a business coach, meet other student entrepreneurs, and learn about entrepreneurship. We also host educational events, inspirational speakers, and startup coffees.",
  },
  {
    q: "Does my business need to feature a lot of technology?",
    a: "No. Although businesses coming to the TRU Generator need to be innovative, they do not need to be technologically focused.",
  },
  {
    q: "Do I have to be Canadian to start a business in BC?",
    a: "Short answer, no, but there are some legal and tax requirements to look at. For more information, contact us!",
  },
  {
    q: "Do I need funding to start my business?",
    a: "Not necessarily. We can help you navigate the principles around Lean Startup and how to start a business with the least amount of investment as possible. You will, however, need the right amount of time, energy and dedication necessary to create a successful startup.",
  },
  {
    q: "I'm not interested in starting a business right now, but can I still participate?",
    a: "Absolutely. You can level up your skills for when you embark on an entrepreneurial journey in the future or apply this approach to the work you will do. TRU Generator events are open to everyone.",
  },
  {
    q: "I don't want to run a business, but can I help out?",
    a: "Absolutely. Even if you don't want to start your own business the TRU Generator can be a great place to meet like-minded peers who could use your skills. It's also a great place to study!",
  },
];

const CIBA_FAQ_SECTIONS = [
  {
    items: [
      {
        q: "What is CIBA?",
        a: "The Central Interior Business Accelerator (CIBA) is a business accelerator dedicated to fostering innovation, entrepreneurship, and sustainable business growth across British Columbia's Central Interior. Since 2012, CIBA has supported entrepreneurs, startups, and established businesses through personalized mentorship, expert guidance, business development programs, workshops, and strategic networking opportunities. Our mission is to empower businesses at every stage of their journey, helping them transform innovative ideas into successful ventures and contribute to a thriving regional economy.",
      },
      {
        q: "Who can benefit from CIBA's services?",
        a: "CIBA supports aspiring entrepreneurs, startups, small and medium-sized enterprises, scaling companies, established businesses, nonprofit organizations, and public institutions seeking to innovate, grow, or improve their operations.",
      },
      {
        q: "Which regions does CIBA serve?",
        a: "CIBA supports organizations across British Columbia's Central Interior, with a particular focus on the Thompson-Nicola Regional District and South Cariboo. Our goal is to strengthen the regional business ecosystem and create opportunities for sustainable economic growth.",
      },
    ],
  },
  {
    title: "Entrepreneurship and business support",
    items: [
      {
        q: "Can I approach CIBA if I only have a business idea?",
        a: "Absolutely! You don't need an established business to get started. CIBA can help you explore your idea, assess its market potential, develop a business model, and identify the next steps toward launching your venture.",
      },
      {
        q: "What types of business support does CIBA offer?",
        a: "CIBA provides customized support in areas such as business planning, market validation, growth strategy, financial planning, technology development, marketing, technology integration, and intellectual property strategy.",
      },
      {
        q: "Does CIBA only support technology startups?",
        a: "No. CIBA supports businesses across a variety of industries. Whether you operate a traditional business, a technology-driven startup, or an established organization exploring innovation, we can help you identify relevant resources and growth opportunities.",
      },
      {
        q: "Can CIBA help me scale my existing business?",
        a: "Yes. CIBA helps established businesses identify growth opportunities, strengthen their operations, adopt innovative technologies, explore new markets, and develop strategies for long-term success.",
      },
    ],
  },
  {
    title: "Mentorship and networking",
    items: [
      {
        q: "How does CIBA's mentorship program work?",
        a: "Our mentorship services connect entrepreneurs with experienced business professionals, advisors, and industry experts. Through personalized guidance, entrepreneurs can address business challenges, refine their strategies, and make informed decisions throughout their entrepreneurial journey.",
      },
      {
        q: "How can I connect with a business mentor?",
        a: (
          <p>
            Simply reach out through our <Link href="/tru-generator/contact">Contact Us</Link> page and tell us
            about your business, goals, and challenges. Our team can help you identify suitable
            mentorship opportunities based on your specific needs.
          </p>
        ),
      },
      {
        q: "Can I become a mentor at CIBA?",
        a: "We welcome experienced entrepreneurs, industry professionals, and business leaders interested in contributing to the regional entrepreneurial ecosystem. Contact our team to explore opportunities to share your expertise and support emerging businesses.",
      },
      {
        q: "Does CIBA provide networking opportunities?",
        a: "Yes. Through business events, workshops, and community initiatives, CIBA helps entrepreneurs build valuable relationships with mentors, industry professionals, investors, potential collaborators, and fellow business owners.",
      },
    ],
  },
  {
    title: "Innovation, AI and technology",
    items: [
      {
        q: "Can CIBA help my business adopt artificial intelligence (AI)?",
        a: "Yes. CIBA supports businesses in identifying and implementing practical AI solutions. Our initiatives help organizations explore automation, improve operational efficiency, increase productivity, and strengthen their competitiveness.",
      },
      {
        q: "Do I need technical expertise to participate in CIBA's AI programs?",
        a: "Not necessarily. CIBA's AI initiatives aim to make technology more accessible to businesses, including those with limited technical or coding experience. Contact our team to find a program suitable for your organization's needs and readiness.",
      },
      {
        q: "Can CIBA help protect my intellectual property?",
        a: "Yes. Through initiatives such as AccelerateIP and collaborations with ecosystem partners, CIBA helps innovative businesses access resources and expertise to develop and protect their intellectual property.",
      },
      {
        q: "Does CIBA support digital transformation?",
        a: "Yes. CIBA helps organizations explore technology-driven solutions, improve business processes, and identify opportunities for digital transformation that align with their operational and strategic goals.",
      },
    ],
  },
  {
    title: "Funding and investment",
    items: [
      {
        q: "Does CIBA provide funding to startups?",
        a: "CIBA helps entrepreneurs explore relevant funding opportunities, strengthen investment readiness, and connect with appropriate resources and ecosystem partners. Direct funding availability depends on individual programs and their eligibility requirements.",
      },
      {
        q: "Can CIBA help me prepare to pitch to investors?",
        a: "CIBA can support entrepreneurs in refining their business strategies, strengthening their value propositions, improving investment readiness, and exploring opportunities to connect with the investment community.",
      },
    ],
  },
  {
    title: "Programs, events and registration",
    items: [
      {
        q: "What programs does CIBA currently offer?",
        a: (
          <p>
            CIBA offers and facilitates initiatives focused on business acceleration, AI
            implementation, intellectual property development, investment readiness, and business
            scaling. Visit our <Link href="/programs">Programs</Link> page to explore available
            opportunities and upcoming initiatives.
          </p>
        ),
      },
      {
        q: "Are CIBA's programs and mentorship services free?",
        a: (
          <p>
            Program costs and eligibility requirements may vary depending on the initiative. Please
            contact our team or visit the relevant <Link href="/programs">program page</Link> for
            information about fees, funding support, and participation requirements.
          </p>
        ),
      },
      {
        q: "How can I stay updated on upcoming events and workshops?",
        a: "Visit our website regularly and follow CIBA's social media channels to stay informed about upcoming workshops, networking events, mentorship opportunities, program launches, and entrepreneurial resources.",
      },
      {
        q: "How do I get started with CIBA?",
        a: (
          <p>
            Getting started is simple. Visit our <Link href="/tru-generator/contact">Contact Us</Link> page or
            email us at <a href="mailto:hello@acceleratebusiness.ca">hello@acceleratebusiness.ca</a>.
            Share a little about your business, your goals, and the support you are looking for. Our
            team will help you identify the right next steps.
          </p>
        ),
      },
    ],
  },
];

function toAccordionItems(items) {
  return items.map((item) => ({
    q: item.q,
    a: typeof item.a === "string" ? <p>{item.a}</p> : item.a,
  }));
}

const STARTUP_LINKS = [
  { label: "Lean Startup Principles", href: "https://theleanstartup.com/principles" },
  { label: "Lab2Market", href: "https://www.lab2market.ca/" },
  { label: "Y Combinator", href: "https://www.ycombinator.com/" },
  { label: "YC Startup School", href: "https://www.startupschool.org/" },
  { label: "YC Startup Library", href: "https://www.ycombinator.com/library" },
  { label: "Innovate BC", href: "https://www.innovatebc.ca/" },
  { label: "New Ventures BC", href: "https://www.newventuresbc.com/" },
  { label: "Futurpreneur", href: "https://futurpreneur.ca/en/" },
  { label: "BDC", href: "https://www.bdc.ca/en" },
  {
    label: "B.C. Small Business",
    href: "https://www2.gov.bc.ca/gov/content/employment-business/business/small-business",
  },
];

export default function TruGeneratorResourcesPage() {
  const banner =
    findImage("images/generator/resources-banner") ?? findImage("images/generator/hero") ?? undefined;

  return (
    <TruShell
      active="resources"
      title="Resources"
      summary="Practical answers, startup tools, and trusted links to help you find your next step."
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Resources" },
      ]}
    >
      <div className="row">
        <div className="medium-9 columns">
          <h4>Frequently asked questions</h4>
          <TruAccordion items={toAccordionItems(FAQS)} />
          {CIBA_FAQ_SECTIONS.map((section) => (
            <Fragment key={section.title || "about-ciba"}>
              {section.title ? <h4>{section.title}</h4> : null}
              <TruAccordion items={toAccordionItems(section.items)} />
            </Fragment>
          ))}
          <p>
            I want to volunteer for events. Sure, let us know through our{" "}
            <Link href="/tru-generator/contact">Contact Us</Link> page.
          </p>
        </div>
        <div className="medium-3 columns sidebar-right">
          <div className="widget">
            <h4 className="altHead">Startup resources</h4>
            <ul className="block nopadding arrowlist">
              {STARTUP_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </TruShell>
  );
}
