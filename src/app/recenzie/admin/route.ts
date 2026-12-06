import { timingSafeEqual } from "node:crypto";
import { readFeedback } from "@/lib/feedback";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function authorized(request: Request) {
  const user = process.env.FEEDBACK_USER ?? "admin";
  const pass = process.env.FEEDBACK_PASS;
  if (!pass) return false;
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  const [u, ...rest] = Buffer.from(header.slice(6), "base64").toString().split(":");
  return safeEqual(u ?? "", user) && safeEqual(rest.join(":"), pass);
}

const deny = () =>
  new Response("Autentificare necesară", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Feedback Bibi\'s Pizza", charset="UTF-8"', "Cache-Control": "no-store" },
  });

export async function GET(request: Request) {
  if (!authorized(request)) return deny();
  const cursor = new URL(request.url).searchParams.get("cursor") ?? undefined;
  const { rows, next } = await readFeedback(cursor);
  const body = rows
    .map(
      (r) =>
        `<tr><td class="d">${esc(new Date(r.ts).toLocaleString("ro-RO", { timeZone: "Europe/Bucharest" }))}</td><td class="r">${esc(r.rating)}★</td><td>${esc(r.message)}</td><td>${esc(r.contact)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Feedback privat · Bibi's Pizza</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:#120c09;color:#f6ecd9;padding:24px}
h1{font-size:22px;margin:0 0 4px;color:#eebb58}p{color:#b9ab97;margin:0 0 20px;font-size:14px}
.w{overflow-x:auto;border:1px solid #3a2c22;border-radius:14px}table{border-collapse:collapse;width:100%;min-width:560px;font-size:14px}
th,td{padding:12px 14px;text-align:left;vertical-align:top;border-bottom:1px solid #2a1f18}th{color:#eebb58;font-size:11px;text-transform:uppercase;letter-spacing:.1em}
tr:last-child td{border-bottom:0}.d{white-space:nowrap;color:#b9ab97}.r{color:#eebb58;font-weight:700;white-space:nowrap}td{white-space:pre-wrap;word-break:break-word}
.e{padding:40px;text-align:center;color:#b9ab97}a{color:#eebb58}</style></head><body><h1>Feedback privat</h1><p>${rows.length} ${rows.length === 1 ? "mesaj" : "mesaje"} pe pagină, cele mai noi primele. Doar tu le vezi.${cursor ? ' <a href="/recenzie/admin">← Cele mai noi</a>' : ""}</p>${
    rows.length
      ? `<div class="w"><table><thead><tr><th>Data</th><th>Stele</th><th>Mesaj</th><th>Contact</th></tr></thead><tbody>${body}</tbody></table></div>`
      : '<div class="w"><div class="e">Niciun mesaj încă.</div></div>'
  }${next ? `<p style="margin-top:18px"><a href="/recenzie/admin?cursor=${encodeURIComponent(next)}">Mesaje mai vechi →</a></p>` : ""}</body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
