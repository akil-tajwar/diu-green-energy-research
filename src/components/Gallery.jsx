import React from "react";
import SectionHead from "./SectionHead";
import Photo from "./Photo";
import { GALLERY } from "../data/content";

export default function Gallery() {
  return (
    <section id="gallery" className="section bg-white border-y border-line">
      <div className="wrap">
        <SectionHead eyebrow="Moments" title="Gallery" />
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {GALLERY.map((name) => (
            <figure key={name} className="card overflow-hidden aspect-[4/3]">
              <Photo
                srcs={["jpg", "jpeg", "png", "webp"].map((ext) => `/gallery/${name}.${ext}`)}
                alt={name}
                className="w-full h-full object-cover"
                fallback={<span className="grid place-items-center w-full h-full bg-mist/40 text-muted text-sm">{name}</span>}
              />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
