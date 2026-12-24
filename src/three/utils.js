import * as THREE from "three";
import { getTheme } from "../theme";

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- value noise + landscape height (shared by terrain and everything on it) ----
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SOLAR_PAD = { x0: 2, x1: 18, z0: -5, z1: 6, y: -2.2 };
export function terrainH(x, z) {
  const d = Math.max(0, -z - 6) / 70;
  let h = vnoise(x * 0.06 + 3, z * 0.06) * 7 + vnoise(x * 0.15, z * 0.15 + 9) * 2 + vnoise(x * 0.4, z * 0.4) * 0.35;
  h = h * (0.22 + d * 1.15) - 3.3 + d * 3.2;
  const p = SOLAR_PAD;
  const w = smooth(p.x0 - 3, p.x0 + 1, x) * (1 - smooth(p.x1 - 1, p.x1 + 3, x)) * smooth(p.z0 - 3, p.z0 + 1, z) * (1 - smooth(p.z1 - 1, p.z1 + 3, z));
  return h + (p.y - h) * w;
}

// ---- cached canvas textures ----
let _glow;
export function glowTexture() {
  if (_glow) return _glow;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.35, "rgba(255,255,255,0.35)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  _glow = new THREE.CanvasTexture(c);
  return _glow;
}

let _panel;
export function panelTexture() {
  if (_panel) return _panel;
  const T = getTheme();
  const c = document.createElement("canvas"); c.width = 256; c.height = 160;
  const g = c.getContext("2d");
  const grd = g.createLinearGradient(0, 0, 256, 160);
  grd.addColorStop(0, T.sky); grd.addColorStop(1, T.panel);
  g.fillStyle = grd; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = T.rgba("mist", 0.55); g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 160); g.stroke(); }
  for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(0, j * 32); g.lineTo(256, j * 32); g.stroke(); }
  const sheen = g.createLinearGradient(0, 0, 256, 160);
  sheen.addColorStop(0.35, "rgba(255,255,255,0)"); sheen.addColorStop(0.5, "rgba(255,255,255,0.28)"); sheen.addColorStop(0.65, "rgba(255,255,255,0)");
  g.fillStyle = sheen; g.fillRect(0, 0, 256, 160);
  _panel = new THREE.CanvasTexture(c);
  _panel.colorSpace = THREE.SRGBColorSpace;
  _panel.anisotropy = 4;
  return _panel;
}

// tapered wind-turbine blade
let _blade;
export function bladeGeometry() {
  if (_blade) return _blade;
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.lineTo(0.16, 0.15); s.quadraticCurveTo(0.12, 1.2, 0.04, 2.3);
  s.lineTo(-0.02, 2.3); s.quadraticCurveTo(-0.05, 1.0, -0.07, 0.12); s.closePath();
  _blade = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  return _blade;
}
