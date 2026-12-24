import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getTheme } from "../theme";
import { glowTexture, panelTexture } from "./utils";
import { pointer } from "../components/hooks";
import { FLOW_LABELS } from "../data/content";

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const GROUND = -2.1;
const XS = [-10, -3.5, 3.5, 10];

function Sun({ T }) {
  const rays = useRef(), halo = useRef();
  useFrame(({ clock }, dt) => {
    rays.current.rotation.z += dt * 0.25;
    halo.current.scale.setScalar(5.8 + Math.sin(clock.elapsedTime * 1.6) * 0.5);
  });
  return (
    <group position={[XS[0], 1.4, 0]}>
      <sprite ref={halo}><spriteMaterial map={glowTexture()} color={T.glow} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
      <mesh><sphereGeometry args={[1.05, 32, 32]} /><meshBasicMaterial color={T.sun} /></mesh>
      <group ref={rays}>
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 12) * Math.PI * 2]}>
            <mesh position={[0, 1.75, 0]}><boxGeometry args={[0.12, 0.5, 0.05]} /><meshBasicMaterial color={T.sun} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function Panel({ T }) {
  const tex = useMemo(() => panelTexture(), []);
  const g = useRef();
  useFrame(({ clock }) => { g.current.rotation.y = 0.35 + Math.sin(clock.elapsedTime * 0.5) * 0.12; });
  return (
    <group position={[XS[1], GROUND, 0]}>
      <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.08, 0.12, 1, 8]} /><meshStandardMaterial color={T.mist} /></mesh>
      <group ref={g} position={[0, 1.15, 0]} rotation={[-0.55, 0.35, 0]}>
        <mesh><boxGeometry args={[3.2, 0.1, 2]} /><meshStandardMaterial map={tex} emissive={T.sky} emissiveMap={tex} emissiveIntensity={0.55} metalness={0.3} roughness={0.35} /></mesh>
      </group>
    </group>
  );
}

function House({ T }) {
  const win = useRef();
  const roof = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-1.55, 0); s.lineTo(1.55, 0); s.lineTo(0, 1.1); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: false }); g.translate(0, 0, -1.15); return g;
  }, []);
  useFrame(({ clock }) => { win.current.material.opacity = 0.65 + Math.sin(clock.elapsedTime * 2.2) * 0.25; });
  return (
    <group position={[XS[2], GROUND, 0]}>
      <mesh position={[0, 0.8, 0]}><boxGeometry args={[2.8, 1.6, 2.1]} /><meshStandardMaterial color={T.mist} flatShading roughness={0.8} /></mesh>
      <mesh geometry={roof} position={[0, 1.6, 0]}><meshStandardMaterial color={T.brand} flatShading roughness={0.7} /></mesh>
      <mesh ref={win} position={[-0.7, 0.95, 1.06]}><planeGeometry args={[0.65, 0.65]} /><meshBasicMaterial color={T.sun} transparent /></mesh>
      <mesh position={[0.65, 0.6, 1.06]}><planeGeometry args={[0.6, 1.2]} /><meshBasicMaterial color={T.leaf} /></mesh>
    </group>
  );
}

