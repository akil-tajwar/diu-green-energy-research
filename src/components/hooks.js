import { useEffect, useRef, useState } from "react";

// true while the element is on screen (used to pause off-screen 3D canvases)
export function useOnScreen(margin = "100px") {
  const ref = useRef(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on];
}

export function useIsMobile() {
  const [m, setM] = useState(() => typeof window !== "undefined" && (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches));
  useEffect(() => {
    const f = () => setM(window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return m;
}

// shared, smoothed pointer position in -1..1 (for 3D parallax)
export const pointer = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
}
