"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { rating as googleRating } from "@/data/reviews";
import { site } from "@/data/site";
import Logo from "@/components/Logo";
import "./review.css";

const names = ["cta", "step", "num", "quote", "page", "fx", "card", "logo", "chefWrap", "ring", "chef", "eyebrow", "h1", "lead", "stars", "star", "lit", "hint", "proof", "view", "field", "chips", "chip", "btn", "btnGold", "link", "fbTitle", "sub", "badge", "gStars", "loader", "err", "foot", "hp"] as const;
const s = Object.fromEntries(names.map((n) => [n, `rv-${n}`])) as Record<(typeof names)[number], string>;

type View = "rate" | "compose" | "google" | "feedback" | "thanks";

const ASPECTS = ["Gustul", "Livrarea", "Livrare noaptea", "Prețul", "Personalul"];
const reviewUrl = site.googleReviewUrl ?? site.googleReviewsHref;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- media query needs the DOM
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return reduced;
}

function Embers({ off }: { off: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || off) return;
    const ctx = cv.getContext("2d")!;
    let W = 0,
      H = 0,
      raf = 0,
      t = 0;
    let P: { x: number; y: number; r: number; v: number; o: number; d: number }[] = [];
    const size = () => {
      W = cv.width = innerWidth;
      H = cv.height = innerHeight;
      P = Array.from({ length: Math.min(46, Math.floor(W / 24)) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.7 + 0.4,
        v: Math.random() * 0.3 + 0.06,
        o: Math.random() * 0.5 + 0.2,
        d: Math.random() * 6.28,
      }));
    };
    size();
    addEventListener("resize", size);
    const loop = () => {
      t += 0.01;
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v;
        p.x += Math.sin(t + p.d) * 0.15;
        if (p.y < -5) {
          p.y = H + 5;
          p.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.28);
        ctx.fillStyle = `rgba(255,170,80,${p.o * (0.6 + 0.4 * Math.sin(t * 3 + p.d))})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
    };
  }, [off]);
  return <canvas ref={ref} className={s.fx} aria-hidden />;
}

function burst(x: number, y: number) {
  const n = 24;
  for (let i = 0; i < n; i++) {
    const d = document.createElement("div");
    const a = (i / n) * 6.28;
    const dist = 60 + Math.random() * 70;
    const sz = 4 + Math.random() * 5;
    d.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;border-radius:50%;background:${Math.random() > 0.5 ? "#eebb58" : "#ec1b1d"};z-index:9999;pointer-events:none;transition:transform .7s cubic-bezier(.15,.7,.3,1),opacity .7s;`;
    document.body.appendChild(d);
    requestAnimationFrame(() => {
      d.style.transform = `translate(${Math.cos(a) * dist}px,${Math.sin(a) * dist}px) scale(.2)`;
      d.style.opacity = "0";
    });
    setTimeout(() => d.remove(), 750);
  }
}

