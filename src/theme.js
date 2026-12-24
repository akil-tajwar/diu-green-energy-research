// Reads the palette from the CSS variables at the top of src/index.css so the
// Three.js scenes always match the HTML. Never hard-code colours in 3D files.
const DEFAULTS = {
  ink: [7, 31, 23], forest: [11, 46, 33], brand: [11, 107, 67], leaf: [30, 163, 74],
  mint: [142, 227, 168], mist: [207, 227, 215], paper: [245, 248, 245], line: [219, 230, 222],
  text: [16, 36, 27], muted: [70, 90, 80], sun: [255, 213, 74], sky: [29, 95, 138], flame: [227, 30, 36],
};
const read = (n) => {
  try {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(`--c-${n}`).trim();
    const a = raw.split(/[\s,]+/).map(Number);
    if (a.length === 3 && a.every(Number.isFinite)) return a;
  } catch { /* ignore */ }
  return DEFAULTS[n];
};
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

let T;
export function getTheme() {
  if (T) return T;
  const rgb = {};
  Object.keys(DEFAULTS).forEach((k) => { rgb[k] = read(k); });
  const derived = {
    deep: mix(rgb.ink, [0, 0, 0], 0.35),            // darkest green
    moss: mix(rgb.forest, rgb.brand, 0.55),          // mid hills
    ridge: mix(rgb.brand, rgb.leaf, 0.5),            // light hills
    glow: mix(rgb.sun, rgb.mint, 0.35),              // warm sun glow
    panel: mix(rgb.sky, rgb.ink, 0.35),              // solar cell
  };
  const all = { ...rgb, ...derived };
  T = { rgb: all };
  Object.keys(all).forEach((k) => { T[k] = hex(all[k]); });
  T.rgba = (n, a = 1) => `rgba(${all[n].map(Math.round).join(",")},${a})`;
  return T;
}

// Keeps the browser chrome colour in sync with the theme.
export function initTheme() {
  const T2 = getTheme();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", T2.ink);
}
