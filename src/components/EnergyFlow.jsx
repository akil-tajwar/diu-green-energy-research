import React, { Suspense, lazy } from "react";
import { useOnScreen } from "./hooks";
import Reveal from "./Reveal";

const FlowScene = lazy(() => import("../three/FlowScene"));

export default function EnergyFlow() {
  const [ref, on] = useOnScreen("120px");
  return (
    <section id="flow" ref={ref} className="relative bg-forest text-white on-dark overflow-hidden border-t border-mint/10">
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(60% 90% at 50% 100%, rgb(var(--c-brand) / .35), transparent 70%)" }} />
      <div className="wrap relative pt-12">
        <Reveal className="text-center">
          <p className="eyebrow">Sunlight to the street</p>
          <h2 className="display font-bold text-[clamp(1.5rem,3vw,2.1rem)] mt-2">Clean energy, from source to use</h2>
        </Reveal>
      </div>
      <div className="relative h-[330px] sm:h-[390px]" aria-label="Animation: sunlight flows to a solar panel, homes and electric vehicles" role="img">
        <Suspense fallback={null}><div className="scene-fade absolute inset-0"><FlowScene visible={on} /></div></Suspense>
      </div>
    </section>
  );
}
