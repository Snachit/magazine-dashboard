"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { Mesh } from "three";

function Knot() {
  const ref = useRef<Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.4;
  });
  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1, 0.32, 200, 32]} />
      <meshStandardMaterial color="#d4d4d4" roughness={0.35} metalness={0.6} />
    </mesh>
  );
}

// Swap <Knot /> for a Blender export: put model.glb in public/models and
// use `useGLTF("/models/model.glb")` from drei, or run `npm run gltf` to
// turn it into a typed component.
export default function Scene() {
  return (
    <Canvas camera={{ position: [0, 0, 5], fov: 45 }} dpr={[1, 2]}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <Knot />
      <OrbitControls enableZoom={false} />
    </Canvas>
  );
}
