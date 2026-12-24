import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { View, PerspectiveCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { getTheme } from "../theme";
import { glowTexture, panelTexture, bladeGeometry } from "./utils";

// every icon gets { hovered } and eases its animation speed when the card is hovered
const useBoost = (hovered) => {
  const v = useRef(1);
  return (dt) => {
    v.current += ((hovered ? 3 : 1) - v.current) * Math.min(1, dt * 5);
    return v.current;
  };
};
const mat = (color, extra = {}) => (
  <meshStandardMaterial color={color} flatShading roughness={0.5} metalness={0.1} {...extra} />
);

function Solar({ hovered }) {
  const T = getTheme(), boost = useBoost(hovered), rays = useRef(), g = useRef();
  const tex = useMemo(() => panelTexture(), []);
  useFrame(({ clock }, dt) => {
    const b = boost(dt);
    rays.current.rotation.z += dt * 0.4 * b;
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.7) * 0.35;
  });
  return (
    <group ref={g} scale={0.9}>
      <group position={[0, 0.85, 0]}>
        <mesh><sphereGeometry args={[0.55, 24, 24]} /><meshBasicMaterial color={T.sun} /></mesh>
        <sprite scale={[3.2, 3.2, 1]}><spriteMaterial map={glowTexture()} color={T.sun} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        <group ref={rays}>{Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / 10) * Math.PI * 2]}>
            <mesh position={[0, 0.98, 0]}><boxGeometry args={[0.1, 0.38, 0.06]} /><meshBasicMaterial color={T.sun} /></mesh>
          </group>
        ))}</group>
      </group>
      <mesh position={[0, -0.95, 0]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[2.6, 0.1, 1.5]} />
        <meshStandardMaterial map={tex} emissive={T.sky} emissiveMap={tex} emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function Wind({ hovered }) {
  const T = getTheme(), boost = useBoost(hovered), rotor = useRef(), ripple = useRef();
  const blade = useMemo(() => bladeGeometry(), []);
  useFrame(({ clock }, dt) => {
    rotor.current.rotation.z -= dt * 1.3 * boost(dt);
    const t = (clock.elapsedTime * 0.6) % 1;
    ripple.current.scale.setScalar(0.6 + t * 1.4);
    ripple.current.material.opacity = (1 - t) * 0.6;
  });
  return (
    <group position={[0, -0.5, 0]} scale={0.66}>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.07, 0.15, 3.2, 10]} />{mat(T.mist)}</mesh>
      <mesh position={[0, 1.85, 0.05]}><boxGeometry args={[0.26, 0.26, 0.7]} />{mat(T.mist)}</mesh>
      <group position={[0, 1.85, 0.45]} ref={rotor} scale={0.72}>
        <mesh><sphereGeometry args={[0.16, 12, 12]} />{mat(T.mist)}</mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={blade} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
            <meshStandardMaterial color="#ffffff" side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, -1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.3, 28]} />
        <meshStandardMaterial color={T.sky} flatShading transparent opacity={0.9} />
      </mesh>
      <mesh ref={ripple} position={[0, -1.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.0, 40]} />
        <meshBasicMaterial color={T.mint} transparent />
      </mesh>
    </group>
  );
}

function Bio({ hovered }) {
  const T = getTheme(), boost = useBoost(hovered), g = useRef(), orbs = useRef();
  const leaf = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.3);
    s.bezierCurveTo(1.35, -0.7, 1.25, 0.9, 0, 1.45);
    s.bezierCurveTo(-1.25, 0.9, -1.35, -0.7, 0, -1.3);
    return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  }, []);
  useFrame(({ clock }, dt) => {
    const b = boost(dt);
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.6 * b) * 0.7;
    g.current.position.y = Math.sin(clock.elapsedTime * 1.2) * 0.1;
    orbs.current.rotation.y -= dt * 0.9 * b;
  });
  return (
    <group ref={g} rotation={[0, 0, -0.35]} scale={0.95}>
      <mesh geometry={leaf} position={[0, 0, -0.08]}>{mat(T.leaf, { emissive: T.brand, emissiveIntensity: 0.35 })}</mesh>
      <mesh position={[0, 0.02, 0.15]}><boxGeometry args={[0.07, 2.4, 0.04]} />{mat(T.ink)}</mesh>
      <group ref={orbs}>{[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos((i / 4) * Math.PI * 2) * 1.7, Math.sin(i * 1.7) * 0.7, Math.sin((i / 4) * Math.PI * 2) * 1.7]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshBasicMaterial color={i % 2 ? T.sun : T.mint} />
        </mesh>
      ))}</group>
    </group>
  );
}