function EV({ T }) {
  const bodyRef = useRef();
  const plug = useRef();
  const glowRef = useRef();

  useFrame(({ clock }) => {
    // Subtle idle suspension breathing (no wheel spinning)
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.sin(clock.elapsedTime * 2.2) * 0.012;
    }
    // Pulsing charging indicator
    if (plug.current) {
      plug.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.22);
    }
    if (glowRef.current) {
      glowRef.current.material.emissiveIntensity = 1.1 + Math.sin(clock.elapsedTime * 4.5) * 0.45;
    }
  });

  // Static realistic wheel (tire + alloy rim + spokes + brake disc)
  const Wheel = ({ x, z, radius = 0.34, width = 0.24 }) => (
    <group position={[x, radius, z]}>
      {/* Wheel-well arch liner */}
      <mesh position={[0, 0.08, z > 0 ? -0.04 : 0.04]}>
        <cylinderGeometry args={[radius + 0.06, radius + 0.06, width + 0.08, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#0d1210" roughness={0.9} />
      </mesh>

      {/* Tire */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius, radius, width, 20]} />
        <meshStandardMaterial color="#161a18" roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Tire sidewall rings */}
      {[-width * 0.46, width * 0.46].map((wz, i) => (
        <mesh key={i} position={[0, 0, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 0.86, 0.03, 8, 20]} />
          <meshStandardMaterial color="#222725" roughness={0.7} />
        </mesh>
      ))}

      {/* Alloy rim barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.66, radius * 0.66, width * 0.86, 16]} />
        <meshStandardMaterial color="#c4cfd4" roughness={0.28} metalness={0.85} />
      </mesh>

      {/* Brake disc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.48, radius * 0.48, width * 0.35, 14]} />
        <meshStandardMaterial color="#6e787d" roughness={0.45} metalness={0.7} />
      </mesh>

      {/* 5 spokes */}
      {[0, 1, 2, 3, 4].map((s) => (
        <group key={s} rotation={[0, 0, (s * Math.PI * 2) / 5]}>
          <mesh position={[0, radius * 0.33, 0]}>
            <boxGeometry args={[0.045, radius * 0.62, width * 0.92]} />
            <meshStandardMaterial color="#dce6ea" roughness={0.22} metalness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Center hub cap */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.2, radius * 0.2, width * 1.02, 12]} />
        <meshStandardMaterial color="#1a2226" roughness={0.3} metalness={0.8} />
      </mesh>
    </group>
  );

  return (
    <group position={[XS[3], GROUND, 0]}>
      <group ref={bodyRef}>
        {/* Dark underbody chassis */}
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[3.25, 0.2, 1.42]} />
          <meshStandardMaterial color="#121614" roughness={0.85} />
        </mesh>

        {/* Lower body / main hull */}
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[3.45, 0.58, 1.54]} />
          <meshStandardMaterial color={T.leaf} roughness={0.32} metalness={0.35} flatShading />
        </mesh>

        {/* Sculpted hood */}
        <mesh position={[1.05, 0.86, 0]} rotation={[0, 0, -0.11]}>
          <boxGeometry args={[1.32, 0.22, 1.44]} />
          <meshStandardMaterial color={T.leaf} roughness={0.3} metalness={0.38} flatShading />
        </mesh>

        {/* Front bumper & intake */}
        <mesh position={[1.74, 0.48, 0]}>
          <boxGeometry args={[0.18, 0.38, 1.48]} />
          <meshStandardMaterial color="#1d2420" roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh position={[1.83, 0.42, 0]}>
          <boxGeometry args={[0.04, 0.18, 0.95]} />
          <meshStandardMaterial color="#0b0f0d" roughness={0.4} />
        </mesh>

        {/* Rear bumper */}
        <mesh position={[-1.74, 0.5, 0]}>
          <boxGeometry args={[0.16, 0.36, 1.46]} />
          <meshStandardMaterial color="#1d2420" roughness={0.55} metalness={0.2} />
        </mesh>

        {/* Side skirts */}
        {[-0.78, 0.78].map((z, i) => (
          <mesh key={i} position={[0, 0.32, z]}>
            <boxGeometry args={[2.15, 0.14, 0.08]} />
            <meshStandardMaterial color="#18201c" roughness={0.6} metalness={0.25} />
          </mesh>
        ))}

        {/* Wheel arch flares */}
        {[[-1.02, 0.78], [1.02, 0.78], [-1.02, -0.78], [1.02, -0.78]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.55, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.43, 0.43, 0.12, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color={T.leaf} roughness={0.34} metalness={0.35} />
          </mesh>
        ))}

        {/* Cabin / greenhouse */}
        <mesh position={[-0.18, 1.12, 0]}>
          <boxGeometry args={[1.92, 0.52, 1.32]} />
          <meshStandardMaterial color={T.brand} roughness={0.35} metalness={0.3} flatShading />
        </mesh>

        {/* Windshield */}
        <mesh position={[0.72, 1.12, 0]} rotation={[0, 0, -0.56]}>
          <boxGeometry args={[0.06, 0.56, 1.24]} />
          <meshStandardMaterial color="#0e1a24" roughness={0.08} metalness={0.65} />
        </mesh>

        {/* Rear glass */}
        <mesh position={[-1.08, 1.12, 0]} rotation={[0, 0, 0.52]}>
          <boxGeometry args={[0.06, 0.52, 1.22]} />
          <meshStandardMaterial color="#0e1a24" roughness={0.08} metalness={0.65} />
        </mesh>

        {/* Side windows */}
        {[-0.67, 0.67].map((z, i) => (
          <mesh key={i} position={[-0.18, 1.14, z]}>
            <boxGeometry args={[1.62, 0.36, 0.04]} />
            <meshStandardMaterial color="#101d28" roughness={0.08} metalness={0.7} />
          </mesh>
        ))}

        {/* Roof panel */}
        <mesh position={[-0.2, 1.39, 0]}>
          <boxGeometry args={[1.48, 0.08, 1.22]} />
          <meshStandardMaterial color={T.brand} roughness={0.32} metalness={0.35} />
        </mesh>

        {/* Panoramic roof glass */}
        <mesh position={[-0.2, 1.435, 0]}>
          <boxGeometry args={[1.15, 0.02, 0.96]} />
          <meshStandardMaterial color="#0b141c" roughness={0.08} metalness={0.75} />
        </mesh>

        {/* Side mirrors */}
        {[-0.82, 0.82].map((z, i) => (
          <mesh key={i} position={[0.48, 1.02, z]}>
            <boxGeometry args={[0.16, 0.09, 0.14]} />
            <meshStandardMaterial color={T.brand} roughness={0.35} metalness={0.3} />
          </mesh>
        ))}

        {/* Door handles */}
        {[-0.775, 0.775].map((z, i) => (
          <mesh key={i} position={[0.05, 0.82, z]}>
            <boxGeometry args={[0.14, 0.03, 0.02]} />
            <meshStandardMaterial color="#d8e4e0" roughness={0.25} metalness={0.7} />
          </mesh>
        ))}

        {/* Headlights */}
        {[-0.52, 0.52].map((z, i) => (
          <mesh key={i} position={[1.72, 0.72, z]}>
            <boxGeometry args={[0.06, 0.09, 0.36]} />
            <meshStandardMaterial
              color="#fff8dc"
              emissive="#fff2c0"
              emissiveIntensity={1.3}
              roughness={0.15}
            />
          </mesh>
        ))}

        {/* Front light bar */}
        <mesh position={[1.73, 0.72, 0]}>
          <boxGeometry args={[0.04, 0.035, 0.86]} />
          <meshBasicMaterial color="#e8f4ff" />
        </mesh>

        {/* Rear tail light bar */}
        <mesh position={[-1.74, 0.74, 0]}>
          <boxGeometry args={[0.05, 0.075, 1.28]} />
          <meshStandardMaterial
            color="#ff2a2a"
            emissive="#ff2222"
            emissiveIntensity={1.5}
            roughness={0.2}
          />
        </mesh>

        {/* Charging port */}
        <group position={[-1.36, 0.76, 0.79]}>
          <mesh ref={plug}>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color={T.mint} />
          </mesh>
          <mesh ref={glowRef} position={[0, 0, 0.01]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              color={T.mint}
              emissive={T.mint}
              emissiveIntensity={1.1}
              transparent
              opacity={0.35}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Wheels (static) */}
      <Wheel x={-1.02} z={0.76} />
      <Wheel x={1.02} z={0.76} />
      <Wheel x={-1.02} z={-0.76} />
      <Wheel x={1.02} z={-0.76} />
    </group>
  );
}

