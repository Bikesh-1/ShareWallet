import { createHash } from "node:crypto";
import prisma from "@/lib/prisma";

type HeaderSource = Headers | Record<string, unknown> | undefined;

// Used only if the database counter is unavailable (per server instance).
const memory = new Map<string, { count: number; resetAt: number }>();

function readHeader(headers: HeaderSource, name: string) {
  if (!headers) return "";
  const value = headers instanceof Headers ? headers.get(name) : headers[name];
  return typeof value === "string" ? value : "";
}

/** Relies on the hosting proxy (for example Vercel) to set these headers. */
export function clientIp(headers: HeaderSource) {
  return (
    readHeader(headers, "x-real-ip").trim() ||
    readHeader(headers, "x-forwarded-for").split(",")[0].trim() ||
    "unknown"
  );
}

function hitMemory(key: string, windowSeconds: number) {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    if (memory.size >= 10_000) memory.clear();
    memory.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

/** Counts one attempt and returns true once more than `limit` were made in the window. */
export async function isRateLimited(
  scope: string,
  identifier: string,
  limit: number,
  windowSeconds: number
) {
  const key = `${scope}:${createHash("sha256").update(identifier).digest("hex")}`;
  try {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, NOW() + ${windowSeconds}::int * INTERVAL '1 second')
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" <= NOW() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
      RETURNING "count"
    `;
    return Number(rows[0].count) > limit;
  } catch (error) {
    console.error("RATE LIMIT STORE ERROR:", error);
    return hitMemory(key, windowSeconds) > limit;
  }
}

export const tooManyRequests = () =>
  Response.json(
    { error: "Too many attempts. Please try again later.", message: "Too many attempts. Please try again later." },
    { status: 429 }
  );
