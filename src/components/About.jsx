import React from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { ABOUT } from "../data/content";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="wrap grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
        <div>
          <SectionHead eyebrow="About the centre" title={ABOUT.title} text={ABOUT.text} />
        </div>
        <div className="space-y-4">
          {ABOUT.pillars.map((p, i) => (
            <Reveal key={p.title} delay={i * 100}>
              <div className="card card-hover p-6 flex gap-5 items-start">
                <span className="display font-bold text-[2rem] leading-none text-leaf/70 tabular-nums">0{i + 1}</span>
                <div>
                  <h3 className="display font-bold text-xl text-fg">{p.title}</h3>
                  <p className="mt-1.5 text-muted leading-relaxed">{p.text}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
