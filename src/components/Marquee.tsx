"use client";

import { useEffect, useRef } from "react";

/** Scroll-velocity marquee: drifts, speeds up with the wheel, reverses on scroll up. */
export default function Marquee({ words, reverse = false, className = "", itemClass = "" }: { words: string[]; reverse?: boolean; className?: string; itemClass?: string }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current!;
    const dir = reverse ? -1 : 1;
    let x = 0,
      half = el.scrollWidth / 2,
      vel = 0,
      lastY = scrollY,
      raf = 0,
      visible = true;
    const measure = () => (half = el.scrollWidth / 2);
    const onScroll = () => {
      vel += (scrollY - lastY) * 0.06;
      lastY = scrollY;
      vel = Math.max(-6, Math.min(6, vel));
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const loop = () => {
      vel *= 0.92;
      if (visible && half) {
        x -= (0.5 + vel) * dir;
        x = ((x % half) + half) % half;
        el.style.transform = `translate3d(${-x}px,0,0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", measure);
    };
  }, [reverse]);

  const row = (k: string, hidden = false) => (
    <div key={k} className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((w, i) => (
        <span key={i} className={`flex items-center ${itemClass}`}>
          <span className="display whitespace-nowrap px-[0.35em]">{w}</span>
          <span className="accent px-[0.2em] text-[0.6em]">✺</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden ${className}`}>
      <div ref={track} className="flex w-max will-change-transform">
        {row("a")}
        {row("b", true)}
      </div>
    </div>
  );
}
