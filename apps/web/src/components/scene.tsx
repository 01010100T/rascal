"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";

/** Torus knot wireframe merah — elemen visual utama hero. */
function Knot() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (!ref.current) {
      return;
    }
    ref.current.rotation.x += delta * 0.15;
    ref.current.rotation.y += delta * 0.2;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.15;
  });
  return (
    <mesh ref={ref}>
      <torusKnotGeometry args={[1.15, 0.32, 180, 24]} />
      <meshBasicMaterial color="#b91c1c" opacity={0.5} transparent wireframe />
    </mesh>
  );
}

/** Inti icosahedron gelap di dalam knot. */
function InnerCore() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y -= delta * 0.1;
    }
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.75, 1]} />
      <meshBasicMaterial color="#44403c" opacity={0.7} transparent wireframe />
    </mesh>
  );
}

/** Partikel debu beterbangan di latar. */
function Particles({ count = 500 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < arr.length; i += 1) {
      arr[i] = (Math.random() - 0.5) * 14;
    }
    return arr;
  }, [count]);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.015;
    }
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute args={[positions, 3]} attach="attributes-position" />
      </bufferGeometry>
      <pointsMaterial
        color="#ef4444"
        depthWrite={false}
        opacity={0.8}
        size={0.035}
        sizeAttenuation
        transparent
      />
    </points>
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
      <Particles />
    </Canvas>
  );
}
