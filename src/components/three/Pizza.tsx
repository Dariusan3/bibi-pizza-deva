"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/story";
import { basilGeometry, crustGeometry, mushroomSliceGeometry, sectorGeometry } from "./geometry";
import { cheeseBump, cheeseTexture, doughTexture, salamiTexture, tomatoTexture } from "./textures";

export const PIZZA_R = 1.6;
const N = 8;
const ARC = (Math.PI * 2) / N;

type TType = "mozz" | "salami" | "tomato" | "mushroom" | "basil";
type Top = {
  type: TType;
  pos: THREE.Vector3;
  rotY: number;
  scale: number;
  lift: number;
  spin: THREE.Vector3;
  drift: number;
};

const RADIUS: Record<TType, number> = { mozz: 0.14, salami: 0.22, tomato: 0.17, mushroom: 0.17, basil: 0.18 };
const HEIGHT: Record<TType, number> = { mozz: 0.175, salami: 0.185, tomato: 0.19, mushroom: 0.2, basil: 0.215 };
const COUNT: Record<TType, number> = { mozz: 9, salami: 9, tomato: 6, mushroom: 7, basil: 7 };

function layout(seed: number) {
  const rnd = mulberry32(seed);
  const placed: { x: number; y: number; r: number; layer: number }[] = [];
  const bySlice: Top[][] = Array.from({ length: N }, () => []);
  const order: TType[] = ["mozz", "salami", "tomato", "mushroom", "basil"];
  order.forEach((type, layer) => {
    let n = 0,
      tries = 0;
    while (n < COUNT[type] && tries < 900) {
      tries++;
      const r = RADIUS[type];
      const rho = Math.sqrt(rnd()) * (PIZZA_R - 0.3 - r * 0.6);
      const phi = rnd() * Math.PI * 2;
      const x = Math.cos(phi) * rho,
        y = Math.sin(phi) * rho;
      // allow overlap only across layers, and only partially
      const clash = placed.some((p) => {
        const d = Math.hypot(p.x - x, p.y - y);
        return p.layer === layer ? d < (p.r + r) * 1.02 : d < (p.r + r) * 0.45;
      });
      if (clash) continue;
      placed.push({ x, y, r, layer });
      n++;
      const si = Math.floor((((phi % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / ARC);
      const mid = si * ARC + ARC / 2;
      const lphi = phi - mid; // local to the slice pivot (+x = bisector)
      bySlice[si].push({
        type,
        pos: new THREE.Vector3(Math.cos(lphi) * rho, HEIGHT[type], -Math.sin(lphi) * rho),
        rotY: rnd() * Math.PI * 2,
        scale: 0.85 + rnd() * 0.3,
        lift: 0.55 + rnd() * 1.5 + layer * 0.12,
        spin: new THREE.Vector3((rnd() - 0.5) * 5, (rnd() - 0.5) * 4, (rnd() - 0.5) * 5),
        drift: 0.1 + rnd() * 0.45,
      });
    }
  });
  return bySlice;
}

const perSlice = (f: (a0: number, mid: number) => THREE.BufferGeometry) =>
  Array.from({ length: N }, (_, i) => f(i * ARC, i * ARC + ARC / 2));

export function Pizza({ explode, high }: { explode: { current: number }; high: boolean }) {
  const slices = useRef<(THREE.Group | null)[]>([]);
  const tops = useRef<(THREE.Object3D | null)[][]>(Array.from({ length: N }, () => []));

  const assets = useMemo(() => {
    const cheeseMap = cheeseTexture(9);
    const bump = cheeseBump(9);
    const dough = doughTexture(4);
    // ExtrudeGeometry caps use the raw shape coords as UVs, spanning [-R, R]
    for (const t of [cheeseMap, bump]) {
      t.repeat.set(1 / (2 * (PIZZA_R - 0.17)), 1 / (2 * (PIZZA_R - 0.17)));
      t.offset.set(0.5, 0.5);
    }
    dough.repeat.set(1 / (2 * PIZZA_R), 1 / (2 * PIZZA_R));
    dough.offset.set(0.5, 0.5);
    const crustMap = doughTexture(8);
    crustMap.wrapS = crustMap.wrapT = THREE.RepeatWrapping;
    crustMap.repeat.set(0.6, 3);

    const m = {
      dough: new THREE.MeshStandardMaterial({ map: dough, roughness: 0.85, color: "#f1d2a0" }),
      crust: new THREE.MeshStandardMaterial({ map: crustMap, roughness: 0.72, color: "#f0c68a", bumpMap: crustMap, bumpScale: 0.6 }),
      cheese: new THREE.MeshPhysicalMaterial({
        map: cheeseMap,
        bumpMap: bump,
        bumpScale: 2.2,
        roughness: 0.42,
        sheen: 0.4,
        sheenColor: new THREE.Color("#ffe1a8"),
        clearcoat: 0.25,
        clearcoatRoughness: 0.5,
        emissive: new THREE.Color("#3a1200"),
        emissiveIntensity: 0.35,
      }),
      salamiCap: new THREE.MeshStandardMaterial({ map: salamiTexture(5), roughness: 0.38, metalness: 0.02 }),
      salamiSide: new THREE.MeshStandardMaterial({ color: "#4a0f0b", roughness: 0.5 }),
      tomatoCap: new THREE.MeshPhysicalMaterial({ map: tomatoTexture(6), roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.25 }),
      tomatoSide: new THREE.MeshStandardMaterial({ color: "#b8231a", roughness: 0.3 }),
      mushroom: new THREE.MeshStandardMaterial({ color: "#d9c3a0", roughness: 0.75 }),
      basil: new THREE.MeshPhysicalMaterial({ color: "#2e6e2a", roughness: 0.35, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color("#8fd47a"), side: THREE.DoubleSide }),
      mozz: new THREE.MeshPhysicalMaterial({ color: "#f7efdf", roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#fff6e0"), emissive: new THREE.Color("#2a1a08"), emissiveIntensity: 0.2 }),
    };

    const g = {
      salami: new THREE.CylinderGeometry(0.22, 0.22, 0.035, 32),
      tomato: new THREE.CylinderGeometry(0.17, 0.17, 0.04, 28),
      mushroom: mushroomSliceGeometry(),
      basil: basilGeometry(),
      mozz: new THREE.SphereGeometry(0.14, 22, 14).scale(1, 0.32, 1),
      // built at their real angle (so UVs stay continuous across the whole pie),
      // then rotated back so each slice's bisector is local +x
      dough: perSlice((a0, mid) => sectorGeometry(PIZZA_R, a0, a0 + ARC, 0.07, 0.04).rotateY(-mid)),
      cheese: perSlice((a0, mid) => sectorGeometry(PIZZA_R - 0.17, a0, a0 + ARC, 0.012, 0.014).rotateY(-mid)),
      crust: perSlice((a0, mid) => crustGeometry(PIZZA_R - 0.1, 0.135, a0, ARC).rotateY(-mid)),
      cap: new THREE.SphereGeometry(0.135, 14, 10).scale(1, 0.78, 1),
    };
    return { m, g, layout: layout(2026) };
  }, []);

  const { m, g } = assets;

  useFrame((state) => {
    const e = explode.current;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < N; i++) {
      const s = slices.current[i];
      if (!s) continue;
      // slices slide out along their bisector and tilt their outer edge up
      s.position.x = e * 0.95;
      s.position.y = e * 0.18 + Math.sin(t * 1.3 + i) * 0.03 * e;
      s.rotation.z = e * 0.16;
      s.rotation.x = Math.sin(t * 0.9 + i * 1.7) * 0.05 * e;
      const list = assets.layout[i];
      const objs = tops.current[i];
      for (let k = 0; k < list.length; k++) {
        const o = objs[k];
        if (!o) continue;
        const d = list[k];
        const ee = Math.pow(e, 1.25);
        o.position.set(
          d.pos.x + ee * d.drift,
          d.pos.y + ee * d.lift + Math.sin(t * 1.7 + k) * 0.05 * ee,
          d.pos.z + ee * d.drift * 0.4 * Math.sin(k),
        );
        o.rotation.set(ee * d.spin.x + Math.sin(t + k) * 0.2 * ee, d.rotY + ee * d.spin.y, ee * d.spin.z);
      }
    }
  });

  const shadow = high;

  return (
    <group>
      {Array.from({ length: N }).map((_, i) => (
        <group key={i} rotation-y={i * ARC + ARC / 2}>
          <group ref={(el) => void (slices.current[i] = el)}>
            <mesh geometry={g.dough[i]} material={m.dough} castShadow={shadow} receiveShadow={shadow} position-y={0.04} />
            <mesh geometry={g.cheese[i]} material={m.cheese} receiveShadow={shadow} position-y={0.135} />
            <mesh geometry={g.crust[i]} material={m.crust} castShadow={shadow} receiveShadow={shadow} position-y={0.14} />
            {[-ARC / 2, ARC / 2].map((a, k) => (
              <mesh
                key={k}
                geometry={g.cap}
                material={m.crust}
                position={[Math.cos(a) * (PIZZA_R - 0.1), 0.14, -Math.sin(a) * (PIZZA_R - 0.1)]}
              />
            ))}
            {assets.layout[i].map((d, k) => {
              const ref = (el: THREE.Object3D | null) => void (tops.current[i][k] = el);
              const sc = d.scale;
              switch (d.type) {
                case "salami":
                  return <mesh key={k} ref={ref} geometry={g.salami} material={[m.salamiSide, m.salamiCap, m.salamiCap]} scale={sc} castShadow={shadow} />;
                case "tomato":
                  return <mesh key={k} ref={ref} geometry={g.tomato} material={[m.tomatoSide, m.tomatoCap, m.tomatoCap]} scale={sc} castShadow={shadow} />;
                case "mushroom":
                  return <mesh key={k} ref={ref} geometry={g.mushroom} material={m.mushroom} scale={sc} castShadow={shadow} />;
                case "basil":
                  return <mesh key={k} ref={ref} geometry={g.basil} material={m.basil} scale={sc * 1.1} castShadow={shadow} />;
                default:
                  return <mesh key={k} ref={ref} geometry={g.mozz} material={m.mozz} scale={sc} castShadow={shadow} />;
              }
            })}
          </group>
        </group>
      ))}
    </group>
  );
}
