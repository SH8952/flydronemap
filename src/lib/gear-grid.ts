/**
 * 홈 "장비 추천(제휴 상품)" 그리드의 모바일 4×3 유동 레이아웃 공통 클래스 (2026-12-03).
 *
 * ExifLens(커밋 6946ea5)에서 먼저 적용한 설계를 그대로 옮겼다.
 * - 모바일(<640px): 4열, 340px 이하 초소형은 3열. 한 화면에 12개(4×3)가 보이도록 해서
 *   예전 2열×5줄(약 1,250px) 대비 높이를 크게 줄였다. 가로 스와이프 없음.
 * - PC(≥640px): 기존 5열 그대로. 11·12번째 상품은 모바일에서만 보이게(sm:hidden) 숨겨
 *   PC 화면은 기존 10개 구성과 똑같이 유지한다.
 * - 상품명·가격 글자 크기는 화면 폭에 비례(clamp)해 기기 폭에 맞춰 능동적으로 변한다.
 *
 * 쿠팡·알리 API 라우트는 앞 10개(기존 구성)를 그대로 두고, 모바일 전용 2개를 배열 맨 뒤에 붙여 돌려준다.
 */
export const GEAR_GRID_CLASS =
  "grid grid-cols-4 gap-1.5 max-[340px]:grid-cols-3 sm:grid-cols-5 sm:gap-3";

/** PC 에서 숨길 11번째 이후 상품(모바일 전용)에 붙이는 클래스. */
export const gearExtraClass = (index: number) => (index >= 10 ? " sm:hidden" : "");

/** 로딩 스켈레톤 개수(11·12번째는 gearExtraClass 로 PC 에서 숨김). */
export const GEAR_SKELETON_COUNT = 12;

export const GEAR_CARD_CLASS =
  "group flex flex-col gap-1 rounded-lg border bg-background p-1 transition-colors sm:gap-2 sm:p-2";
export const GEAR_NAME_CLASS =
  "line-clamp-2 text-[clamp(9px,2.6vw,12px)] leading-tight text-foreground sm:text-xs sm:leading-normal";
export const GEAR_PRICE_CLASS =
  "text-[clamp(10px,2.8vw,13px)] font-semibold leading-tight text-primary sm:text-sm";
export const GEAR_IMAGE_SIZES = "(min-width: 640px) 20vw, 25vw";
