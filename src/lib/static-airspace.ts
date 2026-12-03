/**
 * 싱가포르·대만 공역(드론 금지·제한 구역) — 정적 데이터 방식 (2026-12-03 추가).
 *
 * 스위스·프랑스(src/lib/wms-airspace-countries.ts)와 달리 이 두 나라는 정부가 실시간
 * 지도 서비스(WMS 등)를 공개하지 않고 '파일'만 공개한다. 그래서 파일을 단순화한
 * 사본을 `public/airspace/<id>-zones.json`에 두고, 브라우저가 그 파일을 한 번 받아
 * 점-다각형 판정(지점 조회)과 지도 표시를 직접 한다 — 서버 함수 호출이 없다.
 *
 * ⚠️ 이 데이터는 '일부만' 담고 있다. 구역 밖이라고 해서 제한이 없다는 뜻이 아니므로
 * 화면에는 절대 "제한 없음"을 표시하지 않고 "일부 데이터만 반영" 안내를 보여준다.
 *
 * [싱가포르 SG] data.gov.sg 공개데이터(Singapore Open Data Licence v1.0, 출처 고지·
 *   라이선스 링크 필수, 공식 서비스로 오인시키지 말 것). 2026-12-03 내려받아 사용.
 *   - np: NParks 자연보호구역·공원 드론 금지구역 (데이터 기준 2025-10)
 *   - pa: 항공법 제7조 보호구역 (MHA, 데이터 기준 2024-04)
 *   공항 5km 구역·허가 구역·임시 제한 구역은 공개 파일이 없어 포함되지 않는다
 *   (CAAS가 안내하는 OneMap 드론 조회에만 있음).
 * [대만 TW] 交通部民用航空局(CAA)의 禁限航區 KML(2024-04-10판, 출처 표기하면 자유 이용).
 *   - ai: 공항 주변 안쪽 구역(禁止施放範圍), ao: 바깥 구역(KML에 '200呎以上禁止施放範圍'로
 *     표기된 구역 — 공항별 이름이 붙은 5곳 기준으로 같은 구조로 판단), rc: RCR 번호가 붙은
 *     금지·제한 구역. 현·시 정부 지정 구역과 2024-04 이후 변경은 포함되지 않는다.
 *   구역별 정확한 거리·고도 규칙은 CAA 공고(PDF)에 있어 이 파일 기준으로 단정하지 않는다.
 *
 * [필리핀 PH·인도 IN — 근사 데이터(approximate: true), 2026-12-03 추가]
 *   두 나라는 공개된 공식 구역도 파일이 없어 '공항 좌표 + 공식 규칙 거리'로 계산한 근사 구역이다
 *   (공항 좌표: OurAirports 퍼블릭 도메인 스냅샷 2026-12-03, 중·대형 공항과 정기편이 있는 소형 공항).
 *   - ph: 공항 기준점 반경 10km (CAAP 공지 '드론 공항 반경 10km 이내'). 적용 공항·거리 기준점은 공지에 없다.
 *   - in: 2021 인도 공역 지도 발표문의 황색 구역(공항 외곽 5~8km·8~12km)을 활주로에서 잰 거리로 근사.
 *     5km 이내는 발표문에 반경이 없어 '적색 구역 추정'(inRed5)으로 구분. 국경·군 시설 등은 미반영.
 *   화면에는 항상 '공식 구역도가 아닌 근사 표시'임을 함께 보여준다(staticAirspaceApproxNotice).
 */
import { getCountryCode } from "@/lib/country-info";

export type StaticAirspaceCountryId = "sg" | "tw" | "ph" | "in";

export type StaticAirspaceCategoryDef = {
  /** messages Home.staticAirspaceCategories.<id> 번역 키이자 데이터 파일의 `c` 값. */
  id: string;
  color: string;
};

export type StaticAirspaceCountryDef = {
  id: StaticAirspaceCountryId;
  /** country-coder(src/lib/country-info.ts)가 돌려주는 ISO 3166-1 alpha-2 코드. */
  countryCodes: string[];
  /** 단순화한 구역 데이터 파일 주소. */
  dataUrl: string;
  /** 같은 이름의 구역이 여러 분류에 걸리면 앞쪽(우선순위 높은) 분류만 보여준다. */
  categories: StaticAirspaceCategoryDef[];
  /** 지도 우하단 출처 표기(HTML, Leaflet attribution 형식). */
  mapAttribution: string;
  /** '공식 드론 지도 열기' 버튼 링크(공식 지도가 없는 나라는 생략). */
  officialMapUrl?: string;
  /** true면 공식 구역도가 아니라 공항 좌표+공식 규칙 거리로 계산한 근사 데이터. */
  approximate?: boolean;
  /** 규정 페이지(REGULATION_COUNTRIES)에 없는 나라의 '국가 선택 → 수도 이동'용 좌표. */
  capital?: { latitude: number; longitude: number };
};

const DATA_VERSION = "20261203";

