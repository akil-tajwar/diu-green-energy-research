import React, { useState } from "react";

// Tries each src in turn; shows `fallback` if none of them load.
export default function Photo({ srcs, alt, className, fallback }) {
  const [i, setI] = useState(0);
  if (i >= srcs.length) return fallback;
  return <img src={srcs[i]} alt={alt} className={className} loading="lazy" onError={() => setI(i + 1)} />;
}
