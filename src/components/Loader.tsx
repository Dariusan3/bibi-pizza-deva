"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { getLenis } from "@/lib/scroll";
import Image from "next/image";

/** Oven-door loader: wordmark, a filling ember line, then the door lifts. */
export default function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.style.overflow = "hidden";
    scrollTo(0, 0);
    getLenis()?.stop();
    const counter = { v: 0 };
    const num = el.querySelector<HTMLElement>("[data-count]")!;
    const bar = el.querySelector<HTMLElement>("[data-bar]")!;

    const intro = gsap.timeline({ paused: reduced });
    intro
      .from(el.querySelector("[data-logo]"), { scale: 0.86, opacity: 0, clipPath: "inset(50% 0 50% 0 round 52px)", duration: 1.1, ease: "expo.out" })
      .from(el.querySelector("[data-sub]"), { opacity: 0, y: 10, duration: 0.6 }, "-=0.5");

    const fill = gsap.to(counter, {
      v: 82,
      duration: 2.2,
      ease: "power2.out",
      onUpdate: () => {
        num.textContent = String(Math.round(counter.v)).padStart(2, "0");
        bar.style.transform = `scaleX(${counter.v / 100})`;
      },
    });

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      fill.kill();
      gsap
        .timeline({
          onComplete: () => {
            document.documentElement.style.overflow = "";
            getLenis()?.start();
            window.dispatchEvent(new Event("loader-done"));
            setGone(true);
          },
        })
        .to(counter, {
          v: 100,
          duration: reduced ? 0.1 : 0.5,
          ease: "power2.inOut",
          onUpdate: () => {
            num.textContent = String(Math.round(counter.v)).padStart(2, "0");
            bar.style.transform = `scaleX(${counter.v / 100})`;
          },
        })
        .to(el.querySelector("[data-inner]"), { opacity: 0, y: -30, duration: reduced ? 0.1 : 0.5, ease: "power2.in" })
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: reduced ? 0.2 : 1.05, ease: "expo.inOut" }, "-=0.15");
    };

    if (reduced) {
      // no theatre for reduced motion: show the page as soon as it is usable
      const t = setTimeout(finish, 150);
      return () => {
        clearTimeout(t);
        document.documentElement.style.overflow = "";
      };
    }
    const onReady = () => setTimeout(finish, 600);
    addEventListener("scene-ready", onReady, { once: true });
    const safety = setTimeout(finish, 4500);
    return () => {
      removeEventListener("scene-ready", onReady);
      clearTimeout(safety);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label="Se încarcă Bibi's Pizza"
      className="fixed inset-0 z-[100] grid place-items-center bg-ink"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      <div data-inner className="flex flex-col items-center gap-6">
        <div data-logo style={{ clipPath: "inset(0 0 0 0 round 52px)" }}>
          <Image src="/brand/chef.webp" alt="Bibi's Pizza" width={500} height={500} priority sizes="240px" className="size-[min(240px,58vw)] rounded-[52px]" />
        </div>
        <div data-sub className="flex w-[min(320px,70vw)] items-center gap-4 text-cream-dim">
          <span className="kicker">Pizza · Deva</span>
          <span className="relative h-px flex-1 overflow-hidden bg-cream/15">
            <span data-bar className="absolute inset-0 origin-left bg-ember" style={{ transform: "scaleX(0)" }} />
          </span>
          <span data-count className="w-6 text-right text-sm tabular-nums">
            00
          </span>
        </div>
      </div>
    </div>
  );
}
