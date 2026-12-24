import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getTheme } from "../theme";
import { glowTexture, mulberry32 } from "./utils";
import { pointer, useIsMobile } from "../components/hooks";

const SUN_DIR = new THREE.Vector3(38, 46, 30).normalize();
const WATER_Y = -1.35;

function sceneTheme() {
  const T = getTheme();
  return {
    ...T,
    skyTop: "#123856",
    skyMid: "#2a6658",
    skyHor: "#96c9a4",
    sunGlow: "#ffe3a0",
    rockDark: "#24342c",
    rockMid: "#435948",
    rockLight: "#769478",
    grass: "#3b7a42",
    grassHi: "#7cc06f",
    grassDry: "#8ea856",
    riverDeep: "#094268",
    riverMid: "#1b7ca8",
    riverShallow: "#4cc8e8",
    riverFoam: "#e6fbff",
    panel: "#0c1e30",
    panelHi: "#2b6ca3",
    panelFrame: "#c8d8e2",
    steel: "#d6e4dc",
    concrete: "#8e9e96",
    window: "#ffe9a0",
    beacon: "#ff6a2a",
    wood: "#6b563c",
    far: "#7aa98a",
  };
}

/* ---------------- REALISTIC MONOCRYSTALLINE SOLAR TEXTURE ---------------- */
let _solarTex = null;
function solarPanelTexture() {
  if (_solarTex) return _solarTex;
  if (typeof document === "undefined") return null;

  const s = 512;
  const c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d");
  if (!ctx) return null;

  // Dark backsheet behind cells (creates the thin white/silver diamond grid gaps)
  ctx.fillStyle = "#d8e2e8";
  ctx.fillRect(0, 0, s, s);

  const cols = 6;
  const rows = 12;
  const padX = 10;
  const padY = 10;
  const cellW = (s - padX * 2) / cols;
  const cellH = (s - padY * 2) / rows;
  const gap = 2.5;

  // Draw each monocrystalline cell
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const x = padX + k * cellW + gap * 0.5;
      const y = padY + r * cellH + gap * 0.5;
      const w = cellW - gap;
      const h = cellH - gap;

      // Deep blue-black silicon cell base
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "#0a1422");
      grad.addColorStop(0.45, "#11243b");
      grad.addColorStop(1, "#08101c");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle silicon sheen / reflection band
      const sheen = ctx.createLinearGradient(x, y, x + w * 0.6, y + h);
      sheen.addColorStop(0, "rgba(70, 120, 175, 0.22)");
      sheen.addColorStop(0.5, "rgba(25, 55, 90, 0.06)");
      sheen.addColorStop(1, "rgba(0, 0, 0, 0.15)");
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, w, h);

      // Fine vertical busbars (3 per cell)
      ctx.strokeStyle = "rgba(175, 200, 220, 0.28)";
      ctx.lineWidth = 1;
      for (let b = 1; b <= 3; b++) {
        const bx = x + (w * b) / 4;
        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx, y + h);
        ctx.stroke();
      }

      // Faint horizontal finger lines
      ctx.strokeStyle = "rgba(160, 190, 215, 0.12)";
      ctx.lineWidth = 0.6;
      for (let f = 1; f < 6; f++) {
        const fy = y + (h * f) / 6;
        ctx.beginPath();
        ctx.moveTo(x, fy);
        ctx.lineTo(x + w, fy);
        ctx.stroke();
      }
    }
  }

  // Thin aluminum outer frame (not a thick TV bezel)
  ctx.strokeStyle = "#b8c7d1";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, s - 8, s - 8);

  const tex = new THREE.CanvasTexture(c);
  if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  _solarTex = tex;
  return tex;
}

