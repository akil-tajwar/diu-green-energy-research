import React from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { PUBLICATIONS } from "../data/content";

export default function Publications() {
  return (
    <section id="publications" className="section bg-white border-y border-line">
      <div className="wrap">
        <SectionHead eyebrow="Research output" title="Recent journals" />
        <ol className="mt-12 grid lg:grid-cols-2 gap-6">
          {PUBLICATIONS.map((p) => (
            <li key={p.title}>
              <Reveal className="h-full">
                <article className="card card-hover h-full p-6">
                  <p className="text-sm text-muted">{p.authors ? `${p.authors} (${p.year})` : p.year}</p>
                  <h3 className="display font-bold text-lg text-fg mt-2">{p.title}</h3>
                  <p className="mt-2 text-muted italic">{p.journal}</p>
                  <p className="mt-4 text-[.75rem] font-bold uppercase tracking-wider text-brand">{p.quartile} · Impact factor {p.impact}</p>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
