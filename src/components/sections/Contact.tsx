import Image from "next/image";
import { mapQuery, site } from "@/data/site";
import Socials from "../Socials";
import { ClockIcon, FacebookIcon, GlovoIcon, MailIcon, PhoneIcon, PinIcon, ScooterIcon, WhatsAppIcon } from "../icons";

const Row = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => (
  <div className="flex gap-5 py-5">
    <dt className="flex w-28 shrink-0 items-start gap-2 pt-1 text-sm font-semibold text-ink/70 md:w-32">
      {icon} {label}
    </dt>
    <dd className="min-w-0 text-lg">{children}</dd>
  </div>
);

export default function Contact() {
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery()}`;
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative z-20 bg-cream py-24 text-ink md:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 md:px-10 lg:grid-cols-12 lg:px-16">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="display text-[clamp(3.4rem,8vw,7rem)]">
            Ne găsești <span className="accent font-normal text-tomato">aici.</span>
          </h2>

          <dl className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
            <Row icon={<PinIcon className="size-4" />} label="Adresă">
              <address className="not-italic">
                {site.address}
                <br />
                {site.postalCode} Deva, România
              </address>
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm font-semibold text-tomato-deep underline underline-offset-4">
                Deschide în Google Maps
              </a>
            </Row>
            <Row icon={<PhoneIcon className="size-4" />} label="Telefon">
              <a href={site.phoneHref} className="display block text-3xl tracking-[-0.01em] hover:text-tomato">
                {site.phoneDisplay}
              </a>
              <a href={site.phone2Href} className="mt-1 block text-base font-semibold text-ink/70 hover:text-tomato">
                {site.phone2Display}
              </a>
              <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink/70 hover:text-ink">
                <WhatsAppIcon className="size-4" /> Scrie-ne pe WhatsApp
              </a>
            </Row>
            <Row icon={<ClockIcon className="size-4" />} label="Program">
              <ul>
                {site.hours.map((h) => (
                  <li key={h.days} className="flex gap-3">
                    <span>{h.days}</span>
                    <span className="font-semibold tabular-nums">{h.hours}</span>
                  </li>
                ))}
              </ul>
              <span className="text-sm text-ink/70">{site.hoursNote}</span>
            </Row>
            <Row icon={<ScooterIcon className="size-4" />} label="Livrare">
              Gratuită în Deva. Pentru împrejurimi, întreabă-ne la telefon. Takeaway disponibil.
            </Row>
            <Row icon={<MailIcon className="size-4" />} label="Email">
              <a href={site.emailHref} className="break-all font-semibold underline decoration-tomato decoration-2 underline-offset-4 hover:text-tomato">
                {site.email}
              </a>
            </Row>
            <Row icon={<FacebookIcon className="size-4" />} label="Social">
              <Socials tone="light" />
            </Row>
            <Row icon={<GlovoIcon className="size-4" />} label="Glovo">
              <a href={site.glovoHref} target="_blank" rel="noopener noreferrer" className="font-semibold underline decoration-tomato decoration-2 underline-offset-4 hover:text-tomato">
                Comandă prin Glovo
              </a>
            </Row>
          </dl>

          <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
            <li className="rounded-full bg-gold px-4 py-2">Reduceri pentru elevi, cu carnetul</li>
            <li className="rounded-full bg-[oklch(0.58_0.12_145/0.15)] px-4 py-2 text-[oklch(0.38_0.1_145)]">{site.perks.vegetarian}</li>
          </ul>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          <figure className="relative overflow-hidden rounded-[2rem] bg-ink">
            <Image
              src="/adresa/locatie-bibis.jpg"
              alt="Bibi's Pizza văzută din stradă: clădire portocalie cu firma luminoasă, pe Strada Mihai Eminescu din Deva"
              width={950}
              height={876}
              sizes="(min-width:1024px) 58vw, 100vw"
              className="aspect-[4/3] w-full object-cover object-[50%_45%]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-6 pb-5 pt-16 text-cream">
              <span className="display block text-[clamp(1.8rem,3.4vw,2.8rem)] leading-none">Caută clădirea portocalie.</span>
              <span className="mt-2 block text-cream/85">{site.address}, Deva</span>
            </figcaption>
          </figure>
          <div className="relative min-h-[420px] flex-1 overflow-hidden rounded-[2rem] bg-ink">
          <iframe
            title={`Hartă: Bibi's Pizza, ${site.addressFull}`}
            src={`https://www.google.com/maps?q=${mapQuery()}&z=16&output=embed`}
            className="absolute inset-0 size-full border-0 [filter:grayscale(.45)_sepia(.25)_contrast(1.05)]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl bg-ink/90 px-5 py-4 text-cream backdrop-blur-md md:right-auto"
          >
            <span>
              <span className="block font-semibold">Bibi&apos;s Pizza</span>
              <span className="text-sm text-cream-dim">{site.addressFull}</span>
            </span>
            <PinIcon className="size-6 shrink-0 text-tomato" />
          </a>
          </div>
        </div>
      </div>
    </section>
  );
}
