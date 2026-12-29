import React from "react";
import SectionHead from "./SectionHead";
import { PARTNERS } from "../data/content";

export default function Partners() {
  return (
    <section id="partners" className="section">
      <div className="wrap">
        <SectionHead eyebrow="Collaboration" title="Collaboration and partners" />
        {PARTNERS.map((g) => (
          <div key={g.group} className="mt-12">
            <h3 className="display font-bold text-2xl text-fg mb-6">{g.group}</h3>
            {g.items.length ? (
              <ul className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-4">
                {g.items.map((p) => (
                  <li key={p.name}>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={p.name}
                      className="card card-hover p-4 grid place-items-center"
                    >
                      <img
                        src={p.logo}
                        alt={p.name}
                        loading="lazy"
                        className="h-28 w-full object-contain"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="card p-6 text-muted">To be announced.</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}