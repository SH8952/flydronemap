/**
 * 도구(계산기) 목록. 새 도구를 추가할 때는 여기에 한 줄 추가하고
 * messages/*.json 의 "Tools" 네임스페이스에 같은 key 로 문구를 넣는다.
 * slug 는 모든 언어에서 같은 영문 주소를 쓴다(가이드 주소와 같은 방식).
 */
export type ToolKey =
  | "ndFilter"
  | "flightTime"
  | "batteryCheck"
  | "goldenHour"
  | "gsd"
  | "densityAltitude"
  | "lineOfSight"
  | "checklist"
  | "euCategory";

export type ToolCategory = "planning" | "performance" | "prep";

/** 도구 허브(/tools)에서 보여 줄 카테고리 순서 */
export const TOOL_CATEGORIES: readonly ToolCategory[] = ["planning", "performance", "prep"];

export type ToolDef = {
  key: ToolKey;
  /** 도구 허브의 카테고리(홈 화면 섹션에는 영향 없음) */
  category: ToolCategory;
  slug: string;
  /** 함께 읽을 가이드 slug (해당 언어에 번역본이 있는 것만 보여 준다) */
  guides: string[];
  /** 개발자 이미지 관리 패널의 기본 Unsplash 검색어(영문) */
  imageQuery: string;
};

export const TOOLS: readonly ToolDef[] = [
  {
    key: "ndFilter",
    category: "planning",
    slug: "nd-filter-calculator",
    guides: ["nd-filter-guide-for-drone-cinematography", "best-time-of-day-to-fly-a-drone"],
    imageQuery: "drone aerial sunset long exposure",
  },
  {
    key: "flightTime",
    category: "performance",
    slug: "flight-time-calculator",
    guides: [
      "how-to-extend-drone-flight-time",
      "temperature-and-drone-battery-performance",
      "drone-wind-resistance-by-model",
    ],
    imageQuery: "drone flying landscape sky",
  },
  {
    key: "batteryCheck",
    category: "prep",
    slug: "battery-airline-check",
    guides: ["packing-a-drone-travel-bag-checklist", "drone-battery-care-and-lifespan-tips"],
    imageQuery: "drone travel backpack battery",
  },
  {
    key: "goldenHour",
    category: "planning",
    slug: "golden-hour-planner",
    guides: ["best-time-of-day-to-fly-a-drone", "what-weather-data-to-check-before-flying-a-drone"],
    imageQuery: "golden hour aerial landscape",
  },
  {
    key: "gsd",
    category: "planning",
    slug: "gsd-calculator",
    guides: ["nd-filter-guide-for-drone-cinematography"],
    imageQuery: "drone mapping aerial survey",
  },
  {
    key: "densityAltitude",
    category: "performance",
    slug: "density-altitude-calculator",
    guides: [
      "temperature-and-drone-battery-performance",
      "extreme-heat-drone-battery-electronics-precautions",
      "how-to-extend-drone-flight-time",
    ],
    imageQuery: "drone mountain high altitude",
  },
  {
    key: "lineOfSight",
    category: "performance",
    slug: "line-of-sight-calculator",
    guides: ["vlos-bvlos-explained", "visibility-and-safe-drone-flight-standards"],
    imageQuery: "drone horizon landscape distance",
  },
  {
    key: "checklist",
    category: "prep",
    slug: "preflight-checklist",
    guides: [
      "beginner-drone-preflight-checklist",
      "wind-gust-checklist-before-drone-flight",
      "what-weather-data-to-check-before-flying-a-drone",
    ],
    imageQuery: "drone pilot checklist preparation",
  },
  {
    key: "euCategory",
    category: "prep",
    slug: "eu-drone-category-check",
    guides: ["eu-easa-drone-regulations-basics", "remote-id-requirements-explained"],
    imageQuery: "drone europe city aerial",
  },
];

export function getTool(key: ToolKey): ToolDef {
  const tool = TOOLS.find((t) => t.key === key);
  if (!tool) throw new Error(`Unknown tool: ${key}`);
  return tool;
}

/**
 * 도구 페이지의 실제 마지막 변경일(사이트맵 lastmod용). git 이력(도구 화면 컴포넌트·라우트 파일의 마지막 커밋일)에서
 * 확인한 값이다. 도구 화면·계산 로직·본문을 의미 있게 바꿀 때만 이 날짜를 올릴 것(빌드할 때마다 "오늘"로
 * 바꾸면 구글이 lastmod를 믿지 않게 된다). 없는 slug는 사이트맵에서 lastmod를 생략한다.
 */
export const TOOL_UPDATED_AT: Record<string, string> = {
  "nd-filter-calculator": "2026-11-13",
  "flight-time-calculator": "2026-11-13",
  "battery-airline-check": "2026-12-08",
  "golden-hour-planner": "2026-11-13",
  "gsd-calculator": "2026-11-13",
  "density-altitude-calculator": "2026-11-13",
  "line-of-sight-calculator": "2026-11-13",
  "preflight-checklist": "2026-11-13",
  "eu-drone-category-check": "2026-11-13",
};
