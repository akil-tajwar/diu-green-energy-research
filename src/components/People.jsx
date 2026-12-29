import React from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import PersonCard from "./PersonCard";
import { SUPERVISORS, STUDENTS } from "../data/content";

function RecruitmentConsole() {
  return (
    <div className="rt-anim relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#07130f] text-emerald-50 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.55)]">
      {/* 1. Animated technical grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #34d399 1px, transparent 1px), linear-gradient(to bottom, #34d399 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          animation: "rt-grid-drift 6s linear infinite",
        }}
      />

      {/* 2. Conic radar sweep */}
      <div
        className="pointer-events-none absolute -inset-[180%] opacity-[0.13]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, #34d399 55deg, transparent 110deg)",
          animation: "rt-spin 14s linear infinite",
        }}
      />

      {/* 3. Vertical scanline */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-20"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(52,211,153,0.22), transparent)",
          animation: "rt-scan 5.5s ease-in-out infinite",
        }}
      />

      {/* 4. Floating particles */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 22 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-emerald-300"
            style={{
              left: `${(i * 41) % 100}%`,
              top: `${(i * 67) % 100}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              animation: `rt-particle ${5 + (i % 6)}s ease-in-out infinite`,
              animationDelay: `${(i % 9) * 0.35}s`,
            }}
          />
        ))}
      </div>

      {/* 5. HUD corner brackets */}
      <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-emerald-400/60" />
      <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-emerald-400/60" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-emerald-400/60" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-emerald-400/60" />

      {/* 6. Bottom shimmer border */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] overflow-hidden">
        <div
          className="h-full w-1/2 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"
          style={{ animation: "rt-shimmer 2.6s linear infinite" }}
        />
      </div>

      <div className="relative grid items-center gap-8 px-6 py-9 sm:px-10 sm:py-11 md:grid-cols-[auto_1fr_auto]">
        {/* ---- Left: glowing grid/node network ---- */}
        <div className="relative mx-auto h-44 w-44 shrink-0 md:mx-0">
          {/* Rotating dashed outer ring */}
          <svg
            viewBox="0 0 160 160"
            className="absolute inset-0 h-full w-full text-emerald-400/35"
            fill="none"
            style={{ animation: "rt-spin 22s linear infinite" }}
          >
            <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
          </svg>

          {/* Reverse rotating inner arcs */}
          <svg
            viewBox="0 0 160 160"
            className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] text-emerald-300/55"
            fill="none"
            style={{ animation: "rt-spin-rev 13s linear infinite" }}
          >
            <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="1.8" strokeDasharray="26 110" strokeLinecap="round" />
            <circle cx="80" cy="80" r="74" stroke="currentColor" strokeWidth="1.8" strokeDasharray="14 150" strokeDashoffset="-70" strokeLinecap="round" />
          </svg>

          {/* Pulsing radar rings */}
          <span
            className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/25"
            style={{ animation: "rt-pulse-ring 2.8s cubic-bezier(0,0,.2,1) infinite" }}
          />
          <span
            className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/25"
            style={{ animation: "rt-pulse-ring 2.8s cubic-bezier(0,0,.2,1) infinite", animationDelay: "0.9s" }}
          />

          {/* Node network */}
          <svg viewBox="0 0 160 160" className="relative h-full w-full" fill="none">
            <g stroke="#34d399" strokeOpacity="0.45" strokeWidth="1.2">
              <line x1="80" y1="80" x2="34" y2="46" />
              <line x1="80" y1="80" x2="126" y2="46" />
              <line x1="80" y1="80" x2="40" y2="118" />
              <line x1="80" y1="80" x2="122" y2="116" />
              <line x1="34" y1="46" x2="126" y2="46" strokeOpacity="0.2" />
              <line x1="40" y1="118" x2="122" y2="116" strokeOpacity="0.2" />
            </g>

            {/* Traveling data pulses */}
            <g stroke="#6ee7b7" strokeWidth="2.2" strokeLinecap="round">
              <line x1="80" y1="80" x2="34" y2="46" strokeDasharray="6 120" style={{ animation: "rt-dash 2.2s linear infinite" }} />
              <line x1="80" y1="80" x2="126" y2="46" strokeDasharray="6 120" style={{ animation: "rt-dash 2.6s linear infinite", animationDelay: "0.4s" }} />
              <line x1="80" y1="80" x2="40" y2="118" strokeDasharray="6 120" style={{ animation: "rt-dash 2.4s linear infinite", animationDelay: "0.8s" }} />
              <line x1="80" y1="80" x2="122" y2="116" strokeDasharray="6 120" style={{ animation: "rt-dash 2.8s linear infinite", animationDelay: "1.1s" }} />
            </g>

            {/* Nodes */}
            <g fill="#6ee7b7">
              <circle cx="34" cy="46" r="3.5" style={{ animation: "rt-node 2.4s ease-in-out infinite" }} />
              <circle cx="126" cy="46" r="3.5" style={{ animation: "rt-node 2.4s ease-in-out infinite", animationDelay: "0.5s" }} />
              <circle cx="40" cy="118" r="3.5" style={{ animation: "rt-node 2.4s ease-in-out infinite", animationDelay: "1s" }} />
              <circle cx="122" cy="116" r="3.5" style={{ animation: "rt-node 2.4s ease-in-out infinite", animationDelay: "1.5s" }} />
            </g>

            {/* Center core */}
            <circle cx="80" cy="80" r="12" fill="#10b981" />
            <circle cx="80" cy="80" r="5" fill="#ecfdf5" />
          </svg>

          {/* Orbiting satellites */}
          <span className="absolute inset-0" style={{ animation: "rt-spin 7s linear infinite" }}>
            <span className="absolute left-1/2 top-1 -translate-x-1/2 h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_2px_rgba(110,231,183,0.75)]" />
          </span>
          <span className="absolute inset-2" style={{ animation: "rt-spin-rev 10s linear infinite" }}>
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_1px_rgba(103,232,249,0.7)]" />
          </span>
        </div>

        {/* ---- Middle: copy ---- */}
        <div className="min-w-0 text-center md:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
              Open positions
            </span>
          </div>

          <h4 className="display mb-2 text-xl font-bold text-white sm:text-2xl">
            Join our research team
          </h4>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-emerald-100/75 sm:text-base md:mx-0">
            We're recruiting motivated student researchers in energy systems,
            power grids, and cyber-physical systems. Help us model, simulate,
            and secure the next-generation grid.
          </p>

          {/* Telemetry chips */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            {["CPS modeling", "Synchrophasors", "Grid stability", "Machine learning"].map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/25 bg-emerald-400/[0.07] px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-emerald-200/90"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                  style={{ animation: "rt-blink 2s ease-in-out infinite" }}
                />
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* ---- Right: CTA ---- */}
        <a
          href="#contact"
          className="group relative mx-auto inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-full bg-emerald-400 px-6 py-3 text-sm font-bold text-[#04100b] transition-all duration-300 hover:scale-105 hover:bg-emerald-300 hover:shadow-[0_0_30px_-6px_rgba(52,211,153,0.9)] active:scale-95 md:mx-0"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/50 to-transparent group-hover:animate-[rt-shimmer_0.9s_ease-in-out]" />
          <span className="relative">Get in touch</span>
          <span className="relative transition-transform duration-300 group-hover:translate-x-1.5">→</span>
        </a>
      </div>
    </div>
  );
}

export default function People() {
  return (
    <section id="people" className="section">
      <div className="wrap">
        <SectionHead eyebrow="The team" title="Our team" />

        {/* Supervisors */}
        <div className="mt-12">
          <h3 className="display font-bold text-2xl text-fg mb-6">Supervisors</h3>
          {SUPERVISORS.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {SUPERVISORS.map((p, i) => (
                <Reveal key={p.name} delay={i * 80}>
                  <PersonCard {...p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="card p-6 text-center">To be announced.</p>
          )}
        </div>

        {/* Student Researchers — commented out */}
        {/*
        <div className="mt-12">
          <h3 className="display font-bold text-2xl text-fg mb-6">Student Researchers</h3>
          {STUDENTS.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
              {STUDENTS.map((p, i) => (
                <Reveal key={p.name} delay={i * 80}>
                  <PersonCard {...p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="card p-6 text-center">
              Currently looking for student researchers. Please contact us if you're interested.
            </p>
          )}
        </div>
        */}

        {/* Student Researchers — high-contrast telemetry console */}
        <div className="mt-12">
          <h3 className="display font-bold text-2xl text-fg mb-6">Student Researchers</h3>
          <RecruitmentConsole />
        </div>
      </div>
    </section>
  );
}