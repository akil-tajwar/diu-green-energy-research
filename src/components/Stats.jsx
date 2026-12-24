import React, { useEffect, useRef, useState } from "react";
import { STATS } from "../data/content";

function Counter({ value, suffix }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let raf;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1500;
      const tick = (now) => { const p = Math.min(1, (now - t0) / dur); setN(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

export default function Stats() {
  return (
    <section aria-label="Centre at a glance" className="relative z-10 -mt-10">
      <div className="wrap">
        <div className="card grid grid-cols-2 lg:grid-cols-4 shadow-[0_30px_60px_-30px_rgb(var(--c-ink)/.45)] overflow-hidden">
          {STATS.map((s, i) => (
            <div key={s.label} className={`px-6 py-8 text-center ${i % 2 === 1 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i > 0 ? "lg:border-l" : ""} border-line`}>
              <p className="display font-bold text-brand text-[clamp(2.2rem,4.5vw,3.2rem)] leading-none tabular-nums"><Counter value={s.value} suffix={s.suffix} /></p>
              <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-muted">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
