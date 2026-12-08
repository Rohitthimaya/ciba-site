"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_MODULES, ROLE_LABELS } from "@/lib/roles";
import { createClient } from "@/lib/supabase/client";
import WorkspaceIcon from "@/components/WorkspaceIcon";

const icons = {
  "/": "home",
  "/calendar": "calendar",
  "/generator-programs": "programs",
  "/announcements": "announcements",
  "/registrations": "registrations",
  "/email": "email",
  "/analytics": "analytics",
};

export default function AdminShell({ profile, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const role = profile?.role;
  const [open, setOpen] = useState(false);

  // close the phone menu after navigating
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = NAV_MODULES.filter((m) => m.roles.includes(role));
  const section = /^\/(events|plans)(\/|$)/.test(pathname) ? "/calendar" : pathname;
  const activeLink = links.find(({ href }) => section === href || (href !== "/" && section.startsWith(`${href}/`)));
  const name = profile?.full_name || profile?.email;

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="shell">
      <a className="workspace-skip" href="#workspace-main">Skip to content</a>
      <aside className={`sidebar${open ? " is-open" : ""}`} onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          event.currentTarget.querySelector(".sidebar__toggle")?.focus();
        }
      }}>
        <div className="sidebar__brand">
          <Link className="sidebar__identity" href="/">
            <svg className="workspace-mark" aria-hidden="true" viewBox="0 0 69 70">
              <path d="M1 69 44 1h18L18 69z" />
              <path d="m41 56 13-22 14 22z" />
            </svg>
            <span className="sidebar__brand-text"><strong>CIBA Admin</strong><span>TRU Generator</span></span>
          </Link>
          <button
            type="button"
            className="sidebar__toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="workspace-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        <nav className="sidebar__nav" id="workspace-nav" aria-label="Admin workspace">
          {links.map((l) => {
            const active = activeLink === l;
            return (
              <Link key={l.href} href={l.href} className={active ? "is-active" : undefined} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                <WorkspaceIcon name={icons[l.href]} />
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="sidebar__foot">
          <div className="sidebar__user">
            <span className="sidebar__avatar" aria-hidden="true">{name?.trim().slice(0, 1).toUpperCase()}</span>
            <span><strong>{name}</strong><small>{ROLE_LABELS[role] || role}</small></span>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={signOut}
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <p>Workspace <span aria-hidden="true">/</span> <strong>{activeLink?.label || (pathname.startsWith("/plans/") ? "Imported plan" : "Admin")}</strong></p>
          <a
            className="btn btn--ghost btn--sm"
            href={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}
            target="_blank"
            rel="noreferrer"
          >
            Public site <WorkspaceIcon name="external" />
          </a>
        </header>
        <main className="content" id="workspace-main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
