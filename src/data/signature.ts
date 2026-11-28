/**
 * Secțiunea "Favorite": poze reale (public/pizza) + date din meniu.
 */
export type SignatureItem = {
  id: string;
  kicker: string;
  title: string;
  accent: string;
  copy: string;
  price: string;
  image: string;
  imagePos: string;
  tone: "tomato" | "ember" | "gold" | "basil";
};

export const signature: SignatureItem[] = [
  {
    id: "xtreme",
    kicker: "01",
    title: "Pizza Xtreme",
    accent: "cu margini umplute cu cașcaval",
    copy: "Salam picant, șuncă, ciuperci, salam de vară uscat, măsline negre. Și marginea aceea pe care o lași la final.",
    price: "59 lei · 1 kg",
    image: "/pizza/pizza5.jpg",
    imagePos: "50% 50%",
    tone: "tomato",
  },
  {
    id: "prosciutto-crudo",
    kicker: "02",
    title: "Prosciutto Crudo",
    accent: "pentru pofta fină",
    copy: "Aluat, mozzarella, prosciutto crudo, sos de roșii, roșii cherry, parmezan.",
    price: "de la 40 lei",
    image: "/pizza/pizza6.jpg",
    imagePos: "50% 40%",
    tone: "gold",
  },
  {
    id: "quattro-stagioni",
    kicker: "03",
    title: "Quattro Stagioni",
    accent: "câte puțin din toate",
    copy: "Aluat, mozzarella, sos de roșii, șuncă, ciuperci, salam, măsline.",
    price: "de la 40 lei",
    image: "/pizza/pizza4.jpg",
    imagePos: "50% 38%",
    tone: "ember",
  },
  {
    id: "canibale",
    kicker: "04",
    title: "Canibale",
    accent: "pentru foamea mare",
    copy: "Aluat, mozzarella, șuncă, sos de roșii, salam, cabanos.",
    price: "de la 39 lei",
    image: "/pizza/pizza8.jpg",
    imagePos: "50% 78%",
    tone: "basil",
  },
];
