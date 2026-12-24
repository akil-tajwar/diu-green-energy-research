import React from "react";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

// ONE fixed, transparent canvas that renders every <View> (icons, globe) into
// its DOM slot — so the whole page needs just 3 WebGL contexts.
export default function IconsCanvas() {
  return (
    <Canvas flat className="view-canvas" dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }}
      eventSource={document.getElementById("root")}>
      <View.Port />
    </Canvas>
  );
}
