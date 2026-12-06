/**
 * Date de contact și informații generale (din Google Business + meniul oficial).
 */

export const site = {
  name: "Bibi's Pizza",
  city: "Deva",
  slogan: "Pizza cu suflet pentru toți",
  description:
    "Bibi's Pizza Deva, gustul care îți aduce bucurie în fiecare zi! Pregătim pizza delicioasă, cu ingrediente proaspete și multă pasiune.",
  phoneDisplay: "0729 640 633",
  phoneHref: "tel:0729640633",
  phoneIntl: "+40729640633",
  /** al doilea număr, din meniul tipărit */
  phone2Display: "0771 538 367",
  phone2Href: "tel:0771538367",
  whatsappHref:
    "https://wa.me/40729640633?text=" +
    encodeURIComponent("Bună! Aș dori să comand o pizza. 🍕"),
  whatsappPlain: "https://wa.me/40729640633",
  email: "pizzabunadeva@gmail.com",
  emailHref: "mailto:pizzabunadeva@gmail.com",
  facebookHref: "https://www.facebook.com/profile.php?id=61595353293385",
  tiktokHref: "https://www.tiktok.com/@bibis.pizza.deva",
  glovoHref: "https://kaspi.glovoapp.com/ro/ro/deva/stores/bibis-pizza-dev",

  address: "Strada Mihai Eminescu",
  postalCode: "330172",
  addressFull: "Strada Mihai Eminescu, 330172 Deva, România",

  /** Program confirmat de proprietar (05.12.2026). Închiderea e după miezul nopții. */
  hours: [{ days: "Zilnic", hours: "12:00 – 03:00" }] as { days: string; hours: string }[],
  opens: "12:00",
  closes: "03:00",
  hoursNote: "Livrăm și noaptea.",
  /** Afirmația proprietarului. */
  nightClaim: "Singurii din Deva care livrează noaptea",

  perks: {
    freeDelivery: "Livrare gratuită în Deva",
    students: "Reduceri speciale pentru elevi, în locație, cu carnetul de elev",
    vegetarian: "Opțiuni vegetariene",
  },

  /**
   * Link direct la fereastra de recenzie Google. Se ia din Google Business Profile
   * (Cere recenzii, copiază linkul, de forma https://g.page/r/XXXX/review) sau din
   * https://search.google.com/local/writereview?placeid=PLACE_ID
   * Până se completează, pagina /recenzie trimite oamenii la fișa din Google Maps.
   */
  googleReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJuecwC6jzTkcRH4blqb9SpXc" as string | null,
  googleReviewsHref: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Bibi's Pizza, Strada Mihai Eminescu, Deva"),
  menuImage: "/meniu/meniu.png",

  /** Domeniul final (pentru SEO). Setează NEXT_PUBLIC_SITE_URL în producție. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export const nav = [
  { id: "despre", label: "Despre" },
  { id: "meniu", label: "Meniu" },
  { id: "recenzii", label: "Recenzii" },
  { id: "livrare", label: "Livrare" },
  { id: "contact", label: "Contact" },
] as const;

export const mapQuery = () => encodeURIComponent(`Bibi's Pizza, ${site.addressFull}`);
