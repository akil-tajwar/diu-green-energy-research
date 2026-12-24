import React, { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import Reveal from "./Reveal";
import SectionHead from "./SectionHead";
import { IconView } from "../three/Icons";
import { RESEARCH } from "../data/content";

function Card({ item, i }) {
  const [hover, setHover] = useState(false);
  return (
    <Reveal delay={(i % 3) * 90}>
      <a
        href="#projects"
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="card card-hover group block overflow-hidden h-full"
      >
        {/* the 3D icon is drawn into this slot by the shared canvas */}
        <div className="relative bg-gradient-to-b from-mist/50 to-white">
          <IconView kind={item.key} hovered={hover} className="h-[190px] w-full" />
          <span className="absolute top-4 right-4 grid place-items-center w-9 h-9 rounded-full bg-white border border-line text-brand opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition">
            <FiArrowUpRight />
          </span>
        </div>
        <div className="p-6 pt-4">
          <h3 className="display font-bold text-[1.3rem] text-fg">{item.title}</h3>
          <p className="mt-2 text-muted leading-relaxed">{item.text}</p>
        </div>
      </a>
    </Reveal>
  );
}

export default function Research() {
  return (
    <section id="research" className="section bg-white border-y border-line">
      <div className="wrap">
        <SectionHead
          eyebrow="What we study"
          title="Research areas"
          text="Six focus areas that connect laboratory work with the energy needs of Bangladesh."
        />
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {RESEARCH.map((r, i) => (
            <Card key={r.key} item={r} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}