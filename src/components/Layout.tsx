import { useEffect, useId, useState, type ReactNode } from "react";
import { APP_DEMO_URL, GITHUB } from "../config";
import { Link, useRouter } from "../router";
import { Wordmark } from "./Wordmark";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/hardware", label: "Hardware" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/clinics", label: "Clinics" },
] as const;

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="wrap header-row">
          <Link className="brand" href="/">
            <span className="brand-mark">
              <Wordmark />
            </span>
            <span className="brand-sub">Open source hearing aid</span>
          </Link>
          <button
            className="nav-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <nav
            id={menuId}
            className={menuOpen ? "nav is-open" : "nav"}
            aria-label="Primary"
          >
            {NAV.map((item) => {
              const active = path === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "nav-link is-active" : "nav-link"}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              className="nav-link nav-demo"
              href={APP_DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              App demo
            </a>
            <a className="nav-cta" href={GITHUB}>
              GitHub
            </a>
          </nav>
        </div>
      </header>
      <div className="safety-strip">
        <div className="wrap">
          <p>
            <strong>Ear safety.</strong> Measure Maximum Power Output on an IEC 711 ear simulator
            before any in-ear use. Solisona is an open-hardware research project, not a certified
            medical device.
          </p>
        </div>
      </div>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-wordmark">
            <Wordmark />
          </div>
          <div className="pillars">
            <div className="pillar">
              <strong>Open source</strong>
              <span>AGPL-3.0-or-later</span>
            </div>
            <div className="pillar">
              <strong>Modular</strong>
              <span>Interchangeable sleds</span>
            </div>
            <div className="pillar">
              <strong>Repairable</strong>
              <span>Screwed shell and open BOM</span>
            </div>
            <div className="pillar">
              <strong>Ear safety</strong>
              <span>IEC 711 coupler verified before use</span>
            </div>
          </div>
          <p className="footer-note">
            Solisona. Open-source, repairable personal audio hardware. Source at{" "}
            <a href={GITHUB}>github.com/slabvolt/solisona</a>. Companion app demo at{" "}
            <a href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
              app.solisona.com
            </a>
            .
          </p>
        </div>
      </footer>
    </>
  );
}