function Storage({ hovered }) {
  const T = getTheme(), boost = useBoost(hovered), g = useRef(), cells = useRef([]);
  const bolt = useMemo(() => {
    const s = new THREE.Shape();
    [[0.15, 0.55], [-0.28, -0.05], [-0.02, -0.05], [-0.15, -0.55], [0.3, 0.08], [0.04, 0.08]].forEach(([x, y], i) =>
      i ? s.lineTo(x, y) : s.moveTo(x, y)
    );
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  }, []);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime * boost(dt);
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.6;
    cells.current.forEach((c, i) => {
      if (c) c.material.emissiveIntensity = 0.25 + Math.max(0, Math.sin(t * 2.2 - i * 0.9)) * 1.1;
    });
  });
  return (
    <group ref={g} scale={0.95}>
      <RoundedBox args={[1.6, 2.5, 0.7]} radius={0.14} smoothness={3}>{mat(T.ink, { metalness: 0.4 })}</RoundedBox>
      <mesh position={[0, 1.4, 0]}><boxGeometry args={[0.55, 0.2, 0.4]} />{mat(T.mist)}</mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => (cells.current[i] = el)} position={[0, -0.82 + i * 0.55, 0.37]}>
          <boxGeometry args={[1.2, 0.4, 0.06]} />
          <meshStandardMaterial color={T.leaf} emissive={T.mint} emissiveIntensity={0.5} />
        </mesh>
      ))}
      <mesh geometry={bolt} position={[0, 0.35, 0.42]} scale={1.0}><meshBasicMaterial color={T.sun} /></mesh>
    </group>
  );
}

// Illustrated smart-grid tower + clouds + solar/storage nodes with internal motion
function Grid({ hovered }) {
  const T = getTheme();
  const boost = useBoost(hovered);
  const root = useRef();
  const radar = useRef();
  const sunCloud = useRef();
  const rightCloud = useRef();
  const waves = useRef([]);
  const packets = useRef([]);

  const bolt = useMemo(() => {
    const s = new THREE.Shape();
    [[0.12, 0.42], [-0.22, -0.04], [-0.02, -0.04], [-0.12, -0.42], [0.24, 0.06], [0.03, 0.06]].forEach(([x, y], i) =>
      i ? s.lineTo(x, y) : s.moveTo(x, y)
    );
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  }, []);

  useFrame(({ clock }, dt) => {
    const b = boost(dt);
    const t = clock.elapsedTime;

    if (root.current) root.current.rotation.y = Math.sin(t * 0.55) * 0.25;
    if (radar.current) radar.current.rotation.z -= dt * 1.1 * b;
    if (sunCloud.current) sunCloud.current.position.y = 0.85 + Math.sin(t * 1.5 * b) * 0.08;
    if (rightCloud.current) rightCloud.current.position.y = 0.62 + Math.cos(t * 1.3 * b) * 0.07;

    waves.current.forEach((w, i) => {
      if (!w) return;
      const p = (t * 0.7 * b + i * 0.33) % 1;
      const sc = 0.55 + p * 0.9;
      w.scale.set(sc, sc, 1);
      w.material.opacity = (1 - p) * 0.85;
    });

    packets.current.forEach((pkt, i) => {
      if (!pkt) return;
      const p = (t * 0.55 * b + i * 0.25) % 1;
      if (i < 2) {
        pkt.position.set(-1.15 + p * 1.15, -0.15, 0.14);
      } else {
        pkt.position.set(p * 1.18, -0.05, 0.14);
      }
    });
  });

  return (
    <group ref={root} scale={0.78} position={[0, -0.05, 0]}>
      {/* Central pylon mast */}
      <mesh position={[0, -0.05, 0]}>{mat(T.ink)}</mesh>
      <mesh position={[-0.24, -0.15, 0]} rotation={[0, 0, -0.12]}><boxGeometry args={[0.08, 2.5, 0.08]} />{mat(T.ink)}</mesh>
      <mesh position={[0.24, -0.15, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.08, 2.5, 0.08]} />{mat(T.ink)}</mesh>
      {[-0.95, -0.45, 0.72, 1.12].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}><boxGeometry args={[0.62, 0.07, 0.08]} />{mat(T.ink)}</mesh>
      ))}

      {/* Top radar dish */}
      <group position={[0, 1.48, 0.06]}>
        <mesh><cylinderGeometry args={[0.48, 0.48, 0.16, 24]} />{mat(T.sky)}</mesh>
        <group ref={radar} position={[0, 0, 0.1]}>
          <mesh><torusGeometry args={[0.24, 0.04, 8, 24]} /><meshBasicMaterial color={T.ink} /></mesh>
          <mesh position={[0.14, 0.14, 0.02]} rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.05, 0.36, 0.04]} /><meshBasicMaterial color={T.ink} /></mesh>
        </group>
      </group>

      {/* Center smart meter / bolt box */}
      <RoundedBox args={[0.95, 1.25, 0.32]} radius={0.12} smoothness={3} position={[0, -0.05, 0.08]}>
        {mat(T.mint, { emissive: T.brand, emissiveIntensity: 0.25 })}
      </RoundedBox>
      <mesh geometry={bolt} position={[0, -0.05, 0.26]}><meshBasicMaterial color="#ffffff" /></mesh>

      {/* Left solar cloud */}
      <group ref={sunCloud} position={[-1.22, 0.85, 0.04]}>
        <mesh position={[0.16, 0.22, -0.04]}><sphereGeometry args={[0.36, 18, 18]} /><meshBasicMaterial color={T.sun} /></mesh>
        <RoundedBox args={[1.05, 0.44, 0.22]} radius={0.18} smoothness={2}>{mat(T.mist)}</RoundedBox>
      </group>

      {/* Left substation node */}
      <group position={[-1.22, -0.35, 0.04]}>
        <mesh><cylinderGeometry args={[0.52, 0.52, 0.16, 24]} />{mat(T.mist)}</mesh>
        <mesh position={[0, 0, 0.11]}><boxGeometry args={[0.55, 0.14, 0.06]} />{mat(T.ink)}</mesh>
      </group>

      {/* Right cloud */}
      <group ref={rightCloud} position={[1.25, 0.62, 0.04]}>
        <RoundedBox args={[1.1, 0.48, 0.22]} radius={0.18} smoothness={2}>{mat(T.mist)}</RoundedBox>
        <mesh position={[0.12, -0.02, 0.13]}><boxGeometry args={[0.36, 0.26, 0.05]} />{mat(T.sun)}</mesh>
      </group>

      {/* Right telemetry / battery box */}
      <RoundedBox args={[0.85, 0.56, 0.24]} radius={0.08} smoothness={2} position={[1.25, -0.45, 0.04]}>
        {mat(T.sky)}
      </RoundedBox>
      <mesh position={[1.25, -0.45, 0.18]}><sphereGeometry args={[0.16, 14, 14]} /><meshBasicMaterial color={T.sun} /></mesh>

      {/* Animated telemetry arcs */}
      <group position={[0.85, 0.15, 0.08]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(el) => (waves.current[i] = el)} rotation={[0, 0, Math.PI / 4]}>
            <torusGeometry args={[0.35 + i * 0.14, 0.035, 8, 24, Math.PI * 0.7]} />
            <meshBasicMaterial color={T.mint} transparent />
          </mesh>
        ))}
      </group>

      {/* Flowing power packets */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} ref={(el) => (packets.current[i] = el)}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshBasicMaterial color={i % 2 === 0 ? T.sun : "#ffffff"} />
        </mesh>
      ))}
    </group>
  );
}

