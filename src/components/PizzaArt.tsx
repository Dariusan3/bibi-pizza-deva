import { useId } from "react";
import type { MenuItem, Topping } from "@/data/menu";
import { mulberry32 } from "@/lib/story";

/**
 * Flat-lay illustration used wherever a real photo is still missing.
 * Deterministic from `seed`, so server and client render identical SVG.
 */

const f = (n: number) => Math.round(n * 10) / 10;

function blobPath(cx: number, cy: number, r: number, rnd: () => number, pts = 8) {
  const p: [number, number][] = [];
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const rr = r * (0.72 + rnd() * 0.5);
    p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  let d = `M${f((p[0][0] + p[1][0]) / 2)},${f((p[0][1] + p[1][1]) / 2)}`;
  for (let i = 1; i <= pts; i++) {
    const c = p[i % pts],
      n = p[(i + 1) % pts];
    d += ` Q${f(c[0])},${f(c[1])} ${f((c[0] + n[0]) / 2)},${f((c[1] + n[1]) / 2)}`;
  }
  return d + "Z";
}

function place(rnd: () => number, n: number, maxR: number, minD: number, taken: [number, number, number][]) {
  const out: [number, number][] = [];
  let tries = 0;
  while (out.length < n && tries < 600) {
    tries++;
    const r = Math.sqrt(rnd()) * maxR;
    const a = rnd() * Math.PI * 2;
    const x = 200 + Math.cos(a) * r,
      y = 200 + Math.sin(a) * r;
    if (taken.some(([tx, ty, td]) => Math.hypot(tx - x, ty - y) < (td + minD) / 2)) continue;
    taken.push([x, y, minD]);
    out.push([x, y]);
  }
  return out;
}

const COUNTS: Record<Topping, number> = { salami: 8, mushroom: 7, basil: 6, tomato: 6, mozzarella: 7, olive: 9, pepper: 7, ham: 7, corn: 14 };
const SIZE: Record<Topping, number> = { salami: 46, mushroom: 38, basil: 36, tomato: 38, mozzarella: 40, olive: 18, pepper: 30, ham: 40, corn: 10 };

// Each topping owns its random stream: render must stay pure, otherwise a second
// render pass (StrictMode, hydration) reads different numbers than the server did.
function Top({ t, x, y, seed, id }: { t: Topping; x: number; y: number; seed: number; id: string }) {
  const rnd = mulberry32(seed);
  const rot = f(rnd() * 360);
  const tr = `translate(${f(x)} ${f(y)}) rotate(${rot})`;
  switch (t) {
    case "salami":
      return (
        <g transform={tr}>
          <circle r="22" fill={`url(#${id}-sal)`} stroke="#4a100c" strokeWidth="2.5" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <ellipse key={k} cx={f((rnd() - 0.5) * 26)} cy={f((rnd() - 0.5) * 26)} rx={f(1.6 + rnd() * 2)} ry={f(1.2 + rnd() * 1.6)} fill="#efb2a0" opacity=".9" />
          ))}
          <path d="M-14,-12 A18,18 0 0,1 6,-18" stroke="#fff" strokeOpacity=".25" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      );
    case "mushroom":
      return (
        <g transform={tr}>
          <path d="M-5,14 L-6,0 C-16,-1 -21,-3 -19,-8 C-15,-19 15,-19 19,-8 C21,-3 16,-1 6,0 L5,14 C2,16 -2,16 -5,14Z" fill="#e6d2ad" stroke="#9c7b52" strokeWidth="1.6" />
          <path d="M-14,-6 C-8,-12 8,-12 14,-6" stroke="#b89466" strokeWidth="1.2" fill="none" />
        </g>
      );
    case "basil":
      return (
        <g transform={tr}>
          <path d="M0,-20 C15,-12 13,8 0,20 C-13,8 -15,-12 0,-20Z" fill="#2f7a2c" />
          <path d="M0,-20 C15,-12 13,8 0,20" fill="#3d9137" />
          <path d="M0,-17 L0,18 M0,-6 L6,-10 M0,2 L-6,-2 M0,9 L5,6" stroke="#80c46c" strokeWidth="1.1" fill="none" strokeLinecap="round" />
        </g>
      );
    case "tomato":
      return (
        <g transform={tr}>
          <circle r="18" fill="#d0301f" />
          <circle r="15.5" fill="#e4472e" />
          {[0, 1, 2, 3].map((k) => {
            const a = (k / 4) * Math.PI * 2;
            return (
              <g key={k}>
                <ellipse cx={f(Math.cos(a) * 8)} cy={f(Math.sin(a) * 8)} rx="5.5" ry="4" transform={`rotate(${f((a * 180) / Math.PI)} ${f(Math.cos(a) * 8)} ${f(Math.sin(a) * 8)})`} fill="#f78a5c" />
                <circle cx={f(Math.cos(a) * 9)} cy={f(Math.sin(a) * 9)} r="1.3" fill="#ffd36b" />
              </g>
            );
          })}
        </g>
      );
    case "mozzarella":
      return (
        <g transform={tr}>
          <path d={blobPath(0, 0, 18, rnd, 7)} fill="#fbf3e2" />
          <path d={blobPath(-3, -3, 9, rnd, 6)} fill="#fff" opacity=".7" />
        </g>
      );
    case "olive":
      return (
        <g transform={tr}>
          <circle r="8" fill="#2a221d" />
          <circle r="3.2" fill="#7a1c12" />
          <path d="M-5,-4 A6,6 0 0,1 2,-7" stroke="#fff" strokeOpacity=".35" strokeWidth="1.4" fill="none" />
        </g>
      );
    case "pepper":
      return (
        <g transform={tr}>
          <path d="M-14,4 C-8,-10 8,-10 14,4" stroke="#3f8a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M-12,2 C-7,-8 7,-8 12,2" stroke="#6cbb5a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </g>
      );
    case "ham":
      return (
        <g transform={tr}>
          <path d={blobPath(0, 0, 19, rnd, 6)} fill="#e7988a" />
          <path d={blobPath(2, 1, 12, rnd, 6)} fill="#f2b3a6" />
        </g>
      );
    case "corn":
      return <ellipse transform={tr} rx="4.5" ry="3.4" fill="#f4c542" stroke="#d39a1c" strokeWidth=".8" />;
  }
}

