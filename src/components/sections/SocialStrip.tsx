import Image from "next/image";
import { site } from "@/data/site";
import { FacebookIcon, TikTokIcon } from "../icons";

/** Social strip: real photos from /public/pizza, linking to Facebook. */
const TILES = [
  { image: "/pizza/pizza5.jpg", pos: "50% 50%", label: "Pizza Xtreme", rot: "-rotate-3" },
  { image: "/pizza/pizza6.jpg", pos: "50% 40%", label: "Prosciutto Crudo", rot: "rotate-2" },
  { image: "/pizza/pizza4.jpg", pos: "50% 38%", label: "Quattro Stagioni", rot: "-rotate-1" },
  { image: "/pizza/pizza8.jpg", pos: "50% 78%", label: "Canibale", rot: "rotate-3" },
];

export default function SocialStrip() {
  return (
    <section aria-labelledby="social-title" className="relative z-20 overflow-hidden bg-ink pb-24 md:pb-32">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-6 border-t border-cream/10 pt-16 md:flex-row md:items-end">
          <h2 id="social-title" className="display text-[clamp(2.6rem,6vw,5rem)]">
            Poftă și pe <span className="accent font-normal text-gold">social.</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <a href={site.facebookHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <FacebookIcon /> Facebook
            </a>
            <a href={site.tiktokHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <TikTokIcon /> TikTok
            </a>
          </div>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {TILES.map((t) => (
            <li key={t.image}>
              <a
                href={site.facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.label}, vezi Bibi's Pizza pe Facebook`}
                className={`group block ${t.rot} rounded-[1.4rem] bg-cream p-2.5 text-ink shadow-2xl transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] hover:rotate-0 hover:scale-[1.04] md:p-3`}
              >
                <div className="relative aspect-square overflow-hidden rounded-[1rem] bg-ink">
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="(min-width:768px) 25vw, 50vw"
                    style={{ objectPosition: t.pos }}
                    className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
                  />
                </div>
                <span className="mt-3 block px-1 text-xs font-semibold md:text-sm">{t.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
