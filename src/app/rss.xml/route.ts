import { routing, type Locale } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import { getAllGuidesMeta } from "@/lib/guides";

/**
 * Site-wide RSS 2.0 feed of guide articles across every locale, submitted to
 * search-engine webmaster tools (Naver Search Advisor 등) so new/updated
 * guides get discovered faster than waiting on the crawler's own sitemap
 * revisit cadence. Mirrors ExifLens's `src/app/rss.xml/route.ts`.
 *
 * Kept as a plain hand-built XML string (no extra dependency) — the feed is
 * simple enough (title/description/link/pubDate/guid) that a package isn't
 * warranted.
 */

const MAX_ITEMS = 50;

// 2026-12-08: 피드에는 5개 언어 글이 섞여 있으므로 채널 <language> 를 한 가지(en)로
// 고정하지 않고, 글마다 <dc:language> 로 언어를 표시한다.

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const allItems = routing.locales.flatMap((locale) =>
    getAllGuidesMeta(locale as Locale).map((guide) => ({
      title: guide.title,
      description: guide.description,
      url: `${SITE_URL}/${locale}/guides/${guide.slug}`,
      date: new Date(guide.updatedAt ?? guide.publishedAt),
      slug: guide.slug,
      locale,
    })),
  );

  allItems.sort((a, b) => b.date.getTime() - a.date.getTime());

  const items = allItems.slice(0, MAX_ITEMS);

  const itemsXml = items
    .map(
      (item) => `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${item.url}</link>
      <guid isPermaLink="true">${item.url}</guid>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
      <dc:language>${item.locale}</dc:language>
    </item>`,
    )
    .join("");

  const lastBuildDate =
    items.length > 0 ? items[0].date.toUTCString() : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>FlyDroneMap Guides</title>
    <link>${SITE_URL}</link>
    <description>FlyDroneMap drone weather &amp; airspace guides — new and updated articles in Korean, English, Japanese, Spanish and German (each item's language is in dc:language).</description>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      // 2026-11-13 Vercel 사용량 최적화: CDN 에 1시간 캐시(피드 내용은 배포 때만 바뀜).
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
