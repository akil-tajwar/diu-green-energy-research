import React from "react";
import { FiMapPin, FiZap } from "react-icons/fi";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { PROJECTS } from "../data/content";

export default function Projects() {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <SectionHead eyebrow="Solar in Bangladesh" title="Solar power projects (2–4 MW)" />
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 100}>
              <article className="card card-hover h-full overflow-hidden flex flex-col">
                <img src={p.image} alt={p.title} loading="lazy" className="w-full aspect-[16/10] object-cover" />
                <div className="p-7 flex flex-col gap-2 flex-1">
                  <span className={`self-start text-[.72rem] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${p.status === "Running" ? "bg-mist/70 text-brand" : "bg-sun/25 text-fg"}`}>{p.status}</span>
                  <h3 className="display font-bold text-[1.35rem] text-fg mt-2">{p.title}</h3>
                  <p className="flex items-center gap-2 text-muted"><FiMapPin /> {p.place}</p>
                  <p className="flex items-center gap-2 text-muted"><FiZap /> {p.capacity}</p>
                  {p.note && <p className="text-muted">{p.note}</p>}
                  <p className="text-muted">{p.owner}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
