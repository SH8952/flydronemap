import { routing } from "@/i18n/routing";

/**
 * The production site URL. Set NEXT_PUBLIC_SITE_URL once the real domain
 * is purchased and pointed at Vercel — everything below (canonical URLs,
 * hreflang alternates, Open Graph, JSON-LD) derives from this one value.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://flydronemap.com";

/**
 * 기본 공유 이미지(1200×630). 대표 이미지가 없는 페이지(홈·목록·규정·정책·
 * 이미지 없는 가이드)가 SNS·메신저로 공유될 때 미리보기에 쓰인다(2026-10-23).
 */
export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/og-default.png`,
  width: 1200,
  height: 630,
  alt: "FlyDroneMap",
};

const LOCALE_TO_OG: Record<(typeof routing.locales)[number], string> = {
  en: "en_US",
  ko: "ko_KR",
  es: "es_ES",
  ja: "ja_JP",
  de: "de_DE",
};

export function ogLocale(locale: string) {
  return LOCALE_TO_OG[locale as (typeof routing.locales)[number]] ?? "en_US";
}

/**
 * hreflang alternates plus x-default. 기본값은 지원하는 모든 언어이고,
 * `availableLocales`를 주면 그 언어만 표기한다. 일부 언어에만 번역본이 있는
 * 가이드는 번역본이 없는 언어 주소(404)를 hreflang/사이트맵에 넣지 않도록
 * 반드시 사용 가능한 언어만 넘길 것(2026-10-03: 독일어에 없는 가이드 9편 수정).
 * x-default는 기본 언어가 있으면 기본 언어, 없으면 사용 가능한 첫 언어.
 */
export function languageAlternates(
  path = "",
  availableLocales?: readonly string[],
) {
  const locales = availableLocales
    ? routing.locales.filter((l) => availableLocales.includes(l))
    : routing.locales;
  const entries = locales.map(
    (locale) => [locale, `${SITE_URL}/${locale}${path}`] as const,
  );
  const defaultLocale = locales.includes(routing.defaultLocale)
    ? routing.defaultLocale
    : locales[0];
  return {
    ...Object.fromEntries(entries),
    "x-default": `${SITE_URL}/${defaultLocale}${path}`,
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * 사이트 이름 구조화 데이터(WebSite). 구글이 검색결과에 보여 줄 사이트 이름을 정하는 데 쓰며, 홈 페이지에만 둔다.
 * 이름은 화면·메타 정보에서 이미 쓰는 "FlyDroneMap" 한 가지만 적는다(실제로 쓰지 않는 별칭은 넣지 않음).
 */
export function websiteJsonLd(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "FlyDroneMap",
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
  };
}

/**
 * 국가 규정 페이지의 Article 구조화 데이터. dateModified는 화면 하단에 "확인일"로 보이는 날짜와 같은 값
 * (공식 자료를 직접 열어 확인한 날, country-regulations.ts의 getRegulationVerifiedOn)만 쓴다.
 * 화면에 보이지 않는 작성자를 넣지 않기 위해 author는 조직(FlyDroneMap)으로 둔다.
 */
export function regulationArticleJsonLd(args: {
  locale: string;
  countryId: string;
  headline: string;
  description: string;
  dateModified: string;
}) {
  const url = `${SITE_URL}/${args.locale}/regulations/${args.countryId}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.headline,
    description: args.description,
    dateModified: args.dateModified,
    author: { "@type": "Organization", name: "FlyDroneMap", url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "FlyDroneMap",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: url,
    inLanguage: args.locale,
  };
}

export function webApplicationJsonLd(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FlyDroneMap",
    url: `${SITE_URL}/${locale}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (runs in the browser)",
    description:
      "Search any location to check current wind speed, wind gusts, visibility, the latest planetary Kp index, and (for US locations) the FAA UAS Facility Map altitude ceiling for safer drone flight planning.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    inLanguage: locale,
  };
}
