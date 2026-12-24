import React from "react";
import { FiExternalLink, FiFileText } from "react-icons/fi";

// A button is shown only when its link exists.
export default function CardActions({ profile, profileLabel = "View profile", cv }) {
  if (!profile && !cv) return null;
  const cls = "btn btn-brand !min-h-[42px] !px-5 text-sm";
  return (
    <div className="mt-auto pt-6 flex flex-wrap justify-center gap-3">
      {profile && <a href={profile} target="_blank" rel="noreferrer" className={cls}><FiExternalLink /> {profileLabel}</a>}
      {cv && <a href={cv} target="_blank" rel="noreferrer" className={cls}><FiFileText /> View CV</a>}
    </div>
  );
}