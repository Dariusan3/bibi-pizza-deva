"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/data/site";
import Image from "next/image";
import { GlovoIcon, PhoneIcon } from "../icons";

gsap.registerPlugin(ScrollTrigger);

const ROAD = "M60,330 C180,330 200,180 330,190 S520,330 640,250 S820,90 960,140 S1120,260 1160,200";

function Scooter() {
  return (
    <g id="scooter">
      {/* steam */}
      <g className="steam" stroke="#fbe9c8" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7">
        <path d="M-6,-78 c-6,-8 6,-14 0,-22" />
        <path d="M6,-80 c-6,-8 6,-14 0,-22" />
      </g>
      {/* pizza box */}
      <rect x="-26" y="-62" width="44" height="30" rx="4" fill="#f3e3c3" />
      <rect x="-26" y="-62" width="44" height="7" rx="3" fill="#d4b98c" />
      <text x="-4" y="-40" textAnchor="middle" fontSize="10" fontWeight="800" fill="#c73a22" fontFamily="var(--font-gloock)">
        B
      </text>
      {/* body */}
      <path d="M-36,-10 C-36,-30 -10,-32 6,-30 L24,-30 L34,-6 L-30,-6Z" fill="#d8402a" />
      <path d="M20,-30 L30,-58 L40,-58" stroke="#efe2c8" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M-30,-28 L-6,-28" stroke="#2a1a12" strokeWidth="6" strokeLinecap="round" />
      {/* rider */}
      <circle cx="4" cy="-84" r="10" fill="#f3e3c3" />
      <path d="M-4,-90 a10,10 0 0,1 18,2 l-18,0Z" fill="#d8402a" />
      <path d="M2,-74 L-2,-44 L14,-34" stroke="#2a1a12" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M2,-66 L24,-56" stroke="#2a1a12" strokeWidth="6" strokeLinecap="round" />
      {/* wheels */}
      <g className="wheel" transform="translate(-24 0)">
        <circle r="12" fill="#1c1410" stroke="#efe2c8" strokeWidth="3" />
        <path d="M-8,0 L8,0 M0,-8 L0,8" stroke="#efe2c8" strokeWidth="2" />
      </g>
      <g className="wheel" transform="translate(28 0)">
        <circle r="12" fill="#1c1410" stroke="#efe2c8" strokeWidth="3" />
        <path d="M-8,0 L8,0 M0,-8 L0,8" stroke="#efe2c8" strokeWidth="2" />
      </g>
    </g>
  );
}

