import { NextRequest, NextResponse } from "next/server";
import {
  AliexpressApiError,
  AliexpressConfigError,
  searchAliexpressProducts,
  type AliexpressProduct,
} from "@/lib/aliexpress";
import { getBlockedProductIds } from "@/lib/aliexpress-blocklist";

// FlyDroneMap 전용 영문/브랜드 키워드 (2026-09-06, 석한님 검토·승인).
const ROW1_KEYWORDS = [
  "DJI drone battery",
  "DJI drone propeller",
  "Freewell ND filter drone",
  "Lexar microSD 4K",
  "drone landing pad",
];
// 2026-12-03: 모바일 4×3 그리드(12개)를 위해 앞줄·액세서리 각 5→6. PC는 앞 5개씩만 보인다(src/lib/gear-grid.ts).
const ROW1_DISPLAY_COUNT = 6;
const MAIN_ROW_COUNT = 5;
const ROW1_POOL_SIZE = 5;

const ACCESSORY_KEYWORDS = [
  "PolarPro ND filter drone",
  "remote controller sunshade drone",
  "drone neck strap",
  "drone carrying case",
  "drone hard case",
  "drone propeller guard",
];
const ACCESSORY_DISPLAY_COUNT = 6;
const ACCESSORY_POOL_SIZE = 10;

// 상품 제목 기반 2차 안전장치. ExifLens에서 실제로 걸러야 했던 사례(로봇/
// 인형/장난감/폰 케이스/스마트워치/이어폰 등 카메라·드론과 무관한 상품)를
// 그대로 유지. 상품 제목은 target_language에 따라 언어가 다르므로, 화면에
// 보인 언어 그대로 계속 추가하면 됨.
const BLACKLIST_TITLE_WORDS = [
  "robot",
  "companion",
  "plush",
  "doll",
  "toy",
  "phone case",
  "iphone",
  "samsung galaxy",
  "smart watch",
  "earbuds",
  "headphone",
  "bluetooth speaker",
  // FlyDroneMap에서 새로 발견되는 무관 상품은 여기 계속 추가
];

function isRelevantProduct(product: AliexpressProduct, blockedIds: Set<string>): boolean {
  if (blockedIds.has(product.productId)) return false;
  const title = product.productName.toLowerCase();
  return !BLACKLIST_TITLE_WORDS.some((word) => title.includes(word));
}

// UI locale -> AliExpress target_currency / target_language.
// 2026-09-27: added `ko` so this route can also serve as a temporary
// fallback for the Korean-locale page when Coupang is unavailable (rate
// limit hard cap, outage, etc.) — see src/components/coupang-gear-cards.tsx.
// AliExpress's Open API genuinely supports target_language=KO /
// target_currency=KRW; there was never an API-level restriction here, only
// a missing mapping entry (Korean visitors always resolved to "coupang" in
// src/lib/affiliate.ts, so this route was never called for ko before).
const LOCALE_TO_ALIEXPRESS: Record<string, { currency: string; language: string }> = {
  en: { currency: "USD", language: "EN" },
  ja: { currency: "JPY", language: "JA" },
  es: { currency: "EUR", language: "ES" },
  ko: { currency: "KRW", language: "KO" },
};
const DEFAULT_ALIEXPRESS_LOCALE = { currency: "USD", language: "EN" };

function pickRandom<T>(items: T[], count: number): T[] {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.max(0, count));
}

// 대표 상품(키워드당 1개)을 먼저 고르고, 목표 개수에 모자라면 나머지 풀에서 이미 고른 상품을
// 뺀 상품을 더 뽑는다. 앞줄 키워드가 5개뿐이라 모바일 전용 6번째 상품은 이 보충 단계에서 나온다.
function pickRowProducts<T extends { productId: string | number }>(pools: T[][], count: number): T[] {
  const availableIndexes = pools
    .map((pool, i) => (pool.length > 0 ? i : -1))
    .filter((i) => i >= 0);
  const chosenIndexes = pickRandom(availableIndexes, Math.min(count, availableIndexes.length));
  const picked = chosenIndexes
    .map((i) => pickRandom(pools[i], 1)[0])
    .filter((p): p is T => Boolean(p));
  if (picked.length >= count) return picked;
  const pickedIds = new Set(picked.map((p) => p.productId));
  const rest = pools.flat().filter((p) => !pickedIds.has(p.productId));
  return [...picked, ...pickRandom(rest, count - picked.length)];
}

