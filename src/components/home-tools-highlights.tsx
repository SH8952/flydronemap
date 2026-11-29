import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { TOOLS } from "@/lib/tools";
import { getToolImage } from "@/lib/tool-images";

const HOME_TOOL_COUNT = 3;

/** Fisher-Yates 로 무작위 `count`개. 홈은 `revalidate`(1시간)마다 다시 만들어지므로 그때마다 다른 도구가 보인다. */
function pickRandomTools<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/**
 * 홈 화면 "드론 도구" 섹션 — 형제 사이트 ExifLens 홈의 도구 섹션과 같은 형태.
 * `TOOLS` 목록(도구 허브와 같은 단일 출처)에서 무작위 3개만 이름·한 줄 설명과 함께 서버에서 그려
 * 주고(크롤링 가능), 나머지는 "도구 전체 보기" 링크로 도구 허브(/tools)에서 찾게 한다(2026-11-29).
 * 도구가 추가돼도 홈 편집 없이 뽑기 대상에 자동으로 포함된다.
 * 대표 이미지가 지정된 도구에만 카드 위에 썸네일이 붙고, 없으면 글만 보인다.
 */
export async function HomeToolsHighlights() {
  const t = await getTranslations("Home");
  const items = await getTranslations("Tools.items");

  return (
    <section className="flex flex-col gap-4 border-t border-border pt-10">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight">{t("toolsHighlightsTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("toolsHighlightsSubtitle")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {pickRandomTools(TOOLS, HOME_TOOL_COUNT).map((tool) => {
          const img = getToolImage(tool.slug);
          return (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition hover:border-foreground/30"
            >
              {img ? (
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  <Image
                    src={img.image}
                    alt={items(`${tool.key}.name`)}
                    fill
                    sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
              ) : null}
              <div className="flex flex-col gap-1.5 p-4">
                <h3 className="font-semibold leading-snug tracking-tight group-hover:underline">
                  {items(`${tool.key}.name`)}
                </h3>
                <p className="line-clamp-3 text-sm text-muted-foreground">
                  {items(`${tool.key}.description`)}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <Link href="/tools" className="text-sm font-medium underline-offset-4 hover:underline">
        {t("toolsHighlightsCta")}
      </Link>
    </section>
  );
}
