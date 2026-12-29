"use client";

import { Float, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";

/**
 * Torus knot wireframe merah — elemen visual utama hero.
 * Float (drei) memberi animasi mengambang; rotasi tetap via useFrame.
 */
function Knot() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!ref.current) {
      return;
    }
    ref.current.rotation.x += delta * 0.15;
    ref.current.rotation.y += delta * 0.2;
  });
  return (
    <Float
      floatIntensity={0.6}
      floatingRange={[-0.15, 0.15]}
      rotationIntensity={0.4}
      speed={1.5}
    >
      <mesh ref={ref}>
        <torusKnotGeometry args={[1.15, 0.32, 180, 24]} />
        <meshBasicMaterial
          color="#b91c1c"
          opacity={0.5}
          transparent
          wireframe
        />
      </mesh>
    </Float>
  );
}

/** Inti icosahedron gelap di dalam knot — mengambang lebih pelan. */
function InnerCore() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y -= delta * 0.1;
    }
  });
  return (
    <Float
      floatIntensity={0.4}
      floatingRange={[-0.1, 0.1]}
      rotationIntensity={0.2}
      speed={1}
    >
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.75, 1]} />
        <meshBasicMaterial
          color="#44403c"
          opacity={0.7}
          transparent
          wireframe
        />
      </mesh>
    </Float>
  );
}

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 50 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
    >
      <Knot />
      <InnerCore />
      {/* Partikel debu via Sparkles (drei) — menggantikan points manual */}
      <Sparkles
        color="#ef4444"
        count={90}
        opacity={0.5}
        scale={12}
        size={2}
        speed={0.3}
      />
    </Canvas>
  );
}
