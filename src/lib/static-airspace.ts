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
 *
 * [일본 JP — 인구집중지구(DID), 2026-12-03 추가]
 *   총무성 통계국 e-Stat 「令和2年国勢調査 人口集中地区境界データ」(JGD2011 경위도 Shapefile)를
 *   약 20m로 단순화해 도도부현별 47개 파일(`public/airspace/jp-did/<코드>.json`)로 나눈 사본.
 *   (법적으로는 DID에서의 무인기 비행에 허가가 필요하지만, 경계는 국토지리원 지도와 어긋날 수 있고
 *   법적 판단용이 아니므로 화면에는 '참고용'으로만 보여준다.) 공항 주변 공역은 포함되지 않는다.
 *   출처는 e-Stat이며 '가공해서 작성'했음과 정부 보증이 아님을 화면에 함께 표기한다.
 *   파일이 커서(전국 약 5MB) 선택 위치 주변 도도부현 파일만 받는다 — `shards` 참고.
 *
 * [일본 JP — 공항 주변 근사 구역(approximate: true), 2026-12-03 추가]
 *   일본은 공항 주변 공역(제한표면)을 내려받을 수 있는 공식 지오데이터가 없다(국토교통성은 PDF·화면 지도만 제공).
 *   그래서 OurAirports(퍼블릭 도메인)의 공항 기준점·활주로 끝점과 航空法施行規則의 수치로 계산했다
 *   (`public/airspace/jp-airport-zones.json`, 공항 85곳 — 정기편 공항만; `extraDataUrls` 로 일본이면 항상 함께 받는다).
 *   - 착륙대 등급: 활주로 길이로 결정(제75조 제2항), 수평표면 반경은 등급별(제3조, 높이 45m).
 *   - 진입표면: 활주로 끝+60m 지점에서 3,000m 앞까지, 3,000m 지점 폭 좌우 600m(경사 1/50). 시작 폭은 코드 번호별 착륙대
 *     규격(제79조)에서 A~D=280m, 나머지=150m 로 가정(계기착륙·정밀진입 여부는 공개 데이터가 없어 알 수 없음).
 *   - 연장진입·원추표면(도쿄·나리타·주부·간사이·정령공항 16곳, 국토교통성 가이드라인 기준): 무인기 허가 상한 150m 에
 *     닿는 곳까지만 그린다(연장진입 7,500m, 원추 수평표면 반경+5,250m, 최대 16,500m).
 *   - 허가가 필요한 것은 표면의 '상공'(施行規則 제236조의71)이고 허가 가능한 높이는 장소마다 달라 화면에 문의 안내를 함께 쓴다.
 *   - 8개 주요 공항의 소형무인기등비행금지법 구역(약 1km)과 자위대·미군 기지·헬리포트는 포함하지 않는다.
 *
 * [노르웨이 NO·룩셈부르크 LU·핀란드 FI — 공식 ED-269 구역 파일, 2026-12-07 추가]
 *   세 나라 항공당국이 공개한 UAS 지리적 구역 파일(ED-269 JSON)을 `scripts/build-ed269-zones.py` 로 변환한 사본이다
 *   (`public/airspace/{no,lu,fi}-zones.json`, 좌표 단순화 약 20m·소수 4자리). 변환 시 NO_RESTRICTION(비행 허용) 구역과
 *   유효 기간이 지난 구역은 제외했고, 구역 분류는 ED-269 의 restriction(+reason)로 정했다(ED269_CATEGORIES).
 *   - 노르웨이: 항공청(Luftfartstilsynet) dronesoner.no 의 NOR_ED269 파일(2026-12-06판). 라이선스 NLOD 2.0 — 상업 이용·재배포 허용,
 *     출처는 "Kilde: Luftfartstilsynet / dronesoner.no" 로 표기한다. 자연보호구역은 연중 일부 기간만 금지(구역 문구에 기간 명시).
 *   - 룩셈부르크: 민간항공국(DAC) 파일(drones.geoportail.lu/zones, CC0 퍼블릭 도메인). 임시 구역은 수시로 바뀌므로 공식 지도 확인 안내.
 *   - 핀란드: Traficom 파일(2026-12-7판). 이용 조건이 공개 페이지에 명시되어 있지 않아 출처만 밝히고 참고용으로 표시한다.
 *   고도 범위(대부분 지상 0~120/150/300m)는 구역마다 달라 화면에 담지 않고 공식 지도에서 확인하도록 안내한다.
 */
