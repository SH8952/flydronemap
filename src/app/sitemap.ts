import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { SITE_URL, languageAlternates } from "@/lib/seo";
import { getAllGuidesMeta, getGuideLocales } from "@/lib/guides";
import {
  REGULATION_COUNTRIES,
  getRegulationVerifiedOn,
} from "@/lib/country-regulations";
import { TOOLS, TOOL_UPDATED_AT } from "@/lib/tools";

/**
 * Every static route currently in the app, per Google AdSense/SEO checklist
 * item 3 ("Google Search Console 인덱싱: sitemap.xml 제출"). `/guides` was
 * added once that route shipped (Phase 3) — individual articles are listed
 * separately below since each locale can have a different set of slugs.
 *
 * NOTE: this file started as a copy of ExifLens's sitemap.ts, which also
 * listed "/frame" (an ExifLens-only route). FlyDroneMap has no such route —
 * removed here so the sitemap doesn't submit 404s to Search Console.
 */
const STATIC_PATHS = [
  "",
  "/privacy",
  "/terms",
  "/about",
  "/disclosure",
  "/contact",
  "/guides",
  "/faq",
  "/regulations",
  "/tools",
  ...TOOLS.map((tool) => `/tools/${tool.slug}`),
];

/**
 * 사이트맵 표면 축소 실험(2026-12-01).
 *
 * 독일어(de) 상세 페이지(가이드·국가 규정·도구) 중 서치 콘솔에서 아직 한 번도
 * 크롤링되지 않은 71개("발견됨, 현재 색인이 생성되지 않음")는 사이트맵에서만
 * 제외한다. 페이지 자체는 그대로 열리고 noindex도 걸지 않으며, 언어 전환·내부
 * 링크·hreflang도 그대로다. 이미 색인된 아래 21개 상세 페이지와 de의 홈·법적
 * 페이지·목록 페이지는 계속 사이트맵에 둔다.
 *
 * 되돌리는 법: 이 상수와 `isListedInSitemap` 호출 3곳(아래)을 지우면 de 전체가
 * 다시 사이트맵에 들어간다. 새 de 페이지가 색인되면 아래 Set에 경로를 추가한다.
 */
const DE_INDEXED_DETAIL_PATHS = new Set([
  "/guides/beginner-drone-flying-practice-step-by-step",
  "/guides/camera-settings-for-flying-in-strong-wind",
  "/guides/compass-calibration-and-magnetic-interference",
  "/guides/dew-point-and-drone-lens-fogging",
  "/guides/do-you-need-drone-insurance-checklist",
  "/guides/drone-wind-resistance-by-model",
  "/guides/faa-part-107-explained",
  "/guides/gps-jamming-and-spoofing-explained-for-drone-pilots",
  "/guides/gps-multipath-error-explained-for-drone-pilots",
  "/guides/how-humidity-affects-drone-electronics",
  "/guides/how-to-extend-drone-flight-time",
  "/guides/korea-drone-license-and-registration-guide",
  "/guides/lightning-and-thunderstorm-drone-safety",
  "/guides/remote-id-requirements-explained",
  "/guides/return-to-home-settings-explained",
  "/guides/solar-wind-and-drone-communication-interference",
  "/guides/temperature-and-drone-battery-performance",
  "/guides/visibility-and-safe-drone-flight-standards",
  "/guides/what-is-the-kp-index",
  "/regulations/es",
  "/tools/line-of-sight-calculator",
]);

/**
 * 2026-12-03 규정 국가 1차 확대(태국·대만·싱가포르·필리핀·홍콩): 페이지는 5개 언어로 만들되 사이트맵에는
 * ko·en만 넣어 표면 확대를 줄인다. 색인 상황을 보고 ja·es·de를 추가하려면 이 Set과 아래 조건을 지운다.
 */
const NEW_REGULATION_IDS = new Set(["th", "tw", "sg", "ph", "hk"]);

