"use client";

import { useState } from "react";
import { Wind, Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { DevViewportToggle } from "@/components/dev-viewport-toggle";
import type { Locale } from "@/i18n/routing";

const navLinkClass =
  "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

export function SiteHeader({
  guideLocales = {},
}: {
  /** 일부 언어에만 번역본이 있는 가이드의 {slug: 사용 가능한 언어들}. */
  guideLocales?: Record<string, Locale[]>;
} = {}) {
  const t = useTranslations("Header");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative border-b border-border">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Wind className="size-6 text-primary" />
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-semibold tracking-tight">
              FlyDroneMap
            </span>
            <span className="hidden text-xs text-muted-foreground sm:block">
              {t("tagline")}
            </span>
          </span>
        </Link>

        {/* Desktop nav: full width is available, so every link stays on one line */}
        <nav className="hidden items-center gap-2.5 sm:flex md:gap-4">
          <Link href="/about" className={navLinkClass}>
            {t("aboutNav")}
          </Link>
          <Link href="/guides" className={navLinkClass}>
            {t("guidesNav")}
          </Link>
          <Link href="/tools" className={navLinkClass}>
            {t("toolsNav")}
          </Link>
          <Link href="/regulations" className={navLinkClass}>
            {t("regulationsNav")}
          </Link>
          <Link href="/faq" className={navLinkClass}>
            {t("faqNav")}
          </Link>
          <LanguageSwitcher guideLocales={guideLocales} />
          <ThemeToggle />
          {/* 개발자 전용(npm run dev 에서만 표시): PC/모바일 화면 전환 */}
          <DevViewportToggle className="-ml-3" />
        </nav>

        {/* Mobile: not enough width for 3 text links + language select without
            wrapping onto two lines, so they collapse into a hamburger menu */}
        <div className="flex items-center gap-2 sm:hidden">
          <LanguageSwitcher guideLocales={guideLocales} />
          <ThemeToggle />
          {/* 개발자 전용(npm run dev 에서만 표시): PC/모바일 화면 전환 */}
          <DevViewportToggle className="-ml-2" />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={menuOpen}
            className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {menuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav className="flex flex-col border-t border-border px-4 py-2 sm:hidden">
          <Link
            href="/about"
            className={`${navLinkClass} py-2.5`}
            onClick={() => setMenuOpen(false)}
          >
            {t("aboutNav")}
          </Link>
          <Link
            href="/guides"
            className={`${navLinkClass} py-2.5`}
            onClick={() => setMenuOpen(false)}
          >
            {t("guidesNav")}
          </Link>
          <Link
            href="/tools"
            className={`${navLinkClass} py-2.5`}
            onClick={() => setMenuOpen(false)}
          >
            {t("toolsNav")}
          </Link>
          <Link
            href="/regulations"
            className={`${navLinkClass} py-2.5`}
            onClick={() => setMenuOpen(false)}
          >
            {t("regulationsNav")}
          </Link>
          <Link
            href="/faq"
            className={`${navLinkClass} py-2.5`}
            onClick={() => setMenuOpen(false)}
          >
            {t("faqNav")}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
