"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { CoupangProduct } from "@/lib/coupang";
import { trackEvent } from "@/lib/analytics";
import { AliexpressGearCards } from "@/components/aliexpress-gear-cards";
import { GEAR_GRID_CLASS, GEAR_SKELETON_COUNT, GEAR_CARD_CLASS, GEAR_NAME_CLASS, GEAR_PRICE_CLASS, GEAR_IMAGE_SIZES, gearExtraClass } from "@/lib/gear-grid";

// ExifLens 원본은 ND 필터 계산기의 filterId 값을 검색어 대신 사용했지만
// FlyDroneMap에는 대응되는 상태가 없어 그 로직을 제거하고 단순히 마운트
// 시 한 번 fetch하는 형태로 단순화했다(2026-09-06, 인수인계 문서 4.8 하단
// 안내 참고).
type FetchState =
  | { status: "empty" }
  | { status: "error" }
  | { status: "ok"; products: CoupangProduct[] };

/**
 * initialProducts: 2026-09-19 추가 (AdSense 재심사 대응). 부모 서버
 * 컴포넌트가 미리 조회해둔 실제 상품(src/lib/gear-recommendation-ssr.ts)이
 * 있으면 초기 상태로 그것부터 보여주고(서버 HTML에도 그대로 포함되어
 * 크롤러가 빈 스켈레톤이 아닌 실제 콘텐츠를 본다), 마운트 후 기존처럼
 * /api/coupang/search를 호출해 더 풍부한 개인화 결과로 자연스럽게 교체한다.
 * 이 개인화 조회가 비거나 실패하면 initialProducts를 그대로 유지해 화면이
 * 다시 비어보이지 않도록 한다.
 */
export function CoupangGearCards({
  initialProducts,
}: {
  initialProducts?: CoupangProduct[];
}) {
  const t = useTranslations("Home");
  const [state, setState] = React.useState<FetchState | null>(() =>
    initialProducts && initialProducts.length > 0
      ? { status: "ok", products: initialProducts }
      : null,
  );

  React.useEffect(() => {
    let cancelled = false;

    fetch("/api/coupang/search")
      .then((res) => res.json())
      .then((data: { products?: CoupangProduct[] }) => {
        if (cancelled) return;
        const products = data.products ?? [];
        if (products.length > 0) {
          setState({ status: "ok", products });
        } else if (!initialProducts || initialProducts.length === 0) {
          setState({ status: "empty" });
        }
      })
      .catch(() => {
        if (!cancelled && (!initialProducts || initialProducts.length === 0)) {
          setState({ status: "error" });
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (state === null) {
    return (
      <div className={GEAR_GRID_CLASS}>
        {Array.from({ length: GEAR_SKELETON_COUNT }).map((_, i) => (
          <div
            key={i}
            className={`aspect-[3/4] animate-pulse rounded-lg bg-muted${gearExtraClass(i)}`}
          />
        ))}
      </div>
    );
  }

  // 2026-09-27: 쿠팡 결과가 비어있거나(일시적 API 오류 등) 실패하면,
  // 빈 화면 대신 알리익스프레스 상품으로 임시 대체 표시한다(사용자
  // 요청, ExifLens와 동시 적용). 쿠팡이 정상화되면 다음 새로고침부터
  // 자연스럽게 다시 쿠팡으로 돌아간다 — 이 컴포넌트는 쿠팡 provider일
  // 때만 렌더링되므로(GearRecommendation 참고) 항상 한국어 로케일
  // 컨텍스트이고, AliexpressGearCards는 useLocale()로 스스로 "ko"를
  // 감지해 KRW/한국어 상품을 보여준다.
  if (state.status === "empty" || state.status === "error") {
    return <AliexpressGearCards />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className={GEAR_GRID_CLASS}>
        {state.products.map((product, index) => (
          <a
            key={product.productId}
            href={product.productUrl}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            onClick={() =>
              trackEvent("affiliate_click", {
                merchant: "coupang",
                item_id: String(product.productId),
              })
            }
            className={`${GEAR_CARD_CLASS} border-border hover:border-primary/50${gearExtraClass(index)}`}
          >
            <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
              <Image
                src={product.productImage}
                alt={product.productName}
                fill
                sizes={GEAR_IMAGE_SIZES}
                className="object-cover transition-transform group-hover:scale-105"
                unoptimized
              />
            </div>
            <p className={GEAR_NAME_CLASS}>
              {product.productName}
            </p>
            <p className={GEAR_PRICE_CLASS}>
              {product.productPrice.toLocaleString()}원
            </p>
          </a>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{t("gearDisclosure")}</p>
    </div>
  );
}
