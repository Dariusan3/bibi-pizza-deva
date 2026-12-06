import { canStore, saveFeedback } from "@/lib/feedback";

const json = (body: object, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!canStore()) return json({ ok: false, error: "storage-not-configured" }, 503);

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
