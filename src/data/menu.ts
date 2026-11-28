/**
 * ============================================================
 *  MENIU — transcris din /public/meniu/meniu.png (meniul oficial)
 * ============================================================
 *  Prețuri în lei. Gramajele sunt cele din meniu; unde imaginea
 *  era neclară, gramajul e lăsat gol (vezi comentariile `VERIFICĂ`).
 *
 *  Cum editezi:
 *   - name / ingredients / sizes[].price / sizes[].weight
 *   - image: cale în /public (ex: "/pizza/pizza1-crop.jpg"); fără imagine
 *     se afișează ilustrația generată din `art`
 *   - badge: text scurt opțional (ex: "Popular")
 * ============================================================
 */

export type Topping = "salami" | "mushroom" | "basil" | "tomato" | "mozzarella" | "olive" | "pepper" | "ham" | "corn";

export type Size = { label: string; price: number; weight?: string };

export type MenuItem = {
  id: string;
  name: string;
  ingredients: string;
  sizes: Size[];
  image?: string;
  /** object-position for the photo crop */
  imagePos?: string;
  badge?: string;
  art:
    | { kind: "pizza"; toppings: Topping[]; seed: number }
    | { kind: "sauce"; hue: "red" | "cream" | "green" | "orange"; seed: number }
    | { kind: "slice"; seed: number };
};

export type MenuCategory = {
  id: "pizza" | "speciala" | "sosuri";
  label: string;
  intro: string;
  items: MenuItem[];
};

const two = (p32: number, w32: string | undefined, p40: number, w40: string | undefined): Size[] => [
  { label: "32 cm", price: p32, weight: w32 },
  { label: "40 cm", price: p40, weight: w40 },
];

let seed = 1;
const pizza = (
  id: string,
  name: string,
  ingredients: string,
  sizes: Size[],
  toppings: Topping[],
  extra: Partial<MenuItem> = {},
): MenuItem => ({ id, name, ingredients, sizes, art: { kind: "pizza", toppings, seed: (seed += 17) }, ...extra });

