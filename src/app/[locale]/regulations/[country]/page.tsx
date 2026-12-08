import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ExternalLink, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  SITE_URL,
  languageAlternates,
  ogLocale,
  DEFAULT_OG_IMAGE,
  breadcrumbJsonLd,
  regulationArticleJsonLd,
} from "@/lib/seo";
import { ShareButton } from "@/components/share-button";
import { RegulationRelatedGuides } from "@/components/regulation-related-guides";
import { RegulationAlsoSee } from "@/components/regulation-also-see";
import {
  REGULATION_COUNTRIES,
  REGULATION_SOURCES,
  getRegulationVerifiedOn,
  getRegulationCountry,
} from "@/lib/country-regulations";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    REGULATION_COUNTRIES.map((country) => ({ locale, country: country.id })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; country: string }>;
}): Promise<Metadata> {
  const { locale, country: countryId } = await params;
  const country = getRegulationCountry(countryId);
  if (!country) return {};

  const t = await getTranslations({ locale, namespace: "Regulations" });
  // 검색어 의도(예: "korea drone map", "mapa drones españa")에 맞춘 전용
  // 메타 문구. 없으면 기존 방식(국가명 — 제목 / 요약 첫 줄)으로 대체.
  const title = t.has(`countries.${country.id}.metaTitle`)
    ? t(`countries.${country.id}.metaTitle`)
    : `${t(`countries.${country.id}.name`)} — ${t("title")}`;
  const description = t.has(`countries.${country.id}.metaDescription`)
    ? t(`countries.${country.id}.metaDescription`)
    : t(`countries.${country.id}.summary.0`);

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/regulations/${country.id}`,
      languages: languageAlternates(`/regulations/${country.id}`),
    },
    openGraph: {
      type: "article",
      locale: ogLocale(locale),
      siteName: "FlyDroneMap",
      images: [DEFAULT_OG_IMAGE],
      title,
      description,
      url: `${SITE_URL}/${locale}/regulations/${country.id}`,
    },
  };
}

export default async function RegulationCountryPage({
  params,
}: {
  params: Promise<{ locale: string; country: string }>;
}) {
  const { locale, country: countryId } = await params;
  const country = getRegulationCountry(countryId);
  if (!country) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Regulations");
  const summary = t.raw(`countries.${country.id}.summary`) as string[];
  const rawHighlights = t.raw(`countries.${country.id}.highlights`);
  const rawChecklist = t.raw(`countries.${country.id}.checklist`);
  const highlights = Array.isArray(rawHighlights) ? (rawHighlights as string[]) : [];
  const checklist = Array.isArray(rawChecklist) ? (rawChecklist as string[]) : [];
  // 일부 국가(2026-12-07: 일본)는 핵심 규정을 소제목별로 묶어 보여준다. topics는 highlights의
  // 인덱스를 가리키기만 하므로 문구가 두 곳에 중복되지 않고, topics가 없는 국가는 기존 목록 그대로다.
  const topicsKey = `countries.${country.id}.topics`;
  const rawTopics = t.has(topicsKey) ? t.raw(topicsKey) : null;
  const topics = (Array.isArray(rawTopics)
    ? (rawTopics as { title: string; from: number[] }[])
    : []
  )
    .map((topic) => ({
      title: topic.title,
      items: topic.from
        .map((index) => highlights[index])
        .filter((item): item is string => typeof item === "string"),
    }))
    .filter((topic) => topic.items.length > 0);
  const summaryTitleKey = `countries.${country.id}.summaryTitle`;
  const summaryTitle = t.has(summaryTitleKey) ? t(summaryTitleKey) : null;

  // 탐색경로(BreadcrumbList) 구조화 데이터: Home › 국가별 규정 › 국가
  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: `${SITE_URL}/${locale}` },
    { name: t("title"), url: `${SITE_URL}/${locale}/regulations` },
    {
      name: t(`countries.${country.id}.name`),
      url: `${SITE_URL}/${locale}/regulations/${country.id}`,
    },
  ]);

  // Article 구조화 데이터: dateModified = 화면 하단 "확인일"과 같은 날짜(2026-12-08 추가)
  const articleHeadline = t.has(`countries.${country.id}.metaTitle`)
    ? t(`countries.${country.id}.metaTitle`)
    : `${t(`countries.${country.id}.name`)} — ${t("title")}`;
  const articleDescription = t.has(`countries.${country.id}.metaDescription`)
    ? t(`countries.${country.id}.metaDescription`)
    : t(`countries.${country.id}.summary.0`);
  const articleJsonLd = regulationArticleJsonLd({
    locale,
    countryId: country.id,
    headline: articleHeadline,
    description: articleDescription,
    dateModified: getRegulationVerifiedOn(country.id),
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/regulations"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← {t("backToList")}
          </Link>
          <ShareButton
            title={`${t(`countries.${country.id}.name`)} — ${t("title")}`}
            text={summary[0]}
            url={`${SITE_URL}/${locale}/regulations/${country.id}`}
          />
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t(`countries.${country.id}.name`)}
        </h1>
        <p className="text-muted-foreground">
          {t(`countries.${country.id}.authority`)}
        </p>
      </div>

      <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        {t("disclaimer")}
      </p>

      <div className="flex flex-col gap-3">
        {summaryTitle ? (
          <h2 className="text-lg font-semibold tracking-tight">{summaryTitle}</h2>
        ) : null}
        {summary.map((paragraph, i) => (
          <p key={i} className="text-sm leading-relaxed text-foreground">
            {paragraph}
          </p>
        ))}
      </div>

      {highlights.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold tracking-tight">
            {t("highlightsTitle")}
          </h2>
          {topics.length > 0 ? (
            topics.map((topic) => (
              <div key={topic.title} className="mt-2 flex flex-col gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  {topic.title}
                </h3>
                <ul className="flex list-disc flex-col gap-2 pl-5">
                  {topic.items.map((item, i) => (
                    <li
                      key={i}
                      className="text-sm leading-relaxed text-foreground"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <ul className="flex list-disc flex-col gap-2 pl-5">
              {highlights.map((item, i) => (
                <li key={i} className="text-sm leading-relaxed text-foreground">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {checklist.length > 0 ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold tracking-tight">
            {t("checklistTitle")}
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            {checklist.map((item, i) => (
              <li key={i} className="text-sm leading-relaxed text-foreground">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="rounded-lg border border-border p-5">
        <div className="flex items-start gap-3">
          <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium">
              {country.hasMapData
                ? t("mapAvailableNote")
                : t("mapUnavailableNote")}
            </p>
            {country.hasMapData ? (
              <Link
                href="/"
                className="text-sm font-medium text-primary hover:underline"
              >
                {t("viewOnMapLabel")} →
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold tracking-tight">
          {t("officialLinksTitle")}
        </h2>
        <ul className="flex flex-col gap-2">
          {country.links.map((link) => (
            <li key={link.key}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                {t(`countries.${country.id}.links.${link.key}`)}
                <ExternalLink className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        <p className="font-medium">{t("sourcesTitle")}</p>
        <p>
          {t("sourcesNote", {
            date: new Intl.DateTimeFormat(locale, {
              dateStyle: "long",
              timeZone: "UTC",
            }).format(new Date(`${getRegulationVerifiedOn(country.id)}T00:00:00Z`)),
          })}
        </p>
        <ul className="flex flex-col gap-0.5">
          {REGULATION_SOURCES[country.id].map((source) => (
            <li key={source.url}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {source.name}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <RegulationRelatedGuides
        locale={locale}
        slugs={country.relatedGuideSlugs}
      />

      <RegulationAlsoSee countryId={country.id} />
    </div>
  );
}
