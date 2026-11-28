"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32, seg, story } from "@/lib/story";
import { basilGeometry, wholeMushroomGeometry } from "./geometry";
import { salamiTexture, tomatoTexture } from "./textures";

type Kind = "tomato" | "tomatoHalf" | "basil" | "mushroom" | "salami" | "mozz";
const KINDS: Kind[] = ["tomato", "basil", "mushroom", "salami", "mozz", "tomatoHalf", "basil", "salami", "mozz", "mushroom", "tomato", "basil", "tomatoHalf", "mozz"];

/**
 * Whole ingredients orbiting the pizza. They drift in the hero, swirl in
 * during the explode chapter, then dive into the pie when it reassembles.
 */
export function Floaters({ count, target, spread = 1, follow = false }: { count: number; target: React.RefObject<THREE.Group | null>; spread?: number; follow?: boolean }) {
  const cx = useRef(0);
  const cy = useRef(0);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const home = useMemo(() => new THREE.Vector3(), []);

  const data = useMemo(() => {
    const rnd = mulberry32(77);
    return KINDS.slice(0, count).map((kind, i) => {
      const a = (i / count) * Math.PI * 2 + rnd() * 0.4;
      return {
        kind,
        a,
        r: 2.5 + rnd() * 1.3,
        y: -1.1 + rnd() * 2.5,
        z: -1.2 + rnd() * 1.8,
        speed: 0.05 + rnd() * 0.06,
        bob: rnd() * 6,
        spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.9),
        scale: 0.75 + rnd() * 0.45,
        delay: rnd() * 0.06,
      };
    });
  }, [count]);

  const assets = useMemo(() => {
    const m = {
      tomato: new THREE.MeshPhysicalMaterial({ color: "#d42a1a", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.12 }),
      calyx: new THREE.MeshStandardMaterial({ color: "#3d6b25", roughness: 0.6 }),
      tomatoCap: new THREE.MeshPhysicalMaterial({ map: tomatoTexture(21), roughness: 0.2, clearcoat: 0.9 }),
      tomatoSide: new THREE.MeshStandardMaterial({ color: "#c0241a", roughness: 0.3 }),
      basil: new THREE.MeshPhysicalMaterial({ color: "#2f7a2c", roughness: 0.3, clearcoat: 0.7, sheen: 0.6, sheenColor: new THREE.Color("#a6e58e"), side: THREE.DoubleSide }),
      mushroom: new THREE.MeshStandardMaterial({ color: "#e2cfae", roughness: 0.8 }),
      salamiCap: new THREE.MeshStandardMaterial({ map: salamiTexture(13), roughness: 0.35 }),
      salamiSide: new THREE.MeshStandardMaterial({ color: "#4a0f0b", roughness: 0.5 }),
      mozz: new THREE.MeshPhysicalMaterial({ color: "#f8f1e2", roughness: 0.4, sheen: 0.8, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0.3 }),
    };
    const g = {
      tomato: new THREE.SphereGeometry(0.3, 32, 24).scale(1, 0.86, 1),
      calyx: new THREE.ConeGeometry(0.035, 0.24, 5).rotateZ(Math.PI / 2).translate(0.1, 0, 0),
      tomatoHalf: new THREE.CylinderGeometry(0.32, 0.32, 0.1, 36),
      basil: basilGeometry(),
      mushroom: wholeMushroomGeometry(),
      salami: new THREE.CylinderGeometry(0.34, 0.34, 0.05, 36),
      mozz: new THREE.SphereGeometry(0.26, 32, 24),
    };
    return { m, g };
  }, []);
  const { m, g } = assets;

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = story.progress;
    // swirl tighter + faster while the pizza is apart
    const swirl = seg(p, 0.25, 0.5) * (1 - seg(p, 0.6, 0.72));
    // dive into the pizza while it reassembles
    const gather = seg(p, 0.6, 0.78);
    const pz = target.current;
    // orbit around the pizza's horizontal position so the copy column stays clear
    if (follow && pz) cx.current = THREE.MathUtils.damp(cx.current, pz.position.x * 0.85, 2.5, dt);
    if (!follow && pz) cy.current = THREE.MathUtils.damp(cy.current, pz.position.y, 2.5, dt);
    for (let i = 0; i < data.length; i++) {
      const o = refs.current[i];
      if (!o) continue;
      const d = data[i];
      const gi = seg(gather, d.delay, 0.75 + d.delay);
      const ang = d.a + t * d.speed * (1 + swirl * 2.2) + p * 2.4;
      const rad = d.r * (1 - swirl * 0.22);
      const bob = Math.sin(t * 0.8 + d.bob) * 0.18;
      tmp.set(cx.current + Math.cos(ang) * rad * spread * (follow ? 0.72 : 1), cy.current + (d.y * (1 - swirl * 0.35) + bob) * (follow ? 1 : 0.55), d.z + Math.sin(ang) * rad * 0.45);
      if (pz && gi > 0) {
        home.set(0, 0.3, 0).applyMatrix4(pz.matrixWorld);
        tmp.lerp(home, gi);
      }
      o.position.copy(tmp);
      if (!story.reduced) {
        o.rotation.x += d.spin.x * dt * (1 + swirl * 3);
        o.rotation.y += d.spin.y * dt * (1 + swirl * 3);
        o.rotation.z += d.spin.z * dt;
      }
      const s = d.scale * (0.55 + spread * 0.45) * (1 - gi) * (1 - story.exit);
      o.scale.setScalar(Math.max(0.0001, s));
      o.visible = s > 0.002;
    }
  });

  return (
    <group>
      {data.map((d, i) => (
        <group key={i} ref={(el) => void (refs.current[i] = el)} rotation={[d.bob, d.bob * 2, 0]}>
          {d.kind === "tomato" && (
            <>
              <mesh geometry={g.tomato} material={m.tomato} />
              {[0, 1, 2, 3, 4].map((k) => (
                <mesh key={k} geometry={g.calyx} material={m.calyx} position-y={0.25} rotation-y={(k / 5) * Math.PI * 2} rotation-z={0.25} />
              ))}
            </>
          )}
          {d.kind === "tomatoHalf" && <mesh geometry={g.tomatoHalf} material={[m.tomatoSide, m.tomatoCap, m.tomatoSide]} />}
          {d.kind === "basil" && <mesh geometry={g.basil} material={m.basil} scale={2.1} />}
          {d.kind === "mushroom" && <mesh geometry={g.mushroom} material={m.mushroom} />}
          {d.kind === "salami" && <mesh geometry={g.salami} material={[m.salamiSide, m.salamiCap, m.salamiCap]} />}
          {d.kind === "mozz" && <mesh geometry={g.mozz} material={m.mozz} />}
        </group>
      ))}
    </group>
  );
}
