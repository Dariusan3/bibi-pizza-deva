"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { nav, site } from "@/data/site";
import { scrollToId, getLenis } from "@/lib/scroll";
import Logo from "./Logo";
import { PhoneIcon, WhatsAppIcon, GlovoIcon } from "./icons";
import Socials from "./Socials";

export default function Nav() {
  const bar = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // hide on scroll down, reveal on scroll up
  useEffect(() => {
    let last = scrollY;
    let hidden = false;
    const onScroll = () => {
      const y = scrollY;
      const down = y > last && y > 200;
      if (down !== hidden && !open) {
        hidden = down;
        gsap.to(bar.current, { yPercent: down ? -130 : 0, duration: 0.6, ease: "expo.out" });
      }
      bar.current?.toggleAttribute("data-scrolled", y > 40);
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    if (open) {
      getLenis()?.stop();
      gsap.set(el, { display: "flex" });
      gsap.fromTo(el, { clipPath: "circle(0% at 92% 4%)" }, { clipPath: "circle(150% at 92% 4%)", duration: 0.9, ease: "expo.out" });
      gsap.fromTo(el.querySelectorAll("[data-item]"), { yPercent: 120 }, { yPercent: 0, stagger: 0.05, duration: 0.8, ease: "expo.out", delay: 0.1 });
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
      addEventListener("keydown", onKey);
      return () => removeEventListener("keydown", onKey);
    } else {
      getLenis()?.start();
      gsap.to(el, { clipPath: "circle(0% at 92% 4%)", duration: 0.6, ease: "expo.in", onComplete: () => void gsap.set(el, { display: "none" }) });
    }
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), open ? 350 : 0);
  };

  return (
    <>
      <a href="#meniu" className="sr-only z-[90] rounded bg-cream px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Sari la meniu
      </a>
      <header ref={bar} className="group fixed inset-x-0 top-0 z-[70] px-4 pt-4 md:px-8 md:pt-5">
        <nav
          aria-label="Navigare principală"
          className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 rounded-full py-2 pl-2 pr-2.5 transition-[background,box-shadow] duration-500 group-data-[scrolled]:bg-ink-2/60 group-data-[scrolled]:shadow-[inset_0_0_0_1px_oklch(0.95_0.03_85/0.08)] group-data-[scrolled]:backdrop-blur-xl"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              const l = getLenis();
              if (l) l.scrollTo(0, { duration: 1.6 });
              else scrollTo(0, 0);
            }}
            className="shrink-0"
            aria-label="Bibi's Pizza, începutul paginii"
          >
            <Logo priority className="w-[76px] md:w-[96px]" />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(n.id);
                  }}
                  className="rounded-full px-4 py-2 text-[0.95rem] font-medium text-cream/80 transition-colors hover:bg-cream/8 hover:text-cream"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a href={site.phoneHref} className={`btn ${open ? "btn-cream" : "btn-primary"} !px-4 !py-3 text-sm md:!px-5`} aria-label={`Sună la ${site.phoneDisplay}`}>
              <PhoneIcon className="size-4" />
              <span className="hidden sm:inline">{site.phoneDisplay}</span>
              <span className="sm:hidden">Sună</span>
            </a>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Închide meniul" : "Deschide meniul"}
              className="relative z-[70] grid size-11 place-items-center rounded-full bg-cream/8 lg:hidden"
            >
              <span className={`absolute h-0.5 w-5 bg-cream transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1"}`} />
              <span className={`absolute h-0.5 w-5 bg-cream transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1"}`} />
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-menu"
        ref={sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Meniu"
        className="fixed inset-0 z-[65] hidden flex-col justify-between bg-tomato px-6 pb-10 pt-28 lg:hidden"
      >
        <ul className="flex flex-col gap-1">
          {nav.map((n, i) => (
            <li key={n.id} className="overflow-hidden">
              <a
                data-item
                href={`#${n.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  go(n.id);
                }}
                className="display flex items-baseline gap-4 py-1 text-[clamp(3rem,15vw,5rem)] text-cream"
              >
                <span className="text-base font-semibold text-cream/60">0{i + 1}</span>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3">
          <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-cream w-full">
            <WhatsAppIcon /> Comandă pe WhatsApp
          </a>
          <a href={site.glovoHref} target="_blank" rel="noopener noreferrer" className="btn btn-dark w-full">
            <GlovoIcon /> Comandă pe Glovo
          </a>
          <Socials className="mt-2 justify-center" />
        </div>
      </div>
    </>
  );
}