// capacity(각 키워드의 실제 검색 결과 개수)를 고려해 배분 — 그렇지 않으면
// 재고가 적은 키워드에 과다 배정되어 노출 개수가 목표보다 적게 나오는
// 버그가 생김(ExifLens에서 "5개 중 4개만 뜬다"로 실제 발견됨).
function randomDistribution(total: number, capacities: number[]): number[] {
  const counts = new Array(capacities.length).fill(0);
  let remaining = total;
  while (remaining > 0) {
    const available = counts
      .map((count, i) => (count < capacities[i] ? i : -1))
      .filter((i) => i >= 0);
    if (available.length === 0) break;
    const i = available[Math.floor(Math.random() * available.length)];
    counts[i]++;
    remaining--;
  }
  return counts;
}

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale") ?? "";
  const target = LOCALE_TO_ALIEXPRESS[locale] ?? DEFAULT_ALIEXPRESS_LOCALE;

  const [row1Settled, accessorySettled] = await Promise.all([
    Promise.allSettled(
      ROW1_KEYWORDS.map((keyword) =>
        searchAliexpressProducts(keyword, ROW1_POOL_SIZE, {
          targetCurrency: target.currency,
          targetLanguage: target.language,
        }),
      ),
    ),
    Promise.allSettled(
      ACCESSORY_KEYWORDS.map((keyword) =>
        searchAliexpressProducts(keyword, ACCESSORY_POOL_SIZE, {
          targetCurrency: target.currency,
          targetLanguage: target.language,
        }),
      ),
    ),
  ]);

  const anyConfigMissing = [...row1Settled, ...accessorySettled].some(
    (r) => r.status === "rejected" && r.reason instanceof AliexpressConfigError,
  );
  if (anyConfigMissing) {
    return NextResponse.json({ products: [] }, { status: 200 });
  }

  for (const result of [...row1Settled, ...accessorySettled]) {
    if (result.status === "rejected") {
      if (result.reason instanceof AliexpressApiError) {
        console.error("[aliexpress] API error:", result.reason.message);
      } else {
        console.error("[aliexpress] unexpected error:", result.reason);
      }
    }
  }

  const blockedIds = getBlockedProductIds();
  const row1Pools: AliexpressProduct[][] = row1Settled.map((r) =>
    r.status === "fulfilled" ? r.value.filter((p) => isRelevantProduct(p, blockedIds)) : [],
  );
  const accessoryPools: AliexpressProduct[][] = accessorySettled.map((r) =>
    r.status === "fulfilled" ? r.value.filter((p) => isRelevantProduct(p, blockedIds)) : [],
  );

  const row1Products = pickRowProducts(row1Pools, ROW1_DISPLAY_COUNT);

  const distribution = randomDistribution(
    ACCESSORY_DISPLAY_COUNT,
    accessoryPools.map((pool) => pool.length),
  );
  const accessoryProducts = accessoryPools.flatMap((pool, i) =>
    pickRandom(pool, distribution[i]),
  );

  // 순서: [앞줄 앞 5, 액세서리 앞 5, 앞줄 나머지, 액세서리 나머지]. PC(5열)는 앞 10개만 보여
  // 기존 화면과 같고, 11·12번째는 모바일 4×3 그리드에서만 보인다.
  const row1Shuffled = pickRandom(row1Products, row1Products.length);
  const accessoryShuffled = pickRandom(accessoryProducts, accessoryProducts.length);
  const products = [
    ...row1Shuffled.slice(0, MAIN_ROW_COUNT),
    ...accessoryShuffled.slice(0, MAIN_ROW_COUNT),
    ...row1Shuffled.slice(MAIN_ROW_COUNT),
    ...accessoryShuffled.slice(MAIN_ROW_COUNT),
  ];

  if (products.length === 0) {
    return NextResponse.json({ products: [] }, { status: 200 });
  }

  return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
}
