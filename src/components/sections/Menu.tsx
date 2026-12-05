"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { menu, type MenuCategory } from "@/data/menu";
import { site } from "@/data/site";
import { ItemArt } from "../PizzaArt";
import Marquee from "../Marquee";
import { WhatsAppIcon } from "../icons";

gsap.registerPlugin(ScrollTrigger);

export default function Menu() {
  const [active, setActive] = useState<MenuCategory["id"]>("pizza");
  const list = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cat = menu.find((c) => c.id === active)!;

  // section entrance: heading lines + curtain corner radius flattening
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-curtain]",
        { borderTopLeftRadius: "48px", borderTopRightRadius: "48px" },
        {
          borderTopLeftRadius: "0px",
          borderTopRightRadius: "0px",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true },
        },
      );
      gsap.to("[data-menu-head] [data-reveal-line] > *", {
        y: 0,
        yPercent: 0,
        duration: 1.2,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-menu-head]", start: "top 80%" },
      });
      gsap.to("[data-menu-head] [data-reveal]", {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-menu-head]", start: "top 80%" },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // items animate in on category change
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = list.current?.querySelectorAll("[data-item]");
    if (!items?.length) return;
    const tw = gsap.fromTo(
      items,
      { opacity: 0, y: 40, rotateX: -12 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 0.9,
        stagger: 0.06,
        ease: "expo.out",
        scrollTrigger: { trigger: list.current, start: "top 85%", once: true },
      },
    );
    return () => void tw.scrollTrigger?.kill();
  }, [active]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + menu.length) % menu.length;
    setActive(menu[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <section ref={root} id="meniu" aria-labelledby="meniu-title" className="relative z-20">
      <div data-curtain className="overflow-clip rounded-t-[48px] bg-cream text-ink shadow-[0_-40px_120px_-20px_oklch(0.6_0.235_28/0.45)]">
        <Marquee
          words={["Pizza", "Pizza specială", "Pizza la felie", "Takeaway", "Livrare gratuită în Deva", "Livrăm și noaptea"]}
          className="bg-tomato py-4 text-cream md:py-5"
          itemClass="text-[clamp(2rem,5vw,4rem)]"
        />

        <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-20 md:px-10 md:pb-32 md:pt-28 lg:px-16">
          <div data-menu-head className="grid gap-8 md:grid-cols-12 md:items-end">
            <h2 id="meniu-title" className="display text-[clamp(3.6rem,11vw,10rem)] md:col-span-7">
              <span data-reveal-line className="block">
                <span className="block">Meniul</span>
              </span>
              <span data-reveal-line className="block pb-[0.08em]">
                <span className="block">
                  <span className="accent font-normal text-tomato">casei.</span>
                </span>
              </span>
            </h2>
            <div className="md:col-span-5 md:pb-4">
              <p data-reveal className="max-w-sm text-lg text-ink/70">
                20 de pizze în două mărimi, sosuri și pizza la felie. Alege, sună sau scrie-ne pe WhatsApp.
              </p>
            </div>
          </div>

          <ul data-reveal className="mt-10 flex flex-wrap gap-2 text-sm font-semibold">
            <li className="rounded-full bg-tomato px-4 py-2 text-cream">{site.perks.freeDelivery}</li>
            <li className="rounded-full bg-ink px-4 py-2 text-cream">Pizza la felie · 7 lei</li>
            <li className="rounded-full border border-ink/15 px-4 py-2 text-ink/80">{site.perks.vegetarian}</li>
            <li className="rounded-full border border-ink/15 px-4 py-2 text-ink/80">Reduceri pentru elevi</li>
          </ul>

          {/* tabs */}
          <div className="sticky top-3 z-10 -mx-5 mt-12 px-5 md:static md:mx-0 md:px-0">
            <div role="tablist" aria-label="Categorii meniu" className="no-scrollbar flex gap-2 overflow-x-auto rounded-full bg-cream/80 p-1.5 shadow-[inset_0_0_0_1px_oklch(0.16_0.012_40/0.1)] backdrop-blur-md md:inline-flex">
              {menu.map((c, i) => {
                const on = c.id === active;
                return (
                  <button
                    key={c.id}
                    ref={(el) => void (tabs.current[i] = el)}
                    role="tab"
                    id={`tab-${c.id}`}
                    aria-selected={on}
                    aria-controls={`panel-${c.id}`}
                    tabIndex={on ? 0 : -1}
                    onKeyDown={(e) => onKey(e, i)}
                    onClick={() => setActive(c.id)}
                    className={`relative shrink-0 rounded-full px-5 py-3 text-[0.95rem] font-semibold transition-colors duration-300 ${
                      on ? "bg-ink text-cream" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
                    }`}
                  >
                    {c.label}
                    <span className={`ml-2 text-xs tabular-nums ${on ? "text-gold" : "text-ink/40"}`}>{c.items.length}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div id={`panel-${cat.id}`} role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="mt-10">
            <p className="accent max-w-xl text-2xl text-ink/80 md:text-3xl">{cat.intro}</p>
            <div ref={list} className="mt-10 grid gap-x-12 gap-y-4 [perspective:1200px] md:grid-cols-2">
              {cat.items.map((item) => (
                <article
                  key={item.id}
                  data-item
                  className="group relative flex items-start gap-5 rounded-[1.75rem] p-3 transition-colors duration-500 hover:bg-ink/[0.04] md:gap-7 md:p-4"
                >
                  <div className="relative size-24 shrink-0 md:size-32">
                    <div className="absolute inset-0 rounded-full bg-ink transition-transform duration-700 ease-out group-hover:scale-105" />
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={`${item.name}, Bibi's Pizza Deva`}
                        fill
                        sizes="128px"
                        style={{ objectPosition: item.imagePos }}
                        className="rounded-full object-cover ring-4 ring-cream transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <ItemArt item={item} className="absolute inset-0 size-full transition-transform duration-[1.4s] ease-out group-hover:rotate-[60deg] group-hover:scale-110" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 border-b border-ink/10 pb-4">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="display text-[clamp(1.6rem,2.6vw,2.2rem)] tracking-[-0.01em]">{item.name}</h3>
                      {item.badge && (
                        <span className="translate-y-[-0.2em] rounded-full bg-tomato px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-cream">{item.badge}</span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[0.95rem] leading-snug text-ink/65">{item.ingredients}</p>
                    <dl className="mt-3 flex flex-wrap gap-2">
                      {item.sizes.map((sz) => (
                        <div key={sz.label} className="flex items-baseline gap-2 rounded-full bg-ink/[0.05] px-3 py-1.5 text-sm">
                          <dt className="text-ink/60">
                            {sz.label}
                            {sz.weight && <span className="text-ink/40"> · {sz.weight}</span>}
                          </dt>
                          <dd className="font-bold tabular-nums text-tomato">{sz.price} lei</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <p className="mt-10 text-sm text-ink/70">
            Prețuri în lei, conform meniului.{" "}
            <a href={site.menuImage} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-tomato decoration-2 underline-offset-4">
              Vezi meniul original (imagine)
            </a>
          </p>

          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-ink p-8 text-cream md:flex-row md:items-center md:p-10">
            <p className="display text-[clamp(2rem,4vw,3.2rem)]">
              Ți-ai ales <span className="accent font-normal text-gold">pizza?</span>
            </p>
            <div className="flex flex-wrap gap-3">
              <a href={site.phoneHref} className="btn btn-primary">
                Sună: {site.phoneDisplay}
              </a>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                <WhatsAppIcon /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
