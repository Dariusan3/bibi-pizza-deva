"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { rating, reviews } from "@/data/reviews";
import { site } from "@/data/site";
import { ArrowIcon } from "../icons";

gsap.registerPlugin(ScrollTrigger);

const Stars = ({ className = "size-4" }: { className?: string }) => (
  <span className="flex gap-0.5 text-gold" aria-hidden>
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
      </svg>
    ))}
  </span>
);

function Card({ name, text, hidden }: { name: string; text: string; hidden?: boolean }) {
  return (
    <figure aria-hidden={hidden || undefined} className="w-[min(82vw,360px)] shrink-0 rounded-[1.75rem] bg-ink-2 p-6 shadow-[inset_0_0_0_1px_oklch(0.95_0.03_85/0.07)] md:p-7">
      <Stars />
      <blockquote className="accent mt-4 text-[1.35rem] leading-snug text-cream">„{text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 text-sm text-cream-dim">
        <span className="grid size-9 place-items-center rounded-full bg-tomato font-bold text-cream">{name[0]}</span>
        <span>
          <span className="block font-semibold text-cream">{name}</span>
          Recenzie Google
        </span>
      </figcaption>
    </figure>
  );
}

export default function Reviews() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.to("[data-reveal-line] > *", { y: 0, yPercent: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.to("[data-reveal]", { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      // two rows drift in opposite directions with scroll
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row, i) => {
        gsap.fromTo(
          row,
          { xPercent: i % 2 ? -18 : 0 },
          { xPercent: i % 2 ? 0 : -18, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const half = Math.ceil(reviews.length / 2);
  const rows = [reviews.slice(0, half), reviews.slice(half)];

  return (
    <section ref={root} id="recenzii" aria-labelledby="recenzii-title" className="relative z-20 overflow-hidden bg-ink py-24 md:py-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <h2 id="recenzii-title" className="display text-[clamp(3.2rem,8.5vw,8rem)] md:col-span-7">
            <span data-reveal-line className="block">
              <span className="block">Deva a gustat.</span>
            </span>
            <span data-reveal-line className="block pb-[0.08em]">
              <span className="block">
                Și a dat <span className="accent font-normal text-gold">5 stele.</span>
              </span>
            </span>
          </h2>
          <div data-reveal className="flex items-center gap-5 md:col-span-5 md:justify-end md:pb-4">
            <p className="display text-[clamp(4.5rem,9vw,7.5rem)] leading-none text-cream">
              {rating.score.toFixed(1).replace(".", ",")}
            </p>
            <div>
              <Stars className="size-6" />
              <p className="mt-2 text-cream-dim">
                din {rating.count} recenzii pe Google
              </p>
              <a href={site.googleReviewsHref} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-cream underline decoration-tomato decoration-2 underline-offset-4 hover:text-gold">
                Vezi pe Google <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-[1400px] flex-col items-start gap-4 px-5 md:mt-16 md:flex-row md:items-center md:justify-between md:px-10 lg:px-16">
        <p className="display text-[clamp(1.8rem,3.4vw,2.8rem)]">
          Ai mâncat la noi? <span className="accent font-normal text-gold">Spune-ne cum a fost.</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/recenzie" className="btn btn-primary">
            Lasă o recenzie <ArrowIcon />
          </Link>
          <a href={site.googleReviewUrl ?? site.googleReviewsHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Direct pe Google
          </a>
        </div>
      </div>

      <div className="mt-14 flex flex-col gap-5 md:mt-12">
        {rows.map((row, i) => (
          <div key={i} data-row className={`flex gap-5 ${i % 2 ? "pl-[10vw]" : "pl-5 md:pl-16"}`}>
            {[...row, ...row].map((r, k) => (
              <Card key={k} {...r} hidden={k >= row.length} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
