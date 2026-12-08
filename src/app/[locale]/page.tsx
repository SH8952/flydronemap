import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClientMessages } from "@/i18n/client-messages";
import { AdZone } from "@/components/ad-zone";
import { GearRecommendationSection } from "@/components/gear-recommendation-section";
import { HomeDashboardSection } from "@/components/home-dashboard-section";
import { webApplicationJsonLd, websiteJsonLd } from "@/lib/seo";
import { HomeGuideHighlights } from "@/components/home-guide-highlights";
import { HomeUsageSection } from "@/components/home-usage-section";
import { HomeToolsHighlights } from "@/components/home-tools-highlights";
import { HomeRegulationsHighlights } from "@/components/home-regulations-highlights";
import { REGULATION_COUNTRIES } from "@/lib/country-regulations";
import { HomeFaqHighlights } from "@/components/home-faq-highlights";
import { CrossLinkExifLens } from "@/components/cross-link/cross-link-exiflens";

// 2026-11-15 홈 정적화(ISR): 홈이 요청마다 서버에서 만들어지면서 한동안 접속이 없을 때 첫 접속이 1~2초 느렸다(함수 콜드 스타트).
// 이제 CDN 캐시에서 바로 응답한다. 무작위 가이드/FAQ 카드는 새로 만들 때마다 다시 뽑히므로
// "요청마다"가 아니라 "재생성 주기마다" 바뀐다(노출되는 FAQ 항목과 FAQPage 구조화 데이터는 항상 같은 묶음으로 함께 갱신).
// 2026-11-25 CPU 다이어트(Vercel 경로별 분석에서 홈 재생성이 이 프로젝트 함수 CPU의 약 40%): 재생성 주기 5분(300) → 1시간(3600).
// 콘텐츠 변경은 배포 때 새로 만들어지므로 주기를 늘려도 낡은 내용이 남지 않는다. 되돌리려면 300으로.
export const revalidate = 3600;

// 2026-12-08: 홈의 클라이언트 컴포넌트(대시보드)가 쓰는 규정 번역은 국가별 name·capital·summary 뿐이다. 네임스페이스 "Regulations"
// 전체를 넘기면 국가별 상세·비교·"함께 볼 나라" 문구까지 홈 HTML에 실려 용량이 늘어나므로, 쓰는 키만 골라 전달한다.
// (대시보드가 새 규정 키를 쓰게 되면 여기에도 추가할 것.)
const HOME_REGULATION_NAMESPACES = REGULATION_COUNTRIES.flatMap((c) => [
  `Regulations.countries.${c.id}.name`,
  `Regulations.countries.${c.id}.capital`,
  `Regulations.countries.${c.id}.summary`,
]);

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");

  // 2026-11-13 사용량 최적화: 홈의 클라이언트 컴포넌트가 쓰는 번역만 브라우저로 전달(Regulations 포함).
  return (
    <ClientMessages locale={locale} namespaces={["Home", ...HOME_REGULATION_NAMESPACES]}>
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webApplicationJsonLd(locale)),
        }}
      />
      {/* 사이트 이름(WebSite) 구조화 데이터 — 2026-12-08 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd(locale)),
        }}
      />
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <HomeDashboardSection />

      {/* 사용법 — 단계 카드 + 판정 기준 칩 (2026-11-11). 기존 긴 설명은 카드 안 "자세히 보기"에 그대로 둠.
          2026-11-12 사용자 결정: 대시보드(지도·판정 패널) 바로 아래로 이동 — 판정 기준 수치를 읽는 설명이 바로 따라오도록.
          장비 추천·ExifLens 연결·광고는 그 아래로 한 칸씩 내려감. */}
      <HomeUsageSection />

      {/* 장비 추천 → 관련 도구(ExifLens): 2026-11-03 원래 위치(대시보드 바로 아래, 광고 위)로 복구.
          2026-10-04에 애드센스 심사 대응으로 홈 최하단(FAQ 아래)으로 옮겼던 것을 되돌림. */}
      <GearRecommendationSection locale={locale} />

      <CrossLinkExifLens />

      <AdZone
        id="mid-content"
        label="Ad"
        size="300×250"
        className="max-w-[300px]"
      />

      {/* 드론 도구 하이라이트 — 형제 사이트 ExifLens 홈의 도구 섹션과 같은 형태. 가이드 바로 위에 모든 도구를 소개 (2026-11-10) */}
      <HomeToolsHighlights />

      {/* 나라별 드론 규정 — 홈에서 모든 국가 규정 페이지로 이어지는 링크 (2026-12-08) */}
      <HomeRegulationsHighlights />

      {/* 가이드 아티클 하이라이트 — 홈페이지 텍스트/링크 풍부화 (AdSense 재심사 대응) */}
      <HomeGuideHighlights locale={locale} />

      {/* FAQ 하이라이트 — 위와 같은 이유로 2026-09-27 신설 */}
      <HomeFaqHighlights />
    </div>
    </ClientMessages>
  );
}