export function PizzaSVG({ toppings, seed, className = "" }: { toppings: Topping[]; seed: number; className?: string }) {
  const id = useId().replace(/[:«»]/g, "");
  const rnd = mulberry32(seed);
  const cheese = Array.from({ length: 26 }, () => {
    const a = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * 125;
    return blobPath(200 + Math.cos(a) * r, 200 + Math.sin(a) * r, 22 + rnd() * 20, rnd, 9);
  });
  const blisters = Array.from({ length: 22 }, () => {
    const a = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * 140;
    return [200 + Math.cos(a) * r, 200 + Math.sin(a) * r, 3 + rnd() * 7] as const;
  });
  const crustSpots = Array.from({ length: 30 }, () => {
    const a = rnd() * Math.PI * 2;
    const r = 160 + rnd() * 22;
    return [200 + Math.cos(a) * r, 200 + Math.sin(a) * r, 2 + rnd() * 5] as const;
  });
  const taken: [number, number, number][] = [];
  const tops = toppings.flatMap((t) => place(rnd, COUNTS[t], 128, SIZE[t], taken).map(([x, y]) => ({ t, x, y })));
  // draw small things last so they sit on top
  tops.sort((a, b) => SIZE[b.t] - SIZE[a.t]);
  const cuts = rnd() * 45;
  const seeded = tops.map((p) => ({ ...p, seed: Math.floor(rnd() * 1e9) }));

  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Ilustrație pizza">
      <defs>
        <radialGradient id={`${id}-crust`} cx="50%" cy="46%" r="52%">
          <stop offset="78%" stopColor="#f0c27c" />
          <stop offset="88%" stopColor="#d99446" />
          <stop offset="97%" stopColor="#a35f26" />
          <stop offset="100%" stopColor="#6e3a16" />
        </radialGradient>
        <radialGradient id={`${id}-sauce`} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#cf3e22" />
          <stop offset="100%" stopColor="#8f2213" />
        </radialGradient>
        <radialGradient id={`${id}-sal`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#b8332a" />
          <stop offset="100%" stopColor="#7c1a14" />
        </radialGradient>
        <radialGradient id={`${id}-shine`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#fff6dc" stopOpacity=".28" />
          <stop offset="60%" stopColor="#fff6dc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop offset="60%" stopColor="#000" stopOpacity=".55" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="206" cy="214" rx="198" ry="194" fill={`url(#${id}-shadow)`} />
      <circle cx="200" cy="200" r="186" fill={`url(#${id}-crust)`} />
      {crustSpots.map(([x, y, r], i) => (
        <circle key={i} cx={f(x)} cy={f(y)} r={f(r)} fill="#5a2c10" opacity=".35" />
      ))}
      <path d={blobPath(200, 200, 160, mulberry32(seed + 1), 22)} fill={`url(#${id}-sauce)`} />
      {cheese.map((d, i) => (
        <path key={i} d={d} fill={i % 3 ? "#f6e2b0" : "#f1d595"} />
      ))}
      {blisters.map(([x, y, r], i) => (
        <circle key={i} cx={f(x)} cy={f(y)} r={f(r)} fill="#b66a28" opacity=".55" />
      ))}
      {seeded.map((p, i) => (
        <Top key={i} t={p.t} x={p.x} y={p.y} seed={p.seed} id={id} />
      ))}
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1="200" y1="22" x2="200" y2="378" transform={`rotate(${f(a + cuts)} 200 200)`} stroke="#5a1e0c" strokeOpacity=".22" strokeWidth="1.6" />
      ))}
      <circle cx="200" cy="200" r="186" fill={`url(#${id}-shine)`} />
    </svg>
  );
}

