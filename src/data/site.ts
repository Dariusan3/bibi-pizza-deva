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

  /**
   * Program: Google arată doar „Închide la 22”. Ora de deschidere nu e publică.
   * Când o afli, înlocuiește ex: [{ days: "Luni – Duminică", hours: "10:00 – 22:00" }]
   */
  hours: [{ days: "Închidem la", hours: "22:00" }] as { days: string; hours: string }[],
  hoursNote: "Ora de deschidere se confirmă la telefon.",

  perks: {
    freeDelivery: "Livrare gratuită în Deva",
    students: "Reduceri speciale pentru elevi, în locație, cu carnetul de elev",
    vegetarian: "Opțiuni vegetariene",
  },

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
