import { nav, site } from "@/data/site";
import { GlovoIcon, MailIcon, PhoneIcon, WhatsAppIcon } from "../icons";
import Link from "next/link";
import Logo from "../Logo";
import Socials from "../Socials";

export default function Footer() {
  return (
    <footer className="relative z-20 overflow-hidden bg-ink pb-28 pt-20 md:pb-10 md:pt-28">
      <div aria-hidden className="pointer-events-none absolute -bottom-1/2 left-1/2 aspect-square w-[120vw] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.6_0.235_28/0.35),transparent_60%)]" />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10 lg:px-16">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <p className="display max-w-3xl text-[clamp(2.8rem,6.5vw,6rem)]">
            Mai vrei o <span className="accent font-normal text-gold">felie?</span>
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={site.phoneHref} className="btn btn-primary">
              <PhoneIcon /> {site.phoneDisplay}
            </a>
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <WhatsAppIcon /> WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-10 border-t border-cream/10 pt-10 sm:grid-cols-3">
          <div>
            <Logo className="w-36" />
            <p className="mt-4 max-w-xs text-cream-dim">Pizza cu suflet pentru toți. Zilnic 12:00 – 03:00. {site.nightClaim}.</p>
          </div>
          <nav aria-label="Navigare subsol">
            <ul className="grid grid-cols-2 gap-2">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="text-cream/80 hover:text-cream">
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/recenzie" className="text-cream/80 hover:text-cream">
                  Lasă o recenzie
                </Link>
              </li>
              <li>
                <a href="#comanda" className="text-cream/80 hover:text-cream">
                  Comandă
                </a>
              </li>
            </ul>
          </nav>
          <div className="flex flex-col gap-2 sm:items-end">
            <Socials className="mb-2" />
            <a href={site.glovoHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold hover:text-gold">
              <GlovoIcon /> Comandă pe Glovo
            </a>
            <a href={site.phoneHref} className="flex items-center gap-2 hover:text-gold">
              <PhoneIcon /> {site.phoneDisplay}
            </a>
            <a href={site.phone2Href} className="flex items-center gap-2 text-cream/70 hover:text-gold">
              <PhoneIcon /> {site.phone2Display}
            </a>
            <a href={site.emailHref} className="flex items-center gap-2 break-all hover:text-gold">
              <MailIcon className="size-5 shrink-0" /> {site.email}
            </a>
            <span className="text-cream-dim sm:text-right">{site.addressFull}</span>
          </div>
        </div>

        <a href="#top" className="mt-16 block overflow-hidden rounded-[1.5rem] shadow-[0_30px_80px_-20px_oklch(0.6_0.235_28/0.45)]">
          <Logo variant="banner" className="transition-transform duration-[1.2s] ease-out hover:scale-[1.02]" />
        </a>
        <div className="mt-6 flex flex-col justify-between gap-2 text-sm text-cream/65 sm:flex-row">
          <span>© 2026 Bibi&apos;s Pizza Deva. Toate drepturile rezervate.</span>
          <span>{site.addressFull}</span>
        </div>
      </div>
    </footer>
  );
}
