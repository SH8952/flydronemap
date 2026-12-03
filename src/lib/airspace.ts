/** A polygon boundary as an array of rings, each ring an array of [lat, lon]
 * points (first ring is the outer boundary, any further rings are holes) —
 * ready to pass to a Leaflet <Polygon positions={...}> for a single polygon,
 * or grouped one level deeper for a multi-polygon. */
import { getCountryCode } from "./country-info";
import { getWmsAirspaceCountry } from "./wms-airspace-countries";

export type LatLngRing = [number, number][];

/** One matched Korea airspace zone from /api/airspace-lookup — see that
 * route for how layerId/labels are derived. `labels` holds whatever
 * human-readable attribute values VWorld returned for this zone (zone code,
 * altitude range, etc. — the exact fields differ per layer), already
 * deduplicated; it may be empty when a layer doesn't expose usable labels,
 * in which case callers should fall back to the layer's catalog name
 * (src/lib/airspace-layers.ts) alone. */
export type KoreaAirspaceMatch = {
  layerId: string;
  labels: string[];
  boundary?: LatLngRing[][];
};

export type AirspaceCeiling =
  | {
      source: "faa";
      /** Maximum altitude, in feet AGL, the FAA UAS Facility Map allows for
       * Part 107 operations without additional authorization at this location. */
      ceilingFeet: number;
      nearestFacility?: string;
      /** Boundary of the grid cell this ceiling applies to, as polygon rings. */
      boundary?: LatLngRing[];
    }
  | {
      source: "kr";
      restricted: true;
      /** All matched zones at this point, across every layer in the
       * catalog — sorted by severity (prohibited > restricted > controlZone
       * first). Usually one entry, but a point can fall inside more than one
       * zone (e.g. concentric zones around the same facility). */
      matches: KoreaAirspaceMatch[];
    }
  | {
      source: "kr";
      restricted: false;
    }
  | null;

const FAA_UASFM_QUERY_URL =
  "https://services6.arcgis.com/ssFJjBXIUyZDrSYZ/arcgis/rest/services/FAA_UAS_FacilityMap_Data/FeatureServer/0/query";

/** Rough bounding box for South Korea (including Jeju and Ulleungdo). */
export function isInSouthKorea(latitude: number, longitude: number): boolean {
  return (
    latitude >= 33.0 &&
    latitude <= 38.7 &&
    longitude >= 124.5 &&
    longitude <= 131.0
  );
}

/**
 * 스페인(본토 + 발레아레스 제도 + 카나리아 제도 + 세우타/멜리야 등) 여부 판정.
 * 남한처럼 단순 bounding box를 쓰면 포르투갈/프랑스/안도라/모로코/알제리 등
 * 인접국과 경계가 겹쳐 오판정될 위험이 커서(특히 카나리아 제도는 본토와 멀리
 * 떨어져 있어 bbox 하나로는 아예 표현이 안 됨), 이미 이 프로젝트에 있는
 * 국경 폴리곤 기반 country-coder 라이브러리(getCountryCode,
 * src/lib/country-info.ts — "국가별 드론 규정" 섹션에서 이미 실사용 중)를
 * 그대로 재사용한다.
 */
export function isInSpain(latitude: number, longitude: number): boolean {
  return getCountryCode(latitude, longitude) === "ES";
}

/**
 * 독일 여부 판정. 스페인과 동일한 이유로(인접국이 많아 단순 bbox는 위험,
 * 프랑스/네덜란드/벨기에/룩셈부르크/스위스/오스트리아/체코/폴란드/덴마크와
 * 국경을 맞대고 있음) 국경 폴리곤 기반 country-coder를 그대로 재사용한다.
 */
export function isInGermany(latitude: number, longitude: number): boolean {
  return getCountryCode(latitude, longitude) === "DE";
}

/** FAA 공역 데이터(UAS Facility Map·Class B/C/D/E 등)가 다루는 미국 및 영토. */
const FAA_COVERAGE_COUNTRY_CODES = new Set([
  "US", "PR", "VI", "GU", "AS", "MP", "UM",
]);

/**
 * 이 좌표에 미국 FAA 공역 조회를 적용해도 되는지 판정한다(2026-12-03 추가).
 * 이전에는 한국·스페인·독일·스위스·프랑스가 아닌 모든 좌표에 FAA 조회를 실행해,
 * 미국 데이터에 구역이 없는 나라(태국·일본·영국 등)에서도 "해당하는 공역
 * 제한이 확인되지 않았습니다"가 표시됐다 — 데이터가 없는 것을 '제한 없음'으로
 * 읽히게 하는 오해 소지가 있었다. 국가를 판별할 수 없는 좌표(공해상·경계 근처)는
 * 기존 동작을 그대로 유지하기 위해 true 로 둔다.
 */
export function isInFaaCoverage(latitude: number, longitude: number): boolean {
  const code = getCountryCode(latitude, longitude);
  return code === undefined || FAA_COVERAGE_COUNTRY_CODES.has(code);
}