export default function ReviewFlow() {
  const reduced = useReducedMotion();
  const [view, setView] = useState<View>("rate");
  const [chosen, setChosen] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [trap, setTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [touch, setTouch] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pointer type needs the DOM
    setTouch(matchMedia("(pointer: coarse)").matches);
  }, []);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);
  const later = (fn: () => void, ms: number) => void timers.current.push(setTimeout(fn, ms));

  const pick = (v: number, e: React.MouseEvent) => {
    setChosen(v);
    setError(false);
    if (v >= 4 && !reduced) burst(e.clientX, e.clientY);
    later(() => setView(v >= 4 ? "compose" : "feedback"), reduced ? 0 : v >= 4 ? 520 : 260);
  };

  const toGoogle = async (copy: boolean) => {
    const t = text.trim();
    let ok = false;
    if (copy && t) {
      try {
        await navigator.clipboard.writeText(t);
        ok = true;
      } catch {}
    }
    setCopied(copy && t ? (ok ? t : "") : null);
    setView("google");
    // with text to paste the person opens Google themselves with the button
    if (!(t && copy)) later(() => window.location.assign(reviewUrl), reduced ? 400 : 1600);
  };

  const copyAgain = () => {
    if (copied) navigator.clipboard?.writeText(copied).catch(() => {});
  };

  const sendFeedback = async () => {
    if (text.trim().length < 2) return;
    setSending(true);
    setError(false);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: chosen, message: text, contact, website: trap }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setView("thanks");
    } catch {
      setError(true);
    } finally {
      setSending(false);
    }
  };

  const addAspect = (a: string) => setText((t) => (t.includes(a) ? t : `${t}${t && !t.endsWith("\n") ? "\n" : ""}${a}: `));
  const shown = hover || chosen;

  return (
    <main className={s.page}>
      <Embers off={reduced} />
      <div className={s.card}>
        <Logo priority className={s.logo} />

        {view === "rate" && (
          <section className={s.view} aria-labelledby="rate-title">
            <div className={s.chefWrap}>
              <div className={s.ring} />
              <Image src="/brand/chef.webp" alt="" width={240} height={240} className={s.chef} priority />
            </div>
            <p className={s.eyebrow}>Pizza cu suflet pentru toți</p>
            <h1 id="rate-title" className={s.h1}>
              Cum a fost <em>pizza</em>?
            </h1>
            <p className={s.lead}>Părerea ta ne ajută să fim mai buni. Durează 10 secunde.</p>
            <div className={s.stars} role="group" aria-label="Alege câte stele dai">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`${s.star} ${v <= shown ? s.lit : ""}`}
                  aria-label={`${v} ${v === 1 ? "stea" : "stele"}`}
                  onMouseEnter={() => setHover(v)}
                  onMouseLeave={() => setHover(0)}
                  onFocus={() => setHover(v)}
                  onBlur={() => setHover(0)}
                  onClick={(e) => pick(v, e)}
                >
                  ★
                </button>
              ))}
            </div>
            <p className={s.hint}>Apasă pe stele</p>
            <p className={s.proof}>
              <b>{googleRating.score.toFixed(1).replace(".", ",")} ★</b> din {googleRating.count} recenzii pe Google
            </p>
          </section>
        )}

        {view === "compose" && (
          <section className={s.view} aria-labelledby="compose-title">
            <div className={s.badge} aria-hidden>
              ★
            </div>
            <h1 id="compose-title" className={s.h1}>
              Mulțumim <em>din suflet</em>!
            </h1>
            <p className={s.lead} style={{ marginBottom: 8 }}>
              Scrie pe scurt cum a fost. Îți copiem textul, iar pe Google doar îl lipești și alegi câte stele crezi că merităm.
            </p>
            <textarea className={s.field} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ce ți-a plăcut sau ce putem face mai bine?" aria-label="Părerea ta" />
            <div className={s.chips}>
              {ASPECTS.map((a) => (
                <button key={a} type="button" className={s.chip} onClick={() => addAspect(a)}>
                  {a}
                </button>
              ))}
            </div>
            <button type="button" className={s.btn} onClick={() => toGoogle(true)}>
              Postează pe Google
            </button>
            <button type="button" className={s.link} onClick={() => toGoogle(false)}>
              Doar deschide Google
            </button>
          </section>
        )}

        {view === "google" && (
          <section className={s.view} aria-live="polite">
            {copied ? (
              <>
                <h1 className={s.h1} style={{ fontSize: 26, marginBottom: 10 }}>
                  Ultimul pas: <em>Google</em>
                </h1>
                <p className={s.step}>
                  <span className={s.num}>1</span> Textul tău e copiat ✓
                </p>
                <blockquote className={s.quote}>{copied}</blockquote>
                <p className={s.step} style={{ marginTop: 14 }}>
                  <span className={s.num}>2</span> Apasă butonul
                </p>
                <a className={s.cta} href={reviewUrl}>
                  Deschide Google și lasă recenzia <span aria-hidden>→</span>
                </a>
                <p className={s.step} style={{ marginTop: 14 }}>
                  <span className={s.num}>3</span>
                  <span>
                    Pe Google {touch ? "apasă lung în casetă și alege Lipește (Paste)" : "apasă Cmd+V (Mac) sau Ctrl+V (Windows) în casetă"}, alege stelele și trimite
                  </span>
                </p>
                <button type="button" className={s.link} onClick={copyAgain}>
                  Copiază din nou
                </button>
              </>
            ) : (
              <>
                <h1 className={s.h1} style={{ fontSize: 26 }}>
                  {copied === "" ? "Copiază textul" : "Te ducem pe Google"}
                </h1>
                {copied === "" ? (
                  <>
                    <p className={s.lead} style={{ marginBottom: 10 }}>
                      Nu am putut copia automat textul. Copiază-l de mai jos, apoi lipește-l pe Google.
                    </p>
                    <blockquote className={s.quote}>{text.trim()}</blockquote>
                    <button type="button" className={s.link} onClick={() => setCopied(text.trim())}>
                      Copiază textul
                    </button>
                  </>
                ) : (
                  <p className={s.lead} style={{ marginBottom: 14 }}>
                    Alege câte stele crezi că merităm și scrie-ne pe Google.
                  </p>
                )}
                <a className={s.cta} href={reviewUrl}>
                  Deschide Google și lasă recenzia <span aria-hidden>→</span>
                </a>
                {copied === null && (
                  <>
                    <div className={s.loader} />
                    <p className={s.hint}>Te ducem automat în câteva secunde.</p>
                  </>
                )}
              </>
            )}
          </section>
        )}

        {view === "feedback" && (
          <section className={s.view} aria-labelledby="fb-title">
            <h1 id="fb-title" className={s.fbTitle}>
              Ne pare rău că nu a fost perfect.
            </h1>
            <p className={s.sub}>
              Spune-ne ce s-a întâmplat. Mesajul ajunge <b>direct și privat</b> la echipa Bibi&apos;s, care îl citește.
            </p>
            <textarea className={s.field} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ce putem îmbunătăți?" aria-label="Mesajul tău" />
            <input className={s.field} type="text" value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Telefon sau email (opțional, să te putem contacta)" aria-label="Contact" autoComplete="off" />
            <input className={s.hp} tabIndex={-1} autoComplete="off" aria-hidden value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
            {error && (
              <p className={s.err} role="alert">
                Nu am putut trimite mesajul. Încearcă din nou sau scrie-ne direct pe{" "}
                <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
                .
              </p>
            )}
            <button type="button" className={s.btn} onClick={sendFeedback} disabled={sending}>
              {sending ? "Se trimite..." : "Trimite mesajul"}
            </button>
            <button type="button" className={s.link} onClick={() => toGoogle(true)}>
              Prefer să las părerea pe Google
            </button>
            <br />
            <button
              type="button"
              className={s.link}
              onClick={() => {
                setChosen(0);
                setError(false);
                setView("rate");
              }}
            >
              ← Înapoi
            </button>
          </section>
        )}

        {view === "thanks" && (
          <section className={s.view} aria-live="polite">
            <div className={s.badge} aria-hidden>
              ✓
            </div>
            <h1 className={s.h1} style={{ fontSize: 26 }}>
              Mulțumim!
            </h1>
            <p className={s.lead} style={{ marginBottom: 6 }}>
              Am primit mesajul. Dacă vrei, poți spune părerea ta și pe Google, ca să o vadă și alții.
            </p>
            <button type="button" className={`${s.btn} ${s.btnGold}`} onClick={() => toGoogle(true)}>
              Las o recenzie pe Google
            </button>
            <Link className={s.link} href="/" style={{ display: "inline-block" }}>
              Nu, mulțumesc
            </Link>
          </section>
        )}

        <p className={s.foot}>
          © 2026 Bibi&apos;s Pizza · {site.address}, Deva
        </p>
      </div>
    </main>
  );
}
