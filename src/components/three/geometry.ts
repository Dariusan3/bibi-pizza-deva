import * as THREE from "three";

/** Flat sector solid (a pizza slice layer), lying in XZ, top facing +Y. */
export function sectorGeometry(r: number, a0: number, a1: number, depth: number, bevel: number, segments = 18) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absarc(0, 0, r, a0, a1, false);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 1.2,
    bevelSegments: 3,
    curveSegments: segments,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Crust arc for one slice: a torus segment in XZ starting at angle a0. */
export function crustGeometry(radius: number, tube: number, a0: number, arc: number) {
  const g = new THREE.TorusGeometry(radius, tube, 14, 20, arc);
  g.rotateZ(a0);
  g.rotateX(-Math.PI / 2);
  // squash the crust a bit: puffy but not a bicycle tyre
  g.scale(1, 0.78, 1);
  return g;
}

export function basilGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.2);
  s.bezierCurveTo(0.16, -0.12, 0.13, 0.08, 0, 0.21);
  s.bezierCurveTo(-0.13, 0.08, -0.16, -0.12, 0, -0.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 });
  // gentle fold along the midrib
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, p.getZ(i) + Math.abs(x) * 0.18);
  }
  g.computeVertexNormals();
  g.rotateX(-Math.PI / 2);
  return g;
}

export function mushroomSliceGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.045, -0.12);
  s.lineTo(-0.05, -0.01);
  s.bezierCurveTo(-0.14, -0.02, -0.19, 0.0, -0.17, 0.05);
  s.bezierCurveTo(-0.14, 0.15, 0.14, 0.15, 0.17, 0.05);
  s.bezierCurveTo(0.19, 0.0, 0.14, -0.02, 0.05, -0.01);
  s.lineTo(0.045, -0.12);
  s.bezierCurveTo(0.02, -0.135, -0.02, -0.135, -0.045, -0.12);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 14 });
  g.rotateX(-Math.PI / 2);
  return g;
}

export function wholeMushroomGeometry() {
  const pts: THREE.Vector2[] = [];
  // lathe profile: stem then cap
  pts.push(new THREE.Vector2(0.0, -0.32));
  pts.push(new THREE.Vector2(0.1, -0.32));
  pts.push(new THREE.Vector2(0.085, -0.15));
  pts.push(new THREE.Vector2(0.09, -0.02));
  pts.push(new THREE.Vector2(0.24, -0.03));
  pts.push(new THREE.Vector2(0.33, 0.02));
  pts.push(new THREE.Vector2(0.31, 0.12));
  pts.push(new THREE.Vector2(0.22, 0.22));
  pts.push(new THREE.Vector2(0.1, 0.27));
  pts.push(new THREE.Vector2(0.0, 0.28));
  return new THREE.LatheGeometry(pts, 32);
}
