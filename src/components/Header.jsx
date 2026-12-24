import React, { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import diuLogo from "../assets/diu-logo.png";
import gercLogo from "../assets/gerc-logo.png";
import { NAV } from "../data/content";

const HEADER_OFFSET = 96;

const SECTION_IDS = [
  "about",
  "leadership",
  "people",
  "research",
  "projects",
  "publications",
  "partners",
  "gallery",
  "media",
  "collaborate",
  "contact",
];

const NAV_ITEMS = [{ label: "Home", href: "#top" }, ...NAV];

const normalizeHref = (href) => {
  if (!href || href === "/" || href === "#") return "#top";
  return href.startsWith("#") ? href : `#${href}`;
};

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("#top");

  const lockRef = useRef({ target: null, until: 0 });

  useEffect(() => {
    const computeActive = () => {
      setScrolled(window.scrollY > 8);

      // Keep the clicked tab highlighted while smooth-scrolling to it
      if (lockRef.current.target && Date.now() < lockRef.current.until) {
        return;
      }
      lockRef.current.target = null;

      if (window.scrollY < 120) {
        setActive("#top");
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        for (let i = SECTION_IDS.length - 1; i >= 0; i -= 1) {
          const el = document.getElementById(SECTION_IDS[i]);
          if (el) {
            setActive(`#${SECTION_IDS[i]}`);
            return;
          }
        }
      }

      const triggerY = HEADER_OFFSET + 48;
      let currentId = "";

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= triggerY) {
          currentId = id;
        } else {
          break;
        }
      }

      setActive(currentId ? `#${currentId === "collaborate" ? "contact" : currentId}` : "#top");
    };

    const releaseLock = () => {
      lockRef.current.target = null;
      computeActive();
    };

    const onHashChange = () => {
      const normalized = normalizeHref(window.location.hash);
      lockRef.current = { target: normalized, until: Date.now() + 900 };
      setActive(normalized);
    };

    computeActive();
    window.addEventListener("scroll", computeActive, { passive: true });
    window.addEventListener("scrollend", releaseLock, { passive: true });
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("scroll", computeActive);
      window.removeEventListener("scrollend", releaseLock);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const handleNavClick = (e, href) => {
    const targetHref = normalizeHref(href);
    setOpen(false);
    setActive(targetHref);
    lockRef.current = { target: targetHref, until: Date.now() + 1000 };

    if (targetHref === "#top") {
      e.preventDefault();
      window.history.replaceState(null, "", "#top");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const id = targetHref.slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      window.history.replaceState(null, "", targetHref);
      const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET + 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b-[3px] border-brand transition-shadow ${
        scrolled ? "shadow-[0_10px_30px_-18px_rgb(var(--c-ink)/.5)]" : ""
      }`}
    >
      <div className="wrap flex items-center justify-between gap-4 h-[78px]">
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, "#top")}
          className="flex items-center gap-3 sm:gap-4 min-w-0"
          aria-label="Green Energy Research Centre — home"
        >
          <img src={diuLogo} alt="Dhaka International University" className="h-7 sm:h-11 w-auto" />
          <span className="w-px h-8 sm:h-9 bg-line" />
          <img src={gercLogo} alt="" className="h-10 sm:h-12 w-auto" />
          <span className="leading-tight hidden md:block xl:hidden 2xl:block shrink-0 whitespace-nowrap">
            <span className="block display font-bold text-brand text-[1.05rem]">Green Energy</span>
            <span className="block text-[.78rem] font-semibold tracking-wide text-muted uppercase">
              Research Centre
            </span>
          </span>
        </a>

        <nav className="hidden xl:flex items-center gap-1" aria-label="Main">
          {NAV_ITEMS.map((n) => {
            const isActive = active === n.href;
            return (
              <a
                key={n.label}
                href={n.href}
                aria-current={isActive ? "page" : undefined}
                onClick={(e) => handleNavClick(e, n.href)}
                className={`relative px-2.5 2xl:px-3.5 py-2 rounded-full text-[.92rem] font-medium transition-colors ${
                  isActive
                    ? "text-brand bg-mist/50"
                    : "text-fg/80 hover:text-brand hover:bg-mist/40"
                }`}
              >
                {n.label}
              </a>
            );
          })}
        </nav>

        <button
          className="xl:hidden grid place-items-center w-11 h-11 rounded-full border border-line text-fg"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
          aria-expanded={open}
        >
          {open ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="xl:hidden bg-white border-t border-line" aria-label="Mobile">
          <div className="wrap py-3 flex flex-col">
            {NAV_ITEMS.map((n) => {
              const isActive = active === n.href;
              return (
                <a
                  key={n.label}
                  href={n.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(e, n.href)}
                  className={`py-3 px-2 border-b border-line/70 last:border-0 font-medium ${
                    isActive ? "text-brand bg-mist/30" : "text-fg/90"
                  }`}
                >
                  {n.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}