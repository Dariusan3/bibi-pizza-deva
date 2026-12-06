# MASTERPLAN — Pagină de recenzii Google (review gate) pentru orice client

> Dai acest fișier plus `sabloane.zip` unui Claude Code (sau altui operator). El citește fișierul ăsta,
> dezarhivează șabloanele și construiește pagina completă pentru un client nou, o pune online și conectează
> domeniul. Tu doar răspunzi la câteva întrebări scurte la început.

Kitul conține:
- `MASTERPLAN.md` — instrucțiunile astea (playbook-ul)
- `sabloane.zip` — arhiva cu cele două șabloane. Dezarhiveaz-o în același folder: `unzip sabloane.zip`
  - `template.html` — pagina, cu locuri de completat `{{ASA}}`
  - `feedback-server.js` — serviciul care primește recenziile proaste (Node, zero dependințe)

**Primul pas pentru Claude Code:** `unzip sabloane.zip` în folderul curent, apoi urmează pașii de mai jos.

---

## 0. Ce construiește

O pagină la care ajunge pacientul/clientul prin card NFC sau cod QR. Alege stele:
- **4-5 stele** → scrie pe scurt părerea → i se copiază textul în clipboard → e trimis pe fereastra de
  recenzie Google a firmei, unde lipește textul, apasă 5 stele și trimite.
- **1-3 stele** → formular privat. Se salvează pe server, îl vede doar proprietarul. NU ajunge pe Google.

Rezultat: pe Google apar aproape numai recenziile bune; cele proaste sunt prinse privat.

### ADEVĂR TEHNIC (spune-i clientului, nu promite altceva)
Google **nu** permite completarea automată a stelelor sau a textului printr-un link. Nu există
`&rating=5&text=...`. Maximul real:
1. **link direct la fereastra de recenzie** (`writereview?placeid=PLACE_ID`) — se deschide compozitorul cu
   stele goale; omul apasă o dată pe steaua 5 și scrie.
2. **truc clipboard** (implementat în template) — textul scris pe pagina noastră se copiază; pe Google omul
   doar lipește. Pare aproape automat, dar rămâne 1 tap pe stele + 1 lipire + trimite.

Cine spune "se postează singur cu 5 stele" confundă cu una din astea două. Nu se poate mai mult, e limită
Google anti-fraudă.

### AVERTISMENT DE POLITICĂ
Filtrarea recenziilor după rating (review gating) încalcă politica Google. Risc: profilul poate fi
penalizat. Spune-i clientului, decizia e a lui. Variantă mai sigură: toți lasă feedback, dar la final toți
sunt invitați la Google (fără să blochezi pe cei nemulțumiți).

---

## 1. Ce ceri clientului (întrebări scurte)

Pune exact astea (folosește `/caveman:caveman` dacă vrei să fie sec):

1. **Domeniu** — vrei pagina pe un subdomeniu al tău (ex `review.numefirma.ro`) sau folosim unul de-al
   nostru (ex `client.domeniulnostru.ai`)? Dacă vrea pe domeniul lui, ai nevoie de acces DNS sau de un dev
   care adaugă un record (vezi pasul 5).
2. **Nume + specialitate** — cum apare pe pagină (ex "Dr. Ahmad Jbara" / "Chirurgie orală, implantologie").
3. **Link Google Maps** al firmei (îl deschide pe telefon, dă Share, copiază linkul). De aici scot Place ID.
   Dacă n-are linkul, dă-mi numele exact + orașul, îl caut.
4. **Poză** — o poză bună cu el/firma. Fișier sau link. (Ideal cadru pe bust, luminos.)
5. **Brand** — are site? Dă-mi linkul, iau culorile + logo automat. Dacă nu, dă-mi 2 culori (una închisă
   fundal, una accent) + logo dacă are.
6. **Adresă** — pentru subsolul paginii.
7. **Feedback negativ** — unde vrei să-l vezi: doar dashboard cu parolă (default) / Telegram / Discord /
   email.
8. **Social proof** (opțional) — un număr de afișat ("alătură-te celor X pacienți"). Dacă nu vrea, scot linia.

Atât. Restul le face Claude Code.

---

## 2. Ce face Claude Code (pas cu pas)

### 2.1 Adună materialele
- **Culori + logo din site** (dacă are): `curl -s SITE | grep -oiE '#[0-9a-f]{6}'` (ia cele mai frecvente),
  și caută `logo`, `favicon`, imagini hero în HTML. Descarcă logo + favicon.
