"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import AdminSignInLink from "@/components/AdminSignInLink";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/programs", label: "Programs" },
  { href: "/tru-generator", label: "TRU Generator" },
  { href: "/tru-generator/events", label: "Events" },
  { href: "/partners", label: "Partners" },
  { href: "/news", label: "News" },
];

export default function Navbar({ cinematic = false }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const activeHref = LINKS.findLast(({ href }) => pathname === href || pathname?.startsWith(`${href}/`))?.href;

  return (
    <header className={`nav-wrap nav-wrap--editorial${cinematic ? " nav-wrap--cinematic" : ""}${open ? " open" : ""}`}>
      <nav className="nav" aria-label="Main navigation">
        <a className="nav__logo" href="/">
          <img
            src={cinematic ? "/images/ciba-mark.svg#reverse" : "/images/ciba-mark.svg"}
            alt="Central Interior Business Accelerator"
            className="nav__logo-img"
          />
        </a>

        <ul className="nav__links">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className={activeHref === href ? "is-active" : undefined} aria-current={activeHref === href ? "page" : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav__actions">
          <a className="btn btn--dark" href="/#contact">
            Contact us
          </a>
        </div>

        <button
          className="nav__toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="main-navigation-mobile"
          onClick={() => setOpen((value) => !value)}
        >
          <span></span>
          <span></span>
        </button>
      </nav>

      <div className="nav-mobile" id="main-navigation-mobile">
        {LINKS.map(({ href, label }) => (
          <a key={href} href={href} aria-current={activeHref === href ? "page" : undefined} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a href="/#contact" onClick={() => setOpen(false)}>Contact us</a>
        <AdminSignInLink onClick={() => setOpen(false)} />
      </div>
    </header>
  );
}