function EnergyPath({ T }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    V(XS[0], 1.4), V(-7, 3.1), V(XS[1], 0.0), V(0, 2.5), V(XS[2], 0.2), V(7, 2.0), V(XS[3], -0.4),
  ], false, "catmullrom", 0.5), []);
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 240, 0.035, 6, false), [curve]);
  const N = 9, refs = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.09;
    refs.current.forEach((m, i) => { if (!m) return; const u = (t + i / N) % 1; m.position.copy(curve.getPoint(u)); m.scale.setScalar(0.7 + Math.sin(u * Math.PI) * 0.8); });
  });
  const tex = glowTexture();
  return (
    <group>
      <mesh geometry={geo}><meshBasicMaterial color={T.mint} transparent opacity={0.4} /></mesh>
      {Array.from({ length: N }, (_, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)}>
          <mesh><sphereGeometry args={[0.1, 10, 10]} /><meshBasicMaterial color={i % 3 === 0 ? T.sun : T.mint} /></mesh>
          <sprite scale={[0.9, 0.9, 1]}><spriteMaterial map={tex} color={i % 3 === 0 ? T.sun : T.mint} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        </group>
      ))}
    </group>
  );
}

function Rig() {
  const { camera, size } = useThree();
  const fov = 28;
  useFrame(() => {
    const aspect = size.width / size.height;
    const dist = Math.max(17.5, 13.6 / (Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect));
    camera.position.x += (pointer.x * 1.6 - camera.position.x) * 0.05;
    camera.position.y += (2.6 - pointer.y * 0.7 - camera.position.y) * 0.05;
    camera.position.z += (dist - camera.position.z) * 0.1;
    camera.lookAt(0, -0.1, 0);
  });
  return null;
}

export default function FlowScene({ visible = true }) {
  const T = getTheme();
  return (
    <Canvas flat dpr={[1, 1.75]} frameloop={visible ? "always" : "never"} camera={{ fov: 28, near: 0.1, far: 200, position: [0, 2.6, 24] }}
      gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
      <hemisphereLight args={[T.mint, T.forest, 1.3]} />
      <directionalLight position={[-6, 10, 12]} intensity={2.4} color={T.mist} />
      <gridHelper args={[70, 70, T.moss, T.moss]} position={[0, GROUND - 0.01, 0]} />
      <Rig />
      <Sun T={T} /><Panel T={T} /><House T={T} /><EV T={T} /><EnergyPath T={T} />
      {XS.map((x, i) => (
        <Html key={i} position={[x, GROUND - 0.9, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: "none" }}>
          <span className="flow-label">{FLOW_LABELS[i]}</span>
        </Html>
      ))}
    </Canvas>
  );
}
