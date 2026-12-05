import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Gloock } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"], // preload only; latin-ext (ă ș ț) still loads on demand
  axes: ["opsz", "wdth"],
  display: "swap",
});

const gloock = Gloock({
  variable: "--font-gloock",
  subsets: ["latin"], // preload only; latin-ext (ă ș ț) still loads on demand
  weight: "400",
  display: "swap",
});

const title = "Bibi's Pizza Deva · Pizza proaspătă cu livrare în Deva";
const description =
  "Singurii din Deva care livrează pizza noaptea. Zilnic 12:00 – 03:00, livrare gratuită în Deva. Comandă la 0729 640 633 sau pe WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s · Bibi's Pizza Deva" },
  description,
  keywords: [
    "pizza Deva",
    "pizzerie Deva",
    "livrare pizza Deva",
    "Bibi's Pizza",
    "pizza takeaway Deva",
    "comandă pizza Deva",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ro_RO",
    siteName: "Bibi's Pizza Deva",
    title,
    description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#1c1410",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Bibi's Pizza",
  url: site.url,
  logo: `${site.url}/brand/logo-wordmark.webp`,
  image: `${site.url}/brand/banner.webp`,
  slogan: "Pizza cu suflet pentru toți",
  description: site.description,
  telephone: site.phoneIntl,
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: site.opens,
    closes: site.closes,
  },
  email: site.email,
  servesCuisine: ["Pizza", "Italiană"],
  priceRange: "$$",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Deva",
    addressRegion: "Hunedoara",
    addressCountry: "RO",
    streetAddress: site.address,
    postalCode: site.postalCode,
  },
  areaServed: "Deva și împrejurimi",
  sameAs: [site.facebookHref, site.tiktokHref, site.glovoHref],
  hasMenu: `${site.url}/#meniu`,
  acceptsReservations: false,
  potentialAction: {
    "@type": "OrderAction",
    target: site.whatsappPlain,
    deliveryMethod: ["http://purl.org/goodrelations/v1#DeliveryModeOwnFleet", "http://purl.org/goodrelations/v1#DeliveryModePickUp"],
  },
};

// Sets the motion class before first paint so reveal states never flash.
const motionScript = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('js-motion')}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${bricolage.variable} ${gloock.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body className="bg-ink text-cream">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
      </body>
    </html>
  );
}
