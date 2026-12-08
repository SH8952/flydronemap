import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  SITE_URL,
  languageAlternates,
  ogLocale,
  DEFAULT_OG_IMAGE,
  breadcrumbJsonLd,
} from "@/lib/seo";
import { ShareButton } from "@/components/share-button";
import {
  REGULATION_COUNTRIES,
  REGULATION_REGIONS,
  getRegulationCountry,
} from "@/lib/country-regulations";
import { BackLink } from "@/components/back-link";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Regulations" });
  const title = t("title");
  const description = t("subtitle");

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/regulations`,
      languages: languageAlternates("/regulations"),
    },
    openGraph: {
      type: "website",
      locale: ogLocale(locale),
      siteName: "FlyDroneMap",
      images: [DEFAULT_OG_IMAGE],
      title,
      description,
      url: `${SITE_URL}/${locale}/regulations`,
    },
  };
}

export default async function RegulationsIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Regulations");

  // 탐색경로(BreadcrumbList) 구조화 데이터: Home › 국가별 규정
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: `${SITE_URL}/${locale}` },
    { name: t("title"), url: `${SITE_URL}/${locale}/regulations` },
  ]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10">
      <BackLink to="home" className="-mb-4" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <div className="flex justify-end">
        <ShareButton
          title={t("title")}
          text={t("subtitle")}
          url={`${SITE_URL}/${locale}/regulations`}
        />
      </div>

      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        {t("disclaimer")}
      </p>

      {/* 2026-12-08 지역별 묶음: 국가 카드를 북미·유럽·아시아·태평양으로 나눠 각 지역의 공통점·차이를 짧게 소개한다.
          지역 구성은 country-regulations.ts의 REGULATION_REGIONS, 문구는 messages의 Regulations.regions. */}
      {REGULATION_REGIONS.map((region) => (
        <section key={region.key} className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold tracking-tight">
            {t(`regions.${region.key}.title`)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(`regions.${region.key}.intro`)}
          </p>
          <div className="grid grid-cols-2 gap-2.5 break-keep sm:gap-4">
            {region.countries.map((id) => {
              const country = getRegulationCountry(id);
              if (!country) return null;
              return (
                <Link
                  key={country.id}
                  href={`/regulations/${country.id}`}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 transition-colors hover:border-primary hover:bg-muted/30 sm:p-5"
                >
                  <span className="text-base font-semibold tracking-tight sm:text-lg">
                    {t(`countries.${country.id}.name`)}
                  </span>
                  <span className="text-xs text-muted-foreground sm:text-sm">
                    {t(`countries.${country.id}.authority`)}
                  </span>
                  <span className="mt-1 text-[11px] font-medium text-primary sm:mt-2 sm:text-xs">
                    {country.hasMapData
                      ? t("mapAvailableBadge")
                      : t("mapUnavailableBadge")}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {/* 2026-12-03 국가 비교표: 등록된 모든 국가의 등록·조종 자격·고도 제한 핵심 3가지를 나란히 요약(새 URL 없이 기존 목록 페이지 안에 배치).
          값은 messages의 Regulations.compare(각 국가 페이지에 이미 공식 자료로 확인해 둔 내용 기준). 되돌리려면 이 섹션과 compare 키를 제거. */}
      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold tracking-tight">
          {t("compare.title")}
        </h2>
        <p className="text-sm text-muted-foreground">{t("compare.intro")}</p>
        <div className="flex flex-col gap-2 break-keep md:hidden">
          {REGULATION_COUNTRIES.map((country) => (
            <div
              key={country.id}
              className="rounded-lg border border-border p-3"
            >
              <Link
                href={`/regulations/${country.id}`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {t(`countries.${country.id}.name`)}
              </Link>
              <dl className="mt-1.5 flex flex-col gap-1 text-xs leading-5 text-muted-foreground">
                {(["registration", "pilot", "altitude"] as const).map((key) => (
                  <div key={key}>
                    <dt className="inline font-medium text-foreground">
                      {t(`compare.columns.${key}`)}
                    </dt>
                    <dd className="ml-1.5 inline">
                      {t(`compare.rows.${country.id}.${key}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
          <table className="w-full min-w-[46rem] border-collapse break-keep text-left text-sm">
            <thead className="bg-muted/40 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="whitespace-nowrap py-2 pl-4 pr-6 font-medium">
                  {t("compare.columns.country")}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("compare.columns.registration")}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("compare.columns.pilot")}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {t("compare.columns.altitude")}
                </th>
              </tr>
            </thead>
            <tbody>
              {REGULATION_COUNTRIES.map((country) => (
                <tr key={country.id} className="border-t border-border align-top">
                  <th scope="row" className="whitespace-nowrap py-2 pl-4 pr-6 font-medium">
                    <Link
                      href={`/regulations/${country.id}`}
                      className="text-primary hover:underline"
                    >
                      {t(`countries.${country.id}.name`)}
                    </Link>
                  </th>
                  <td className="px-3 py-2 text-pretty text-muted-foreground">
                    {t(`compare.rows.${country.id}.registration`)}
                  </td>
                  <td className="px-3 py-2 text-pretty text-muted-foreground">
                    {t(`compare.rows.${country.id}.pilot`)}
                  </td>
                  <td className="px-3 py-2 text-pretty text-muted-foreground">
                    {t(`compare.rows.${country.id}.altitude`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