- **Place ID din linkul Maps**: în link e `!1s0xHEX1:0xHEX2`. Al doilea hex = CID.
  - CID decimal: `python3 -c "print(int('0xHEX2',16))"`
  - Deschide `https://www.google.com/maps?cid=CID_DECIMAL` **în browser** (curl e blocat de Google), acceptă
    consent, apoi din pagina de place rulează un fetch la endpointul intern și extrage Place ID-ul:
    ```js
    fetch('https://www.google.com/maps/preview/place?authuser=0&hl=en&gl=ro&pb=!1m14!1s0x0%3A0xHEX2!3m12!1m3!1d45453!2d24!3d44!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!12m4!2m3!1i360!2i120!4i8!13m1!5b1!14m1!1e81',{credentials:'include'})
      .then(r=>r.text()).then(t=>[...new Set(t.match(/ChIJ[A-Za-z0-9_-]{15,}/g))])
    ```
  - Verifică linkul: `https://search.google.com/local/writereview?placeid=ChIJ...` trebuie să ducă la
    fereastra de recenzie (logat) sau la sign-in cu `continue` care conține placeid-ul.
- **Poza**: dacă e link, desc-o. Reține poziția feței pentru încadrarea în cerc (`object-position`).

### 2.2 Completează `template.html`
Înlocuiește toți `{{...}}`:

| Placeholder | Cu ce |
|---|---|
| `{{DOCTOR_NAME}}` | numele |
| `{{SPECIALTY}}` | specialitatea (apare mic, deasupra titlului) |
| `{{ADDRESS}}` | adresa (subsol) |
| `{{TRUST_LINE}}` | ex "pacienți care zâmbesc ca un superstar" (sau scoate linia `.trust` dacă nu vrea) |
| `{{COUNT_TARGET}}` | numărul de social proof, ex `5000` (fără ghilimele) |
| `{{GOOGLE_REVIEW_URL}}` | `https://search.google.com/local/writereview?placeid=ChIJ...` |
| `{{FEEDBACK_ENDPOINT}}` | `/fb/submit` (Track A) sau URL Formspree (Track B) |
| `{{SUGGESTIONS_JSON}}` | 3 sugestii de recenzie, ex `["Experiență excelentă, recomand!","Profesionalism și rezultate.","Cei mai buni, mulțumesc!"]` |
| `{{GOLD}}`,`{{GOLD_B}}`,`{{GOLD_D}}` | culoarea accent + 2 nuanțe (default auriu: `#E5BD63`,`#FCB321`,`#b8934a`) |
| `{{BG}}`,`{{PLUM}}` | fundal închis + glow (default `#0F0C0F`, `rgba(63,47,68,.55)`) |
| `{{PORTRAIT_POSITION}}` | încadrarea pozei în cerc, ex `58% 30%` (mărește % vertical dacă fața e sus) |
| `{{FAVICON_B64}}`,`{{LOGO_B64}}`,`{{PORTRAIT_B64}}` | imaginile ca data URI base64 (vezi mai jos) |

**Imaginile se pun inline ca base64** (un singur fișier, se mută ușor):
```bash
python3 - <<'PY'
import base64,re
def uri(p,m): return f"data:{m};base64,"+base64.b64encode(open(p,'rb').read()).decode()
h=open('template.html').read()
h=h.replace('{{FAVICON_B64}}', uri('favicon.png','image/png'))
h=h.replace('{{LOGO_B64}}',    uri('logo.png','image/png'))
h=h.replace('{{PORTRAIT_B64}}',uri('poza.jpg','image/jpeg'))
open('index.html','w').write(h)
PY
```
(Restul placeholderelor text le înlocuiești tot cu `.replace` sau manual înainte.)

### 2.3 Reguli de stil OBLIGATORII
- **Fără em-dash** ("—") în text. E semnătură de AI, clienții cer să nu pară făcut de AI. Folosește punct,
  virgulă sau paranteză. Verifică: `grep -c '—' index.html` trebuie să dea 0.
- **Fără comentarii** rămase în cod (curăță `//`, `/* */`, `<!-- -->` care nu-s base64/link).
- **Copiază designul clientului**, nu inventa altul. Culori + font din brandul lui.
- **Testează pe mobil ȘI desktop** înainte de a zice că e gata. Prinde suprapuneri/spacing.

### 2.4 Testează local
```bash
python3 -m http.server 8799 &
# deschide http://localhost:8799/index.html
# verifica: 4-5 stele -> compose -> Google; 1-3 stele -> formular; count-up; particule
```
Verifică 0 erori în consolă.

---

## 3. Track A — Deploy pe VPS (recomandat, cu churn lock)

Ai nevoie de un VPS cu Caddy (SSL automat). Avantaj: **tu hostezi**, deci dacă clientul nu mai plătește,
oprești pagina și cardul moare. Ăsta e leverage-ul modelului.

**IMPORTANT: nu da fișierul dev-ului clientului să-l pună pe serverul lor.** Pierzi churn lock-ul. Ceri
DOAR un record DNS spre VPS-ul tău (pasul 5).

