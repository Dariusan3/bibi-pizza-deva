"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/data/site";
import { story } from "@/lib/story";
import { scrollToId } from "@/lib/scroll";
import { ArrowIcon, PhoneIcon } from "../icons";

gsap.registerPlugin(ScrollTrigger);

const Experience = dynamic(() => import("../three/Experience"), { ssr: false });

const INGREDIENTS = ["Mozzarella", "Roșii", "Busuioc", "Ciuperci", "Salam"];

export default function HeroStory() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  // Live 3D is heavy (three.js + a WebGL loop). Show a pre-rendered still first and
  // only boot the scene once the visitor interacts, so the first load stays light.
  const [live, setLive] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown", "scroll"] as const;
    const start = () => {
      setLive(true);
      events.forEach((e) => removeEventListener(e, start));
    };
    const onReady = () => setSceneReady(true);
    events.forEach((e) => addEventListener(e, start, { passive: true }));
    addEventListener("scene-ready", onReady);
    return () => {
      events.forEach((e) => removeEventListener(e, start));
      removeEventListener("scene-ready", onReady);
    };
  }, []);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      // progress through the story drives the 3D
      ScrollTrigger.create({
        trigger: track.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (s) => (story.progress = s.progress),
      });

      // the menu curtain rising over the stage
      ScrollTrigger.create({
        trigger: document.getElementById("meniu"),
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => {
          story.exit = s.progress;
          if (stage.current) stage.current.style.opacity = String(1 - Math.max(0, s.progress - 0.6) / 0.4);
        },
        onLeave: () => {
          story.exit = 1;
          dispatchEvent(new CustomEvent("story-active", { detail: false }));
          if (stage.current) stage.current.style.visibility = "hidden";
        },
        onEnterBack: () => {
          dispatchEvent(new CustomEvent("story-active", { detail: true }));
          if (stage.current) stage.current.style.visibility = "visible";
        },
      });

      if (reduced) return;

      // Hero entrance. The copy is visible in the server HTML (good for LCP, and the
      // loader covers it anyway); it is hidden only as the loader starts to leave.
      const lines = "#top [data-reveal-line] > *";
      const fades = "#top [data-reveal]";
      const play = () => {
        gsap.set(lines, { yPercent: 105 });
        gsap.set(fades, { opacity: 0, y: 14 });
        gsap
          .timeline({ delay: 0.55 })
          .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.09, ease: "expo.out" })
          .to(fades, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, "-=0.9");
      };
      addEventListener("loader-leaving", play, { once: true });

      // hero copy leaves as the pizza comes forward
      gsap.to("[data-hero-copy]", {
        yPercent: -18,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: "#top", start: "top top", end: "bottom 30%", scrub: true },
      });

      // chapter reveals
      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((ch) => {
        const lines = ch.querySelectorAll("[data-reveal-line] > *");
        const fades = ch.querySelectorAll("[data-reveal]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ch, start: "top 72%", end: "bottom 20%", toggleActions: "play reverse play reverse" },
        });
        if (lines.length) tl.to(lines, { y: 0, yPercent: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" });
        if (fades.length) tl.to(fades, { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" }, lines.length ? "-=0.8" : 0);
      });

      // ingredient words light up one by one with the scrub
      gsap.utils.toArray<HTMLElement>("[data-ingredient]").forEach((el, i, all) => {
        gsap.fromTo(
          el,
          { opacity: 0.14, x: -20 },
          {
            opacity: 1,
            x: 0,
            ease: "none",
            // dim only once the scrub starts (off-screen), not at load: keeps contrast audits honest
            immediateRender: false,
            scrollTrigger: {
              trigger: "#ingrediente",
              start: `top+=${(i / all.length) * 55}% 60%`,
              end: `top+=${((i + 1) / all.length) * 55}% 60%`,
              scrub: true,
            },
          },
        );
      });

    }, track);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* fixed 3D stage */}
      <div ref={stage} className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_70%_45%,oklch(0.42_0.14_45/0.55),transparent_70%),radial-gradient(50%_40%_at_20%_90%,oklch(0.45_0.17_32/0.35),transparent_70%)] max-md:bg-[radial-gradient(90%_45%_at_50%_30%,oklch(0.42_0.14_45/0.6),transparent_70%)]" />
        <picture>
          <source media="(max-width: 767px)" srcSet="/brand/hero-mobile.webp" />
          <img
            src="/brand/hero-desktop.webp"
            alt=""
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${sceneReady ? "opacity-0" : "opacity-100"}`}
          />
        </picture>
        <div className={`absolute inset-0 transition-opacity duration-700 ${sceneReady ? "opacity-100" : "opacity-0"}`}>
          {live && <Experience />}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />
      </div>

      <div ref={track} id="poveste" className="relative z-10">
        {/* ---------- HERO ---------- */}
        <section id="top" aria-label="Bibi's Pizza Deva" className="relative flex min-h-[100svh] items-end px-5 pb-8 pt-24 md:items-center md:px-10 md:pb-16 lg:px-16">
          <div data-hero-copy className="relative mx-auto w-full max-w-[1400px]">
            <div className="max-w-[min(780px,100%)] max-md:pt-[20svh]">
              <h1 className="display text-[clamp(3.2rem,min(10.5vw,14svh),9.5rem)] text-cream">
                <span data-reveal-line className="block overflow-hidden pb-[0.04em]">
                  <span className="block">Gustul care</span>
                </span>
                <span data-reveal-line className="block overflow-hidden pb-[0.04em]">
                  <span className="block">te face să mai</span>
                </span>
                <span data-reveal-line className="block overflow-hidden pb-[0.08em]">
                  <span className="block">
                    vrei o <span className="accent text-[1.04em] font-normal text-gold">felie.</span>
                  </span>
                </span>
              </h1>
              <p data-reveal className="mt-5 max-w-md text-lg text-cream-dim md:mt-6 md:text-xl">
                Pizza proaspătă, ingrediente de calitate și gust autentic.
              </p>
              <div data-reveal className="mt-4 flex max-w-xl items-center gap-4 rounded-3xl bg-gold px-4 py-3 text-ink shadow-[0_16px_50px_-12px_oklch(0.82_0.13_82/0.65)] md:mt-6 md:px-6 md:py-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-gold md:size-14">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-6 md:size-7" aria-hidden>
                    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
                  </svg>
                </span>
                <p>
                  <span className="accent block text-balance text-[clamp(1.25rem,1.9vw,1.7rem)] leading-[1.15]">{site.nightClaim}</span>
                  <span className="mt-1.5 block text-sm font-semibold uppercase tracking-[0.08em] tabular-nums md:text-base">Zilnic 12:00 – 03:00</span>
                </p>
              </div>

              <div data-reveal className="mt-4 flex flex-wrap gap-3 md:mt-6">
                <a
                  href="#meniu"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId("meniu");
                  }}
                  className="btn btn-cream"
                >
                  Vezi meniul <ArrowIcon />
                </a>
                <a
                  href="#comanda"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToId("comanda");
                  }}
                  className="btn btn-primary"
                >
                  Comandă acum
                </a>
              </div>
            </div>

            <div data-reveal className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-cream/10 pt-5 md:mt-8 md:pt-5">
              <a href={site.phoneHref} className="group flex items-center gap-4" aria-label={`Sună acum la ${site.phoneDisplay}`}>
                <span className="grid size-12 place-items-center rounded-full bg-tomato text-cream transition-transform duration-500 group-hover:rotate-12">
                  <PhoneIcon />
                </span>
                <span>
                  <span className="block text-xs uppercase tracking-[0.2em] text-cream-dim">Sună și comandă</span>
                  <span className="display block text-[clamp(1.9rem,4vw,2.8rem)] tracking-[-0.01em] text-cream transition-colors group-hover:text-gold">
                    {site.phoneDisplay}
                  </span>
                </span>
              </a>
              <div className="hidden items-center gap-3 text-sm text-cream-dim md:flex">
                <span className="relative h-10 w-6 rounded-full border border-cream/30">
                  <span className="absolute left-1/2 top-2 h-2 w-0.5 -translate-x-1/2 animate-bounce rounded bg-cream" />
                </span>
                Derulează pentru poftă
              </div>
            </div>
          </div>
        </section>

        {/* ---------- ABOUT ---------- */}
        <section id="despre" data-chapter aria-labelledby="despre-title" className="relative flex min-h-[150svh] items-center px-5 py-24 md:px-10 lg:px-16">
          <div className="mx-auto grid w-full max-w-[1400px] gap-10 md:grid-cols-12">
            <div className="relative md:col-span-6 lg:col-span-5 max-md:rounded-3xl max-md:bg-ink/70 max-md:p-6 max-md:backdrop-blur-md max-md:mt-[40svh]">
              <p data-reveal className="kicker mb-5 text-ember">Despre Bibi&apos;s</p>
              <h2 id="despre-title" className="display text-[clamp(3rem,7.5vw,6.5rem)]">
                <span data-reveal-line className="block">
                  <span className="block">Pizza făcută</span>
                </span>
                <span data-reveal-line className="block pb-[0.06em]">
                  <span className="block">
                    cu <span className="accent font-normal text-gold">poftă.</span>
                  </span>
                </span>
              </h2>
              <p data-reveal className="mt-7 max-w-md text-lg leading-relaxed text-cream-dim">
                Bibi&apos;s Pizza Deva, gustul care îți aduce bucurie în fiecare zi. Pregătim pizza delicioasă, cu ingrediente proaspete și multă
                pasiune. O iei la pachet de pe Mihai Eminescu sau ți-o aducem acasă, cu livrare gratuită în Deva. La noi, pofta ta e prioritatea.
              </p>
              <ul data-reveal className="mt-8 flex flex-wrap gap-2 text-sm">
                {["Livrare gratuită în Deva", "Reduceri pentru elevi", "Opțiuni vegetariene", "Takeaway"].map((t) => (
                  <li key={t} className="rounded-full border border-cream/15 px-4 py-2 text-cream/85">
                    {t}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </section>

        {/* ---------- INGREDIENTS (pizza explodes) ---------- */}
        <section id="ingrediente" data-chapter aria-labelledby="ingrediente-title" className="relative flex min-h-[200svh] items-start px-5 pt-[30svh] md:px-10 lg:px-16">
          <div className="sticky top-[18svh] mx-auto grid w-full max-w-[1400px] md:grid-cols-12 max-md:top-[52svh]">
            <div className="md:col-span-5 md:col-start-8 max-md:rounded-3xl max-md:bg-ink/70 max-md:p-6 max-md:backdrop-blur-md">
              <h2 id="ingrediente-title" className="display text-[clamp(2.6rem,6vw,5.2rem)]">
                <span data-reveal-line className="block">
                  <span className="block">Fiecare ingredient</span>
                </span>
                <span data-reveal-line className="block pb-[0.06em]">
                  <span className="block">
                    își are <span className="accent font-normal text-ember">locul.</span>
                  </span>
                </span>
              </h2>
              <ol className="mt-8 space-y-1 md:mt-10">
                {INGREDIENTS.map((n, i) => (
                  <li key={n} data-ingredient className="flex items-baseline gap-5 border-b border-cream/10 py-2.5">
                    <span className="w-6 text-sm tabular-nums text-ember">0{i + 1}</span>
                    <span className="display text-[clamp(1.8rem,3.6vw,3rem)] tracking-[-0.01em]">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ---------- ASSEMBLE ---------- */}
        <section data-chapter aria-labelledby="felie-title" className="relative flex min-h-[150svh] items-center px-5 md:px-10 lg:px-16">
          <div className="mx-auto w-full max-w-[1400px]">
            <div className="max-w-xl max-md:mt-[45svh] max-md:rounded-3xl max-md:bg-ink/70 max-md:p-6 max-md:backdrop-blur-md">
              <h2 id="felie-title" className="display text-[clamp(3rem,7.5vw,6.8rem)]">
                <span data-reveal-line className="block">
                  <span className="block">Și totul</span>
                </span>
                <span data-reveal-line className="block">
                  <span className="block">se leagă într-o</span>
                </span>
                <span data-reveal-line className="block pb-[0.08em]">
                  <span className="block accent font-normal text-gold">felie.</span>
                </span>
              </h2>
              <p data-reveal className="mt-6 max-w-sm text-lg text-cream-dim">
                Caldă, întreagă, a ta. Alege-ți pizza din meniu și noi ne ocupăm de rest.
              </p>
              <a
                data-reveal
                href="#meniu"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId("meniu");
                }}
                className="btn btn-ghost mt-8"
              >
                Deschide meniul <ArrowIcon />
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