/* ---------------- GRASS TEXTURE ---------------- */
let _grassTex = null;
function grassDetailTexture() {
  if (_grassTex) return _grassTex;
  if (typeof document === "undefined") return null;
  const s = 256, c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const img = ctx.createImageData(s, s);
  const rnd = mulberry32(77);
  for (let i = 0; i < s * s; i++) {
    const n = 0.78 + rnd() * 0.28;
    const v = Math.floor(255 * n);
    img.data[i * 4] = v * 0.88;
    img.data[i * 4 + 1] = v;
    img.data[i * 4 + 2] = v * 0.84;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  _grassTex = tex;
  return tex;
}

/* ---------------- TERRAIN & SINGLE RIVER ---------------- */
function riverCenterX(z) {
  return Math.sin(z * 0.06) * 7.2 + Math.sin(z * 0.13) * 2.0 - 14.0;
}

function riverHalfWidth(z) {
  return 4.4 + Math.sin(z * 0.08) * 0.55;
}

function terrainH(x, z) {
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  const dRiver = Math.abs(x - cx);

  const bankStart = hw - 1.0;
  const bankEnd = hw + 3.4;
  const t = THREE.MathUtils.clamp((dRiver - bankStart) / (bankEnd - bankStart), 0, 1);
  const bankProfile = t * t * (3 - 2 * t);

  const base = 2.9 + Math.sin(x * 0.05) * 0.9 + Math.cos(z * 0.045) * 1.1;
  const step = 1.8;
  const raw = base + Math.sin(z * 0.03) * 0.7;
  const terraced = Math.floor(raw / step) * step + Math.pow((raw % step) / step, 0.55) * step;

  const far = Math.hypot(x, z + 30);
  const farUndulation =
    Math.sin(x * 0.012) * 2.0 +
    Math.cos(z * 0.014) * 1.8 +
    Math.sin((x + z) * 0.008) * 1.4;
  const farBlend = THREE.MathUtils.smoothstep(far, 95, 260);

  const landH = terraced + farUndulation * farBlend;
  const riverBed = -4.2;
  return THREE.MathUtils.lerp(riverBed, landH, bankProfile);
}

/* ---------------- SKY ---------------- */
function Sky() {
  const T = sceneTheme();
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(T.skyTop) },
      mid: { value: new THREE.Color(T.skyMid) },
      hor: { value: new THREE.Color(T.skyHor) },
      glow: { value: new THREE.Color(T.sunGlow) },
      sun: { value: SUN_DIR.clone() },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 top,mid,hor,glow,sun;
      void main(){
        float h = clamp(vP.y, 0., 1.);
        vec3 c = mix(hor, mid, smoothstep(0.0, 0.22, h));
        c = mix(c, top, smoothstep(0.18, 0.88, h));
        float s = max(dot(normalize(vP), sun), 0.);
        c += glow * (pow(s, 12.) * 0.18 + pow(s, 65.) * 0.52);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }), [T]);
  return <mesh scale={600} material={mat} frustumCulled={false}><sphereGeometry args={[1, 32, 16]} /></mesh>;
}

/* ---------------- SUN ---------------- */
let _discTex = null;
function discTexture() {
  if (_discTex) return _discTex;
  if (typeof document === "undefined") return null;
  const s = 256, c = document.createElement("canvas");
  c.width = c.height = s;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0.0, "rgba(255,255,255,1)");
  g.addColorStop(0.2, "rgba(255,248,215,1)");
  g.addColorStop(0.5, "rgba(255,200,115,0.9)");
  g.addColorStop(0.8, "rgba(255,150,70,0.22)");
  g.addColorStop(1.0, "rgba(255,130,50,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  else if ("encoding" in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  tex.needsUpdate = true;
  _discTex = tex;
  return tex;
}

