import { NextRequest, NextResponse } from "next/server";
import {
  getVisitorCounts,
  incrementVisitorCounts,
  getBotCounts,
  recordBotPageHit,
  todayKstDateString,
  secondsUntilKstMidnight,
} from "@/lib/visitor-counter";
import { isBotUserAgent } from "@/lib/bot-detect";

export const dynamic = "force-dynamic";

// Local addresses — the local dev/preview server shares the production Redis
// store (same .env credentials), so these visits must never be counted.
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

// Bot detection lives in src/lib/bot-detect.ts (shared with src/proxy.ts).
// Bots are now counted server-side by the proxy on every page request, so a
// bot that also runs this page's client JS must NOT be counted a second time
// here: it is simply kept out of the real-visitor number (read-only).
function isBotRequest(request: NextRequest): boolean {
  return isBotUserAgent(request.headers.get("user-agent"));
}

// Daily-visitor cookie (2026-12-24): the real-visitor number now means
// "distinct browsers that showed human behaviour today" instead of "page
// loads". A browser is counted once per KST day; the cookie value is that
// day's date and it expires at the next KST midnight.
const SEEN_COOKIE = "v_seen";

function jsonCounts(
  counts: { daily: number; total: number },
  bots: { daily: number; total: number } | null,
) {
  return NextResponse.json(
    bots ? { ...counts, botDaily: bots.daily, botTotal: bots.total } : counts,
  );
}

function isLocalRequest(request: NextRequest): boolean {
  return (
    process.env.NODE_ENV === "development" ||
    LOCAL_HOSTNAMES.has(request.nextUrl.hostname)
  );
}

/**
 * Visitor counter API — returns { daily, total, botDaily?, botTotal? }.
 *
 * GET  — read-only. The footer calls it on load to show the numbers; it never
 *        increments anything.
 * POST — { kind: "human" | "unverified" } sent by the footer component:
 *   - "human": first human interaction on the page (pointer / touch / key /
 *     scroll). Counted at most once per browser per KST day (v_seen cookie).
 *   - "unverified": the page stayed visible for ~30 s with no interaction at
 *     all (script-driven client that did not announce itself as a bot). It is
 *     added to the BOT counter, never to the visitor number.
 *
 * Nothing is counted for the developer-exclusion cookie (dev_exclude), local
 * development, or known bot user agents (the proxy counts those on the page
 * request itself). Bot numbers are only included in the response when the
 * dev_exclude cookie is present (server-side gate).
 */
export async function GET(request: NextRequest) {
  const hasDevCookie = request.cookies.get("dev_exclude")?.value === "1";
  const counts = await getVisitorCounts();
  return jsonCounts(counts, hasDevCookie ? await getBotCounts() : null);
}

export async function POST(request: NextRequest) {
  const hasDevCookie = request.cookies.get("dev_exclude")?.value === "1";
  const isLocal = isLocalRequest(request);

  // Only accept calls made by this site's own pages.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }


  let kind: unknown = null;
  try {
    kind = ((await request.json()) as { kind?: unknown }).kind;
  } catch {
    kind = null;
  }

  const read = async () =>
    jsonCounts(await getVisitorCounts(), hasDevCookie ? await getBotCounts() : null);

  // Never count the developer, local dev, or known bots (counted by the proxy).
  if (hasDevCookie || isLocal || isBotRequest(request)) return read();
  if (kind !== "human" && kind !== "unverified") return read();

  const today = todayKstDateString();
  const alreadySeen = request.cookies.get(SEEN_COOKIE)?.value === today;

  if (kind === "unverified") {
    // A browser that already proved to be human today is not a bot.
    if (!alreadySeen) await recordBotPageHit();
    return read();
  }

  if (alreadySeen) return read();

  const counts = await incrementVisitorCounts();
  const res = jsonCounts(counts, null);
  res.cookies.set(SEEN_COOKIE, today, {
    maxAge: secondsUntilKstMidnight(),
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}
