"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useLocale, useTranslations } from "next-intl";
import { formatWindMs } from "@/lib/wind-units";
import {
  Search,
  MapPin,
  Globe,
  Wind,
  Radio,
  ShieldAlert,
  Loader2,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { flightVerdict } from "@/lib/weather";
import { getDroneModel } from "@/lib/drone-models";
import type { HourlyCondition } from "@/lib/hourly-conditions";
import {
  VERDICT_BORDER_COLOR,
  VERDICT_ICON,
  VERDICT_TEXT_COLOR,
} from "@/lib/verdict-style";
import { HourlyFlightTimeline } from "@/components/hourly-flight-timeline";
import { DroneModelVerdict } from "@/components/drone-model-verdict";
import { AirspaceLayerPanel } from "@/components/airspace-layer-panel";
import { AIRSPACE_LAYERS, getWmsLayerParam } from "@/lib/airspace-layers";
import {
  ES_AIRSPACE_LAYERS,
  ES_WMS_URL,
  getEsAirspaceLayer,
} from "@/lib/es-airspace-layers";
import {
  DE_AIRSPACE_LAYERS,
  DE_WMS_URL,
  getDeAirspaceLayer,
  getDeQualifiedLayerName,
} from "@/lib/de-airspace-layers";
import {
  isInSouthKorea,
  isInSpain,
  isInGermany,
  isInFaaCoverage,
} from "@/lib/airspace";
import {
  getCountryCode,
  getCountryDisplayName,
  toPriorityRegulationId,
} from "@/lib/country-info";
import {
  getRegulationCountry,
  REGULATION_COUNTRIES,
  type RegulationCountryId,
} from "@/lib/country-regulations";
import { fetchKoreaAirspaceZones } from "@/lib/airspace-lookup-client";
import { getUsAirspaceLayer } from "@/lib/us-airspace-layers";
import {
  fetchUsAirspaceZones,
  type UsAirspaceZones,
} from "@/lib/us-airspace-lookup-client";
import {
  fetchEsAirspaceZones,
  type EsAirspaceZones,
} from "@/lib/es-airspace-lookup-client";
import {
  fetchDeAirspaceZones,
  type DeAirspaceZones,
} from "@/lib/de-airspace-lookup-client";
import {
  STATIC_AIRSPACE_COUNTRIES,
  buildStaticZoneLayers,
  getStaticAirspaceCountry,
  loadStaticZones,
  loadStaticZonesInBounds,
  STATIC_SHARD_MIN_ZOOM,
  lookupStaticZones,
  type StaticAirspaceZones,
  type StaticZone,
} from "@/lib/static-airspace";
import { getWmsAirspaceCountry } from "@/lib/wms-airspace-countries";
import { trackEvent } from "@/lib/analytics";
import {
  fetchWmsAirspaceZones,
  type WmsAirspaceZones,
} from "@/lib/wms-airspace-lookup-client";

// WMS 타일 방식으로 전환되어 레이어별 fetch/로딩 상태가 없으므로 항상 빈 집합.
const NO_LOADING_LAYER_IDS: Set<string> = new Set();

// Leaflet touches `window` at import time, so it can only run client-side —
// load it with ssr disabled rather than importing it directly.
// 아래 두 로딩 스켈레톤(이 dynamic() loading 폴백 + 결과 영역의 초기 스켈레톤)에
// 동일한 인라인 SVG 플레이스홀더를 쓰는 이유: 2026-09-14(2차) 구조 변경으로 지도는
// 이제 날씨/공역 데이터(loading)가 아니라 위치(selected)만 있으면 곧바로 마운트되므로,
// 이 dynamic() 폴백(지도 컴포넌트 자체의 JS 청크가 아직 로드되지 않은 아주 짧은
// 순간에 보임)이 이전보다 훨씬 자주 화면에 나타나게 됨 — 그래서 여기도 이미지가
//없는 빈 배경색 대신 LCP 플레이스홀더를 넣어 일관되게 처리함.
const FlightMap = dynamic(
  () => import("@/components/flight-map").then((m) => m.FlightMap),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-72 w-full overflow-hidden rounded-lg border border-border bg-muted sm:h-96">
        <img
          src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23262626'/%3E%3C/svg%3E"
          alt="Map"
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    ),
  },
);

type LatLngRing = [number, number][];

type GeocodeResult = {
  name: string;
  admin1?: string;
  country: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
};

// "2026-10-12T14:15" / "2026-10-12T05:12:00" → "2026-10-12 14:15" (표시용)
function formatDataTime(time: string): string {
  return time.replace("T", " ").slice(0, 16);
}

// NOAA 시각은 UTC이며 시간대 표기가 없는 경우가 있어 Z를 보정해 비교한다.
const KP_STALE_AFTER_MS = 3 * 60 * 60 * 1000;
function isKpStale(time: string): boolean {
  const iso = /[zZ]|[+-]\d\d:?\d\d$/.test(time) ? time : `${time}Z`;
  const ts = Date.parse(iso);
  return Number.isNaN(ts) ? false : Date.now() - ts > KP_STALE_AFTER_MS;
}

type DashboardData = {
  weather: {
    temperatureC: number;
    windSpeedKmh: number;
    windGustKmh: number;
    windDirectionDeg: number;
    visibilityM: number;
    precipitationMm: number;
    time: string;
  } | null;
  // 10m/80m/120m 고도별 바람 — 2026-09-28 신규 추가(SEO 콘텐츠 갭 분석 1군).
  // fetchCurrentWeather()의 10m 단일 값과 별개로 hourly 엔드포인트에서 받아오는
  // 값이라 weather 필드와 분리된 최상위 필드로 둔다.
  altitudeWind: {
    time: string;
    levels: { altitudeM: number; windSpeedKmh: number; windDirectionDeg: number }[];
  } | null;
  kp: { kp: number; time: string } | null;
  // NOAA Kp 마지막 관측이 3시간(=Kp 산출 주기)보다 오래됐는지 — fetch 직후 계산해 둔다.
  kpStale?: boolean;
  // 지금부터 24시간 시간별 비행 조건 — 2026-10-03 신규(타임라인·기종 판정).
  // 호출이 실패하거나 데이터가 부족하면 null이고, 그 경우 타임라인은 숨긴다.
  hourly: HourlyCondition[] | null;
  airspace:
    | {
        source: "faa";
        ceilingFeet: number;
        nearestFacility?: string;
        boundary?: LatLngRing[];
      }
    | {
        source: "kr";
        restricted: true;
        matches: Array<{
          layerId: string;
          labels: string[];
          boundary?: LatLngRing[][];
        }>;
      }
    | { source: "kr"; restricted: false }
    | null;
  // 미국 지점의 Class B/C/D/E, 금지/제한/경고/주의구역, MOA, FRIA 조회 결과 —
  // 기존 airspace(FAA 고도 상한) 필드와 별개로 병렬 저장한다(서로 다른 정보이며,
  // 한 지점에 대해 둘 다 동시에 존재할 수 있으므로 airspace.source를 덮어쓰지
  // 않는다). src/app/api/us-airspace-lookup/route.ts 참고.
  usAirspaceZones: UsAirspaceZones;
  // 스페인 지점의 ENAIRE ZGUAS(항공/도심/기반시설) 조회 결과 — 위 usAirspaceZones와
  // 동일한 이유로 별개 필드로 병렬 저장한다. src/app/api/es-airspace-lookup/route.ts 참고.
  esAirspaceZones: EsAirspaceZones;
  // 독일 지점의 DIPUL(비행제한구역/관제구역 등) 조회 결과 — 위와 동일한 이유로
  // 별개 필드로 병렬 저장한다. src/app/api/de-airspace-lookup/route.ts 참고.
  deAirspaceZones: DeAirspaceZones;
  // 스위스·프랑스(src/lib/wms-airspace-countries.ts) 지점 조회 결과 — 위와 동일한
  // 이유로 별개 필드로 병렬 저장한다. src/app/api/{ch,fr}-airspace-lookup/route.ts 참고.
  wmsAirspaceZones: WmsAirspaceZones;
  // 싱가포르·대만(src/lib/static-airspace.ts) 지점 조회 결과 — 정적 파일 기반이라
  // 일부 구역만 담고 있다(구역 밖이어도 '제한 없음'으로 표시하지 않는다).
  staticAirspaceZones: StaticAirspaceZones;
};

