import React from "react";
import { FiUser } from "react-icons/fi";
import Photo from "./Photo";
import CardActions from "./CardActions";

export default function PersonCard({ name, role, photo, href, cv, actions = false }) {
  const Tag = href && !actions ? "a" : "div";
  return (
    <Tag {...(Tag === "a" ? { href, target: "_blank", rel: "noreferrer" } : {})} className="card card-hover flex flex-col items-center p-6 text-center h-full">
      <Photo
        srcs={photo ? [photo] : []}
        alt={name}
        className="mx-auto w-28 h-28 rounded-full object-cover ring-2 ring-leaf"
        fallback={<span className="mx-auto grid place-items-center w-28 h-28 rounded-full bg-gradient-to-br from-mist to-white text-brand/50 ring-2 ring-line"><FiUser size={38} /></span>}
      />
      <h3 className="display font-bold text-lg text-fg mt-4">{name}</h3>
      <p className="text-sm text-muted mt-0.5">{role}</p>
      {actions && <CardActions profile={href} cv={cv} />}
    </Tag>
  );
}