/**
 * Queries the FAA's public UAS Facility Map polygon layer for the grid cell
 * containing the given point, returning its ceiling altitude if one exists.
 * Returns null outside the US (or wherever this layer has no coverage) —
 * callers should treat that as "no data," not "0 ft allowed."
 *
 * IMPORTANT: this is informational only. The FAA UAS Facility Map indicates
 * where Part 107 operations *may* be authorized without further review — it
 * is not itself a flight authorization. Always confirm via LAANC or
 * FAADroneZone before flying.
 */
async function fetchFaaAirspaceCeiling(
  latitude: number,
  longitude: number,
): Promise<AirspaceCeiling> {
  const url = new URL(FAA_UASFM_QUERY_URL);
  url.searchParams.set("geometry", `${longitude},${latitude}`);
  url.searchParams.set("geometryType", "esriGeometryPoint");
  url.searchParams.set("inSR", "4326");
  url.searchParams.set("spatialRel", "esriSpatialRelIntersects");
  url.searchParams.set("outFields", "CEILING,APT1_NAME");
  url.searchParams.set("returnGeometry", "true");
  url.searchParams.set("outSR", "4326");
  url.searchParams.set("f", "json");

  try {
    const res = await fetch(url.toString(), { next: { revalidate: 3600 } });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      features?: Array<{
        attributes: Record<string, unknown>;
        geometry?: { rings?: number[][][] };
      }>;
    };

    const first = data.features?.[0];
    if (!first) return null;

    const ceiling = Number(first.attributes.CEILING);
    if (Number.isNaN(ceiling)) return null;

    // Esri rings are [x, y] (lon, lat) — Leaflet wants [lat, lon].
    const boundary: LatLngRing[] | undefined = first.geometry?.rings?.map(
      (ring) => ring.map(([x, y]) => [y, x] as [number, number]),
    );

    return {
      source: "faa",
      ceilingFeet: ceiling,
      nearestFacility:
        typeof first.attributes.APT1_NAME === "string"
          ? first.attributes.APT1_NAME
          : undefined,
      boundary,
    };
  } catch {
    return null;
  }
}

/**
 * 2026-09까지 이 자리에는 fetchKoreaAirspaceCeiling()이 있었다 — 브이월드
 * 2D데이터 JSON API(api.vworld.kr/req/data)를 서버에서 직접 호출하는
 * 방식이었으나, 브이월드가 Vercel 서버 IP 대역을 차단하고 있어 production에서
 * 한 번도 성공한 적이 없다. 지점별 공역 조회는 이제 /api/airspace-lookup이
 * 대신한다 — 같은 서버지만 다른 엔드포인트(req/wms의 GetFeatureInfo)를 써서
 * 그 차단을 우회한다(2026-09-03 실제 프로덕션에서 검증 완료. 지도 오버레이
 * WMS 타일과 원리가 비슷하지만 그쪽은 브라우저가 직접 요청하는 것과 달리
 * 이건 서버가 대신 요청해준다). 예전 구현은 git 히스토리에 남아있다.
 */

/**
 * Dispatches to the appropriate national airspace data source based on the
 * point's location. Currently covers the United States (FAA UAS Facility
 * Map), South Korea (국토교통부 비행금지구역), and Spain (ENAIRE ZGUAS — see
 * isInSpain above, handled by /api/es-airspace-lookup instead of this
 * function). Returns null for any other location — callers should treat
 * that as "no data available here," not "no restrictions."
 */
export async function fetchAirspaceCeiling(
  latitude: number,
  longitude: number,
): Promise<AirspaceCeiling> {
  if (isInSouthKorea(latitude, longitude)) {
    // 한국 지점의 지점별 공역 조회는 /api/airspace-lookup이 별도로 수행한다
    // (src/components/drone-dashboard.tsx 참고) — 여기서는 항상 null.
    return null;
  }
  if (isInSpain(latitude, longitude)) {
    // 스페인 지점도 마찬가지로 /api/es-airspace-lookup(ENAIRE ZGUAS)이 별도로
    // 수행한다 — 여기서 FAA 조회를 계속 시도하면 지리적으로 무관한 미국
    // 데이터에 대해 매번 불필요한 외부 호출만 발생시킨다.
    return null;
  }
  if (isInGermany(latitude, longitude)) {
    // 독일 지점도 마찬가지로 /api/de-airspace-lookup(DIPUL)이 별도로 수행한다.
    return null;
  }
  if (getWmsAirspaceCountry(latitude, longitude)) {
    // 스위스·프랑스도 마찬가지로 /api/{ch,fr}-airspace-lookup이 별도로 수행한다
    // (src/lib/wms-airspace-countries.ts) — 지리적으로 무관한 FAA 호출 방지.
    return null;
  }
  if (!isInFaaCoverage(latitude, longitude)) {
    // 미국이 아닌 나라는 FAA 데이터와 무관하다 — 불필요한 외부 호출을 하지 않는다.
    return null;
  }
  return fetchFaaAirspaceCeiling(latitude, longitude);
}
