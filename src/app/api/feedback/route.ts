import { canStore, saveFeedback } from "@/lib/feedback";

const json = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Best effort per server instance (no shared store on Hobby): 5 messages / 10 min / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 5) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < 10 * 60_000)) hits.delete(k);
    // hard cap: drop the oldest keys if many distinct IPs are still inside the window
    while (hits.size > 5000) hits.delete(hits.keys().next().value as string);
  }
  return false;
}

export async function POST(request: Request) {
  if (!canStore()) return json({ ok: false, error: "storage-not-configured" }, 503);

  // only our own pages may post (browsers always send Origin on fetch POST)
  const origin = request.headers.get("origin");
  if (origin) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === request.headers.get("host");
    } catch {}
    if (!sameHost) return json({ ok: false, error: "forbidden" }, 403);
  }

  // Vercel sets these itself and overwrites anything the client sends
  const h = request.headers;
  const ip =
    h.get("x-vercel-forwarded-for")?.split(",")[0].trim() ||
    h.get("x-real-ip")?.trim() ||
    (h.get("x-forwarded-for") ?? "").split(",")[0].trim() ||
    "unknown";
  if (limited(ip)) return json({ ok: false, error: "too-many" }, 429);

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 10_000) return json({ ok: false, error: "too-large" }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ ok: false, error: "bad-json" }, 400);
  }

  // hidden field real people never fill in; bots do
  if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true });

  const rating = Number(body.rating);
  const message = String(body.message ?? "").trim().slice(0, 2000);
  const contact = String(body.contact ?? "").trim().slice(0, 200);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || message.length < 2) {
    return json({ ok: false, error: "invalid" }, 400);
  }

  await saveFeedback({ rating, message, contact });
  return json({ ok: true });
}
