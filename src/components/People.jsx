import React from "react";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import PersonCard from "./PersonCard";
import { SUPERVISORS, STUDENTS } from "../data/content";

export default function People() {
  return (
    <section id="people" className="section">
      <div className="wrap">
        <SectionHead eyebrow="The team" title="Our team" />
        {[["Supervisors", SUPERVISORS], ["Student Researchers", STUDENTS]].map(([title, list]) => (
          <div key={title} className="mt-12">
            <h3 className="display font-bold text-2xl text-fg mb-6">{title}</h3>
            {list.length ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                {list.map((p, i) => <Reveal key={p.name} delay={i * 80}><PersonCard {...p} /></Reveal>)}
              </div>
            ) : (
              <p className="card p-6 text-center">Currenty looking for student researchers. Please contact us if you're interested.</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