const SAUCE = { red: ["#c23b20", "#8f2213"], cream: ["#f3e6c8", "#d8c49a"], green: ["#6c9a3a", "#3f6a22"], orange: ["#f08a2c", "#c25a14"] } as const;
const DRINK = { amber: ["#e89a2c", "#9a4f10"], dark: ["#4a1d12", "#1a0a06"], lemon: ["#f2dc6a", "#c9a52a"], water: ["#cfe3e6", "#88a9b0"] } as const;

export function SauceSVG({ hue, seed, className = "" }: { hue: keyof typeof SAUCE; seed: number; className?: string }) {
  const id = useId().replace(/[:«»]/g, "");
  const rnd = mulberry32(seed);
  const [a, b] = SAUCE[hue];
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Ilustrație sos">
      <defs>
        <radialGradient id={`${id}-s`} cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
        <radialGradient id={`${id}-sh`}>
          <stop offset="60%" stopColor="#000" stopOpacity=".55" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="208" cy="216" rx="170" ry="166" fill={`url(#${id}-sh)`} />
      <circle cx="200" cy="200" r="150" fill="#2a1a12" />
      <circle cx="200" cy="200" r="138" fill="#3a251a" />
      <circle cx="200" cy="200" r="118" fill={`url(#${id}-s)`} />
      <path d={`M140,200 C150,${f(150 + rnd() * 20)} 250,150 260,200 C250,240 170,250 170,210`} stroke="#fff" strokeOpacity=".22" strokeWidth="7" fill="none" strokeLinecap="round" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={f(130 + rnd() * 140)} cy={f(130 + rnd() * 140)} r={f(1.2 + rnd() * 2.4)} fill={hue === "green" ? "#d8f0b0" : "#3f4a1d"} opacity=".7" />
      ))}
      <ellipse cx="160" cy="150" rx="40" ry="16" transform="rotate(-30 160 150)" fill="#fff" opacity=".12" />
    </svg>
  );
}

export function DrinkSVG({ hue, seed, className = "" }: { hue: keyof typeof DRINK; seed: number; className?: string }) {
  const id = useId().replace(/[:«»]/g, "");
  const rnd = mulberry32(seed);
  const [a, b] = DRINK[hue];
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label="Ilustrație băutură">
      <defs>
        <radialGradient id={`${id}-d`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </radialGradient>
        <radialGradient id={`${id}-sh`}>
          <stop offset="55%" stopColor="#000" stopOpacity=".5" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="212" cy="218" rx="160" ry="156" fill={`url(#${id}-sh)`} />
      <circle cx="200" cy="200" r="140" fill="#e9efe9" opacity=".14" />
      <circle cx="200" cy="200" r="130" fill={`url(#${id}-d)`} />
      {Array.from({ length: 3 }).map((_, i) => {
        const x = 150 + rnd() * 90,
          y = 150 + rnd() * 90;
        return <rect key={i} x={f(x - 26)} y={f(y - 26)} width="52" height="52" rx="12" transform={`rotate(${f(rnd() * 90)} ${f(x)} ${f(y)})`} fill="#fff" opacity=".22" stroke="#fff" strokeOpacity=".4" />;
      })}
      {hue !== "dark" && (
        <g transform="translate(250 150)">
          <circle r="34" fill="#f6e27a" />
          <circle r="29" fill="#fbf0a8" />
          {Array.from({ length: 8 }).map((_, k) => (
            <line key={k} x1="0" y1="0" x2={f(Math.cos((k / 8) * Math.PI * 2) * 28)} y2={f(Math.sin((k / 8) * Math.PI * 2) * 28)} stroke="#f2d24c" strokeWidth="2" />
          ))}
        </g>
      )}
      {Array.from({ length: 22 }).map((_, i) => (
        <circle key={i} cx={f(90 + rnd() * 220)} cy={f(90 + rnd() * 220)} r={f(1 + rnd() * 3)} fill="#fff" opacity=".45" />
      ))}
      <circle cx="200" cy="200" r="140" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" />
      <path d="M110,140 A110,110 0 0,1 170,82" stroke="#fff" strokeOpacity=".5" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function ItemArt({ item, className = "" }: { item: MenuItem; className?: string }) {
  if (item.art.kind === "pizza") return <PizzaSVG toppings={item.art.toppings} seed={item.art.seed} className={className} />;
  if (item.art.kind === "sauce") return <SauceSVG hue={item.art.hue} seed={item.art.seed} className={className} />;
  return <PizzaSVG toppings={["salami", "mozzarella"]} seed={item.art.seed} className={className} />;
}
