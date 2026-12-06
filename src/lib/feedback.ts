import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { get, list, put } from "@vercel/blob";

export type Feedback = { id: string; ts: string; rating: number; message: string; contact: string };

export const MAX_SHOWN = 100;
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const devFile = path.join(process.cwd(), ".feedback", "feedback.jsonl");

/** True when feedback can actually be stored (Blob in production, a local file in dev). */
export const canStore = () => useBlob || process.env.NODE_ENV !== "production";

export async function saveFeedback(input: Omit<Feedback, "id" | "ts">): Promise<Feedback> {
  const rec: Feedback = { id: randomUUID(), ts: new Date().toISOString(), ...input };
  if (useBlob) {
    // reversed timestamp: newest sorts first, so one list page is always "the latest N"
    const newestFirst = String(9_999_999_999_999 - Date.now()).padStart(13, "0");
    await put(`feedback/${newestFirst}-${rec.id}.json`, JSON.stringify(rec), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
  } else {
    await fs.mkdir(path.dirname(devFile), { recursive: true });
    await fs.appendFile(devFile, JSON.stringify(rec) + "\n");
  }
  return rec;
}

export type FeedbackPage = { rows: Feedback[]; next?: string };

export async function readFeedback(cursor?: string): Promise<FeedbackPage> {
  if (!useBlob) {
    try {
      const raw = await fs.readFile(devFile, "utf8");
      return { rows: raw.split("\n").filter(Boolean).map((l) => JSON.parse(l) as Feedback).reverse() };
    } catch {
      return { rows: [] };
    }
  }
  const page = await list({ prefix: "feedback/", limit: MAX_SHOWN, cursor });
  const rows = await Promise.all(
    page.blobs.map(async (b) => {
      const res = await get(b.pathname, { access: "private" });
      if (!res || res.statusCode !== 200) return null;
      try {
        return JSON.parse(await new Response(res.stream).text()) as Feedback;
      } catch {
        return null;
      }
    }),
  );
  return {
    rows: rows.filter((r): r is Feedback => r !== null).sort((a, b) => b.ts.localeCompare(a.ts)),
    next: page.hasMore ? page.cursor : undefined,
  };
}
