import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { REGULATION_COUNTRIES } from "@/lib/country-regulations";

/**
 * 홈 화면 "나라별 드론 규정" 섹션(2026-12-08). 홈에서 모든 국가 규정 페이지로 바로 가는 크롤링 가능한
 * 링크를 두고, 각 칸에는 그 나라의 등록 기준 한 줄(비교표 Regulations.compare.rows와 같은 단일 출처)을 보여
 * 준다. 국가가 추가되면 REGULATION_COUNTRIES에 따라 자동으로 늘어난다.
 */
export async function HomeRegulationsHighlights() {
  const t = await getTranslations("Home");
  const r = await getTranslations("Regulations");

  return (
    <section className="flex flex-col gap-4 border-t border-border pt-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight">
          {t("regulationsHighlightsTitle")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("regulationsHighlightsSubtitle", {
            count: REGULATION_COUNTRIES.length,
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 break-keep sm:grid-cols-3 sm:gap-3">
        {REGULATION_COUNTRIES.map((country) => (
          <Link
            key={country.id}
            href={`/regulations/${country.id}`}
            className="group flex flex-col gap-1 rounded-lg border border-border p-3 transition hover:border-foreground/30"
          >
            <span className="text-sm font-semibold tracking-tight group-hover:underline">
              {r(`countries.${country.id}.name`)}
            </span>
            <span className="line-clamp-3 text-xs leading-5 text-muted-foreground">
              {r(`compare.rows.${country.id}.registration`)}
            </span>
          </Link>
        ))}
      </div>

      <Link
        href="/regulations"
        className="text-sm font-medium underline-offset-4 hover:underline"
      >
        {t("regulationsHighlightsCta")} →
      </Link>
    </section>
  );
}
