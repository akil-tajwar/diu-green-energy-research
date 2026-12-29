import React from "react";
import { FiUser, FiExternalLink } from "react-icons/fi";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import PersonCard from "./PersonCard";
import { LEADERSHIP, RESEARCHERS, ADVISORS } from "../data/content";
import CardActions from "./CardActions";

function Group({ title, people }) {
  return (
    <>
      <h3 className="display font-bold text-2xl text-fg mt-14 mb-6">{title}</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {people.map((p, i) => <Reveal key={p.name} delay={i * 80}><PersonCard {...p} actions /></Reveal>)}
      </div>
    </>
  );
}

export default function Leadership() {
  return (
    <section id="leadership" className="section bg-white border-y border-line">
      <div className="wrap">
        <SectionHead eyebrow="Leadership" title="Leadership and advisors" />
        <div className="mt-12 grid md:grid-cols-2 gap-6 items-stretch">
          {LEADERSHIP.map((p, i) => (
            <Reveal key={p.role} delay={i * 100}>
              <article className="card card-hover h-full p-7 flex flex-col text-center items-center">
                <Photo
                  srcs={[p.photo]}
                  alt={p.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white ring-2 ring-leaf shadow-lg"
                  fallback={<span className="grid place-items-center w-32 h-32 rounded-full bg-mist/60 text-brand/60 ring-2 ring-line"><FiUser size={44} /></span>}
                />
                <p className="mt-5 text-[.75rem] font-bold uppercase tracking-[.14em] text-flame">{p.role}</p>
                <h3 className="display font-bold text-[1.4rem] text-fg mt-1">{p.name}</h3>
                <p className="mt-1 text-muted">{p.title}</p>
                <CardActions profile={p.link.href} profileLabel={p.link.label} cv={p.cv} />
              </article>
            </Reveal>
          ))}
        </div>
        <Group title="Advisors" people={ADVISORS} />
        <Group title="Researchers" people={RESEARCHERS} />
      </div>
    </section>
  );
}
