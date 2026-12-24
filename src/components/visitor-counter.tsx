"use client";

import { useEffect, useState } from "react";

interface VisitorCounts {
  daily: number;
  total: number;
}

interface VisitorCountsResponse extends VisitorCounts {
  botDaily?: number;
  botTotal?: number;
}

/**
 * Small footer badge showing today's (KST) and cumulative visitor counts.
 * "Today" = distinct browsers with human behaviour today (one per browser per
 * KST day, see src/app/api/visitor-count/route.ts). Reads
 * /api/visitor-count on mount; renders nothing until the counts
 * arrive (and stays hidden if the request fails, e.g. KV not connected).
 *
 * The bot-count line only ever appears for the developer: the API only
 * includes botDaily/botTotal in its response when the request carries the
 * dev_exclude cookie (set by visiting with "?dev=<DEV_EXCLUDE_TOKEN>"), so a
 * regular visitor's response never has that data to render in the first
 * place — this isn't a CSS/UI hide, the numbers simply aren't sent to them.
 */
export function VisitorCounter() {
  const [counts, setCounts] = useState<VisitorCounts | null>(null);
  const [botCounts, setBotCounts] = useState<VisitorCounts | null>(null);

  useEffect(() => {
    let cancelled = false;
    const apply = (data: Partial<VisitorCountsResponse> | null) => {
      if (
        !cancelled &&
        data &&
        typeof data.daily === "number" &&
        typeof data.total === "number"
      ) {
        setCounts({ daily: data.daily, total: data.total });
        if (
          typeof data.botDaily === "number" &&
          typeof data.botTotal === "number"
        ) {
          setBotCounts({ daily: data.botDaily, total: data.botTotal });
        }
      }
    };
    const post = (kind: "human" | "unverified") =>
      fetch("/api/visitor-count", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind }),
        keepalive: true,
      })
        .then((res) => (res.ok ? res.json() : null))
        .then(apply)
        .catch(() => {});

    // 1) Show the numbers (read-only; nothing is counted by loading the page).
    fetch("/api/visitor-count")
      .then((res) => (res.ok ? res.json() : null))
      .then(apply)
      .catch(() => {});

    // 2) Count the visitor only after real human behaviour (once per browser
    //    per day, enforced by the server). A page that stays visible for 30 s
    //    with no interaction at all is reported as "unverified" and goes to
    //    the bot counter instead.
    const events = [
      "pointerdown",
      "pointermove",
      "touchstart",
      "keydown",
      "scroll",
      "wheel",
    ] as const;
    let humanSent = false;
    let unverifiedSent = false;
    const onHuman = () => {
      if (humanSent) return;
      humanSent = true;
      events.forEach((e) => window.removeEventListener(e, onHuman));
      void post("human");
    };
    events.forEach((e) =>
      window.addEventListener(e, onHuman, { passive: true }),
    );
    const timer = window.setTimeout(() => {
      if (humanSent || unverifiedSent) return;
      if (document.visibilityState !== "visible") return;
      unverifiedSent = true;
      void post("unverified");
    }, 30000);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, onHuman));
    };
  }, []);

  if (!counts) return null;

  return (
    <span>
      Today {counts.daily.toLocaleString()} · Total {counts.total.toLocaleString()}
      {botCounts && (
        <>
          {" "}
          (Bots today {botCounts.daily.toLocaleString()} · Total{" "}
          {botCounts.total.toLocaleString()})
        </>
      )}
    </span>
  );
}

