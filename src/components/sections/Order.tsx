"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { site } from "@/data/site";
import { ArrowIcon, BagIcon, ClockIcon, GlovoIcon, PhoneIcon, ScooterIcon, WhatsAppIcon } from "../icons";

gsap.registerPlugin(ScrollTrigger);

export default function Order() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-big-phone]",
        { xPercent: 12 },
        { xPercent: -12, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.to("[data-reveal-line] > *", { y: 0, yPercent: 0, duration: 1.2, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.to("[data-reveal]", { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%" } });
    }, root);
    return () => ctx.revert();
  }, []);

  // magnetic hover glow follows the pointer
  const glow = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <section ref={root} id="comanda" aria-labelledby="comanda-title" className="relative z-20 overflow-hidden bg-tomato py-24 text-cream md:py-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_80%_20%,oklch(0.72_0.17_55/0.55),transparent_70%),radial-gradient(60%_60%_at_10%_100%,oklch(0.4_0.16_28/0.8),transparent_70%)]" />
      <p data-big-phone aria-hidden className="display pointer-events-none absolute -bottom-[0.12em] left-0 whitespace-nowrap text-[clamp(7rem,24vw,24rem)] leading-none text-ink/10">
        0729 640 633 · 0729 640 633
      </p>

      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <h2 id="comanda-title" className="display max-w-5xl text-[clamp(3.4rem,10vw,9.5rem)]">
          <span data-reveal-line className="block">
            <span className="block">Foame?</span>
          </span>
          <span data-reveal-line className="block pb-[0.08em]">
            <span className="block">
              Un <span className="accent font-normal text-gold">telefon</span> distanță.
            </span>
          </span>
        </h2>
        <p data-reveal className="mt-6 max-w-lg text-xl text-cream/85">
          Spune-ne ce pizza vrei și unde s-o aducem. Sau treci s-o iei, caldă, la pachet.
        </p>

        <div className="mt-12 grid gap-4 md:grid-cols-2 md:gap-6">
          <a
            data-reveal
            href={site.phoneHref}
            onPointerMove={glow}
            className="btn group h-auto flex-col whitespace-normal items-start justify-between gap-10 rounded-[2rem] bg-ink p-7 text-left text-cream md:p-10"
            aria-label={`Sună și comandă la ${site.phoneDisplay}`}
          >
            <span className="flex w-full items-center justify-between">
              <span className="grid size-14 place-items-center rounded-full bg-tomato transition-transform duration-500 group-hover:rotate-12">
                <PhoneIcon className="size-6" />
              </span>
              <span className="text-sm font-medium text-cream/60">Apel direct</span>
            </span>
            <span>
              <span className="display block text-[clamp(2.2rem,4.5vw,3.6rem)] leading-none">Sună și comandă</span>
              <span className="mt-3 block text-2xl font-semibold tabular-nums text-gold">{site.phoneDisplay}</span>
            </span>
          </a>
          <a
            data-reveal
            href={site.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onPointerMove={glow}
            className="btn group h-auto flex-col whitespace-normal items-start justify-between gap-10 rounded-[2rem] bg-cream p-7 text-left text-ink md:p-10"
            aria-label="Comandă pe WhatsApp"
          >
            <span className="flex w-full items-center justify-between">
              <span className="grid size-14 place-items-center rounded-full bg-[oklch(0.62_0.16_150)] text-cream transition-transform duration-500 group-hover:-rotate-12">
                <WhatsAppIcon className="size-7" />
              </span>
              <span className="text-sm font-medium text-ink/55">Scrie-ne comanda</span>
            </span>
            <span>
              <span className="display block text-[clamp(2.2rem,4.5vw,3.6rem)] leading-none">Comandă pe WhatsApp</span>
              <span className="mt-3 block text-lg font-semibold text-ink/65">wa.me/40729640633</span>
            </span>
          </a>
        </div>

        <a
          data-reveal
          href={site.glovoHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-4 flex items-center justify-between gap-4 rounded-[2rem] bg-ink/25 px-7 py-5 text-cream ring-1 ring-cream/20 transition-colors hover:bg-ink/40 md:mt-6 md:px-10"
        >
          <span className="flex items-center gap-4">
            <span className="grid size-11 place-items-center rounded-full bg-[#ffc244] text-ink">
              <GlovoIcon />
            </span>
            <span>
              <span className="block text-sm text-cream/75">Preferi aplicația?</span>
              <span className="display block text-[clamp(1.6rem,3vw,2.2rem)] leading-none">Comandă pe Glovo</span>
            </span>
          </span>
          <ArrowIcon className="size-6 transition-transform duration-500 group-hover:translate-x-1" />
        </a>

        <ul data-reveal className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-cream/90">
          <li className="flex items-center gap-2">
            <ScooterIcon /> Livrare gratuită în Deva
          </li>
          <li className="flex items-center gap-2 font-semibold text-gold">
            <ClockIcon /> Zilnic 12:00 – 03:00
          </li>
          <li className="flex items-center gap-2">
            <PhoneIcon /> Sau la{" "}
            <a href={site.phone2Href} className="font-semibold underline underline-offset-4">
              {site.phone2Display}
            </a>
          </li>
          <li className="flex items-center gap-2">
            <BagIcon /> Takeaway
          </li>
        </ul>

        <div data-reveal className="mt-12 flex flex-col gap-4 rounded-[2rem] bg-gold p-7 text-ink md:flex-row md:items-center md:justify-between md:p-9">
          <div className="flex items-center gap-5">
            <span className="display grid size-16 shrink-0 place-items-center rounded-full bg-ink text-3xl text-gold" aria-hidden>
              %
            </span>
            <div>
              <p className="display text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">Ești elev?</p>
              <p className="mt-2 max-w-xl text-ink/75">Vino în locația noastră cu carnetul de elev și primești reduceri speciale.</p>
            </div>
          </div>
          <a href="#contact" className="btn btn-dark self-start md:self-auto">
            Vezi unde ne găsești
          </a>
        </div>
      </div>
    </section>
  );
}
