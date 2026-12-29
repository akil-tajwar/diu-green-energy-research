import React, { Suspense, lazy } from "react";
import { FiArrowRight, FiChevronDown } from "react-icons/fi";
import { HERO } from "../data/content";
import { useOnScreen } from "./hooks";

const HeroScene = lazy(() => import("../three/HeroScene"));
const TAGS = ["Solar", "Wind", "Hydro", "Bioenergy", "Storage", "Smart grids", "Green Hydrogen"];

export default function Hero() {
  const [ref, on] = useOnScreen("0px");
  return (
    <section id="top" ref={ref} className="relative isolate overflow-hidden bg-forest text-white on-dark min-h-[calc(100svh-81px)] flex items-center">
      {/* 3D landscape: turbines, solar field, sun, drifting energy */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-ink to-forest" />
        <Suspense fallback={null}>
          <div className="scene-fade absolute inset-0" aria-hidden="true"><HeroScene visible={on} /></div>
        </Suspense>
      </div>
      <div className="absolute inset-0 -z-[5] pointer-events-none bg-gradient-to-r from-ink/90 via-ink/50 to-transparent lg:via-ink/35" />
      <div className="absolute inset-x-0 bottom-0 h-40 -z-[5] pointer-events-none bg-gradient-to-t from-ink/70 to-transparent" />

      <div className="wrap relative py-24">
        <div className="max-w-[640px]">
          <p className="eyebrow rise" style={{ animationDelay: ".1s" }}>{HERO.eyebrow}</p>
          <h1 className="display font-bold leading-[1.02] mt-4 text-[clamp(2.6rem,6.4vw,4.9rem)] rise" style={{ animationDelay: ".2s" }}>
            Powering a <span className="gradient-text">Cleaner Bangladesh</span>
          </h1>
          <p className="mt-6 text-[1.2rem] leading-relaxed text-mist max-w-[34rem] rise" style={{ animationDelay: ".35s" }}>{HERO.text}</p>
          <div className="mt-9 flex flex-wrap gap-3 rise" style={{ animationDelay: ".5s" }}>
            <a className="btn btn-mint" href={HERO.primary.href}>{HERO.primary.label} <FiArrowRight /></a>
            <a className="btn btn-outline" href={HERO.secondary.href}>{HERO.secondary.label}</a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2 rise" style={{ animationDelay: ".65s" }} aria-label="Research focus">
            {TAGS.map((t) => <li key={t} className="text-[.78rem] font-semibold tracking-wide px-3 py-1.5 rounded-full border border-mint/30 text-mist bg-ink/40 backdrop-blur-sm">{t}</li>)}
          </ul>
        </div>
      </div>

      <a href="#flow" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-mint/80 hover:text-mint hidden md:grid place-items-center gap-1 text-xs tracking-widest uppercase" aria-label="Scroll down">
        Scroll <FiChevronDown className="bob" size={20} />
      </a>
    </section>
  );
}