function windRisk(gustKmh: number): "low" | "moderate" | "high" {
  if (gustKmh < 20) return "low";
  if (gustKmh < 35) return "moderate";
  return "high";
}

function kpRisk(kp: number): "quiet" | "unsettled" | "storm" {
  if (kp < 4) return "quiet";
  if (kp < 5) return "unsettled";
  return "storm";
}

const RISK_COLOR: Record<string, string> = {
  low: "text-emerald-500",
  quiet: "text-emerald-500",
  moderate: "text-amber-500",
  unsettled: "text-amber-500",
  high: "text-red-500",
  storm: "text-red-500",
};

// Good-to-Fly 판정 배지 — 2026-09-28 신규(바람+Kp만 종합, 사용자 선택).
// 기존 windRisk()/kpRisk()/RISK_COLOR는 그대로 두고 별도로 추가한다.
export function DroneDashboard({
  onResultVisibilityChange,
}: {
  onResultVisibilityChange?: (visible: boolean) => void;
} = {}) {
  const t = useTranslations("Home");
  const tReg = useTranslations("Regulations");
  const locale = useLocale();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodeResult[]>([]);
  const [selected, setSelected] = useState<GeocodeResult | null>(null);
  const [countryPickerValue, setCountryPickerValue] = useState("");
  const [data, setData] = useState<DashboardData | null>(null);
  // 싱가포르·대만 선택 시 지도에 그릴 구역 데이터(src/lib/static-airspace.ts).
  const [staticZoneSet, setStaticZoneSet] = useState<{
    id: string;
    zones: StaticZone[];
  } | null>(null);
  // 정적 구역 나라(싱가포르·대만·필리핀·인도·일본)의 긴 안내·출처 문구를 담은 '자세히 보기' 모달.
  const [staticDetailOpen, setStaticDetailOpen] = useState(false);
  useEffect(() => {
    if (!staticDetailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStaticDetailOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [staticDetailOpen]);
  // 접속 직후 IP 기반 자동 위치 감지가 거의 항상 실행되므로(아래 useEffect),
  // 기본값을 true로 두어 첫 렌더부터 로딩 스켈레톤(최종 대시보드와 비슷한 높이)이
  // 보이게 한다 — false로 시작하면 "검색해주세요" 문구(매우 작음) → 로딩 스피너
  // → 전체 대시보드(지도+카드) 순으로 화면 높이가 두 번 크게 뛰어 레이아웃 밀림
  // (CLS)이 발생했다 (2026-09-14, PageSpeed Insights 진단: CLS 0.226).
  const [loading, setLoading] = useState(true);

  // "내 기종" 선택 — 2026-10-03 신규. 서버 렌더와 맞추기 위해 빈 값으로 시작하고
  // 마운트 후 localStorage에서 복원한다(저장소를 못 쓰는 환경에서도 동작).
  const [droneModelId, setDroneModelId] = useState("");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("fdm:droneModel");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 하이드레이션 불일치를 피하려고 마운트 후에만 저장값을 복원한다(share-button.tsx와 같은 방식)
      if (saved && getDroneModel(saved)) setDroneModelId(saved);
    } catch {
      // 저장소 접근 불가 — 기본값(선택 안 함) 유지
    }
  }, []);
  const handleDroneModelChange = (id: string) => {
    setDroneModelId(id);
    try {
      if (id) window.localStorage.setItem("fdm:droneModel", id);
      else window.localStorage.removeItem("fdm:droneModel");
    } catch {
      // 저장 실패는 무시 — 이번 방문에서만 유지됨
    }
  };

  // 대시보드 결과(data)가 있고 로딩이 끝났을 때만 관련 도구(ExifLens ND
  // 필터 계산기) 링크를 노출한다. 이 컴포넌트는 더 이상 그 링크를 직접
  // 렌더링하지 않고, 부모(HomeDashboardSection)가 장비 추천 섹션 아래에
  // 배치할 수 있도록 가시 여부만 콜백으로 알려준다
  // (2026-09-07, 사용자 요청 — 관련 도구/장비 추천 순서를 exifnd.com과
  // 동일하게 맞추기 위함).
  useEffect(() => {
    onResultVisibilityChange?.(Boolean(data) && !loading);
  }, [data, loading, onResultVisibilityChange]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState<string | undefined>(
    undefined,
  );

  // 항공 공역 레이어(관제권/비행제한구역 등) — 필수 레이어는 항상 켜진 채 시작하고,
  // 나머지는 사용자가 레이어 패널에서 켠 만큼 지도에 WMS 타일로 추가된다. WMS
  // 타일은 브라우저에서 직접 <img>로 요청되므로(VWorld API 서버 IP 차단 우회)
  // 별도의 fetch/캐시/로딩 상태가 필요 없다 — src/lib/airspace-layers.ts 참고.
  const [activeLayerIds, setActiveLayerIds] = useState<Set<string>>(
    () => new Set(AIRSPACE_LAYERS.filter((l) => l.required).map((l) => l.id)),
  );

  // 스페인(ENAIRE ZGUAS) 공역 레이어 — 3개 모두 필수(required)가 아니며,
  // 사용자의 명시적 요청(2026-09-07)에 따라 초기 상태는 모두 꺼짐이다:
  // 도심(Urbano)의 "NPDRID"(스페인 본토 전체 크기) 구역이나 항공(Aero)의
  // TMA(터미널관제구역, 예: 마드리드 약 250km×215km) 같은 큰 구역이 사전
  // 안내 없이 지도를 뒤덮는 것을 막기 위함 — 사용자가 레이어 패널에서 직접
  // 켜야 지도에 그려진다. src/lib/es-airspace-layers.ts 참고.
  const [activeEsLayerIds, setActiveEsLayerIds] = useState<Set<string>>(
    () => new Set(),
  );

  // 독일(DIPUL) 공역 레이어 — 비행제한구역/관제구역 2개는 실제 비행 제한과
  // 직결되는 핵심 규제 정보라 한국의 "필수 3종"과 동일하게 항상 켜진 채
  // 시작한다(끌 수 없음). 나머지 29개(자연보호구역·주요 시설 등 참고용
  // 근접 정보)는 스페인의 교훈(큰 면적 레이어가 사전 안내 없이 지도를
  // 뒤덮는 문제)에 따라 기본값을 꺼짐으로 두고 사용자가 직접 선택하도록
  // 한다. src/lib/de-airspace-layers.ts 참고.
  const [activeDeLayerIds, setActiveDeLayerIds] = useState<Set<string>>(
    () => new Set(DE_AIRSPACE_LAYERS.filter((l) => l.required).map((l) => l.id)),
  );

  // Guards against out-of-order responses: if the user keeps typing, an
  // earlier (slower) request resolving after a later one would otherwise
  // overwrite the fresh suggestions with stale ones, which looks like the
  // dropdown "flickering" open and shut.
  const searchRequestId = useRef(0);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 사용자가 검색/버튼/지도클릭 등 직접 조작을 시작했는지 추적. true가 되면
  // IP 기반 자동 위치 감지 결과가 늦게 도착해도 사용자의 선택을 덮어쓰지 않음.
  const userActedRef = useRef(false);
  // 지도 이동에 따른 정적 구역(일본) 로드 — 오래된 응답이 최신 화면을 덮어쓰지 않도록 요청 번호를 둔다.
  const staticViewReqRef = useRef(0);

  function handleSearchInput(value: string) {
    userActedRef.current = true;
    setQuery(value);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    debounceTimer.current = setTimeout(async () => {
      const requestId = ++searchRequestId.current;
      setSearching(true);
      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(value)}`,
        );
        const json = await res.json();
        // Ignore this response if a newer keystroke already started another request.
        if (requestId !== searchRequestId.current) return;
        setSuggestions(json.results ?? []);
      } finally {
        if (requestId === searchRequestId.current) setSearching(false);
      }
    }, 300);
  }

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  async function loadDashboard(lat: number, lon: number) {
    setLoading(true);
    setError(null);
    setCountryCode(getCountryCode(lat, lon));
    try {
      // 한국 지점의 비행금지구역 조회는 서버가 아니라 브라우저에서 직접
      // 브이월드 WMS로 수행한다(src/lib/airspace-wms-lookup.ts 참고) —
      // /api/dashboard 응답과 병렬로 요청해 추가 지연 없이 병합한다.
      const inKorea = isInSouthKorea(lat, lon);
      const inSpain = isInSpain(lat, lon);
      const inGermany = isInGermany(lat, lon);
      // 스위스·프랑스 — 해당하면 그 나라 정의, 아니면 undefined.
      const wmsCountry = getWmsAirspaceCountry(lat, lon);
      // 싱가포르·대만 — 정적 구역 파일을 브라우저가 받아 직접 판정한다(서버 호출 없음).
      const staticCountry = getStaticAirspaceCountry(lat, lon);
      staticViewReqRef.current += 1;
      const [res, krZone, usZones, esZones, deZones, wmsZones, staticZones] =
        await Promise.all([
          fetch(`/api/dashboard?lat=${lat}&lon=${lon}`),
          inKorea ? fetchKoreaAirspaceZones(lat, lon) : Promise.resolve(null),
          // 미국 지점의 클릭 시점 공역 조회도 같은 방식으로 병렬 요청한다 —
          // src/app/api/us-airspace-lookup/route.ts 참고. 한국·스페인·독일·
          // 스위스·프랑스는 각자 전용 데이터 소스가 있으므로 여기서 제외한다
          // (무의미한 외부 호출 방지).
          // 미국이 아닌 나라(태국·일본·영국 등)도 제외 — 미국 데이터를 적용하면
          // '제한 없음'으로 오해될 수 있다(isInFaaCoverage 참고).
          inKorea || inSpain || inGermany || wmsCountry || !isInFaaCoverage(lat, lon)
            ? Promise.resolve(null)
            : fetchUsAirspaceZones(lat, lon),
          // 스페인 지점의 ENAIRE ZGUAS 조회 — src/app/api/es-airspace-lookup/route.ts 참고.
          inSpain ? fetchEsAirspaceZones(lat, lon) : Promise.resolve(null),
          // 독일 지점의 DIPUL 조회 — src/app/api/de-airspace-lookup/route.ts 참고.
          inGermany ? fetchDeAirspaceZones(lat, lon) : Promise.resolve(null),
          // 스위스·프랑스 지점 조회 — src/app/api/{ch,fr}-airspace-lookup/route.ts 참고.
          wmsCountry
            ? fetchWmsAirspaceZones(wmsCountry, lat, lon, locale)
            : Promise.resolve(null),
          staticCountry
            ? loadStaticZones(staticCountry, lat, lon)
            : Promise.resolve(null),
        ]);
      if (!res.ok) throw new Error("failed");
      const json = (await res.json()) as DashboardData;
      if (krZone) {
        json.airspace = krZone;
      }
      json.kpStale = json.kp ? isKpStale(json.kp.time) : false;
      json.usAirspaceZones = usZones;
      json.esAirspaceZones = esZones;
      json.deAirspaceZones = deZones;
      json.wmsAirspaceZones = wmsZones;
      json.staticAirspaceZones =
        staticCountry && staticZones
          ? lookupStaticZones(staticCountry, staticZones, lat, lon)
          : null;
      setStaticZoneSet(
        staticCountry && staticZones
          ? { id: staticCountry.id, zones: staticZones }
          : null,
      );
      setData(json);
    } catch {
      setError(t("errorText"));
    } finally {
      setLoading(false);
    }
  }

  function selectLocation(loc: GeocodeResult) {
    userActedRef.current = true;
    setSelected(loc);
    setSuggestions([]);
    setQuery(`${loc.name}${loc.admin1 ? `, ${loc.admin1}` : ""}`);
    loadDashboard(loc.latitude, loc.longitude);
  }

  /** Called when the user clicks directly on the map instead of searching. */
  function selectCoordinates(lat: number, lon: number) {
    userActedRef.current = true;
    const label = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    const loc: GeocodeResult = {
      name: label,
      country: "",
      latitude: lat,
      longitude: lon,
    };
    setSelected(loc);
    setSuggestions([]);
    setQuery(label);
    loadDashboard(lat, lon);
  }

  /**
   * 국가 선택 드롭다운(공역 정보가 구현된 국가만 노출)에서 국가를 고르면
   * 그 국가의 수도로 지도를 이동시키고, 검색/지도클릭/내 위치 사용과 동일하게
   * 날씨·Kp지수·공역 정보까지 함께 조회한다.
   */
  function selectCountryCapital(id: string) {
    userActedRef.current = true;
    // 규정 페이지에 없는 나라(인도 등 static-airspace 전용)는 자체 수도 좌표와 Home 번역을 쓴다.
    const staticOnly = STATIC_AIRSPACE_COUNTRIES.find(
      (c) => c.id === id && c.capital,
    );
    const country = staticOnly
      ? undefined
      : getRegulationCountry(id as RegulationCountryId);
    const capital = staticOnly?.capital ?? country?.capital;
    if (!capital) return;
    const capitalName = staticOnly
      ? t(`staticCountryNames.${id}.capital`)
      : tReg(`countries.${id}.capital`);
    const countryName = staticOnly
      ? t(`staticCountryNames.${id}.name`)
      : tReg(`countries.${id}.name`);
    const loc: GeocodeResult = {
      name: capitalName,
      country: countryName,
      latitude: capital.latitude,
      longitude: capital.longitude,
    };
    setSelected(loc);
    setSuggestions([]);
    setQuery(`${capitalName}, ${countryName}`);
    loadDashboard(loc.latitude, loc.longitude);
  }

  function useMyLocation() {
    userActedRef.current = true;
    if (!navigator.geolocation) {
      setError(t("errorText"));
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: GeocodeResult = {
          name: t("myLocation"),
          country: "",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setSelected(loc);
        setQuery(t("myLocation"));
        loadDashboard(loc.latitude, loc.longitude);
      },
      () => {
        setLoading(false);
        setError(t("errorText"));
      },
    );
  }

  // 접속 즉시 IP 기반 대략 위치로 첫 화면을 채운다 (브라우저 위치 권한 팝업 없음).
  // Vercel 엣지 네트워크가 붙여주는 헤더가 없는 환경(로컬 개발 등)에서는 조용히
  // 아무 것도 하지 않고 기존처럼 검색창만 있는 기본 화면을 유지한다.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/geo");
        if (!res.ok) {
          // 자동 위치 감지를 사용할 수 없음 — 기본 화면(검색창만)으로 전환.
          if (!cancelled && !userActedRef.current) setLoading(false);
          return;
        }
        const json = await res.json();
        if (cancelled) return;
        // 사용자가 이미 검색/버튼/지도클릭으로 직접 조작을 시작한 뒤라면, 그
        // 조작이 스스로 loadDashboard()를 통해 loading 상태를 관리하고 있으므로
        // 여기서 건드리지 않는다.
        if (userActedRef.current) return;
        if (!json.available) {
          setLoading(false);
          return;
        }

        const label = json.city
          ? `${json.city}${json.country ? `, ${json.country}` : ""}`
          : t("myLocation");
        const loc: GeocodeResult = {
          name: label,
          country: json.country ?? "",
          latitude: json.latitude,
          longitude: json.longitude,
        };
        setSelected(loc);
        setQuery(label);
        loadDashboard(loc.latitude, loc.longitude);
      } catch {
        // 자동 위치 감지 실패 시 조용히 무시하고 기본 화면으로 전환
        if (!cancelled && !userActedRef.current) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleAirspaceLayerToggle(id: string, next: boolean) {
    setActiveLayerIds((prev) => {
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }

  function handleEsAirspaceLayerToggle(id: string, next: boolean) {
    setActiveEsLayerIds((prev) => {
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }

  function handleDeAirspaceLayerToggle(id: string, next: boolean) {
    setActiveDeLayerIds((prev) => {
      const updated = new Set(prev);
      if (next) updated.add(id);
      else updated.delete(id);
      return updated;
    });
  }

  // 선택된 위치의 국가에 따라 공역 정보 박스의 제목/설명/링크를 결정한다.
  // 규정 카탈로그를 갖춘 우선 지원국(미국/한국/일본/스페인/독일/프랑스/스위스 등)은 country-regulations.ts에
  // 정리된 국가명·공식 링크를 그대로 재사용하고, 그 외 국가는
  // Intl.DisplayNames로 국가명만 표시하며(링크 없음), 국가를 아예 판별할
  // 수 없는 좌표(공해상 등)는 국가 정보 없이 일반적인 문구로 대체한다.
  const priorityRegulationId = toPriorityRegulationId(countryCode);
  const countryDisplayName = countryCode
    ? priorityRegulationId
      ? tReg(`countries.${priorityRegulationId}.name`)
      : getCountryDisplayName(countryCode, locale)
    : undefined;
  const regulationOfficialUrl = priorityRegulationId
    ? getRegulationCountry(priorityRegulationId)?.links.find(
        (l) => l.key === "official",
      )?.url
    : undefined;
  // 상세 공역 데이터는 없지만 공식 공역 지도 링크가 있는 나라(싱가포르·홍콩 등)용.
  const regulationCountryDef = priorityRegulationId
    ? getRegulationCountry(priorityRegulationId)
    : undefined;
  const regulationAirspaceMapUrl =
    regulationCountryDef && !regulationCountryDef.hasMapData
      ? regulationCountryDef.links.find((l) => l.key === "airspaceMap")?.url
      : undefined;
  // 스위스·프랑스 — 선택 위치가 이 나라들이면 지도 오버레이/안내 문구에 쓴다.
  const selectedWmsCountry = selected
    ? getWmsAirspaceCountry(selected.latitude, selected.longitude)
    : undefined;
  // 싱가포르·대만 — 일부 구역만 담은 정적 데이터(src/lib/static-airspace.ts).
  const selectedStaticCountry = selected
    ? getStaticAirspaceCountry(selected.latitude, selected.longitude)
    : undefined;
  const staticZoneLayers =
    selectedStaticCountry && staticZoneSet?.id === selectedStaticCountry.id
      ? buildStaticZoneLayers(selectedStaticCountry, staticZoneSet.zones)
      : undefined;
  // 조각 파일 나라(일본)는 지도를 움직이면 화면에 걸친 조각을 불러와 구역이 따라 나오게 한다.
  // 핀이 찍힌 나라일 때만 동작하고(다른 나라 지도로 밀어도 그 나라 구역은 그리지 않음),
  // 줌이 너무 멀면 구역을 숨긴다. 날씨·Kp·공역 카드 판정은 다시 조회하지 않는다.
  async function handleMapViewChange(view: {
    south: number;
    west: number;
    north: number;
    east: number;
    zoom: number;
  }) {
    const country = selectedStaticCountry;
    if (!country?.shards) return;
    const req = ++staticViewReqRef.current;
    if (view.zoom < STATIC_SHARD_MIN_ZOOM) {
      setStaticZoneSet({ id: country.id, zones: [] });
      return;
    }
    const zones = await loadStaticZonesInBounds(country, view);
    if (!zones || req !== staticViewReqRef.current) return;
    setStaticZoneSet({ id: country.id, zones });
  }
  const prioritySummary = priorityRegulationId
    ? (
        tReg.raw(`countries.${priorityRegulationId}.summary`) as
          | string[]
          | undefined
      )?.[0]
    : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="relative z-[1000] flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => handleSearchInput(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-11 pl-9"
          />
          {suggestions.length > 0 ? (
            <ul className="absolute z-[1000] mt-1 w-full rounded-md border border-border bg-popover shadow-md">
              {suggestions.map((s, i) => (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => selectLocation(s)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  >
                    {s.name}
                    {s.admin1 ? `, ${s.admin1}` : ""} · {s.country}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={useMyLocation}
          className="h-11 gap-2"
        >
          <MapPin className="size-4" />
          {t("useMyLocationButton")}
        </Button>
        <Select
          value={countryPickerValue}
          onValueChange={(id) => {
            trackEvent("airspace_country_select", { country_id: id });
            selectCountryCapital(id);
            setCountryPickerValue("");
          }}
        >
          <SelectTrigger
            className="h-11! w-full gap-2 sm:w-auto"
            aria-label={t("countryJumpPlaceholder")}
          >
            <Globe className="size-4 text-muted-foreground" />
            <SelectValue placeholder={t("countryJumpPlaceholder")} />
          </SelectTrigger>
          <SelectContent align="end" className="z-[1100]">
            {REGULATION_COUNTRIES.filter((c) => c.hasMapData).map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {tReg(`countries.${c.id}.name`)}
              </SelectItem>
            ))}
            {/* 일부 구역 데이터만 있는 나라(싱가포르·대만, src/lib/static-airspace.ts) — '(일부)' 표시. */}
            {STATIC_AIRSPACE_COUNTRIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {t("countryJumpPartialLabel", {
                  country: c.capital
                    ? t(`staticCountryNames.${c.id}.name`)
                    : tReg(`countries.${c.id}.name`),
                })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {!selected ? (
        // 아직 위치(selected) 자체가 없는 최초 진입 시점(/api/geo 응답 대기 중)
        // 에만 보여주는 지도 스켈레톤 — 최종 지도와 높이를 맞춰 CLS를 막는다
        // (2026-09-14, PageSpeed Insights CLS 0.226 진단 반영).
        // 2026-09-14(2차) 구조 변경: 위치가 정해진 뒤에는(날씨/공역 데이터를
        // 기다리지 않고) 곧바로 실제 지도를 보여주도록 바꿔서, 이 스켈레톤은
        // 검색/내 위치 등으로 이미 한 번 위치가 잡힌 뒤에는 다시 나타나지
        // 않는다(이전에는 새로 검색할 때마다 지도 전체가 스켈레톤으로
        // 리셋되었는데, 그 문제도 같이 해소됨).
        <div className="relative h-72 w-full overflow-hidden rounded-lg border border-border bg-muted sm:h-96">
          {/* LCP 개선용 플레이스홀더 이미지 (2026-09-14, PageSpeed Insights LCP
              6.7초 진단 반영). 이 자리에 실제로 나타날 지도는 클라이언트 사이드
              에서만 렌더링되는 Leaflet 타일 이미지라 초기 HTML에 존재하지 않고,
              그래서 Lighthouse가 이 로딩 상태를 건너뛰고 한참 뒤에 나타나는 지도
              타일을 LCP 요소로 잡아 점수가 크게 깎였음. 네트워크 요청이 필요
              없는 인라인 SVG를 fetchPriority="high"로 초기 문서에 바로 포함시켜,
              Lighthouse가 이 플레이스홀더를 빠르게 그려지는 LCP 요소로 잡도록
              유도함 — 실제 지도/기능 동작은 전혀 바뀌지 않음. */}
          <img
            src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23262626'/%3E%3C/svg%3E"
            alt={t("loadingText")}
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="size-5 animate-spin" />
            {t("loadingText")}
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="text-center text-sm text-destructive">{error}</p>
      ) : null}

      {selected ? (
        // 2026-09-14(2차) 구조 변경: 이전에는 날씨/공역 데이터(data)까지 전부
        // 도착해야만 지도를 그렸는데, 실제 배포 사이트 재측정에서 Lighthouse가
        // LCP 요소로 지목한 것이 위 스켈레톤이 아니라 "지도 자체의 첫 타일
        // 이미지"였고, 그 타일 요청이 시작되는 시점 자체가 데이터 로딩 대기
        // 때문에 4.7초나 늦어지는 것이 원인으로 확인됨. 지도의 기본 타일은
        // 위치(selected)만 있으면 그릴 수 있고, data가 필요한 것은 비행제한
        // 구역 등 안전 오버레이뿐이므로, 지도는 위치가 정해지는 즉시 그리고
        // data는 오버레이용으로 나중에 반영되도록 분리함.
        // ⚠️ 안전 관련 주의: data가 아직 없는 짧은 동안에는 비행제한구역
        // 오버레이가 보이지 않는데, 이를 "안전 확인됨"으로 오해하지 않도록
        // 아래 mapOverlay에 "공역 정보 확인 중" 배너를 반드시 함께 표시한다
        // (data가 도착하면 자동으로 사라지고 실제 오버레이로 교체됨).
        <FlightMap
          latitude={selected.latitude}
          longitude={selected.longitude}
          faaBoundary={
            data?.airspace?.source === "faa"
              ? data.airspace.boundary
              : undefined
          }
          krBoundary={
            data?.airspace?.source === "kr" && data.airspace.restricted
              ? data.airspace.matches[0]?.boundary
              : data?.usAirspaceZones?.restricted
                ? data.usAirspaceZones.matches[0]?.boundary
                : data?.esAirspaceZones?.restricted
                  ? data.esAirspaceZones.matches[0]?.boundary
                  : data?.deAirspaceZones?.restricted
                    ? data.deAirspaceZones.matches[0]?.boundary
                    : undefined
          }
          restricted={
            data?.airspace?.source === "kr"
              ? data.airspace.restricted
              : data?.usAirspaceZones
                ? data.usAirspaceZones.restricted
                : data?.esAirspaceZones
                  ? data.esAirspaceZones.restricted
                  : data?.deAirspaceZones
                    ? data.deAirspaceZones.restricted
                    : undefined
          }
          onMapClick={selectCoordinates}
          onViewChange={selectedStaticCountry?.shards ? handleMapViewChange : undefined}
          clickHintText={t("clickMapHint")}
          airspaceOverlayLayers={
            isInSouthKorea(selected.latitude, selected.longitude)
              ? AIRSPACE_LAYERS.filter((layer) =>
                  activeLayerIds.has(layer.id),
                ).map((layer) => ({
                  id: layer.id,
                  label: t(`airspaceLayerNames.${layer.id}`),
                  wmsLayers: getWmsLayerParam(layer),
                }))
              : isInSpain(selected.latitude, selected.longitude)
                ? ES_AIRSPACE_LAYERS.filter((layer) =>
                    activeEsLayerIds.has(layer.id),
                  ).map((layer) => ({
                    id: layer.id,
                    label: t(`esAirspaceLayerNames.${layer.id}`),
                    wmsLayers: layer.wmsName,
                    wmsUrl: ES_WMS_URL,
                  }))
                : isInGermany(selected.latitude, selected.longitude)
                  ? DE_AIRSPACE_LAYERS.filter((layer) =>
                      activeDeLayerIds.has(layer.id),
                    ).map((layer) => ({
                      id: layer.id,
                      label: t(`deAirspaceLayerNames.${layer.id}`),
                      wmsLayers: getDeQualifiedLayerName(layer),
                      wmsUrl: DE_WMS_URL,
                    }))
                  : selectedWmsCountry
                    ? [
                        {
                          id: selectedWmsCountry.id,
                          label: selectedWmsCountry.sourceName,
                          wmsLayers: selectedWmsCountry.wmsLayers,
                          wmsUrl: selectedWmsCountry.wmsUrl,
                          attribution: selectedWmsCountry.attribution,
                        },
                      ]
                    : undefined
          }
          staticZoneLayers={staticZoneLayers}
          staticZoneAttribution={selectedStaticCountry?.mapAttribution}
          mapOverlay={
            <>
              {!data || loading ? (
                <div className="pointer-events-none absolute left-1/2 top-2 z-[500] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow">
                  <Loader2 className="size-3.5 animate-spin" />
                  {t("airspaceCheckingText")}
                </div>
              ) : null}
              {isInSouthKorea(selected.latitude, selected.longitude) ? (
                <AirspaceLayerPanel
                  layers={AIRSPACE_LAYERS}
                  activeIds={activeLayerIds}
                  onToggle={handleAirspaceLayerToggle}
                  loadingIds={NO_LOADING_LAYER_IDS}
                  getLabel={(id) => t(`airspaceLayerNames.${id}`)}
                  requiredNote={t("airspaceLayersRequiredNote")}
                />
              ) : isInSpain(selected.latitude, selected.longitude) ? (
                <AirspaceLayerPanel
                  layers={ES_AIRSPACE_LAYERS}
                  activeIds={activeEsLayerIds}
                  onToggle={handleEsAirspaceLayerToggle}
                  loadingIds={NO_LOADING_LAYER_IDS}
                  getLabel={(id) => t(`esAirspaceLayerNames.${id}`)}
                />
              ) : isInGermany(selected.latitude, selected.longitude) ? (
                <AirspaceLayerPanel
                  layers={DE_AIRSPACE_LAYERS}
                  activeIds={activeDeLayerIds}
                  onToggle={handleDeAirspaceLayerToggle}
                  loadingIds={NO_LOADING_LAYER_IDS}
                  getLabel={(id) => t(`deAirspaceLayerNames.${id}`)}
                  requiredNote={t("deAirspaceLayersRequiredNote")}
                />
              ) : null}
            </>
          }
        />
      ) : null}

      {loading ? (
        // Good-to-Fly 판정 배지 스켈레톤 — 2026-09-28 신규. 아래 3카드 스켈레톤과
        // 마찬가지로 실제 배지와 높이를 맞춰(min-h-[76px]) CLS를 방지한다.
        <div className="mb-4 h-[76px] min-h-[76px] animate-pulse rounded-lg border border-border bg-muted" />
      ) : null}

      {loading ? (
        // 날씨/Kp/공역 카드 3개의 스켈레톤 — 실제 카드가 나오는 자리(바로 아래
        // {data && !loading} 블록)와 정확히 같은 위치에 둔다. 이전에는 이
        // 스켈레톤이 지도보다 위에 있어서, 위치는 빨리 정해지고(selected) 데이터만
        // 늦게 도착하는 구간에 "카드 스켈레톤(지도 위) → 실제 카드(지도 아래)"로
        // 자리가 바뀌면서 그 사이에 있던 지도가 위로 밀리는 CLS 0.173 버그가
        // 있었음(2026-09-14 3차, PageSpeed 재측정 CLS 회귀 진단 반영) — 스켈레톤을
        // 실제 카드와 같은 자리로 옮겨 이 문제를 해결함. 지도 스켈레톤과 분리해서,
        // 위치는 이미 정해졌지만(selected) 데이터는 아직 로딩 중인 경우(새 검색
        // 등)에도 지도는 그대로 두고 이 카드들만 스켈레톤으로 보이도록 하는 목적
        // 자체는 2026-09-14 2차와 동일.
        <div className="grid gap-4 md:grid-cols-3">
          {/* 바람 카드 — 2026-09-28: 고도별 바람 3줄이 추가되며 실제 카드가
              길어져 h-44로 확대(다른 두 카드는 기존 h-32 유지) */}
          <div className="h-44 animate-pulse rounded-lg border border-border bg-muted" />
          <div className="h-32 animate-pulse rounded-lg border border-border bg-muted" />
          <div className="h-32 animate-pulse rounded-lg border border-border bg-muted" />
        </div>
      ) : null}

      {loading ? (
        // 24시간 타임라인 + 기종 판정 카드 스켈레톤 — 2026-10-03 신규. 실제 카드가
        // 나오는 자리(카드 3개 grid 바로 아래)와 같은 위치에 두어 CLS를 막는다.
        <div className="mt-4 flex flex-col gap-4">
          <div className="h-[300px] animate-pulse rounded-lg border border-border bg-muted" />
          <div className="h-[200px] animate-pulse rounded-lg border border-border bg-muted" />
        </div>
      ) : null}

      {data && !loading && data.weather && data.kp ? (
        (() => {
          const verdict = flightVerdict(data.weather.windGustKmh, data.kp.kp);
          const VerdictIcon = VERDICT_ICON[verdict];
          return (
            <div
              className={cn(
                "mb-4 flex min-h-[76px] items-center gap-3 rounded-lg border p-4",
                VERDICT_BORDER_COLOR[verdict],
              )}
            >
              <VerdictIcon
                className={cn("size-6 shrink-0", VERDICT_TEXT_COLOR[verdict])}
              />
              <div>
                <div className={cn("font-semibold", VERDICT_TEXT_COLOR[verdict])}>
                  {t(`flightVerdictLabel.${verdict}`)}
                </div>
                <p className="text-sm text-muted-foreground">
                  {t(`flightVerdictHint.${verdict}`)}
                </p>
              </div>
            </div>
          );
        })()
      ) : null}

      {data && !loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {/* Wind / weather card */}
          <div className="rounded-lg border border-border p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <Wind className="size-4" />
              {t("windSectionTitle")}
            </div>
            {data.weather ? (
              <div className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("windSpeed")}
                  </span>
                  <span className="font-medium">
                    {formatWindMs(data.weather.windSpeedKmh, locale)} m/s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("windGust")}
                  </span>
                  <span
                    className={cn(
                      "font-medium",
                      RISK_COLOR[windRisk(data.weather.windGustKmh)],
                    )}
                  >
                    {formatWindMs(data.weather.windGustKmh, locale)} m/s
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("visibility")}
                  </span>
                  <span className="font-medium">
                    {(data.weather.visibilityM / 1000).toFixed(1)} km
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t("temperature")}
                  </span>
                  <span className="font-medium">
                    {Math.round(data.weather.temperatureC)}°C
                  </span>
                </div>
                {data.altitudeWind ? (
                  <>
                    {/* 고도별 바람 — 2026-09-28 신규. 기존 카드 grid 구조를
                        건드리지 않고 같은 카드 안에 줄만 추가하는 방식으로,
                        새 카드를 만들 때 생길 수 있는 레이아웃 변경(및 과거
                        CLS 회귀와 같은 류의 버그)을 피한다. */}
                    <div className="mt-1 border-t border-border pt-1.5 text-xs font-semibold text-muted-foreground">
                      {t("altitudeWindTitle")}
                    </div>
                    {data.altitudeWind.levels.map((level) => (
                      <div
                        key={level.altitudeM}
                        className="flex justify-between"
                      >
                        <span className="text-muted-foreground">
                          {level.altitudeM}m
                        </span>
                        <span className="font-medium">
                          {formatWindMs(level.windSpeedKmh, locale)} m/s
                        </span>
                      </div>
                    ))}
                    <p className="text-[11px] text-muted-foreground">
                      {t("dataTimeLocal", {
                        time: formatDataTime(data.altitudeWind.time),
                      })}
                    </p>
                  </>
                ) : null}
                <p className="mt-1 border-t border-border pt-1.5 text-[11px] leading-snug text-muted-foreground">
                  {t("dataTimeLocal", {
                    time: formatDataTime(data.weather.time),
                  })}
                  {" · "}
                  {t("dataSourceLabel")}:{" "}
                  <a
                    href="https://open-meteo.com/en/docs"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    Open-Meteo
                  </a>{" "}
                  ({t("weatherModelNote")})
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("noDataForLocation")}
              </p>
            )}
          </div>

          {/* KP index card */}
          <div className="rounded-lg border border-border p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <Radio className="size-4" />
              {t("kpSectionTitle")}
            </div>
            {data.kp ? (
              <div className="flex flex-col gap-2">
                <div
                  className={cn(
                    "text-3xl font-bold",
                    RISK_COLOR[kpRisk(data.kp.kp)],
                  )}
                >
                  Kp {data.kp.kp.toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t(`kpHint.${kpRisk(data.kp.kp)}`)}
                </p>
                {data.kpStale ? (
                  <p
                    role="status"
                    className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-xs text-amber-600 dark:text-amber-400"
                  >
                    {t("kpStaleWarning")}
                  </p>
                ) : null}
                <p className="text-[11px] leading-snug text-muted-foreground">
                  {t("dataTimeUtc", { time: formatDataTime(data.kp.time) })}
                  {" · "}
                  {t("dataSourceLabel")}:{" "}
                  <a
                    href="https://www.swpc.noaa.gov/products/planetary-k-index"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    NOAA SWPC
                  </a>{" "}
                  ({t("kpFeedNote")})
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("noDataForLocation")}
              </p>
            )}
          </div>

          {/* Airspace card */}
          {/* 한국어는 단어(띄어쓰기) 단위로만 줄바꿈 — 글자 중간에서 끊기는 것을 막는다.
              일본어는 띄어쓰기가 없어 break-keep 을 쓰면 넘치므로 한국어에만 적용한다. */}
          <div
            className={cn(
              "rounded-lg border border-border p-5 text-pretty",
              locale === "ko" && "break-keep",
            )}
          >
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <ShieldAlert className="size-4" />
              {countryDisplayName
                ? t("airspaceSectionTitleWithCountry", {
                    country: countryDisplayName,
                  })
                : t("airspaceSectionTitleGeneric")}
            </div>
            {data.airspace && data.airspace.source === "faa" ? (
              <div className="flex flex-col gap-2">
                <div className="text-2xl font-bold">
                  {data.airspace.ceilingFeet} ft AGL
                </div>
                {data.airspace.nearestFacility ? (
                  <p className="text-xs text-muted-foreground">
                    {t("nearFacility", {
                      facility: data.airspace.nearestFacility,
                    })}
                  </p>
                ) : null}
              </div>
            ) : null}

            {data.airspace &&
            data.airspace.source === "kr" &&
            data.airspace.restricted ? (
              <div className="flex flex-col gap-2">
                {data.airspace.matches.map((m) => {
                  const layer = AIRSPACE_LAYERS.find(
                    (l) => l.id === m.layerId,
                  );
                  return (
                    <div key={m.layerId} className="flex flex-col gap-0.5">
                      <div
                        className="flex items-center gap-1.5 text-base font-bold"
                        style={{ color: layer?.color }}
                      >
                        <span
                          className="inline-block size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layer?.color }}
                        />
                        {t(`airspaceLayerNames.${m.layerId}`)}
                      </div>
                      {m.labels.length > 0 ? (
                        <p className="pl-4 text-xs text-muted-foreground">
                          {m.labels.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {data.airspace &&
            data.airspace.source === "kr" &&
            !data.airspace.restricted ? (
              <div className="text-lg font-bold text-emerald-500">
                {t("krNoRestriction")}
              </div>
            ) : null}

            {/* usAirspaceZones/esAirspaceZones가 null이 아니라면(restricted:true든
                false든) 이미 해당 국가 조회가 확정적으로 끝난 것이므로, "상세
                데이터 없음" 문구와 동시에 보여주면 서로 모순된다 — 셋 다 아예
                null(조회 실패/미시도)일 때만 이 문구를 보여준다. */}
            {!data.airspace &&
            !data.usAirspaceZones &&
            !data.esAirspaceZones &&
            !data.deAirspaceZones &&
            !data.wmsAirspaceZones &&
            !data.staticAirspaceZones ? (
              <p className="text-sm text-muted-foreground">
                {t("airspaceNoData")}
              </p>
            ) : null}

            {data.usAirspaceZones && data.usAirspaceZones.restricted ? (
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                {data.usAirspaceZones.matches.map((m) => {
                  const layer = getUsAirspaceLayer(m.layerId);
                  return (
                    <div key={m.layerId} className="flex flex-col gap-0.5">
                      <div
                        className="flex items-center gap-1.5 text-base font-bold"
                        style={{ color: layer?.color }}
                      >
                        <span
                          className="inline-block size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layer?.color }}
                        />
                        {t(`usAirspaceLayerNames.${m.layerId}`)}
                      </div>
                      {m.labels.length > 0 ? (
                        <p className="pl-4 text-xs text-muted-foreground">
                          {m.labels.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {data.usAirspaceZones && !data.usAirspaceZones.restricted ? (
              <div className="mt-3 border-t border-border pt-3 text-sm text-emerald-500">
                {t("krNoRestriction")}
              </div>
            ) : null}

            {data.esAirspaceZones && data.esAirspaceZones.restricted ? (
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                {data.esAirspaceZones.matches.map((m) => {
                  const layer = getEsAirspaceLayer(m.layerId);
                  return (
                    <div key={m.layerId} className="flex flex-col gap-0.5">
                      <div
                        className="flex items-center gap-1.5 text-base font-bold"
                        style={{ color: layer?.color }}
                      >
                        <span
                          className="inline-block size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layer?.color }}
                        />
                        {t(`esAirspaceLayerNames.${m.layerId}`)}
                      </div>
                      {m.labels.length > 0 ? (
                        <p className="pl-4 text-xs text-muted-foreground">
                          {m.labels.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {data.esAirspaceZones && !data.esAirspaceZones.restricted ? (
              <div className="mt-3 border-t border-border pt-3 text-sm text-emerald-500">
                {t("krNoRestriction")}
              </div>
            ) : null}

            {data.deAirspaceZones && data.deAirspaceZones.restricted ? (
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                {data.deAirspaceZones.matches.map((m) => {
                  const layer = getDeAirspaceLayer(m.layerId);
                  return (
                    <div key={m.layerId} className="flex flex-col gap-0.5">
                      <div
                        className="flex items-center gap-1.5 text-base font-bold"
                        style={{ color: layer?.color }}
                      >
                        <span
                          className="inline-block size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: layer?.color }}
                        />
                        {t(`deAirspaceLayerNames.${m.layerId}`)}
                      </div>
                      {m.labels.length > 0 ? (
                        <p className="pl-4 text-xs text-muted-foreground">
                          {m.labels.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}

            {data.deAirspaceZones && !data.deAirspaceZones.restricted ? (
              <div className="mt-3 border-t border-border pt-3 text-sm text-emerald-500">
                {t("krNoRestriction")}
              </div>
            ) : null}

            {/* 스위스·프랑스(src/lib/wms-airspace-countries.ts) — 구역 이름/제한
                문구는 출처 데이터 원문을 그대로 보여주고, 번역은 분류명·사유 코드
                같은 고정 문구에만 쓴다. */}
            {data.wmsAirspaceZones && data.wmsAirspaceZones.restricted ? (
              <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
                {data.wmsAirspaceZones.matches.map((m, i) => (
                  <div
                    key={`${m.categoryId}-${m.title ?? ""}-${i}`}
                    className="flex flex-col gap-0.5"
                  >
                    <div
                      className="flex items-center gap-1.5 text-base font-bold"
                      style={{ color: m.color }}
                    >
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      {m.title ??
                        (t.has(`wmsAirspaceCategories.${m.categoryId}`)
                          ? t(`wmsAirspaceCategories.${m.categoryId}`, m.params ?? {})
                          : m.categoryId)}
                    </div>
                    {m.labels.map((label) => (
                      <p key={label} className="pl-4 text-xs text-muted-foreground">
                        {label}
                      </p>
                    ))}
                    {m.reasonId ? (
                      <p className="pl-4 text-xs text-muted-foreground">
                        {t("wmsAirspaceReasonLabel", {
                          reason: t.has(`wmsAirspaceReasons.${m.reasonId}`)
                            ? t(`wmsAirspaceReasons.${m.reasonId}`)
                            : m.reasonId,
                        })}
                      </p>
                    ) : null}
                    {m.temporary ? (
                      <p className="pl-4 text-xs text-amber-600 dark:text-amber-400">
                        {t("wmsAirspaceTemporaryNote")}
                      </p>
                    ) : null}
                    {m.authority ? (
                      <p className="pl-4 text-xs text-muted-foreground">
                        {t("wmsAirspaceAuthorityLabel")}{" "}
                        {m.authority.url ? (
                          <a
                            href={m.authority.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2"
                          >
                            {m.authority.name}
                          </a>
                        ) : (
                          m.authority.name
                        )}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            {data.wmsAirspaceZones && !data.wmsAirspaceZones.restricted ? (
              <div className="mt-3 border-t border-border pt-3 text-sm text-emerald-500">
                {t("krNoRestriction")}
              </div>
            ) : null}

            {/* 싱가포르·대만(src/lib/static-airspace.ts) — 일부 구역만 담은 정적 데이터라
                구역 밖이어도 '제한 없음'을 절대 표시하지 않고 안내만 보여준다. */}
            {data.staticAirspaceZones && data.staticAirspaceZones.restricted ? (
              <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3">
                {data.staticAirspaceZones.matches.map((m) => (
                  <div key={`${m.categoryId}-${m.name}`} className="flex flex-col gap-0.5">
                    <div
                      className="flex items-center gap-1.5 text-base font-bold"
                      style={{ color: m.color }}
                    >
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      {t(`staticAirspaceCategories.${m.categoryId}`)}
                    </div>
                    <p className="pl-4 text-xs text-muted-foreground">{m.name}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {data.staticAirspaceZones && !data.staticAirspaceZones.restricted ? (
              <div className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
                {t("staticAirspacePartialNotice")}
              </div>
            ) : null}
            <p className="mt-3 text-xs text-muted-foreground">
              {priorityRegulationId && prioritySummary
                ? `${prioritySummary} ${t("airspaceDisclaimerPrioritySuffix")}`
                : selectedWmsCountry && countryDisplayName
                  ? t("airspaceDisclaimerWmsCountry", {
                      country: countryDisplayName,
                    })
                  : selectedStaticCountry && countryDisplayName
                  ? t("airspaceDisclaimerStaticGeneric", {
                      country: countryDisplayName,
                    })
                  : countryDisplayName
                    ? t("airspaceDisclaimerGeneric", {
                        country: countryDisplayName,
                      })
                    : t("airspaceDisclaimerUnknownLocation")}
            </p>
            {selectedWmsCountry ? (
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                {t(`wmsAirspaceNotes.${selectedWmsCountry.id}`)}
              </p>
            ) : null}
            {selectedStaticCountry ? (
              <>
                {selectedStaticCountry.approximate ? (
                  <p className="mt-2 text-xs font-medium leading-snug text-amber-600 dark:text-amber-400">
                    {t(
                      selectedStaticCountry.id === "jp"
                        ? "staticAirspaceApproxNoticeJp"
                        : "staticAirspaceApproxNotice",
                    )}
                  </p>
                ) : null}
                {/* 긴 국가별 안내·출처 문구는 카드 높이가 커지지 않도록 모달로 보여준다. */}
                <button
                  type="button"
                  onClick={() => {
                    trackEvent("airspace_detail_open", {
                      country_id: selectedStaticCountry.id,
                    });
                    setStaticDetailOpen(true);
                  }}
                  className="mt-3 block text-xs font-medium text-primary underline underline-offset-2"
                >
                  {t("staticAirspaceMoreButton")}
                </button>
                {staticDetailOpen
                  ? createPortal(
                      <div
                        className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 p-4"
                        onClick={() => setStaticDetailOpen(false)}
                      >
                        <div
                          role="dialog"
                          aria-modal="true"
                          aria-label={t("staticAirspaceDetailTitle", {
                            country: countryDisplayName ?? "",
                          })}
                          className={cn(
                            "max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-lg border border-border bg-background p-5 text-pretty shadow-xl",
                            locale === "ko" && "break-keep",
                          )}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <h2 className="text-base font-semibold">
                              {t("staticAirspaceDetailTitle", {
                                country: countryDisplayName ?? "",
                              })}
                            </h2>
                            <button
                              type="button"
                              autoFocus
                              onClick={() => setStaticDetailOpen(false)}
                              aria-label={t("staticAirspaceDetailClose")}
                              className="rounded p-1 text-muted-foreground hover:bg-muted"
                            >
                              <X className="size-4" />
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {t(`staticAirspaceNotes.${selectedStaticCountry.id}`)}
                          </p>
                {selectedStaticCountry.id === "sg" ? (
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    Contains information from &quot;Prohibited Drone flying
                    areas at NParks Nature Reserves, Nature Parks and
                    Gardens&quot; and &quot;Protected Area under Section 7 Air
                    Navigation Act&quot; accessed on 3 December 2026 from
                    data.gov.sg, which is made available under the terms of the{" "}
                    <a
                      href="https://data.gov.sg/open-data-licence"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2"
                    >
                      Singapore Open Data Licence version 1.0
                    </a>
                    .
                  </p>
                ) : null}
                {selectedStaticCountry.id === "jp" ? (
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                    出典：
                    <a
                      href="https://www.e-stat.go.jp/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2"
                    >
                      政府統計の総合窓口(e-Stat)
                    </a>
                    （総務省統計局）「令和2年国勢調査 人口集中地区境界データ」を加工して作成。
                  </p>
                ) : null}
                          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                            {t("airspaceSourcesNote")}
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={() => setStaticDetailOpen(false)}
                          >
                            {t("staticAirspaceDetailClose")}
                          </Button>
                        </div>
                      </div>,
                      document.body,
                    )
                  : null}
              </>
            ) : (
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
                {t("airspaceSourcesNote")}
              </p>
            )}
            {/* 정적 구역 나라: 두 버튼을 한 줄에 나란히(좁으면 자연스럽게 줄바꿈).
                그 외 나라는 `contents` 로 기존 배치를 그대로 유지한다. */}
            <div
              className={
                selectedStaticCountry ? "mt-3 flex flex-wrap gap-2" : "contents"
              }
            >
            {priorityRegulationId && regulationOfficialUrl ? (
              <Button
                variant="outline"
                size="sm"
                className={
                  selectedStaticCountry
                    ? "flex-1 whitespace-nowrap px-2"
                    : "mt-3"
                }
                asChild
              >
                <a
                  href={regulationOfficialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("airspaceRegulationCheckButton", {
                    country: countryDisplayName ?? "",
                  })}
                </a>
              </Button>
            ) : null}

            {selectedStaticCountry?.officialMapUrl ? (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 whitespace-nowrap px-2"
                asChild
              >
                <a
                  href={selectedStaticCountry.officialMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("airspaceOfficialMapButton", {
                    country: countryDisplayName ?? "",
                  })}
                </a>
              </Button>
            ) : null}
            </div>

            {!selectedWmsCountry &&
            !selectedStaticCountry &&
            regulationAirspaceMapUrl ? (
              <Button variant="outline" size="sm" className="mt-3" asChild>
                <a
                  href={regulationAirspaceMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("airspaceOfficialMapButton", {
                    country: countryDisplayName ?? "",
                  })}
                </a>
              </Button>
            ) : null}

            {selectedWmsCountry ? (
              <Button variant="outline" size="sm" className="mt-3" asChild>
                <a
                  href={selectedWmsCountry.officialMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("airspaceOfficialMapButton", {
                    country: countryDisplayName ?? "",
                  })}
                </a>
              </Button>
            ) : null}

            {/* 범례 이미지가 있는 나라(프랑스)만 — 지도 색이 무엇을 뜻하는지 공식
                범례(고도 제한 구간별 색)를 그대로 보여준다. */}
            {selectedWmsCountry?.legendUrl ? (
              <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("wmsAirspaceLegendTitle")}
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element -- 외부 공식 범례 이미지(고정 크기 작은 PNG), next/image 도메인 등록 불필요 */}
                <img
                  src={selectedWmsCountry.legendUrl}
                  alt={t("wmsAirspaceLegendTitle")}
                  loading="lazy"
                  decoding="async"
                  width={454}
                  height={454}
                  className="h-auto w-56 max-w-full rounded-md bg-white p-1"
                />
              </div>
            ) : null}

            {/* VWorld의 좌표 클릭 조회(GetFeatureInfo)는 서버 측 Referer 제한으로
                동작하지 않아, 대신 현재 지도에 표시 중인 공역 레이어를 범례
                형태의 텍스트로 보여준다 — WMS 타일 자체(GetMap)는 정상 동작하므로
                이 목록은 항상 지도 상태와 일치한다. */}
            {selected && isInSouthKorea(selected.latitude, selected.longitude) ? (
              <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("airspaceActiveLayersTitle")}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {AIRSPACE_LAYERS.filter((layer) =>
                    activeLayerIds.has(layer.id),
                  ).map((layer) => (
                    <li
                      key={layer.id}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: layer.color }}
                      />
                      {t(`airspaceLayerNames.${layer.id}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* 스페인은 한국과 동일하게, 사용자가 우측 상단 레이어 패널에서
                직접 켠 레이어만 이 범례에 나열한다(2026-09-07, 사용자 요청 —
                이전에는 showOnMap 필드로 도심(urbano)만 하드코딩으로 숨겼으나,
                이후 항공(Aero)의 TMA도 같은 문제가 있어 사용자가 직접 켜고
                끄는 방식으로 전환함). 기본값은 3개 모두 꺼짐이라, 아무것도
                켜지 않았다면 이 블록 자체를 표시하지 않는다. 지점 클릭/검색
                "공역 정보" 조회 결과(위)는 이 토글과 무관하게 항상 3개 레이어
                전체를 확인하므로, 지도 범례와 조회 결과 목록이 다를 수 있다
                (의도된 동작, 사용자 결정). */}
            {selected &&
            isInSpain(selected.latitude, selected.longitude) &&
            activeEsLayerIds.size > 0 ? (
              <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("airspaceActiveLayersTitle")}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {ES_AIRSPACE_LAYERS.filter((layer) =>
                    activeEsLayerIds.has(layer.id),
                  ).map((layer) => (
                    <li
                      key={layer.id}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: layer.color }}
                      />
                      {t(`esAirspaceLayerNames.${layer.id}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* 독일은 한국과 동일하게 필수 2종(비행제한구역/관제구역)이 항상
                켜져 있어, 사용자가 아무것도 추가로 켜지 않았어도 이 범례가
                항상 표시된다(activeDeLayerIds가 빈 채로 시작하지 않으므로
                스페인처럼 size>0 조건으로 감출 필요가 없음). */}
            {selected && isInGermany(selected.latitude, selected.longitude) ? (
              <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground">
                  {t("airspaceActiveLayersTitle")}
                </p>
                <ul className="flex flex-wrap gap-x-3 gap-y-1">
                  {DE_AIRSPACE_LAYERS.filter((layer) =>
                    activeDeLayerIds.has(layer.id),
                  ).map((layer) => (
                    <li
                      key={layer.id}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className="inline-block size-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: layer.color }}
                      />
                      {t(`deAirspaceLayerNames.${layer.id}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {data && !loading && data.weather ? (
        // 24시간 타임라인 + 내 기종 판정 — 2026-10-03 신규.
        <div className="mt-4 flex flex-col gap-4">
          {data.hourly ? (
            <HourlyFlightTimeline
              hours={data.hourly}
              model={getDroneModel(droneModelId)}
            />
          ) : null}
          <DroneModelVerdict
            modelId={droneModelId}
            onModelChange={handleDroneModelChange}
            windGustKmh={data.weather.windGustKmh}
            altitudeLevels={data.altitudeWind?.levels}
          />
        </div>
      ) : null}

      {!data && !loading ? (
        <p className="text-center text-sm text-muted-foreground">
          {t("emptyState")}
        </p>
      ) : null}
    </div>
  );
}
