import React from "react";
import { FiExternalLink } from "react-icons/fi";
import SectionHead from "./SectionHead";
import { MEDIA } from "../data/content";

export default function Media() {
  return (
    <section id="media" className="section">
      <div className="wrap">
        <SectionHead eyebrow="In the media" title="Media" />
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {MEDIA.map((m) => (
            <a key={m.href} href={m.href} target="_blank" rel="noreferrer" className="card card-hover block p-7">
              <p className="text-[.75rem] font-bold uppercase tracking-wider text-brand">{m.source}</p>
              <h3 className="display font-bold text-xl text-fg mt-3 flex items-center gap-2">{m.title} <FiExternalLink /></h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