export const STATIC_AIRSPACE_COUNTRIES: StaticAirspaceCountryDef[] = [
  {
    id: "sg",
    countryCodes: ["SG"],
    dataUrl: `/airspace/sg-zones.json?v=${DATA_VERSION}`,
    categories: [
      { id: "pa", color: "#dc2626" },
      { id: "np", color: "#f97316" },
    ],
    mapAttribution:
      'Contains information from data.gov.sg (<a href="https://data.gov.sg/open-data-licence" target="_blank" rel="noopener noreferrer">Singapore Open Data Licence v1.0</a>)',
    officialMapUrl: "https://www.onemap.gov.sg/droneQuery",
  },
  {
    id: "tw",
    countryCodes: ["TW"],
    dataUrl: `/airspace/tw-zones.json?v=${DATA_VERSION}`,
    categories: [
      { id: "ai", color: "#dc2626" },
      { id: "rc", color: "#a855f7" },
      { id: "ao", color: "#f59e0b" },
    ],
    mapAttribution:
      '&copy; <a href="https://www.caa.gov.tw/" target="_blank" rel="noopener noreferrer">交通部民用航空局 (CAA)</a>',
    officialMapUrl: "https://drone.caa.gov.tw/en-US",
  },
  {
    id: "ph",
    countryCodes: ["PH"],
    dataUrl: `/airspace/ph-zones.json?v=${DATA_VERSION}`,
    approximate: true,
    categories: [{ id: "phAirport10", color: "#dc2626" }],
    mapAttribution:
      'Approximate zones computed from airport locations (<a href="https://ourairports.com/" target="_blank" rel="noopener noreferrer">OurAirports</a>, public domain) and published rules &mdash; not an official map',
  },
  {
    id: "in",
    countryCodes: ["IN"],
    dataUrl: `/airspace/in-zones.json?v=${DATA_VERSION}`,
    approximate: true,
    capital: { latitude: 28.6139, longitude: 77.209 },
    categories: [
      { id: "inRed5", color: "#dc2626" },
      { id: "inYellow58", color: "#f59e0b" },
      { id: "inYellow812", color: "#eab308" },
    ],
    mapAttribution:
      'Approximate zones computed from airport locations (<a href="https://ourairports.com/" target="_blank" rel="noopener noreferrer">OurAirports</a>, public domain) and published rules &mdash; not an official map',
    officialMapUrl: "https://digitalsky.dgca.gov.in/airspace-map/#/app",
  },
];

const BY_COUNTRY_CODE = new Map<string, StaticAirspaceCountryDef>(
  STATIC_AIRSPACE_COUNTRIES.flatMap((c) =>
    c.countryCodes.map((code) => [code, c] as const),
  ),
);

/** 좌표가 이 카탈로그의 나라에 속하면 그 나라 정의를, 아니면 undefined. */
export function getStaticAirspaceCountry(
  latitude: number,
  longitude: number,
): StaticAirspaceCountryDef | undefined {
  const code = getCountryCode(latitude, longitude);
  return code ? BY_COUNTRY_CODE.get(code) : undefined;
}

/** 데이터 파일의 구역 하나: c=분류, n=이름, g=다각형 목록(각 다각형은 [위도,경도] 링 목록). */
export type StaticZone = {
  c: string;
  n: string;
  g: [number, number][][][];
};

export type StaticAirspaceMatch = {
  categoryId: string;
  color: string;
  name: string;
};

export type StaticAirspaceZones =
  | { restricted: true; matches: StaticAirspaceMatch[] }
  | { restricted: false }
  | null;

const zoneCache = new Map<string, Promise<StaticZone[] | null>>();

/** 구역 데이터 파일을 한 번만 받아 메모리에 보관한다. 실패하면 null(다음 호출에서 재시도). */
export function loadStaticZones(
  country: StaticAirspaceCountryDef,
): Promise<StaticZone[] | null> {
  const cached = zoneCache.get(country.id);
  if (cached) return cached;
  const p = fetch(country.dataUrl)
    .then(async (res) => {
      if (!res.ok) return null;
      const json = (await res.json()) as { zones?: StaticZone[] };
      return Array.isArray(json.zones) ? json.zones : null;
    })
    .catch(() => null)
    .then((zones) => {
      if (!zones) zoneCache.delete(country.id);
      return zones;
    });
  zoneCache.set(country.id, p);
  return p;
}

function inRing(lat: number, lon: number, ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
}

function inZone(lat: number, lon: number, zone: StaticZone): boolean {
  return zone.g.some(
    (polygon) =>
      inRing(lat, lon, polygon[0]) &&
      !polygon.slice(1).some((hole) => inRing(lat, lon, hole)),
  );
}

/** 지점이 들어가는 구역을 분류 우선순위대로 돌려준다(같은 이름은 우선순위 높은 분류 하나만). */
export function lookupStaticZones(
  country: StaticAirspaceCountryDef,
  zones: StaticZone[],
  latitude: number,
  longitude: number,
): StaticAirspaceZones {
  const order = new Map(country.categories.map((c, i) => [c.id, i] as const));
  const hits = zones
    .filter((z) => order.has(z.c) && inZone(latitude, longitude, z))
    .sort((a, b) => (order.get(a.c) ?? 0) - (order.get(b.c) ?? 0));
  const seen = new Set<string>();
  const matches: StaticAirspaceMatch[] = [];
  for (const z of hits) {
    if (seen.has(z.n)) continue;
    seen.add(z.n);
    matches.push({
      categoryId: z.c,
      color: country.categories.find((c) => c.id === z.c)?.color ?? "#ef4444",
      name: z.n,
    });
  }
  return matches.length > 0
    ? { restricted: true, matches }
    : { restricted: false };
}

/** 지도에 그릴 분류별 다각형 묶음. */
export type StaticZoneLayer = {
  id: string;
  color: string;
  positions: [number, number][][][];
};

export function buildStaticZoneLayers(
  country: StaticAirspaceCountryDef,
  zones: StaticZone[],
): StaticZoneLayer[] {
  // 위험도가 높은 분류를 위에 그리도록 우선순위 역순(낮은 것부터)으로 쌓는다.
  return [...country.categories].reverse().map((cat) => ({
    id: cat.id,
    color: cat.color,
    positions: zones.filter((z) => z.c === cat.id).flatMap((z) => z.g),
  }));
}
