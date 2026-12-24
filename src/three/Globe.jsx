import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { View, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { getTheme } from "../theme";
import { glowTexture, mulberry32 } from "./utils";
import { pointer } from "../components/hooks";

const toVec = (lat, lon, r = 1) => {
  const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};

function Network() {
  const T = getTheme();
  const g = useRef(), pulses = useRef([]);
  const { dots, nodes, arcs } = useMemo(() => {
    const r = mulberry32(21), n = 650, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = i * 2.399963; pos.set([Math.cos(th) * rad, y, Math.sin(th) * rad], i * 3); }
    const dots = new THREE.BufferGeometry(); dots.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const nodes = [[23.8, 90.4], [51.5, -0.1], [35.7, 139.7], [40.7, -74], [-33.9, 151.2], [1.3, 103.8], [25.2, 55.3], [52.5, 13.4], [-1.3, 36.8], [37.5, 127]].map(([la, lo]) => toVec(la, lo, 1.0));
    const pairs = [[0, 1], [0, 2], [0, 5], [0, 6], [1, 3], [2, 4], [0, 7], [5, 4], [6, 8], [0, 9], [7, 3]];
    const arcs = pairs.map(([a, b]) => {
      const A = nodes[a], B = nodes[b];
      const mid = A.clone().add(B).normalize().multiplyScalar(1 + A.distanceTo(B) * 0.45);
      const curve = new THREE.QuadraticBezierCurve3(A, mid, B);
      return { curve, line: new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), new THREE.LineBasicMaterial({ color: T.mint, transparent: true, opacity: 0.85 })) };
    });
    return { dots, nodes, arcs };
  }, [T]);
  useFrame(({ clock }, dt) => {
    g.current.rotation.y += dt * 0.12;
    g.current.rotation.x += ((0.35 + pointer.y * 0.15) - g.current.rotation.x) * 0.04;
    pulses.current.forEach((m, i) => { if (m) m.position.copy(arcs[i].curve.getPoint((clock.elapsedTime * 0.18 + i * 0.13) % 1)); });
  });
  const tex = glowTexture();
  return (
    <group ref={g}>
      <mesh><sphereGeometry args={[0.985, 40, 28]} /><meshBasicMaterial color={T.forest} transparent opacity={0.92} /></mesh>
      <mesh><icosahedronGeometry args={[1.0, 4]} /><meshBasicMaterial color={T.mint} wireframe transparent opacity={0.14} /></mesh>
      <points geometry={dots}><pointsMaterial size={0.03} color={T.mint} transparent opacity={1} sizeAttenuation /></points>
      {arcs.map((a, i) => <primitive key={i} object={a.line} />)}
      {arcs.map((_, i) => <mesh key={i} ref={(el) => (pulses.current[i] = el)}><sphereGeometry args={[0.03, 8, 8]} /><meshBasicMaterial color={T.sun} /></mesh>)}
      {nodes.map((n, i) => (
        <group key={i} position={n}>
          <mesh><sphereGeometry args={[0.03, 10, 10]} /><meshBasicMaterial color={i === 0 ? T.sun : T.mint} /></mesh>
          <sprite scale={[i === 0 ? 0.42 : 0.24, i === 0 ? 0.42 : 0.24, 1]}><spriteMaterial map={tex} color={i === 0 ? T.sun : T.mint} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        </group>
      ))}
    </group>
  );
}

export function GlobeView({ className = "" }) {
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 3.1]} fov={38} />
      <Network />
    </View>
  );
}
