import PageIntro from "@/components/PageIntro";
import TruIcon from "./TruIcon";
import SitePhoto from "@/components/SitePhoto";
import { FOOTER_COLUMNS, FOOTER_MOTTO_LINKS, FOOTER_SOCIALS, SECTION_NAV } from "./truLinks";

const HOME = "/tru-generator";

export default function TruShell({ active = "home", title, summary, crumbs = [], banner, photo, children }) {
  return (
    <div className="tru tru-editorial">
      <div className="generator-bar">
        <div className="container generator-bar__inner">
          <a className="generator-bar__brand" href={HOME}>
            <img src="/images/generator/logo.png" alt="TRU Generator" />
          </a>
          <nav aria-label="TRU Generator">
            <ul>
              {SECTION_NAV.map((item) => (
                <li key={item.key}>
                  <a href={item.href} aria-current={item.key === active ? "page" : undefined}>
                    {item.key === "home" ? "Overview" : item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <main className="generator-main">
        <PageIntro
          label={active === "home" ? "Thompson Rivers University · Kamloops, B.C." : "TRU Generator"}
          title={title}
          note={!banner && !photo && "Entrepreneurship at TRU"}
          aside={photo ? <SitePhoto scene={photo} /> : banner && (
            <figure className="generator-intro__photo">
              <img src={banner} alt="" />
            </figure>
          )}
        >
          {summary}
        </PageIntro>

        <div className="container generator-content">
          {crumbs.length > 1 && (
            <nav className="generator-crumbs" aria-label="Breadcrumb">
              <ol>
                {crumbs.map(({ label, href }) => (
                  <li key={label}>
                    {href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {active === "home" && (
            <div className="generator-start">
              <div>
                <h2>Make your passion your paycheck.</h2>
                <p>Start your entrepreneurial journey at the Generator.</p>
              </div>
              <a href="/tru-generator/contact" className="generator-button">Join TRU Generator <span aria-hidden="true">↗</span></a>
            </div>
          )}

          <div className="contentArea">{children}</div>
        </div>
      </main>

      <footer className="generator-footer">
        <div className="container generator-footer__columns">
          <div>
            <h2>Find your TRU.</h2>
            <ul>{FOOTER_MOTTO_LINKS.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          </div>
          {FOOTER_COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>{links.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="container generator-footer__legal">
          <a href="https://www.tru.ca/"><img src="/images/generator/tru-logo.png" alt="Thompson Rivers University" /></a>
          <a href="https://www.tru.ca/contact.html">Contact TRU</a>
          <ul aria-label="TRU social media">
            {FOOTER_SOCIALS.map(({ href, label, icon }) => (
              <li key={href}>
                <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer"><TruIcon name={icon} /></a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}
