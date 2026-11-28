import { site } from "@/data/site";
import { FacebookIcon, TikTokIcon } from "./icons";

const LINKS = [
  { href: site.facebookHref, label: "Facebook", Icon: FacebookIcon },
  { href: site.tiktokHref, label: "TikTok", Icon: TikTokIcon },
];

/** Round icon links to Facebook and TikTok. */
export default function Socials({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const btn =
    tone === "dark"
      ? "bg-cream/8 text-cream hover:bg-tomato"
      : "bg-ink/[0.06] text-ink hover:bg-tomato hover:text-cream";
  return (
    <ul className={`flex gap-2 ${className}`}>
      {LINKS.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Bibi's Pizza pe ${label}`}
            className={`grid size-11 place-items-center rounded-full transition-colors duration-300 ${btn}`}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}
