"use client";

import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as THREE from "three";
import { story } from "@/lib/story";
import { Scene } from "./Scene";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** The fixed full-viewport 3D layer behind the story track. */
export default function Experience() {
  const [env, setEnv] = useState<{ mobile: boolean; high: boolean; ok: boolean } | null>(null);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    const mobile = matchMedia("(max-width: 767px)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency ?? 4;
    const ok = hasWebGL();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe needs the DOM
    setEnv({ mobile, high: !mobile && !coarse && cores >= 6, ok });
    if (!ok) window.dispatchEvent(new Event("scene-ready"));

    const onMove = (e: PointerEvent) => {
      story.px = (e.clientX / innerWidth) * 2 - 1;
      story.py = -((e.clientY / innerHeight) * 2 - 1);
    };
    const onActive = (e: Event) => setRunning((e as CustomEvent<boolean>).detail);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("story-active", onActive);
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("story-active", onActive);
    };
  }, []);

  if (!env?.ok) return null;

  return (
    <Canvas
      aria-hidden
      frameloop={running ? "always" : "never"}
      shadows={env.high ? "percentage" : false}
      dpr={env.mobile ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.55, 6.2], fov: env.mobile ? 50 : 34, near: 0.1, far: 50 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <AdaptiveDpr pixelated={false} />
      <Scene mobile={env.mobile} high={env.high} />
    </Canvas>
  );
}