function Efficiency({ hovered }) {
  const T = getTheme(), boost = useBoost(hovered), g = useRef(), ring = useRef();
  const roof = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.0, 0);
    s.lineTo(1.0, 0);
    s.lineTo(0, 0.8);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false });
    geo.translate(0, 0, -0.6);
    return geo;
  }, []);
  useFrame(({ clock }, dt) => {
    g.current.rotation.y = Math.sin(clock.elapsedTime * 0.5) * 0.5;
    ring.current.rotation.z -= dt * 0.8 * boost(dt);
  });
  return (
    <group ref={g} scale={0.78}>
      <mesh position={[0, -0.35, 0]}><boxGeometry args={[1.7, 1.0, 1.2]} />{mat(T.mist)}</mesh>
      <mesh geometry={roof} position={[0, 0.15, 0]}>{mat(T.leaf)}</mesh>
      <mesh position={[0, -0.55, 0.62]}><planeGeometry args={[0.4, 0.6]} /><meshBasicMaterial color={T.brand} /></mesh>
      <mesh position={[0.45, -0.15, 0.62]}><planeGeometry args={[0.35, 0.3]} /><meshBasicMaterial color={T.sun} /></mesh>
      <group position={[0, 0.2, 0]} ref={ring}>
        <mesh><torusGeometry args={[1.75, 0.07, 8, 60, Math.PI * 1.5]} /><meshBasicMaterial color={T.mint} /></mesh>
        <mesh position={[1.75, 0, 0]}><sphereGeometry args={[0.14, 12, 12]} /><meshBasicMaterial color={T.sun} /></mesh>
      </group>
      <mesh position={[0, 0.2, -0.4]}><torusGeometry args={[1.75, 0.02, 6, 60]} /><meshBasicMaterial color={T.moss} transparent opacity={0.6} /></mesh>
    </group>
  );
}

export const ICONS = { solar: Solar, wind: Wind, bio: Bio, storage: Storage, grid: Grid, efficiency: Efficiency };

// A 3D icon rendered into its own DOM slot through the shared canvas.
export function IconView({ kind, hovered, className = "" }) {
  const T = getTheme();
  const Icon = ICONS[kind] || Solar;
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 7]} fov={34} />
      <hemisphereLight args={[T.mint, T.forest, 1.4]} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} />
      <pointLight position={[-3, -2, 3]} intensity={25} color={T.mint} />
      <Icon hovered={hovered} />
    </View>
  );
}