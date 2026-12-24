import React from "react";
import Reveal from "./Reveal";

export default function SectionHead({ eyebrow, title, text, dark = false, center = false }) {
  return (
    <Reveal className={`${center ? "text-center mx-auto" : ""} max-w-2xl ${dark ? "on-dark" : ""}`}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className={`display font-bold text-[clamp(1.9rem,3.6vw,2.6rem)] leading-tight ${dark ? "text-white" : "text-fg"}`}>{title}</h2>
      {text && <p className={`mt-4 text-lg leading-relaxed ${dark ? "text-mist" : "text-muted"}`}>{text}</p>}
    </Reveal>
  );
}
