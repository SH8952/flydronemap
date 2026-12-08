import type { ComponentType } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import {
  SITE_URL,
  breadcrumbJsonLd,
  languageAlternates,
  ogLocale, DEFAULT_OG_IMAGE, } from "@/lib/seo";
import {
  compileGuide,
  getGuideLocales,
  getGuideMeta,
  getGuideSlugs,
  getRelatedGuides,
} from "@/lib/guides";
import { GuideImageDevPanel } from "@/components/dev/guide-image-dev-panel";
import { GuideToolCta } from "@/components/guide-tool-cta";
import { GuideRelatedTools } from "@/components/guides/guide-related-tools";
import { ShareButton } from "@/components/share-button";
import { GuideToc } from "@/components/guides/guide-toc";
import { guideDiagrams } from "@/components/guides/diagrams";
import { GuideFloatingToc } from "@/components/guides/guide-floating-toc";

// 가이드 작성자 필명(화면 표시 + Article JSON-LD author).
// 2026-12-08: "admin_SH" → "SH"(사이트 운영자 필명) + 글 끝 소개 상자·About '운영자 소개'.
const GUIDE_AUTHOR = "SH";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    getGuideSlugs(locale).map((slug) => ({ locale, slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const meta = getGuideMeta(locale as Locale, slug);
  if (!meta) return {};
  // 검색결과 제목은 짧게(metaTitle), 본문 H1 은 원래 title 그대로.
  const seoTitle = meta.metaTitle ?? meta.title;

  return {
    title: seoTitle,
    description: meta.description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/guides/${slug}`,
      languages: languageAlternates(`/guides/${slug}`, getGuideLocales(slug)),
    },
    openGraph: {
      type: "article",
      locale: ogLocale(locale),
      siteName: "FlyDroneMap",
      title: seoTitle,
      description: meta.description,
      url: `${SITE_URL}/${locale}/guides/${slug}`,
      publishedTime: meta.publishedAt,
      modifiedTime: meta.updatedAt ?? meta.publishedAt,
      images: meta.image
        ? [{ url: `${SITE_URL}${meta.image}`, width: 1600, height: 900 }]
        : [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: meta.description,
      images: [meta.image ? `${SITE_URL}${meta.image}` : DEFAULT_OG_IMAGE.url],
    },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Guides");

  const compiled = await compileGuide(locale as Locale, slug);
  if (!compiled) notFound();
  const { Content, meta, headings } = compiled;
  // MDX 본문이 도식 컴포넌트(<DiagramBars /> 등)를 쓸 수 있도록 components 를 넘깁니다.
  const GuideContent = Content as unknown as ComponentType<{ components?: object }>;
  const relatedGuides = getRelatedGuides(locale as Locale, slug, 6);

  const dateFormatter = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    description: meta.description,
    datePublished: meta.publishedAt,
    dateModified: meta.updatedAt ?? meta.publishedAt,
    // 작성자 표시 — 2026-12-08: 운영자 필명 "SH" + 직함·소개 페이지(About) 주소.
    author: {
      "@type": "Person",
      name: GUIDE_AUTHOR,
      jobTitle: t("authorRole"),
      url: `${SITE_URL}/${locale}/about`,
    },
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
    mainEntityOfPage: `${SITE_URL}/${locale}/guides/${slug}`,
    inLanguage: locale,
    ...(meta.image ? { image: [`${SITE_URL}${meta.image}`] } : {}),
  };

  const breadcrumbs = breadcrumbJsonLd([
    { name: "Home", url: `${SITE_URL}/${locale}` },
    { name: t("title"), url: `${SITE_URL}/${locale}/guides` },
    { name: meta.title, url: `${SITE_URL}/${locale}/guides/${slug}` },
  ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }}
      />

      <Link
        href="/guides"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        {t("backToGuides")}
      </Link>

      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {meta.title}
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {dateFormatter.format(new Date(meta.publishedAt))} ·{" "}
            {t("readingTime", { minutes: meta.readingMinutes })} ·{" "}
            {t("byline", { name: GUIDE_AUTHOR })}
            {meta.updatedAt && meta.updatedAt !== meta.publishedAt ? (
              // 최종 수정일 표시 — 2026-10-03 신규. JSON-LD의 dateModified와 같은
              // 값을 화면에도 보여 준다(updatedAt이 있는 글만).
              <>
                {" "}
                ·{" "}
                {t("updatedOn", {
                  date: dateFormatter.format(new Date(meta.updatedAt)),
                })}
              </>
            ) : null}
          </p>
          <ShareButton
            title={meta.title}
            text={meta.description}
            url={`${SITE_URL}/${locale}/guides/${slug}`}
            image={meta.image ? `${SITE_URL}${meta.image}` : undefined}
          />
        </div>
      </div>

      {meta.image ? (
        <figure className="flex flex-col gap-1.5">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
            <Image
              src={meta.image}
              alt={meta.title}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
          {meta.imageCredit && meta.imageCreditUrl ? (
            <figcaption className="text-xs text-muted-foreground">
              Photo by{" "}
              <a
                href={meta.imageCreditUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                {meta.imageCredit}
              </a>{" "}
              on{" "}
              <a
                href="https://unsplash.com/?utm_source=FlyDroneMap&utm_medium=referral"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground"
              >
                Unsplash
              </a>
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <GuideToolCta />

      <GuideToc headings={headings} title={t("toc.title")} />

      <GuideFloatingToc headings={headings} title={t("toc.title")} />

      <article className="prose prose-neutral dark:prose-invert max-w-none prose-headings:tracking-tight prose-h2:scroll-mt-24 prose-h3:scroll-mt-24 prose-a:text-primary prose-th:hyphens-auto prose-td:hyphens-auto max-sm:prose-table:block max-sm:prose-table:overflow-x-auto">
        <GuideContent components={guideDiagrams} />
      </article>

      <aside
        aria-label={t("authorRole")}
        className="flex flex-col gap-1 rounded-lg border border-border bg-muted/30 p-4"
      >
        <p className="text-sm font-semibold">
          {GUIDE_AUTHOR} · {t("authorRole")}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("authorBio")}
        </p>
        <Link href="/about" className="text-sm text-primary hover:underline">
          {t("authorMore")}
        </Link>
      </aside>

      <GuideToolCta />

      <GuideRelatedTools slug={slug} />

      {relatedGuides.length > 0 ? (
        <nav
          aria-label={t("relatedGuides")}
          className="flex flex-col gap-3 border-t border-border pt-6"
        >
          <h2 className="text-lg font-semibold tracking-tight">
            {t("relatedGuides")}
          </h2>
          <ul className="flex flex-col gap-2">
            {relatedGuides.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="text-sm text-primary hover:underline"
                >
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {process.env.NODE_ENV === "development" ? (
        <GuideImageDevPanel
          slug={slug}
          currentImage={meta.image}
          currentImageCredit={meta.imageCredit}
          tags={meta.tags}
        />
      ) : null}
    </div>
  );
}