export const menu: MenuCategory[] = [
  {
    id: "pizza",
    label: "Pizza",
    intro: "Clasicele, în două mărimi: 32 cm sau 40 cm.",
    items: [
      pizza("margherita", "Margherita", "Aluat, mozzarella, sos de roșii", two(31, "470 g", 41, "700 g"), ["mozzarella", "basil"]),
      pizza("salami", "Salami", "Aluat, mozzarella, salam, sos de roșii", two(37, "520 g", 46, "700 g"), ["salami", "mozzarella"], {
        image: "/pizza/pizza1-crop.jpg",
        imagePos: "50% 50%",
      }),
      pizza("prosciutto", "Prosciutto", "Aluat, mozzarella, șuncă, sos de roșii", two(36, "550 g", 46, "900 g"), ["ham", "mozzarella"]),
      pizza("prosciutto-funghi", "Prosciutto Funghi", "Aluat, mozzarella, șuncă, sos de roșii, ciuperci", two(38, "510 g", 49, "900 g"), ["ham", "mushroom"]),
      pizza("salami-picant", "Salami Picant", "Aluat, mozzarella, salam picant, sos de roșii", two(37, "340 g", 47, "600 g"), ["salami", "pepper"]),
      pizza("capriciosa", "Capriciosa", "Aluat, mozzarella, șuncă, sos de roșii, ciuperci, măsline", two(39, "350 g", 49, "800 g"), ["ham", "mushroom", "olive"]),
      // VERIFICĂ: în meniu apare "32cm: 40 (350g / 50 lei (900g)"
      pizza("quattro-stagioni", "Quattro Stagioni", "Aluat, mozzarella, sos de roșii, șuncă, ciuperci, salam, măsline", two(40, "350 g", 50, "900 g"), ["ham", "mushroom", "salami", "olive"], {
        image: "/pizza/pizza4.jpg",
        imagePos: "50% 38%",
      }),
      // VERIFICĂ: prețul de 32 cm e acoperit de un sticker "39" în poza meniului
      pizza("diavola", "Diavola", "Aluat, mozzarella, salam picant, sos de roșii, ceapă roșie", two(39, "540 g", 49, "900 g"), ["salami", "pepper"]),
      // VERIFICĂ: rândul Kid's e confuz în meniu ("36 lei (560g) / 550g (46 lei) > 46 lei (850g)")
      pizza("kids", "Kid's", "Aluat, mozzarella, șuncă, sos de roșii, ardei kapia roșu, porumb", two(36, "560 g", 46, "850 g"), ["ham", "pepper", "corn"]),
      // VERIFICĂ: gramajul de 32 cm apare "960g" în meniu (probabil 560 g)
      pizza("vegetariana", "Vegetariana", "Aluat, cașcaval, ciuperci, sos de roșii, porumb dulce boabe, ardei gras, kapia, măsline", two(38, undefined, 48, "900 g"), ["mushroom", "corn", "pepper", "olive"], { badge: "Vegetariană" }),
      pizza("tonno", "Tonno", "Aluat, ton bucăți, sos de roșii, ceapă, lămâie, măsline", two(37, "540 g", 47, "900 g"), ["olive", "tomato"]),
      pizza("polo", "Polo", "Aluat, mozzarella, piept de pui, sos de roșii, ardei kapia roșu, măsline", two(39, "520 g", 49, "900 g"), ["pepper", "olive", "mozzarella"]),
      pizza("haway", "Haway", "Aluat, mozzarella, șuncă, sos de roșii, ananas bucăți", two(36, "590 g", 46, "900 g"), ["ham", "corn"]),
    ],
  },
  {
    id: "speciala",
    label: "Pizza specială",
    intro: "Rețetele casei și cele mai încărcate pizze din meniu.",
    items: [
      pizza(
        "bibis",
        "Bibi's Pizza",
        "Aluat, mozzarella, telemea, sos de roșii, salam de vară uscat, ciuperci întregi, bacon, șuncă, ardei gras, măsline negre",
        two(39, "700 g", 56, "1.170 g"),
        ["salami", "mushroom", "ham", "pepper", "olive"],
        { badge: "Rețeta casei" },
      ),
      pizza(
        "xtreme",
        "Pizza Xtreme",
        "Aluat, mozzarella, salam picant, șuncă, ciuperci, salam de vară uscat, măsline negre",
        [{ label: "Margini cu cașcaval", price: 59, weight: "1.000 g" }],
        ["salami", "ham", "mushroom", "olive"],
        { badge: "Margini cu cașcaval", image: "/pizza/pizza5.jpg", imagePos: "50% 50%" },
      ),
      pizza("canibale", "Canibale", "Aluat, mozzarella, șuncă, sos de roșii, salam, cabanos", two(39, "550 g", 49, "900 g"), ["ham", "salami"], {
        image: "/pizza/pizza8.jpg",
        imagePos: "50% 78%",
      }),
      pizza("boom", "Boom", "Aluat, mozzarella, sos de roșii, salam crud uscat, mușchi file, ciuperci, măsline", two(41, "540 g", 52, "900 g"), ["salami", "ham", "mushroom", "olive"]),
      pizza(
        "taraneasca",
        "Țărănească",
        "Aluat, mozzarella, sos de roșii, mușchi file, cârnați de porc, roșii, ceapă roșie, ardei gras",
        two(40, "550 g", 52, "900 g"),
        ["salami", "ham", "tomato", "pepper"],
      ),
      // VERIFICĂ: gramajul de 32 cm e ilizibil în meniu
      pizza("quattro-formaggi", "Quattro Formaggi", "Aluat, mozzarella, cașcaval, gorgonzola, parmezan, sos de roșii", two(39, undefined, 49, "900 g"), ["mozzarella"]),
      pizza(
        "prosciutto-crudo",
        "Prosciutto Crudo",
        "Aluat, mozzarella, prosciutto crudo, sos de roșii, roșii cherry, parmezan",
        two(40, "510 g", 50, "900 g"),
        ["ham", "tomato", "mozzarella"],
        { image: "/pizza/pizza6.jpg", imagePos: "50% 40%" },
      ),
    ],
  },
  {
    id: "sosuri",
    label: "Sosuri & felie",
    intro: "Pentru margini. Și pentru foamea mică.",
    items: [
      { id: "sos-rosii", name: "Sos roșii", ingredients: "Porție de sos", sizes: [{ label: "50 g", price: 5 }], art: { kind: "sauce", hue: "red", seed: 5 } },
      { id: "sos-usturoi", name: "Sos usturoi", ingredients: "Porție de sos", sizes: [{ label: "50 g", price: 5 }], art: { kind: "sauce", hue: "cream", seed: 10 } },
      { id: "sos-picant", name: "Sos picant", ingredients: "Porție de sos", sizes: [{ label: "50 g", price: 5 }], art: { kind: "sauce", hue: "orange", seed: 15 } },
      {
        id: "felie",
        name: "Pizza la felie",
        ingredients: "O felie, pentru când nu-ți trebuie o pizza întreagă",
        sizes: [{ label: "felie", price: 7 }],
        image: "/pizza/pizza3.png",
        imagePos: "70% 45%",
        art: { kind: "slice", seed: 3 },
      },
    ],
  },
];

export const fromPrice = (i: MenuItem) => Math.min(...i.sizes.map((s) => s.price));