import { getCountryCode } from "@/lib/country-info";

export type StaticAirspaceCountryId = "sg" | "tw" | "ph" | "in" | "jp" | "no" | "lu" | "fi";

export type StaticAirspaceCategoryDef = {
  /** messages Home.staticAirspaceCategories.<id> 번역 키이자 데이터 파일의 `c` 값. */
  id: string;
  color: string;
};

export type StaticAirspaceCountryDef = {
  id: StaticAirspaceCountryId;
  /** country-coder(src/lib/country-info.ts)가 돌려주는 ISO 3166-1 alpha-2 코드. */
  countryCodes: string[];
  /** 단순화한 구역 데이터 파일 주소. `shards`가 있으면 `{shard}` 자리에 조각 코드가 들어간다. */
  dataUrl: string;
  /**
   * 파일이 커서 조각(도도부현 등)으로 나눈 나라. bboxes는 조각 코드 → [최소경도, 최소위도, 최대경도, 최대위도],
   * margin(도)만큼 넓힌 상자가 선택 위치를 포함하는 조각만 내려받는다.
   */
  shards?: { margin: number; bboxes: Record<string, [number, number, number, number]> };
  /** 조각 파일과 별도로, 이 나라이면 항상 함께 받는 전국 단위 파일(일본 공항 주변 근사 구역). */
  extraDataUrls?: string[];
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
const ED269_DATA_VERSION = "20261207";

/**
 * ED-269 구역의 분류(restriction+reason). id 는 변환 스크립트(scripts/build-ed269-zones.py)의 category()와 같아야 하며
 * messages Home.staticAirspaceCategories.<id> 번역 키이기도 하다. 우선순위는 위험도 순(금지 > 허가 필요 > 조건부).
 */
const ED269_CATEGORY_DEFS: Record<string, string> = {
  zProhibited: "#dc2626",
  zAuthAir: "#f97316",
  zAuthSens: "#a855f7",
  zAuthOther: "#6366f1",
  zAuthNature: "#16a34a",
  zCondAir: "#f59e0b",
  zCondSens: "#eab308",
  zCondOther: "#64748b",
  zCondNature: "#86efac",
};

function ed269Categories(ids: string[]): StaticAirspaceCategoryDef[] {
  return ids.map((id) => ({ id, color: ED269_CATEGORY_DEFS[id] }));
}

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
  {
    id: "jp",
    countryCodes: ["JP"],
    dataUrl: `/airspace/jp-did/{shard}.json?v=${DATA_VERSION}`,
    approximate: true,
    extraDataUrls: [`/airspace/jp-airport-zones.json?v=${DATA_VERSION}`],
    categories: [
      { id: "jpAirApproach", color: "#dc2626" },
      { id: "jpAirHorizontal", color: "#f97316" },
      { id: "jpAirConical", color: "#f59e0b" },
      { id: "jpAirExtApproach", color: "#eab308" },
      { id: "jpDid", color: "#6366f1" },
    ],
    mapAttribution:
      '「<a href="https://www.e-stat.go.jp/" target="_blank" rel="noopener noreferrer">政府統計の総合窓口(e-Stat)</a>」(総務省統計局)の令和2年国勢調査 人口集中地区境界データを加工して作成. Airport-vicinity zones: approximate, computed from <a href="https://ourairports.com/" target="_blank" rel="noopener noreferrer">OurAirports</a> (public domain) and 航空法施行規則',
    officialMapUrl:
      "https://maps.gsi.go.jp/#8/35.556250/139.731674/&base=std&ls=std%7Cdid2020%7Ckokuarea&blend=0&disp=111&lcd=kokuarea",
    shards: {
      margin: 0.1,
      bboxes: {
        "01": [140.257, 41.748, 145.609, 45.443], "02": [140.434, 40.472, 141.57, 41.308],
        "03": [141.081, 38.912, 141.963, 40.2], "04": [140.609, 37.963, 141.578, 38.901],
        "05": [139.983, 39.142, 140.584, 40.296], "06": [139.795, 37.887, 140.414, 38.942],
        "07": [139.855, 36.884, 140.998, 37.839], "08": [139.695, 35.781, 140.787, 36.723],
        "09": [139.38, 36.22, 140.068, 36.987], "10": [138.87, 36.222, 139.569, 36.659],
        "11": [139.063, 35.754, 139.893, 36.254], "12": [139.825, 34.976, 140.87, 35.989],
        "13": [139.208, 35.501, 139.921, 35.818], "14": [139.076, 35.138, 139.797, 35.643],
        "15": [137.839, 37.013, 139.496, 38.237], "16": [136.855, 36.63, 137.417, 36.873],
        "17": [136.3, 36.274, 136.991, 37.407], "18": [135.73, 35.488, 136.514, 36.231],
        "19": [138.503, 35.472, 139.125, 35.701], "20": [137.793, 35.489, 138.495, 36.759],
        "21": [136.513, 35.303, 137.513, 36.243], "22": [137.48, 34.659, 139.132, 35.323],
        "23": [136.701, 34.659, 137.519, 35.392], "24": [136.082, 34.06, 136.75, 35.107],
        "25": [135.847, 34.932, 136.298, 35.403], "26": [135.105, 34.709, 135.876, 35.544],
        "27": [135.198, 34.333, 135.726, 34.907], "28": [134.365, 34.331, 135.46, 35.558],
        "29": [135.674, 34.342, 135.866, 34.742], "30": [135.095, 33.708, 136.011, 34.279],
        "31": [133.198, 35.418, 134.27, 35.552], "32": [131.826, 34.669, 133.268, 35.498],
        "33": [133.44, 34.438, 134.06, 35.091], "34": [132.204, 34.196, 133.456, 34.814],
        "35": [130.873, 33.911, 132.258, 34.425], "36": [134.342, 33.915, 134.672, 34.194],
        "37": [133.632, 34.113, 134.192, 34.363], "38": [132.414, 33.197, 133.593, 34.091],
        "39": [132.909, 32.978, 133.703, 33.612], "40": [130.158, 33.0, 131.02, 33.97],
        "41": [129.869, 33.092, 130.538, 33.489], "42": [128.825, 32.679, 130.382, 33.221],
        "43": [130.176, 32.194, 130.883, 33.028], "44": [130.912, 32.945, 131.927, 33.614],
        "45": [130.959, 31.577, 131.697, 32.617], "46": [129.486, 28.353, 130.885, 31.839],
        "47": [124.137, 24.331, 127.999, 26.608],
      },
    },
  },
  {
    id: "no",
    countryCodes: ["NO"],
    dataUrl: `/airspace/no-zones.json?v=${ED269_DATA_VERSION}`,
    capital: { latitude: 59.9139, longitude: 10.7522 },
    categories: ed269Categories(["zAuthAir", "zAuthSens", "zAuthNature", "zCondAir", "zCondOther"]),
    mapAttribution:
      'Kilde: <a href="https://dronesoner.no/" target="_blank" rel="noopener noreferrer">Luftfartstilsynet / dronesoner.no</a> (<a href="https://data.norge.no/nlod/no/2.0" target="_blank" rel="noopener noreferrer">NLOD 2.0</a>)',
    officialMapUrl: "https://dronesoner.no/",
  },
  {
    id: "lu",
    countryCodes: ["LU"],
    dataUrl: `/airspace/lu-zones.json?v=${ED269_DATA_VERSION}`,
    capital: { latitude: 49.6116, longitude: 6.1319 },
    categories: ed269Categories(["zAuthAir", "zAuthSens", "zCondAir"]),
    mapAttribution:
      'Source: Direction de l&#039;Aviation Civile Luxembourg (<a href="https://data.public.lu/en/datasets/6241d06243c4a33e2d86b5c3/" target="_blank" rel="noopener noreferrer">data.public.lu</a>, CC0)',
    officialMapUrl: "https://g-o.lu/uas",
  },
  {
    id: "fi",
    countryCodes: ["FI"],
    dataUrl: `/airspace/fi-zones.json?v=${ED269_DATA_VERSION}`,
    capital: { latitude: 60.1699, longitude: 24.9384 },
    categories: ed269Categories(["zProhibited", "zAuthAir", "zAuthSens"]),
    mapAttribution:
      'Source: <a href="https://www.traficom.fi/en/unmanned-aviation/how-apply-uas-geographical-zones" target="_blank" rel="noopener noreferrer">Traficom</a> (UAS geographical zones)',
    officialMapUrl: "https://droneinfo.fi/en",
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

function fetchZoneFile(cacheKey: string, url: string): Promise<StaticZone[] | null> {
  const cached = zoneCache.get(cacheKey);
  if (cached) return cached;
  const p = fetch(url)
    .then(async (res) => {
      if (!res.ok) return null;
      const json = (await res.json()) as { zones?: StaticZone[] };
      return Array.isArray(json.zones) ? json.zones : null;
    })
    .catch(() => null)
    .then((zones) => {
      if (!zones) zoneCache.delete(cacheKey);
      return zones;
    });
  zoneCache.set(cacheKey, p);
  return p;
}

/** 조각 파일 나라에서 지도 화면 범위를 보고 구역을 불러오는 최소 줌 — 이보다 멀리서는 구역을 숨긴다. */
export const STATIC_SHARD_MIN_ZOOM = 9;

/** 선택 위치(±margin)에 걸리는 조각 코드 목록. */
function shardCodesFor(
  country: StaticAirspaceCountryDef,
  latitude: number,
  longitude: number,
): string[] {
  const shards = country.shards;
  if (!shards) return [];
  const m = shards.margin;
  return Object.entries(shards.bboxes)
    .filter(
      ([, [minX, minY, maxX, maxY]]) =>
        longitude >= minX - m &&
        longitude <= maxX + m &&
        latitude >= minY - m &&
        latitude <= maxY + m,
    )
    .map(([code]) => code);
}

async function loadShardCodes(
  country: StaticAirspaceCountryDef,
  codes: string[],
): Promise<StaticZone[] | null> {
  const parts = await Promise.all([
    ...codes.map((code) =>
      fetchZoneFile(
        `${country.id}:${code}`,
        country.dataUrl.replace("{shard}", code),
      ),
    ),
    // 조각과 상관없이 항상 받는 전국 단위 파일(있을 때만).
    ...(country.extraDataUrls ?? []).map((url, i) =>
      fetchZoneFile(`${country.id}:extra${i}`, url),
    ),
  ]);
  if (parts.some((z) => z === null)) return null;
  return parts.flatMap((z) => z ?? []);
}

/**
 * 구역 데이터 파일을 한 번만 받아 메모리에 보관한다. 실패하면 null(다음 호출에서 재시도).
 * 조각 파일 나라(일본)는 선택 위치 주변 조각만 받아 합친다 — 해당 조각이 없으면 빈 목록
 * (이때도 화면은 '제한 없음'이 아니라 '일부 데이터만 반영' 안내를 보여준다).
 */
export async function loadStaticZones(
  country: StaticAirspaceCountryDef,
  latitude: number,
  longitude: number,
): Promise<StaticZone[] | null> {
  if (!country.shards) return fetchZoneFile(country.id, country.dataUrl);
  return loadShardCodes(country, shardCodesFor(country, latitude, longitude));
}

/**
 * 지도 화면 범위(도 단위, 사방으로 padRatio 만큼 여유)와 겹치는 조각만 받아 합친다 — 조각 파일 나라 전용.
 * 조각이 없는 나라는 전체 파일을 그대로 돌려준다. 이미 받은 조각은 캐시를 쓴다.
 */
export async function loadStaticZonesInBounds(
  country: StaticAirspaceCountryDef,
  view: { south: number; west: number; north: number; east: number },
  padRatio = 0.25,
): Promise<StaticZone[] | null> {
  const shards = country.shards;
  if (!shards) return fetchZoneFile(country.id, country.dataUrl);
  const padY = (view.north - view.south) * padRatio;
  const padX = (view.east - view.west) * padRatio;
  const s = view.south - padY;
  const n = view.north + padY;
  const w = view.west - padX;
  const e = view.east + padX;
  const codes = Object.entries(shards.bboxes)
    .filter(
      ([, [minX, minY, maxX, maxY]]) =>
        maxX >= w && minX <= e && maxY >= s && minY <= n,
    )
    .map(([code]) => code);
  return loadShardCodes(country, codes);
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
