# Bibi's Pizza Deva — site demo

Next.js 16 · TypeScript · Tailwind v4 · React Three Fiber (three.js) · GSAP ScrollTrigger · Lenis

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Date și unde se editează

| Ce | Fișier |
|---|---|
| Meniu complet (20 pizze, 2 mărimi, sosuri, felie) | `src/data/menu.ts`, transcris din `public/meniu/meniu.png`; liniile marcate `VERIFICĂ` erau neclare în poză |
| Adresă, telefoane, program, beneficii, Facebook, TikTok, Glovo, email | `src/data/site.ts` |
| Recenzii Google | `src/data/reviews.ts` |
| Poza locației (doar fețele blurate) | `public/adresa/locatie-bibis.jpg`; originalul rămâne doar local (în `.gitignore`) |
| Pizzele „Favorite” (poze reale) | `src/data/signature.ts`, poze în `public/pizza/` |
| Logo | `public/logo_bibi-pizza.jpeg`, decupaje în `public/brand/`, iconiță tab în `src/app/icon.png` |
| Domeniu (SEO) | `NEXT_PUBLIC_SITE_URL` |

De confirmat cu proprietarul: băuturi (nu apar în meniu), rândurile `VERIFICĂ` din meniu.

## Arhitectură
- `src/components/three/*`: pizza 3D procedurală (8 felii, toppinguri, texturi pictate pe canvas, zero imagini descărcate), ingrediente plutitoare, particule.
- `src/lib/story.ts`: stare comună scroll ↔ render loop (fără re-render React pe frame).
- `src/components/sections/HeroStory.tsx`: track-ul de scroll care conduce pizza: apropiere → explozie → rotație → reasamblare → cortina meniului.
- Mobil: DPR ≤ 1.5, mai puține particule/ingrediente, fără umbre. `prefers-reduced-motion`: fără Lenis, fără loader, fără animații de reveal, pizza statică.

Design lock: `PRODUCT.md`, `DESIGN.md`. Citește-le înainte de modificări de design.

## Pagina de recenzii (`/recenzie`)

Pentru card NFC / cod QR. Pagina e `noindex` și nu apare în sitemap.

- 4-5 stele: omul scrie pe scurt, textul i se copiază, e dus pe Google.
- 1-3 stele: formular privat către echipă (`/api/feedback`). **La final primește și el invitația de a lăsa recenzie pe Google**; nimeni nu e blocat.
- Panou pentru patron: `/recenzie/admin` (parolă, vezi mai jos).

Setări (variabile de mediu în Vercel):

| Variabilă | Ce face |
|---|---|
| `BLOB_STORE_ID` (sau `BLOB_READ_WRITE_TOKEN`) | stocarea privată a mesajelor (Vercel Blob). Fără ea, în producție formularul răspunde 503 și afișează linkul de WhatsApp |
| `FEEDBACK_PASS` | parola panoului `/recenzie/admin` (utilizator implicit `admin`, schimbabil cu `FEEDBACK_USER`) |

Linkul către fereastra de recenzie Google se pune în `src/data/site.ts`, câmpul `googleReviewUrl`. Planul și șabloanele originale se păstrează local, în afara repository-ului.
