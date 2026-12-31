import { useEffect, useId, useRef, useState, type ReactNode } from "react";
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
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const header = headerRef.current;
      if (header && event.target instanceof Node && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 981px)");
    const onChange = () => {
      if (media.matches) setMenuOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header
        className="site-header"
        ref={headerRef}
        onBlur={(event) => {
          if (!menuOpen) return;
          const next = event.relatedTarget;
          if (next instanceof Node && headerRef.current?.contains(next)) return;
          setMenuOpen(false);
        }}
      >
        <div className="wrap header-row">
          <Link className="brand" href="/">
            <span className="brand-mark">
              <Wordmark />
            </span>
            <span className="brand-sub">Open source hearing aid</span>
          </Link>
          <button
            ref={toggleRef}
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
                  onClick={() => {
                    if (active) setMenuOpen(false);
                  }}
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
      <main id="main" ref={mainRef} tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <div className="footer-wordmark">
                <Wordmark />
              </div>
              <p className="footer-licence">AGPL-3.0-or-later</p>
            </div>
            <nav className="footer-nav" aria-label="Footer">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
              <a href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
                App demo
              </a>
            </nav>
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
            </a>.
          </p>
        </div>
      </footer>
    </>
  );
}
