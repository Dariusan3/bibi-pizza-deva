"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { lerp, seg, story } from "@/lib/story";
import { Pizza } from "./Pizza";
import { Floaters } from "./Floaters";
import { Embers } from "./Embers";

/**
 * Keyframes for the pizza across the story track.
 *  p 0.00  hero: tilted, to the right, slowly turning
 *  p 0.25  comes toward the viewer
 *  p 0.45  toppings lift off, slices separate
 *  p 0.62  apart, swings left, spins
 *  p 0.80  everything falls back: whole pizza
 *  p 1.00  centred, rising into the menu curtain
 */
type K = { p: number; x: number; y: number; z: number; rx: number; s: number; e: number };
const DESK: K[] = [
  { p: 0, x: 1.5, y: -0.15, z: -0.6, rx: 0.6, s: 0.92, e: 0 },
  { p: 0.25, x: 1.55, y: -0.1, z: 0.5, rx: 0.95, s: 0.85, e: 0 },
  { p: 0.45, x: -1.8, y: 0.05, z: -1.0, rx: 1.05, s: 0.7, e: 1 },
  { p: 0.62, x: -1.8, y: 0, z: -0.9, rx: 1.0, s: 0.7, e: 1 },
  { p: 0.8, x: 1.5, y: -0.1, z: 0, rx: 0.7, s: 0.82, e: 0 },
  { p: 1, x: 1.3, y: -0.25, z: 0.2, rx: 1.1, s: 0.85, e: 0 },
];
const MOBILE: K[] = [
  { p: 0, x: 0, y: 1.15, z: 0, rx: 0.62, s: 0.58, e: 0 },
  { p: 0.25, x: 0, y: 0.35, z: 1.4, rx: 0.95, s: 0.66, e: 0 },
  { p: 0.45, x: 0, y: 0.45, z: 0.2, rx: 1.05, s: 0.56, e: 1 },
  { p: 0.62, x: 0, y: 0.4, z: 0.1, rx: 1.0, s: 0.56, e: 1 },
  { p: 0.8, x: 0, y: 0.5, z: 0.3, rx: 0.7, s: 0.66, e: 0 },
  { p: 1, x: 0, y: 0, z: 1.0, rx: 1.2, s: 0.72, e: 0 },
];

function sample(ks: K[], p: number): K {
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i],
      b = ks[i + 1];
    if (p <= b.p) {
      const t = seg(p, a.p, b.p);
      return {
        p,
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t),
        z: lerp(a.z, b.z, t),
        rx: lerp(a.rx, b.rx, t),
        s: lerp(a.s, b.s, t),
        e: lerp(a.e, b.e, t),
      };
    }
  }
  return ks[ks.length - 1];
}

export function Scene({ mobile, high }: { mobile: boolean; high: boolean }) {
  const pizza = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const explode = useRef(0);
  const spin = useRef(0);
  const sp = useRef(0); // smoothed progress
  const sx = useRef(0); // smoothed exit
  const readySent = useRef(false);

  useFrame((state, dt) => {
    const d = Math.min(dt, 1 / 20);
    sp.current = THREE.MathUtils.damp(sp.current, story.progress, 5, d);
    sx.current = THREE.MathUtils.damp(sx.current, story.exit, 6, d);
    const k = sample(mobile ? MOBILE : DESK, sp.current);
    const ex = sx.current;
    explode.current = k.e;

    if (!story.reduced) spin.current += d * (0.16 + k.e * 0.25);
    const g = pizza.current!;
    g.position.set(k.x * (1 - ex), k.y + ex * 3.4, k.z - ex * 0.6);
    g.scale.setScalar(k.s * (1 - ex * 0.35));
    tilt.current!.rotation.x = k.rx + ex * 0.6;
    // scroll contributes a full extra turn and a half across the story
    g.rotation.y = 0;
    tilt.current!.rotation.z = Math.sin(sp.current * Math.PI * 2) * 0.12;
    const turn = spin.current + sp.current * Math.PI * 3 + seg(sp.current, 0.55, 0.75) * Math.PI;
    (tilt.current!.children[0] as THREE.Object3D).rotation.y = turn;

    // pointer parallax on the camera
    const camera = state.camera;
    const tx = story.reduced ? 0 : story.px * 0.35;
    const ty = story.reduced ? 0 : story.py * 0.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 3, d);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.55 + ty, 3, d);
    camera.lookAt(0, 0, 0);

    if (!readySent.current) {
      readySent.current = true;
      requestAnimationFrame(() => window.dispatchEvent(new Event("scene-ready")));
    }
  });

  return (
    <>
      <hemisphereLight args={["#ffd6a8", "#2a120a", 0.55]} />
      <directionalLight
        position={[-3.5, 5.5, 4]}
        intensity={2.6}
        color="#ffd2a0"
        castShadow={high}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <directionalLight position={[4, 1.5, -4]} intensity={3.2} color="#ff6a2e" />
      <pointLight position={[0, -2, 2]} intensity={14} distance={8} color="#ff7a2a" />
      <pointLight position={[-4, 2, -2]} intensity={6} distance={10} color="#ffb347" />

      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#ffcf9a" position={[-3, 4, 3]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={3} color="#ff5a22" position={[4, 0, -3]} scale={[3, 6, 1]} />
        <Lightformer form="ring" intensity={1.2} color="#ffe2b8" position={[0, 5, 0]} scale={4} />
      </Environment>

      <group ref={pizza}>
        <group ref={tilt}>
          <group>
            <Pizza explode={explode} high={high} />
          </group>
        </group>
      </group>

      <Floaters count={mobile ? 9 : 12} target={pizza} spread={mobile ? 0.55 : 0.8} follow={!mobile} />
      <Embers count={mobile ? 90 : 240} />
    </>
  );
}
