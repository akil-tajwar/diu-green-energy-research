import React from "react";
import ContactForm from "./ContactForm";
import Reveal from "./Reveal";
import { GlobeView } from "../three/Globe";
import { COLLAB } from "../data/content";

export default function Collaborate() {
  return (
    <section id="collaborate" className="relative bg-ink text-white on-dark overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(55% 70% at 78% 50%, rgb(var(--c-brand) / .35), transparent 70%)" }} />
      <div id="contact" className="wrap relative grid lg:grid-cols-2 gap-8 items-center py-20 sm:py-24">
        <Reveal>
          <p className="eyebrow">Get involved</p>
          <h2 className="display font-bold text-[clamp(2rem,4vw,3rem)] leading-tight mt-3">{COLLAB.title}</h2>
          <p className="mt-5 text-[1.15rem] text-mist leading-relaxed max-w-lg">{COLLAB.text}</p>
          <div className="mt-9"><ContactForm /></div>
        </Reveal>
        {/* 3D network globe is drawn into this slot */}
        <div aria-hidden="true"><GlobeView className="h-[340px] sm:h-[440px] w-full" /></div>
      </div>
    </section>
  );
}
