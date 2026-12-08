import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  ALSO_SEE_COUNTRIES,
  type RegulationCountryId,
} from "@/lib/country-regulations";

/**
 * 국가 규정 페이지 하단 "함께 볼 나라". 대상 국가는 country-regulations.ts의 ALSO_SEE_COUNTRIES에서
 * 나라마다 직접 골랐고, 각 대상을 왜 함께 보면 좋은지는 messages의
 * Regulations.countries.<id>.alsoSee.<대상 id> 에 나라 쌍마다 따로 쓴 문장이 들어 있다.
 * 문장이 없는 대상은 화면에서 건너뛰어(링크 깨짐·빈 카드 방지) 번역 누락이 있어도 안전하다.
 */
export async function RegulationAlsoSee({
  countryId,
}: {
  countryId: RegulationCountryId;
}) {
  const t = await getTranslations("Regulations");
  const targets = ALSO_SEE_COUNTRIES[countryId].filter((id) =>
    t.has(`countries.${countryId}.alsoSee.${id}`),
  );
  if (targets.length === 0) return null;

  const leadKey = `countries.${countryId}.alsoSeeLead`;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold tracking-tight">
        {t("alsoSeeTitle")}
      </h2>
      {t.has(leadKey) ? (
        <p className="text-sm text-muted-foreground">{t(leadKey)}</p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {targets.map((id) => (
          <li key={id}>
            <Link
              href={`/regulations/${id}`}
              className="group flex flex-col gap-1 rounded-lg border border-border p-4 transition hover:border-foreground/30"
            >
              <span className="font-medium leading-snug group-hover:underline">
                {t("alsoSeeLinkLabel", { name: t(`countries.${id}.name`) })}
              </span>
              <span className="text-sm text-muted-foreground">
                {t(`countries.${countryId}.alsoSee.${id}`)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