export default function Delivery() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    // MotionPath only drives the scooter far below the fold: load it after hydration
    import("gsap/MotionPathPlugin").then(({ MotionPathPlugin }) => {
      if (cancelled) return;
      gsap.registerPlugin(MotionPathPlugin);
      ctx = gsap.context(() => {
      const road = root.current!.querySelector<SVGPathElement>("#road-draw")!;
      const len = road.getTotalLength();
      if (reduced) {
        gsap.set("#scooter", { motionPath: { path: "#road", align: "#road", alignOrigin: [0.5, 1], autoRotate: true, start: 0.85, end: 0.85 } });
        return;
      }
      gsap.set(road, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "[data-map]", start: "top 75%", end: "bottom 35%", scrub: 0.8 },
      });
      tl.to(road, { strokeDashoffset: 0, ease: "none" }, 0).to(
        "#scooter",
        { motionPath: { path: "#road", align: "#road", alignOrigin: [0.5, 1], autoRotate: true }, ease: "none" },
        0,
      );
      gsap.utils.toArray<SVGGElement>("[data-pin]").forEach((p, i) =>
        tl.fromTo(p, { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: 0.08, ease: "back.out(3)" }, 0.05 + i * 0.42),
      );
      gsap.to(".wheel", { rotate: 360, repeat: -1, duration: 0.6, ease: "none", transformOrigin: "50% 50%" });
      gsap.to(".steam path", { y: -8, opacity: 0, repeat: -1, duration: 1.4, stagger: 0.5, ease: "sine.out" });
      gsap.to("[data-reveal-line] > *", { y: 0, yPercent: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.to("[data-reveal]", { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      }, root);
      ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} id="livrare" aria-labelledby="livrare-title" className="relative z-20 overflow-hidden bg-ink py-24 md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <h2 id="livrare-title" className="display text-[clamp(3.2rem,8.5vw,8rem)] md:col-span-8">
            <span data-reveal-line className="block">
              <span className="block">Livrare în Deva</span>
            </span>
            <span data-reveal-line className="block pb-[0.08em]">
              <span className="block">
                și <span className="accent font-normal text-gold">împrejurimi.</span>
              </span>
            </span>
          </h2>
          <p data-reveal className="max-w-sm text-lg text-cream-dim md:col-span-4 md:pb-4">
            <strong className="font-semibold text-gold">Livrarea e gratuită în Deva.</strong> Pentru împrejurimi, sună-ne și îți spunem pe loc dacă ajungem și cât costă.
          </p>
        </div>

        <div data-reveal className="mt-12 flex flex-col gap-4 rounded-[2rem] bg-gold p-7 text-ink md:mt-16 md:flex-row md:items-center md:justify-between md:p-10">
          <p className="display max-w-3xl text-[clamp(2.2rem,4.6vw,4rem)]">{site.nightClaim}.</p>
          <div className="shrink-0">
            <p className="font-semibold">Program zilnic</p>
            <p className="display text-[clamp(2.4rem,4vw,3.4rem)] tabular-nums">12:00 – 03:00</p>
          </div>
        </div>

        <div data-map className="relative mt-4 overflow-hidden rounded-[2rem] bg-ink-2 md:mt-6">
          <div aria-hidden className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(oklch(0.95_0.03_85/0.25)_1px,transparent_1px),linear-gradient(90deg,oklch(0.95_0.03_85/0.25)_1px,transparent_1px)] [background-size:48px_48px]" />
          <svg viewBox="0 0 1220 420" className="relative block w-full" role="img" aria-label="Ilustrație: scuterul de livrare pleacă de la Bibi's Pizza spre casele din Deva și împrejurimi">
            {/* surroundings ring */}
            <circle cx="640" cy="230" r="300" fill="none" stroke="oklch(0.72 0.17 55 / .25)" strokeDasharray="6 10" />
            <circle cx="640" cy="230" r="180" fill="oklch(0.72 0.17 55 / .06)" stroke="oklch(0.72 0.17 55 / .35)" strokeDasharray="4 8" />
            <path id="road" d={ROAD} fill="none" stroke="oklch(0.95 0.03 85 / .08)" strokeWidth="26" strokeLinecap="round" />
            <path id="road-draw" d={ROAD} fill="none" stroke="#f0b35a" strokeWidth="3" strokeDasharray="1" strokeLinecap="round" />
            <path d={ROAD} fill="none" stroke="oklch(0.16 0.012 40)" strokeWidth="2" strokeDasharray="10 14" opacity=".5" />

            {[
              { x: 60, y: 330, label: "Bibi's Pizza", c: "#d8402a" },
              { x: 640, y: 250, label: "Deva", c: "#f0b35a" },
              { x: 1160, y: 200, label: "Împrejurimi", c: "#efe2c8" },
            ].map((p) => (
              <g key={p.label} data-pin transform={`translate(${p.x} ${p.y})`}>
                <path d="M0,0 C-14,-20 -18,-28 -18,-36 A18,18 0 1,1 18,-36 C18,-28 14,-20 0,0Z" fill={p.c} />
                <circle cy="-36" r="6" fill="#1c1410" />
                <text y="-66" textAnchor="middle" fill="#efe2c8" fontSize="20" fontWeight="700" fontFamily="var(--font-bricolage)">
                  {p.label}
                </text>
              </g>
            ))}
            <Scooter />
          </svg>

          <div className="relative grid gap-px border-t border-cream/10 bg-cream/10 sm:grid-cols-3">
            {[
              { t: "Comanzi", d: "La telefon sau pe WhatsApp, cum îți e mai simplu." },
              { t: "Pregătim", d: "Pizza intră în cuptor imediat ce confirmăm comanda." },
              { t: "Livrăm", d: "Gratuit oriunde în Deva. Sau o ridici tu, de pe Strada Mihai Eminescu." },
            ].map((s, i) => (
              <div key={s.t} className="bg-ink-2 p-6 md:p-8">
                <span className="text-sm tabular-nums text-ember">0{i + 1}</span>
                <h3 className="display mt-2 text-3xl tracking-[-0.01em]">{s.t}</h3>
                <p className="mt-2 text-cream-dim">{s.d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-stretch">
          <div data-reveal className="relative aspect-[4/3] overflow-hidden rounded-[2rem] md:col-span-7 md:aspect-auto md:min-h-[460px]">
            <Image
              src="/pizza/pizza7.jpg"
              alt="Pizze Bibi's în cutii, gata de livrare, lângă terminalul Glovo"
              fill
              sizes="(min-width:768px) 58vw, 100vw"
              style={{ objectPosition: "50% 62%" }}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <p className="display absolute bottom-6 left-6 text-[clamp(2rem,4vw,3.2rem)] text-cream">Gata de drum.</p>
          </div>
          <div data-reveal className="flex flex-col justify-between gap-8 rounded-[2rem] bg-ink-2 p-7 md:col-span-5 md:p-10">
            <p className="accent text-[clamp(1.6rem,2.6vw,2.2rem)] leading-snug text-cream">
              Comenzile pleacă în cutii, direct din cuptor. Ne găsești și pe Glovo.
            </p>
            <div className="flex flex-col gap-3">
              <a href={site.phoneHref} className="btn btn-primary">
                <PhoneIcon /> Verifică zona: {site.phoneDisplay}
              </a>
              <a href={site.glovoHref} target="_blank" rel="noopener noreferrer" className="btn bg-[#ffc244] text-ink">
                <GlovoIcon /> Comandă pe Glovo
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