function Sun() {
  const T = sceneTheme();
  const halo = useRef(), disc = useRef();
  const tex = glowTexture(), dtex = discTexture();
  const pos = SUN_DIR.clone().multiplyScalar(320);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (halo.current) halo.current.scale.setScalar(26 + Math.sin(t * 0.7) * 2);
    if (disc.current) disc.current.scale.setScalar(1 + Math.sin(t * 1.9) * 0.02);
  });
  return (
    <group position={[pos.x, pos.y, pos.z]}>
      <sprite ref={halo} scale={[26, 26, 1]}>
        <spriteMaterial map={tex} color={T.sunGlow} transparent opacity={0.26}
          depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
      </sprite>
      {dtex && (
        <sprite ref={disc} scale={[7.5, 7.5, 1]}>
          <spriteMaterial map={dtex} color={"#fff3cc"} transparent
            depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
}

/* ---------------- DISTANT MOUNTAINS ---------------- */
function DistantMountains() {
  const T = sceneTheme();
  const geo = useMemo(() => {
    const ringRadius = 340;
    const segs = 160;
    const verts = [];
    const cols = [];
    const cBase = new THREE.Color(T.skyHor);
    const cPeak = new THREE.Color(T.far);
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x = Math.cos(a) * ringRadius;
      const z = Math.sin(a) * ringRadius - 30;
      const peak =
        28 +
        Math.sin(a * 3.0) * 11 +
        Math.sin(a * 7.0 + 1.2) * 7 +
        Math.cos(a * 13.0) * 4;
      verts.push(x, -20, z);
      cols.push(cBase.r, cBase.g, cBase.b);
      verts.push(x * 0.92, peak, z * 0.92 - 10);
      cols.push(cPeak.r, cPeak.g, cPeak.b);
    }
    const indices = [];
    for (let i = 0; i < segs; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [T]);
  return (
    <mesh geometry={geo} frustumCulled={false}>
      <meshBasicMaterial vertexColors fog />
    </mesh>
  );
}

/* ---------------- TERRAIN ---------------- */
function Terrain({ mobile }) {
  const T = sceneTheme();
  const geo = useMemo(() => {
    const sizeX = 900, sizeZ = 900;
    const seg = mobile ? [110, 110] : [220, 220];
    const g = new THREE.PlaneGeometry(sizeX, sizeZ, seg[0], seg[1]);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    const cGrass = new THREE.Color(T.grass);
    const cGrassHi = new THREE.Color(T.grassHi);
    const cGrassDry = new THREE.Color(T.grassDry);
    const cRock = new THREE.Color(T.rockMid);
    const cRockD = new THREE.Color(T.rockDark);
    const cFar = new THREE.Color(T.far);
    const tmp = new THREE.Color();
    const rnd = mulberry32(11);

    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i);
      const lz = p.getZ(i);
      const x = lx;
      const z = lz - 32;

      const y = terrainH(x, z);
      p.setY(i, y);

      const cx = riverCenterX(z);
      const hw = riverHalfWidth(z);
      const dRiver = Math.abs(x - cx);
      const farDist = Math.hypot(x, z + 30);
      const detailFade = 1 - THREE.MathUtils.smoothstep(farDist, 90, 260);

      const slope =
        Math.abs(terrainH(x + 1.2, z) - terrainH(x - 1.2, z)) +
        Math.abs(terrainH(x, z + 1.2) - terrainH(x, z - 1.2));

      if (dRiver < hw + 2.0 && detailFade > 0.05) {
        tmp.copy(cRock).lerp(cRockD, 0.35 + rnd() * 0.3);
      } else if (slope > 0.55 && detailFade > 0.05) {
        tmp.copy(cRock).lerp(cRockD, rnd() * 0.4);
      } else {
        tmp.copy(cGrass).lerp(cGrassHi, THREE.MathUtils.clamp((y - 1.5) / 5.5, 0, 1));
        if (rnd() < 0.15) tmp.lerp(cGrassDry, 0.28);
      }

      const farBlend = THREE.MathUtils.smoothstep(farDist, 130, 400);
      tmp.lerp(cFar, farBlend);

      const n = 0.92 + rnd() * 0.16;
      col[i * 3] = tmp.r * n;
      col[i * 3 + 1] = tmp.g * n;
      col[i * 3 + 2] = tmp.b * n;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [T, mobile]);
  const grassTex = useMemo(() => grassDetailTexture(), []);
  return (
    <mesh geometry={geo} position={[0, 0, -32]} frustumCulled={false} receiveShadow castShadow>
      <meshStandardMaterial
        vertexColors
        map={grassTex || undefined}
        flatShading={false}
        roughness={0.88}
        metalness={0.02}
      />
    </mesh>
  );
}

/* ---------------- SINGLE DEEP RIVER ---------------- */
function River() {
  const T = sceneTheme();
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(T.riverDeep) },
      uMid: { value: new THREE.Color(T.riverMid) },
      uShallow: { value: new THREE.Color(T.riverShallow) },
      uFoam: { value: new THREE.Color(T.riverFoam) },
      uSky: { value: new THREE.Color(T.skyHor) },
      uSunDir: { value: SUN_DIR.clone() },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vWorld;
      uniform float uTime;
      uniform vec3 uDeep, uMid, uShallow, uFoam, uSky, uSunDir;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i), b = hash(i + vec2(1,0)), c = hash(i + vec2(0,1)), d = hash(i + vec2(1,1));
        return mix(mix(a,b,f.x), mix(c,d,f.x), f.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for(int i=0;i<4;i++){ v += a * noise(p); p *= 2.05; a *= 0.5; }
        return v;
      }
      void main(){
        vec2 flow = vec2(0.0, uTime * 0.45);
        float n1 = fbm(vUv * vec2(10.0, 18.0) + flow);
        float n2 = fbm(vUv * vec2(22.0, 36.0) - flow * 1.5);
        float ripple = n1 * 0.65 + n2 * 0.35;

        float eps = 0.014;
        float rx = fbm(vUv * vec2(10.0,18.0) + vec2(eps,0) + flow) - n1;
        float ry = fbm(vUv * vec2(10.0,18.0) + vec2(0,eps) + flow) - n1;
        vec3 N = normalize(vec3(rx * 6.0, 1.0, ry * 6.0));

        vec3 V = normalize(cameraPosition - vWorld);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.3);

        float center = 1.0 - abs(vUv.x * 2.0 - 1.0);
        vec3 waterCol = mix(uShallow, uMid, smoothstep(0.04, 0.48, center));
        waterCol = mix(waterCol, uDeep, smoothstep(0.42, 0.92, center));

        vec3 H = normalize(uSunDir + V);
        float spec = pow(max(dot(N, H), 0.0), 90.0) * 2.4;
        float spec2 = pow(max(dot(N, H), 0.0), 16.0) * 0.48;

        float edgeDist = min(vUv.x, 1.0 - vUv.x);
        float foamBand = smoothstep(0.12, 0.015, edgeDist);
        float foamNoise = smoothstep(0.52, 0.78, fbm(vUv * vec2(28.0, 48.0) + flow * 2.8));
        float foam = clamp(foamBand * (0.8 + 0.5 * foamNoise) + foamNoise * 0.14, 0.0, 1.0);

        vec3 col = waterCol + uSky * fresnel * 0.55;
        col += vec3(1.0, 0.96, 0.85) * spec + vec3(0.82, 0.96, 1.0) * spec2;
        col = mix(col, uFoam, foam * 0.85);
        col *= 0.92 + 0.16 * ripple;

        float alpha = mix(0.96, 1.0, smoothstep(0.03, 0.25, edgeDist));
        alpha = max(alpha, foam * 0.99);
        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }`,
  }), [T]);

  const geo = useMemo(() => {
    const rows = 130, cols = 14;
    const verts = [], uvs = [], indices = [];

    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      const z = 44 - t * 170;
      const cx = riverCenterX(z);
      const hw = riverHalfWidth(z) + 0.9;

      for (let j = 0; j <= cols; j++) {
        const u = j / cols;
        const x = cx + (u - 0.5) * 2 * hw;
        const edgeTuck = Math.abs(u - 0.5) > 0.43 ? -0.75 : 0;
        const y = WATER_Y + Math.sin(z * 0.18 + u * 3.0) * 0.04 + edgeTuck;
        verts.push(x, y, z);
        uvs.push(u, t * 8.5);
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + 1;
        const c = a + (cols + 1);
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
  });

  return <mesh geometry={geo} material={mat} renderOrder={2} frustumCulled={false} />;
}

/* ---------------- ROCKS ---------------- */
function BankRocks({ count = 50, mobile }) {
  const T = sceneTheme();
  const ref = useRef();
  const total = mobile ? Math.floor(count * 0.55) : count;
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const rnd = mulberry32(55);
    let placed = 0, tries = 0;
    while (placed < total && tries < total * 10) {
      tries++;
      const z = 10 - rnd() * 105;
      const cx = riverCenterX(z);
      const hw = riverHalfWidth(z);
      const side = rnd() < 0.5 ? -1 : 1;
      const dist = hw + 1.1 + rnd() * 2.4;
      const x = cx + side * dist;
      const y = terrainH(x, z);
      if (y < WATER_Y + 0.3) continue;
      const s = 0.24 + rnd() * 0.5;
      d.position.set(x, y + s * 0.2, z);
      d.rotation.set(rnd() * 0.6, rnd() * Math.PI * 2, rnd() * 0.6);
      d.scale.set(s * (0.8 + rnd() * 0.7), s * (0.5 + rnd() * 0.5), s * (0.8 + rnd() * 0.7));
      d.updateMatrix();
      ref.current.setMatrixAt(placed++, d.matrix);
    }
    ref.current.count = placed;
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.castShadow = true;
    ref.current.receiveShadow = true;
  }, [total]);
  return (
    <instancedMesh ref={ref} args={[null, null, total]} frustumCulled={false} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={T.rockMid} roughness={0.9} metalness={0.04} flatShading />
    </instancedMesh>
  );
}

/* ---------------- VEGETATION ---------------- */
function Vegetation({ mobile }) {
  const T = sceneTheme();
  const bushRef = useRef();
  const reedRef = useRef();
  const bushCount = mobile ? 40 : 72;
  const reedCount = mobile ? 65 : 130;

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const r = mulberry32(101);
    let placed = 0, tries = 0;
    while (placed < bushCount && tries < bushCount * 16) {
      tries++;
      const x = (r() - 0.5) * 120;
      const z = 6 - r() * 100;
      const cx = riverCenterX(z);
      const hw = riverHalfWidth(z);
      if (Math.abs(x - cx) < hw + 3.5) continue;
      if (x > 6 && x < 48 && z > -40 && z < 16) continue;
      if (x > -30 && x < -4 && z > -36 && z < -4) continue;
      const y = terrainH(x, z);
      if (y < WATER_Y + 0.5) continue;
      const s = 0.4 + r() * 0.75;
      d.position.set(x, y + s * 0.32, z);
      d.rotation.set(0, r() * Math.PI * 2, 0);
      d.scale.set(s * 1.1, s * 0.8, s * 1.1);
      d.updateMatrix();
      bushRef.current.setMatrixAt(placed++, d.matrix);
    }
    bushRef.current.count = placed;
    bushRef.current.instanceMatrix.needsUpdate = true;
    bushRef.current.castShadow = true;
    bushRef.current.receiveShadow = true;
  }, [bushCount]);

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const r = mulberry32(202);
    let placed = 0, tries = 0;
    while (placed < reedCount && tries < reedCount * 16) {
      tries++;
      const z = 10 - r() * 105;
      const cx = riverCenterX(z);
      const hw = riverHalfWidth(z);
      const side = r() < 0.5 ? -1 : 1;
      const dist = hw + 0.4 + r() * 1.3;
      const x = cx + side * dist;
      const y = terrainH(x, z);
      if (y < WATER_Y - 0.2) continue;
      const s = 0.5 + r() * 0.8;
      d.position.set(x, Math.max(y, WATER_Y - 0.1) + s * 0.5, z);
      d.rotation.set(0, r() * Math.PI * 2, (r() - 0.5) * 0.25);
      d.scale.set(0.11, s, 0.11);
      d.updateMatrix();
      reedRef.current.setMatrixAt(placed++, d.matrix);
    }
    reedRef.current.count = placed;
    reedRef.current.instanceMatrix.needsUpdate = true;
    reedRef.current.castShadow = true;
  }, [reedCount]);

  return (
    <group>
      <instancedMesh ref={bushRef} args={[null, null, bushCount]} frustumCulled={false} castShadow receiveShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={T.grassHi} roughness={0.86} flatShading />
      </instancedMesh>
      <instancedMesh ref={reedRef} args={[null, null, reedCount]} frustumCulled={false} castShadow>
        <coneGeometry args={[1, 2.4, 5]} />
        <meshStandardMaterial color={T.grassDry} roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

/* ---------------- WIND TURBINE ---------------- */
function Turbine({ pos, scale = 1, speed = 1, phase = 0 }) {
  const T = sceneTheme();
  const rotor = useRef(), lamp = useRef();
  useFrame(({ clock }, dt) => {
    if (rotor.current) rotor.current.rotation.z -= dt * speed;
    if (lamp.current) lamp.current.material.opacity = Math.sin(clock.elapsedTime * 2.4 + phase) > 0.55 ? 1 : 0.1;
  });
  const bladeGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.09);
    shape.lineTo(1.0, -0.26);
    shape.lineTo(4.7, -0.07);
    shape.lineTo(4.7, 0.07);
    shape.lineTo(1.0, 0.26);
    shape.lineTo(0, 0.09);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: false });
    g.translate(0, 0, -0.035);
    return g;
  }, []);
  return (
    <group position={pos} scale={scale} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.58, 0.32, 14]} />
        <meshStandardMaterial color={T.concrete} roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.23, 6.2, 14]} />
        <meshStandardMaterial color={T.steel} roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 6.45, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.42, 1.1]} />
        <meshStandardMaterial color={T.steel} roughness={0.38} metalness={0.3} />
      </mesh>
      <mesh ref={lamp} position={[0, 6.7, -0.4]}>
        <sphereGeometry args={[0.09, 8, 8]} />
        <meshBasicMaterial color={T.beacon} transparent />
      </mesh>
      <group position={[0, 6.45, 0.65]} ref={rotor}>
        <mesh castShadow>
          <sphereGeometry args={[0.22, 14, 14]} />
          <meshStandardMaterial color={T.steel} roughness={0.35} metalness={0.35} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={bladeGeo} rotation={[0, 0, (i * Math.PI * 2) / 3]} castShadow receiveShadow>
            <meshStandardMaterial color={"#f6fbf6"} roughness={0.36} metalness={0.04} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------------- UNIFORM ROW-ALIGNED SOLAR ARRAY (matches reference photo) ---------------- */
function SolarArrayBlock({ origin, cols, rows, rotation = 0, tex }) {
  const T = sceneTheme();
  const panelRef = useRef();
  const legRef = useRef();
  const railRef = useRef();
  const ballastRef = useRef();

  const count = rows * cols;

  // Panel dimensions (realistic aspect ratio ~1.65m x 1.0m)
  const panelW = 1.72;
  const panelD = 1.06;
  const pitchX = 1.82;
  const pitchZ = 2.55;
  const tiltX = -0.56; // Unified tilt toward sun
  const panelY = 0.92; // Unified height above ground

  const { panelMatrices, legMatrices, railMatrices, ballastMatrices } = useMemo(() => {
    const d = new THREE.Object3D();
    const pM = [];
    const lM = [];
    const rM = [];
    const bM = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Strict grid alignment in local array coordinates
        const lx = c * pitchX;
        const lz = -r * pitchZ;

        // World position to conform to terrain height
        const cosR = Math.cos(rotation);
        const sinR = Math.sin(rotation);
        const wx = origin[0] + lx * cosR + lz * sinR;
        const wz = origin[2] - lx * sinR + lz * cosR;
        const gy = terrainH(wx, wz);

        // 1) Panel matrix — every single panel has exact same tilt and orientation
        d.position.set(lx, panelY, lz);
        d.rotation.set(tiltX, 0, 0);
        d.scale.set(panelW, 0.055, panelD);
        d.updateMatrix();
        pM.push(d.matrix.clone());

        // 2) Support legs (back post taller, front post shorter)
        d.rotation.set(0, 0, 0);
        d.scale.set(1, 1, 1);
        d.position.set(lx - panelW * 0.36, 0.36, lz - panelD * 0.25);
        d.updateMatrix();
        lM.push(d.matrix.clone());

        d.position.set(lx + panelW * 0.36, 0.36, lz - panelD * 0.25);
        d.updateMatrix();
        lM.push(d.matrix.clone());

        d.position.set(lx - panelW * 0.36, 0.56, lz + panelD * 0.26);
        d.updateMatrix();
        lM.push(d.matrix.clone());

        d.position.set(lx + panelW * 0.36, 0.56, lz + panelD * 0.26);
        d.updateMatrix();
        lM.push(d.matrix.clone());

        // 3) Horizontal mounting rails under panel
        d.position.set(lx, 0.54, lz - panelD * 0.25);
        d.scale.set(panelW * 0.96, 0.045, 0.045);
        d.updateMatrix();
        rM.push(d.matrix.clone());

        d.position.set(lx, 0.78, lz + panelD * 0.26);
        d.updateMatrix();
        rM.push(d.matrix.clone());

        // 4) Concrete ballast blocks (like rooftop/ground ballasted racks in photo)
        d.position.set(lx, 0.06, lz - panelD * 0.26);
        d.scale.set(panelW * 0.82, 0.12, 0.22);
        d.updateMatrix();
        bM.push(d.matrix.clone());
      }
    }
    return {
      panelMatrices: pM,
      legMatrices: lM,
      railMatrices: rM,
      ballastMatrices: bM,
    };
  }, [rows, cols, origin, rotation]);

  useLayoutEffect(() => {
    const setAll = (mesh, arr) => {
      if (!mesh) return;
      for (let i = 0; i < arr.length; i++) mesh.setMatrixAt(i, arr[i]);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    };
    setAll(panelRef.current, panelMatrices);
    setAll(legRef.current, legMatrices);
    setAll(railRef.current, railMatrices);
    setAll(ballastRef.current, ballastMatrices);
  }, [panelMatrices, legMatrices, railMatrices, ballastMatrices]);

  // Subtle real-sun specular breathing — NO fake TV screen glow
  useFrame(({ clock }) => {
    if (panelRef.current) {
      panelRef.current.material.emissiveIntensity = 0.06 + Math.sin(clock.elapsedTime * 0.8) * 0.02;
    }
  });

  return (
    <group position={origin} rotation={[0, rotation, 0]}>
      {/* Photovoltaic panels — instanced, aligned rows */}
      <instancedMesh ref={panelRef} args={[null, null, count]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={tex}
          color={"#ffffff"}
          emissive={"#16395c"}
          emissiveMap={tex}
          emissiveIntensity={0.06}
          metalness={0.35}
          roughness={0.28}
        />
      </instancedMesh>

      {/* Aluminum support legs */}
      <instancedMesh ref={legRef} args={[null, null, count * 4]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[0.055, 1, 0.055]} />
        <meshStandardMaterial color={T.panelFrame} roughness={0.38} metalness={0.6} />
      </instancedMesh>

      {/* Mounting rails */}
      <instancedMesh ref={railRef} args={[null, null, count * 2]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={"#b8c6d0"} roughness={0.35} metalness={0.65} />
      </instancedMesh>

      {/* Concrete ballast blocks */}
      <instancedMesh ref={ballastRef} args={[null, null, count]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={T.concrete} roughness={0.88} />
      </instancedMesh>
    </group>
  );
}

/* ---------------- BATTERY / ENERGY STORAGE UNIT ---------------- */
function BatteryStorage({ pos }) {
  const T = sceneTheme();
  const ledRef = useRef();
  useFrame(({ clock }) => {
    if (ledRef.current) ledRef.current.material.emissiveIntensity = 0.8 + Math.sin(clock.elapsedTime * 2.2) * 0.3;
  });
  return (
    <group position={pos} rotation={[0, -0.25, 0]}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.3, 3.4]} />
        <meshStandardMaterial color={T.concrete} roughness={0.85} />
      </mesh>
      {[-1.8, 0, 1.8].map((x, i) => (
        <group key={i} position={[x, 0.95, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.55, 1.3, 2.4]} />
            <meshStandardMaterial color={"#dfeae2"} roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh ref={i === 1 ? ledRef : undefined} position={[0, 0.15, 1.22]}>
            <planeGeometry args={[1.1, 0.22]} />
            <meshStandardMaterial
              color={"#5cf0d0"}
              emissive={"#3ce0b8"}
              emissiveIntensity={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------------- ENERGY HUB ---------------- */
function EnergyHub({ pos }) {
  const T = sceneTheme();
  const coreRef = useRef();
  const windowsRef = useRef();
  const tex = useMemo(() => solarPanelTexture(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (windowsRef.current) windowsRef.current.material.emissiveIntensity = 0.75 + Math.sin(t * 1.5) * 0.25;
    if (coreRef.current) coreRef.current.rotation.y = t * 0.45;
  });

  return (
    <group position={pos} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.6, 0.4, 7.6]} />
        <meshStandardMaterial color={T.concrete} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.8, 3.1, 4.8]} />
        <meshStandardMaterial color={"#e2eee6"} roughness={0.45} metalness={0.22} />
      </mesh>
      <mesh position={[0, 3.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.5, 0.24, 5.4]} />
        <meshStandardMaterial color={T.rockMid} roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh ref={windowsRef} position={[0, 1.95, 2.42]}>
        <planeGeometry args={[5.8, 2.25]} />
        <meshStandardMaterial
          color={T.window}
          emissive={T.window}
          emissiveIntensity={0.85}
          roughness={0.18}
          metalness={0.15}
        />
      </mesh>
      <mesh position={[3.43, 1.95, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[4.0, 2.0]} />
        <meshStandardMaterial color={T.window} emissive={T.window} emissiveIntensity={0.65} roughness={0.18} />
      </mesh>
      <mesh position={[-3.43, 1.95, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[4.0, 2.0]} />
        <meshStandardMaterial color={T.window} emissive={T.window} emissiveIntensity={0.65} roughness={0.18} />
      </mesh>

      <group position={[0, 4.25, 0]}>
        <mesh ref={coreRef} position={[0, 0.75, 0]} castShadow>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color={"#5cf0d0"}
            emissive={"#3ce0b8"}
            emissiveIntensity={1.2}
            roughness={0.15}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.2, 0]} castShadow>
          <cylinderGeometry args={[0.8, 1.1, 0.4, 16]} />
          <meshStandardMaterial color={T.steel} roughness={0.4} metalness={0.4} />
        </mesh>
      </group>

      <group position={[0, 3.92, 1.4]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[5.4, 0.08, 1.6]} />
          <meshStandardMaterial
            map={tex}
            color={"#ffffff"}
            emissive={"#16395c"}
            emissiveMap={tex}
            emissiveIntensity={0.05}
            metalness={0.35}
            roughness={0.28}
          />
        </mesh>
      </group>
      <group position={[0, 3.92, -0.6]} rotation={[-0.35, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[5.4, 0.08, 1.6]} />
          <meshStandardMaterial
            map={tex}
            color={"#ffffff"}
            emissive={"#16395c"}
            emissiveMap={tex}
            emissiveIntensity={0.05}
            metalness={0.35}
            roughness={0.28}
          />
        </mesh>
      </group>

      <mesh position={[2.3, 4.8, -1.4]} castShadow>
        <cylinderGeometry args={[0.32, 0.42, 2.2, 12]} />
        <meshStandardMaterial color={T.steel} roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[-2.3, 4.5, -1.4]} castShadow>
        <cylinderGeometry args={[0.28, 0.38, 1.6, 12]} />
        <meshStandardMaterial color={T.steel} roughness={0.45} metalness={0.35} />
      </mesh>
    </group>
  );
}

/* ---------------- PYLON ---------------- */
function Pylon({ pos, scale = 1 }) {
  const T = sceneTheme();
  return (
    <group position={pos} scale={scale}>
      {[-0.52, 0.52].map((x, i) => (
        <mesh key={i} position={[x, 1.85, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.095, 3.7, 6]} />
          <meshStandardMaterial color={T.steel} roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {[1.2, 2.25, 3.25].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[1.35 - i * 0.2, 0.085, 0.085]} />
          <meshStandardMaterial color={T.steel} roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 3.75, 0]} castShadow>
        <boxGeometry args={[2.3, 0.085, 0.085]} />
        <meshStandardMaterial color={T.steel} roughness={0.5} metalness={0.4} />
      </mesh>
    </group>
  );
}

/* ---------------- CLOUDS & MOTES ---------------- */
function Clouds() {
  const T = sceneTheme();
  const refs = useRef([]);
  const items = useMemo(() => {
    const r = mulberry32(21);
    return Array.from({ length: 16 }, () => ({
      x: (r() - 0.5) * 320,
      y: 30 + r() * 26,
      z: -60 - r() * 140,
      s: 40 + r() * 55,
      v: 0.28 + r() * 0.45,
    }));
  }, []);
  useFrame((_, dt) => items.forEach((c, i) => {
    const m = refs.current[i];
    if (!m) return;
    c.x += dt * c.v;
    if (c.x > 160) c.x = -160;
    m.position.x = c.x;
  }));
  const tex = glowTexture();
  return items.map((c, i) => (
    <sprite key={i} ref={(el) => (refs.current[i] = el)} position={[c.x, c.y, c.z]} scale={[c.s, c.s * 0.3, 1]}>
      <spriteMaterial map={tex} color={T.skyHor} transparent opacity={0.2} depthWrite={false} fog={false} />
    </sprite>
  ));
}

function Motes({ count }) {
  const geo = useMemo(() => {
    const r = mulberry32(33), pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
    const a = new THREE.Color("#d8ffe8");
    const b = new THREE.Color("#ffe6a0");
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 90;
      pos[i * 3 + 1] = 1 + r() * 24;
      pos[i * 3 + 2] = 16 - r() * 90;
      const c = r() < 0.3 ? b : a;
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, [count]);
  useFrame(({ clock }, dt) => {
    const p = geo.attributes.position, t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = p.getY(i) + dt * (0.2 + (i % 5) * 0.05);
      if (y > 26) y = 1;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.3 + i) * dt * 0.12);
    }
    p.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial size={0.14} sizeAttenuation vertexColors transparent opacity={0.9}
        depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/* ---------------- CAMERA RIG ---------------- */
function Rig() {
  const { camera, size } = useThree();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const sp = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
    const wide = size.width / size.height > 1.25;
    const orbit = Math.sin(t * 0.085) * 0.2 + pointer.x * 0.28;
    const radius = (wide ? 42 : 54) - sp * 8;
    const tx = Math.sin(orbit) * radius + 4;
    const tz = Math.cos(orbit) * radius - 18;
    const ty = 14.5 - sp * 3 + Math.sin(t * 0.15) * 0.7 - pointer.y * 1.6;
    camera.position.x += (tx - camera.position.x) * 0.03;
    camera.position.y += (ty - camera.position.y) * 0.03;
    camera.position.z += (tz - camera.position.z) * 0.03;
    camera.lookAt(wide ? 5 : 7, 5.0 + sp * 2, -18);
  });
  return null;
}

/* ---------------- SCENE ---------------- */
const TURBINE_CANDIDATES = [
  { x: 0, z: -44, s: 1.5, v: 0.9 },
  { x: 14, z: -48, s: 1.7, v: 1.0 },
  { x: 28, z: -42, s: 1.4, v: 1.2 },
  { x: 36, z: -26, s: 1.8, v: 0.95 },
  { x: -28, z: -46, s: 1.6, v: 0.85 },
  { x: 24, z: -58, s: 1.9, v: 1.05 },
];

function isDryLand(x, z, margin = 5.0) {
  const cx = riverCenterX(z);
  const hw = riverHalfWidth(z);
  if (Math.abs(x - cx) < hw + margin) return false;
  return terrainH(x, z) > WATER_Y + 1.2;
}

export default function HeroScene({ visible = true }) {
  const mobile = useIsMobile();
  const T = sceneTheme();
  const tex = useMemo(() => solarPanelTexture(), []);

  const turbines = useMemo(() => {
    const list = mobile ? TURBINE_CANDIDATES.slice(0, 4) : TURBINE_CANDIDATES;
    const safe = list.filter((t) => isDryLand(t.x, t.z, 6.0));
    return safe.map((t) => ({
      ...t,
      pos: [t.x, terrainH(t.x, t.z) - 0.05, t.z],
    }));
  }, [mobile]);

  const hubPos = useMemo(() => {
    const hx = 4.0, hz = -24.0;
    return [hx, terrainH(hx, hz) + 0.08, hz];
  }, []);

  const storagePos = useMemo(() => {
    const sx = 34, sz = 2;
    return [sx, terrainH(sx, sz) + 0.05, sz];
  }, []);

  const farm1Pos = useMemo(() => {
    const fx = 14.0, fz = 7.5;
    return [fx, terrainH(fx, fz), fz];
  }, []);

  const farm2Pos = useMemo(() => {
    const fx = 25.5, fz = -13.5;
    return [fx, terrainH(fx, fz), fz];
  }, []);

  const farm3Pos = useMemo(() => {
    const fx = -22.0, fz = -8.0;
    return [fx, terrainH(fx, fz), fz];
  }, []);

  return (
    <Canvas
      shadows
      dpr={[1, mobile ? 1.25 : 1.75]}
      frameloop={visible ? "always" : "never"}
      camera={{ fov: 48, near: 0.1, far: 900, position: [4, 14.5, 36] }}
      gl={{ antialias: !mobile, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
        gl.shadowMap.autoUpdate = true;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.06;
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[T.skyHor]} />
      <fog attach="fog" args={[T.skyHor, 95, 640]} />

      <hemisphereLight args={["#d8f0e0", "#2a4a32", 1.18]} />

      <directionalLight
        position={[32, 44, 24]}
        intensity={2.75}
        color={"#fff2d6"}
        castShadow
        shadow-mapSize-width={mobile ? 1024 : 2048}
        shadow-mapSize-height={mobile ? 1024 : 2048}
        shadow-camera-near={10}
        shadow-camera-far={190}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-bias={-0.0002}
        shadow-normalBias={0.008}
        shadow-radius={4.2}
      />
      <directionalLight position={[-40, 28, 45]} intensity={0.55} color={"#bfe0d8"} />
      <directionalLight position={[10, 8, 40]} intensity={0.35} color={"#ffe2b0"} />

      <Rig />
      <Sky />
      <Sun />
      <DistantMountains />
      <Clouds />

      <Terrain mobile={mobile} />
      <River />
      <BankRocks mobile={mobile} />
      <Vegetation mobile={mobile} />

      <EnergyHub pos={hubPos} />

      {turbines.map((t, i) => (
        <Turbine key={i} pos={t.pos} scale={t.s} speed={t.v} phase={i * 1.7} />
      ))}

      {/* Main foreground solar farm — 9x5 = 45 aligned panels */}
      <SolarArrayBlock origin={farm1Pos} cols={mobile ? 6 : 9} rows={mobile ? 3 : 5} rotation={-0.18} tex={tex} />

      {/* Secondary solar farm replacing the right pond — 6x3 = 18 aligned panels */}
      <SolarArrayBlock origin={farm2Pos} cols={mobile ? 3 : 6} rows={mobile ? 2 : 3} rotation={-0.18} tex={tex} />

      {/* Left-back solar farm replacing the left pond — 4x3 = 12 aligned panels */}
      <SolarArrayBlock origin={farm3Pos} cols={mobile ? 2 : 4} rows={mobile ? 2 : 3} rotation={-0.18} tex={tex} />

      <BatteryStorage pos={storagePos} />

      <Pylon pos={[26, terrainH(26, -34), -34]} />
      <Pylon pos={[34, terrainH(34, -38), -38]} scale={0.9} />
      <Pylon pos={[42, terrainH(42, -42), -42]} scale={0.8} />

      <Motes count={mobile ? 260 : 600} />
    </Canvas>
  );
}