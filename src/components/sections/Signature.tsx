"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { signature } from "@/data/signature";

gsap.registerPlugin(ScrollTrigger);

const TONE = {
  tomato: { bg: "bg-tomato-deep", glow: "oklch(0.75 0.17 45 / 0.55)", accent: "text-gold" },
  ember: { bg: "bg-[oklch(0.52_0.15_48)]", glow: "oklch(0.85 0.14 80 / 0.45)", accent: "text-cream" },
  gold: { bg: "bg-ink-2", glow: "oklch(0.72 0.17 55 / 0.45)", accent: "text-gold" },
  basil: { bg: "bg-[oklch(0.3_0.06_150)]", glow: "oklch(0.75 0.15 120 / 0.35)", accent: "text-gold" },
} as const;

/**
 * Horizontal cinematic gallery on desktop (pinned, scrubbed),
 * vertical parallax stack on mobile.
 */
export default function Signature() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const el = rail.current!;
      const dist = () => el.scrollWidth - innerWidth;
      const tween = gsap.to(el, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      el.querySelectorAll<HTMLElement>("[data-panel]").forEach((p) => {
        const art = p.querySelector("[data-art]");
        const img = p.querySelector("[data-art-img]");
        const word = p.querySelector("[data-word]");
        const st = { trigger: p, containerAnimation: tween, start: "left right", end: "right left", scrub: true };
        gsap.fromTo(art, { rotate: 4, scale: 0.9 }, { rotate: -3, scale: 1, ease: "none", scrollTrigger: st });
        gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: st });
        gsap.fromTo(word, { xPercent: 18 }, { xPercent: -18, ease: "none", scrollTrigger: st });
      });
    });
    mm.add("(max-width: 1023px)", () => {
      root.current!.querySelectorAll<HTMLElement>("[data-panel]").forEach((p) => {
        const st = { trigger: p, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(p.querySelector("[data-art]"), { rotate: 3 }, { rotate: -3, ease: "none", scrollTrigger: st });
        gsap.fromTo(p.querySelector("[data-art-img]"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: st });
        gsap.fromTo(p.querySelector("[data-word]"), { xPercent: 10 }, { xPercent: -25, ease: "none", scrollTrigger: st });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="semnatura" aria-labelledby="semnatura-title" className="relative z-20 overflow-hidden bg-ink lg:h-[100svh]">
      <div ref={rail} className="flex flex-col lg:h-full lg:w-max lg:flex-row">
        {/* intro panel */}
        <div className="flex shrink-0 flex-col justify-center px-5 py-24 md:px-10 lg:h-full lg:w-[42vw] lg:px-16">
          <p className="kicker text-ember">Favoritele casei</p>
          <h2 id="semnatura-title" className="display mt-5 text-[clamp(3.4rem,8vw,8rem)]">
            Felii de <span className="accent font-normal text-gold">neuitat.</span>
          </h2>
          <p className="mt-6 max-w-sm text-lg text-cream-dim">
            Pizze adevărate, din cuptorul nostru. Fără poze de catalog.
          </p>
          <div className="mt-10 hidden items-center gap-3 text-sm text-cream-dim lg:flex">
            <span className="h-px w-16 bg-cream/30" /> scroll →
          </div>
        </div>

        {signature.map((s) => {
          const t = TONE[s.tone];
          return (
            <article
              key={s.id}
              data-panel
              aria-label={s.title}
              className={`relative flex min-h-[100svh] shrink-0 flex-col justify-end overflow-hidden ${t.bg} px-5 pb-14 pt-24 md:px-10 lg:h-full lg:min-h-0 lg:w-[78vw] lg:justify-center lg:px-16 lg:pb-0`}
            >
              <span
                data-word
                aria-hidden
                className="display pointer-events-none absolute left-0 top-[12%] whitespace-nowrap text-[clamp(8rem,26vw,26rem)] leading-none text-cream/[0.07]"
              >
                {s.title} · {s.title}
              </span>
              <div
                className="pointer-events-none absolute right-[-30%] top-[6%] aspect-square w-[130%] rounded-full blur-3xl md:right-[-10%] md:w-[80%] lg:right-[2%] lg:top-1/2 lg:w-[min(46vw,80svh)] lg:-translate-y-1/2"
                style={{ background: `radial-gradient(circle, ${t.glow}, transparent 65%)` }}
              />
              <div
                data-art
                className="absolute right-5 top-20 aspect-square w-[min(80vw,440px)] overflow-hidden rounded-[2rem] shadow-[0_50px_100px_-30px_rgba(0,0,0,.7)] ring-1 ring-cream/15 md:right-10 lg:right-[5%] lg:top-1/2 lg:h-[60svh] lg:w-auto lg:-translate-y-1/2"
              >
                <div data-art-img className="absolute inset-[-5%]">
                  <Image
                    src={s.image}
                    alt={`Pizza ${s.title} de la Bibi's Pizza Deva`}
                    fill
                    sizes="(min-width:1024px) 40vw, 80vw"
                    style={{ objectPosition: s.imagePos }}
                    className="object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                <span className="absolute bottom-5 left-5 rounded-full bg-cream px-4 py-2 text-sm font-bold text-ink">{s.price}</span>
              </div>
              <div className="relative max-w-md">
                <span aria-hidden className="display text-[5rem] leading-none text-cream/45">{s.kicker}</span>
                <h3 className="display mt-2 text-[clamp(3rem,6vw,5.6rem)]">{s.title}</h3>
                <p className={`accent mt-1 text-[clamp(1.6rem,2.6vw,2.4rem)] ${t.accent}`}>{s.accent}</p>
                <p className="mt-5 max-w-xs text-lg text-cream">{s.copy}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
