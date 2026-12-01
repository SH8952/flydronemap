"use client";

import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe, Rss } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { VisitorCounter } from "@/components/visitor-counter";
import { DevViewportToggle } from "@/components/dev-viewport-toggle";
import { ShareButton } from "@/components/share-button";
import { SITE_URL } from "@/lib/seo";

// 2026-12-01 푸터를 ExifLens(exifnd.com)와 같은 2단 형식으로 맞춤: 1열 = 저작권 · 방문자 카운터(+개발자 전용 전환 버튼),
// 2열 = 언어 링크(지구본 + 점 구분) · 메뉴 링크. 언어 전환 드롭다운은 JS 클릭이라 검색엔진이 따라갈 수 없어
// 각 언어 홈으로 가는 일반 <a> 링크를 둔다(모든 언어 홈은 항상 존재, 현재 언어는 제외).
const FOOTER_LANGUAGES = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
] as const;

export function SiteFooter() {
  const t = useTranslations("Footer");
  const homeT = useTranslations("Home");
  const locale = useLocale();
  const pathname = usePathname();
  const year = new Date().getFullYear();
  const isHomePage = pathname === "/";

  const otherLanguages = FOOTER_LANGUAGES.filter((l) => l.code !== locale);

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p>© {year} FlyDroneMap. {t("rights")}</p>
          <div className="flex items-center gap-3">
            <VisitorCounter />
            {/* 개발자 전용(npm run dev 에서만 표시): PC/모바일 화면 전환 */}
            <DevViewportToggle />
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-4 sm:flex-row">
          <nav aria-label={t("languages")} className="flex items-center gap-2 text-xs">
            <Globe className="size-3.5" aria-hidden="true" />
            {otherLanguages.map((l, idx) => (
              <Fragment key={l.code}>
                {idx > 0 ? <span aria-hidden="true">·</span> : null}
                <a href={`/${l.code}`} lang={l.code} hrefLang={l.code} className="hover:text-foreground">
                  {l.label}
                </a>
              </Fragment>
            ))}
          </nav>
          <nav className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacy" className="hover:text-foreground">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              {t("terms")}
            </Link>
            <Link href="/disclosure" className="hover:text-foreground">
              {t("disclosure")}
            </Link>
            <Link href="/contact" className="hover:text-foreground">
              {t("contact")}
            </Link>
            {isHomePage ? (
              <ShareButton
                title={homeT("title")}
                text={homeT("subtitle")}
                url={`${SITE_URL}/${locale}`}
                variant="ghost"
                size="sm"
                menuPlacement="top"
              />
            ) : null}
            <a href="/rss.xml" aria-label="RSS feed" title="RSS feed" className="hover:text-foreground">
              <Rss className="size-4" />
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
