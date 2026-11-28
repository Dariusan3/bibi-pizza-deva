"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, story } from "@/lib/story";
import { spriteTexture } from "./textures";

/** Rising oven embers and floating flour dust. Additive, cheap. */
export function Embers({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, speeds, mat } = useMemo(() => {
    const rnd = mulberry32(5);
    const pos = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 13;
      pos[i * 3 + 1] = (rnd() - 0.5) * 9;
      pos[i * 3 + 2] = -3 + rnd() * 5;
      speeds[i] = 0.08 + rnd() * 0.35;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.07,
      map: spriteTexture(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color("#ffb070"),
      opacity: 0.85,
      sizeAttenuation: true,
    });
    return { geo, speeds, mat };
  }, [count]);

  useFrame((state, dt) => {
    const pts = ref.current;
    if (story.reduced || !pts) return;
    const a = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = a.array as Float32Array;
    const t = state.clock.elapsedTime;
    const boost = Math.abs(story.progress - 0.45) < 0.15 ? 2.2 : 1;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i] * dt * boost;
      arr[i * 3] += Math.sin(t * 0.5 + i) * 0.002;
      if (arr[i * 3 + 1] > 4.5) arr[i * 3 + 1] = -4.5;
    }
    a.needsUpdate = true;
    (pts.material as THREE.PointsMaterial).opacity = 0.85 * (1 - story.exit);
  });

  return <points ref={ref} geometry={geo} material={mat} />;
}