Fie `SLUG` un nume scurt pt client (ex `jbara`) și `PORT` un port liber (ex 8795, incrementează per client).

```bash
SLUG=jbara; PORT=8795; DOMAIN=review.numefirma.ro
# 1) pagina
ssh USER@VPS "sudo mkdir -p /var/www/$SLUG && sudo chown \$USER:\$USER /var/www/$SLUG"
scp index.html USER@VPS:/var/www/$SLUG/index.html

# 2) serviciul de feedback
ssh USER@VPS "sudo mkdir -p /opt/$SLUG-fb/data && sudo chown -R \$USER:\$USER /opt/$SLUG-fb"
scp feedback-server.js USER@VPS:/opt/$SLUG-fb/server.js

# 3) systemd (parola si numele setate aici prin Environment)
ssh USER@VPS "sudo tee /etc/systemd/system/$SLUG-fb.service >/dev/null <<UNIT
[Unit]
Description=Review feedback $SLUG
After=network.target
[Service]
Type=simple
User=\$USER
Environment=FB_PORT=$PORT
Environment=FB_DATA=/opt/$SLUG-fb/data/feedback.jsonl
Environment=FB_USER=admin
Environment=FB_PASS=SCHIMBA_PAROLA
Environment=FB_NAME=Numele Clientului
ExecStart=/usr/bin/node /opt/$SLUG-fb/server.js
Restart=always
RestartSec=3
[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload && sudo systemctl enable --now $SLUG-fb && systemctl is-active $SLUG-fb"
```

**Caddy** — adaugă un bloc în `/etc/caddy/Caddyfile` (fă backup întâi):
```
DOMENIU.CLIENT, slug.domeniulnostru.ai {
    encode zstd gzip
    handle /fb/* { reverse_proxy 127.0.0.1:PORT }
    handle { root * /var/www/SLUG; file_server }
}
```
Apoi: `sudo caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && sudo systemctl reload caddy`

> Nu adăuga domeniul în Caddy ÎNAINTE ca DNS-ul să pointeze la VPS. Altfel Caddy consumă degeaba încercări
> Let's Encrypt.

Dashboard feedback: `https://DOMENIU/fb/admin` (user `admin`, parola din unit).

---

## 4. Track B — Fără VPS (mai simplu, fără churn lock)

Pentru cine n-are server. Pierzi controlul (pagina stă pe serviciul lor), dar e rapid.
- **Pagina**: pune `index.html` pe Netlify / Vercel / Cloudflare Pages (drag & drop). Îți dă un URL + poți
  lega domeniu.
- **Feedback**: cont gratuit pe [formspree.io](https://formspree.io) → creezi un form → pui endpointul în
  `{{FEEDBACK_ENDPOINT}}` (ex `https://formspree.io/f/xxxx`). Feedbackul negativ ajunge pe emailul tău.
  (Template-ul trimite JSON; Formspree îl acceptă.)

---

## 5. DNS — mesajul pentru client / dev-ul lui

Dacă vor pagina pe domeniul lor, ceri un singur record. Mesaj gata (engleză):

> Hi, can you add a DNS record for **DOMENIUL.RO**?
> Type: **A** — Name/Host: `review` — Value: `IP_VPS_NOSTRU` — TTL: default
> So `review.DOMENIUL.RO` points to our server. It is a new subdomain only, it does not touch the main site
> or any existing record, and nothing needs configuring on your side (SSL is automatic on ours). Let me know
> when it is added.

(Dacă panoul nu acceptă CNAME, A record e ok. Verifică propagarea: `dig +short review.DOMENIUL.RO` sau
`dig +short @8.8.8.8 review.DOMENIUL.RO`.)

---

## 6. Cardul NFC / QR
- Comandă card NFC + QR ("NFC Google review card", ~2-5€/buc).
- Programează tag-ul cu URL-ul final (app "NFC Tools" → Write → URL).
- QR-ul: generează-l din același URL.
- Pentru churn lock: ține URL-ul pe hostul tău, nu pune linkul final direct în tag dacă vrei să-l poți opri.

---

## 7. Checklist final (nu zice "gata" până nu-s toate bifate)
- [ ] Place ID verificat, linkul writereview duce la fereastra de recenzie corectă
- [ ] 4-5 stele → compose → clipboard → Google; 1-3 stele → formular → dashboard
- [ ] Feedback testat end-to-end (submit 200, dashboard arată mesajul), apoi date de test șterse
- [ ] `grep -c '—' index.html` = 0, fără comentarii rămase
- [ ] Testat pe mobil ȘI desktop, fără suprapuneri
- [ ] HTTPS 200, certificat luat
- [ ] DNS propagat
- [ ] Card NFC/QR programat pe URL-ul final
- [ ] Predat clientului: URL, dashboard + parolă