function isListedInSitemap(locale: string, path: string): boolean {
  const regMatch = path.match(/^\/regulations\/([^/]+)$/);
  if (
    regMatch &&
    NEW_REGULATION_IDS.has(regMatch[1]) &&
    locale !== "ko" &&
    locale !== "en"
  ) {
    return false;
  }
  if (locale !== "de") return true;
  const isDetail = /^\/(guides|regulations|tools)\/[^/]+$/.test(path);
  return !isDetail || DE_INDEXED_DETAIL_PATHS.has(path);
}

/**
 * lastmod는 "실제로 확인된 날짜"만 쓴다(2026-12-08 확대). 예전에는 빌드할 때마다 "지금"을 넣었는데, 실제 수정과
 * 무관하게 항상 바뀌는 lastmod는 구글이 신뢰하지 않게 되는 원인이 된다(2026-10-03에 전부 제거).
 * - 가이드: 프런트매터의 updatedAt/publishedAt
 * - 국가 규정: 공식 자료를 직접 열어 확인한 날(getRegulationVerifiedOn, 화면 하단 "확인일"과 같은 값)
 * - 도구: git 이력 기준 마지막 변경일(TOOL_UPDATED_AT)
 * - 목록(/guides): 그 언어에서 가장 최근에 수정·발행된 가이드 날짜
 * 홈·정책·소개 등 날짜를 추적하지 않는 페이지는 계속 생략한다.
 */
function staticLastModified(locale: string, path: string): Date | undefined {
  const tool = path.match(/^\/tools\/([^/]+)$/);
  if (tool && TOOL_UPDATED_AT[tool[1]]) return new Date(TOOL_UPDATED_AT[tool[1]]);
  if (path === "/guides") {
    const times = getAllGuidesMeta(locale as Locale).map((g) =>
      new Date(g.updatedAt ?? g.publishedAt).getTime(),
    );
    return times.length ? new Date(Math.max(...times)) : undefined;
  }
  return undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = STATIC_PATHS.flatMap((path) => {
    const changeFrequency: "weekly" | "monthly" =
      path === "" || path === "/guides" ? "weekly" : "monthly";
    const isTool = path.startsWith("/tools");
    const priority =
      path === "" ? 1 : path === "/guides" ? 0.7 : isTool ? 0.6 : 0.3;

    return routing.locales
      .filter((locale) => isListedInSitemap(locale, path))
      .map((locale) => ({
        url: `${SITE_URL}/${locale}${path}`,
        ...(staticLastModified(locale, path)
          ? { lastModified: staticLastModified(locale, path) }
          : {}),
        changeFrequency,
        priority,
        alternates: {
          languages: languageAlternates(path),
        },
      }));
  });

  const guideEntries = routing.locales.flatMap((locale) =>
    getAllGuidesMeta(locale as Locale)
      .filter((guide) => isListedInSitemap(locale, `/guides/${guide.slug}`))
      .map((guide) => ({
        url: `${SITE_URL}/${locale}/guides/${guide.slug}`,
        lastModified: new Date(guide.updatedAt ?? guide.publishedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: {
          languages: languageAlternates(
            `/guides/${guide.slug}`,
            getGuideLocales(guide.slug),
          ),
        },
      })),
  );

  const regulationEntries = routing.locales.flatMap((locale) =>
    REGULATION_COUNTRIES.filter((country) =>
      isListedInSitemap(locale, `/regulations/${country.id}`),
    ).map((country) => ({
      url: `${SITE_URL}/${locale}/regulations/${country.id}`,
      lastModified: new Date(getRegulationVerifiedOn(country.id)),
      changeFrequency: "monthly" as const,
      priority: 0.5,
      alternates: {
        languages: languageAlternates(`/regulations/${country.id}`),
      },
    })),
  );

  return [...staticEntries, ...guideEntries, ...regulationEntries];
}
