import * as THREE from "three";
import { mulberry32 } from "@/lib/story";

/**
 * Procedural canvas textures. No image downloads: the whole pizza is
 * painted at runtime, so the hero costs zero network bytes beyond the JS.
 */

type Paint = (ctx: CanvasRenderingContext2D, s: number, rnd: () => number) => void;

function make(size: number, seed: number, paint: Paint, srgb = true) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  paint(ctx, size, mulberry32(seed));
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rnd: () => number, pts = 9) {
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const rr = r * (0.7 + rnd() * 0.5);
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else {
      const pa = ((i - 0.5) / pts) * Math.PI * 2;
      const cr = r * (0.8 + rnd() * 0.5);
      ctx.quadraticCurveTo(x + Math.cos(pa) * cr, y + Math.sin(pa) * cr, px, py);
    }
  }
  ctx.closePath();
}

function speckle(ctx: CanvasRenderingContext2D, s: number, rnd: () => number, n: number, color: string, rMin: number, rMax: number, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.ellipse(rnd() * s, rnd() * s, rMin + rnd() * (rMax - rMin), rMin + rnd() * (rMax - rMin), rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** cheese over sauce, top-down, mapped across the whole pizza disc */
export const cheeseTexture = (seed = 7) =>
  make(1024, seed, (ctx, s, rnd) => {
    // sauce base
    const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.1, s / 2, s / 2, s * 0.55);
    g.addColorStop(0, "#b5321c");
    g.addColorStop(1, "#8f2213");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, rnd, 500, "#d1472a", 2, 9, 0.5);
    speckle(ctx, s, rnd, 260, "#6e1a0e", 2, 6, 0.5);

    // melted mozzarella pools
    ctx.filter = "blur(3px)";
    for (let i = 0; i < 48; i++) {
      const x = rnd() * s,
        y = rnd() * s;
      const r = s * (0.045 + rnd() * 0.075);
      blob(ctx, x, y, r, rnd, 10);
      ctx.fillStyle = rnd() > 0.5 ? "#f6e3b4" : "#f1d79c";
      ctx.fill();
    }
    ctx.filter = "none";

    // blistered, browned bubbles
    for (let i = 0; i < 90; i++) {
      const x = rnd() * s,
        y = rnd() * s,
        r = 4 + rnd() * 16;
      const bg = ctx.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, "rgba(150,72,22,0.85)");
      bg.addColorStop(0.6, "rgba(200,120,45,0.45)");
      bg.addColorStop(1, "rgba(220,150,70,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // oil sheen
    speckle(ctx, s, rnd, 140, "#ffb347", 2, 7, 0.35);
    // dried oregano
    speckle(ctx, s, rnd, 220, "#3f4a1d", 0.8, 2.2, 0.75);
  });

/** bump map for the cheese: pools raised, sauce low */
export const cheeseBump = (seed = 7) =>
  make(
    512,
    seed,
    (ctx, s, rnd) => {
      ctx.fillStyle = "#333";
      ctx.fillRect(0, 0, s, s);
      ctx.filter = "blur(6px)";
      for (let i = 0; i < 48; i++) {
        blob(ctx, rnd() * s, rnd() * s, s * (0.045 + rnd() * 0.075), rnd, 10);
        ctx.fillStyle = "#bbb";
        ctx.fill();
      }
      ctx.filter = "none";
      speckle(ctx, s, rnd, 200, "#fff", 1, 4, 0.4);
    },
    false,
  );

export const doughTexture = (seed = 3) =>
  make(512, seed, (ctx, s, rnd) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, s * 0.2, s / 2, s / 2, s * 0.6);
    g.addColorStop(0, "#e9bb6f");
    g.addColorStop(0.7, "#d39448");
    g.addColorStop(1, "#a9662a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, rnd, 600, "#f5d08e", 1, 4, 0.45);
    speckle(ctx, s, rnd, 260, "#8a4b1c", 1, 5, 0.45);
    // leopard char spots
    for (let i = 0; i < 40; i++) {
      const x = rnd() * s,
        y = rnd() * s,
        r = 3 + rnd() * 10;
      const bg = ctx.createRadialGradient(x, y, 0, x, y, r);
      bg.addColorStop(0, "rgba(45,22,10,0.9)");
      bg.addColorStop(1, "rgba(90,45,15,0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // flour dusting
    speckle(ctx, s, rnd, 180, "#fff2d6", 0.6, 1.8, 0.5);
  });

export const salamiTexture = (seed = 11) =>
  make(256, seed, (ctx, s, rnd) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "#a82a20");
    g.addColorStop(0.82, "#8e1f18");
    g.addColorStop(0.92, "#5c1410");
    g.addColorStop(1, "#3d0d0a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s * 0.9, rnd, 70, "#efb3a0", 2, 6, 0.85);
    speckle(ctx, s, rnd, 90, "#5a120d", 1, 3, 0.6);
  });

export const tomatoTexture = (seed = 19) =>
  make(256, seed, (ctx, s) => {
    const c = s / 2;
    ctx.fillStyle = "#c92a1c";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#e23a26";
    ctx.beginPath();
    ctx.arc(c, c, s * 0.47, 0, Math.PI * 2);
    ctx.fill();
    // locular chambers
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const x = c + Math.cos(a) * s * 0.24;
      const y = c + Math.sin(a) * s * 0.24;
      ctx.fillStyle = "#f77a4f";
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.14, s * 0.1, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd36b";
      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a + k) * 8, y + Math.sin(a + k) * 8, 4, 2.4, a + k, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#ef5a3a";
    ctx.beginPath();
    ctx.arc(c, c, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  });

export const spriteTexture = () =>
  make(64, 1, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,240,210,1)");
    g.addColorStop(0.25, "rgba(255,170,80,0.85)");
    g.addColorStop(1, "rgba(255,90,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
