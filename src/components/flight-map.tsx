"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  MapContainer,
  TileLayer,
  WMSTileLayer,
  Marker,
  Polygon,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// VWorld WMS tiles are requested directly from the browser as <img> tiles —
// see src/lib/airspace-layers.ts's header comment for why (VWorld blocks
// server-side requests from Vercel, and CORS blocks a client-side fetch()
// rewrite of the JSON API). This intentionally exposes the key in tile
// request URLs; NEXT_PUBLIC_ vars are inlined at build time.
const VWORLD_KEY = process.env.NEXT_PUBLIC_VWORLD_API_KEY;
const VWORLD_DOMAIN = process.env.NEXT_PUBLIC_VWORLD_DOMAIN;
const VWORLD_WMS_URL = VWORLD_KEY
  ? `https://api.vworld.kr/req/wms?key=${VWORLD_KEY}${
      VWORLD_DOMAIN ? `&domain=${encodeURIComponent(VWORLD_DOMAIN)}` : ""
    }`
  : null;

// Leaflet's default marker icon files don't resolve correctly under
// Next.js's bundler — point them at the CDN copies instead (small, cached).
const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type LatLngRing = [number, number][];

export type AirspaceOverlayLayer = {
  id: string;
  label: string;
  /** Comma-separated WMS layer ids/names — for Korea, VWorld's lowercase
   * dataCodes (see getWmsLayerParam in src/lib/airspace-layers.ts); for
   * Spain, ENAIRE's WMS Name values (see getEsWmsLayerParam in
   * src/lib/es-airspace-layers.ts). */
  wmsLayers: string;
  /** WMS GetMap base URL to request these tiles from. Defaults to VWorld's
   * (Korea) when omitted, so existing callers don't need to change — pass
   * this to point at a different country's WMS service (e.g. ENAIRE's,
   * which needs no API key at all). */
  wmsUrl?: string;
  /** 지도 우하단에 표시할 데이터 출처 표기(HTML, Leaflet attribution 형식) —
   * 스위스·프랑스처럼 출처 표기가 필요한 공개 데이터용. 생략하면 표시하지 않는다. */
  attribution?: string;
};

/** 정적 데이터 방식 공역(싱가포르·대만 — src/lib/static-airspace.ts)을 분류별로 묶은 다각형. */
export type StaticZoneMapLayer = {
  id: string;
  color: string;
  positions: [number, number][][][];
};

type FlightMapProps = {
  latitude: number;
  longitude: number;
  /** FAA-style: a single polygon's rings (outer boundary + optional holes). */
  faaBoundary?: LatLngRing[];
  /** Korea-style: one or more polygons (a MultiPolygon), each its own rings. */
  krBoundary?: LatLngRing[][];
  restricted?: boolean;
  /** Called with (lat, lon) when the user clicks anywhere on the map — lets
   * the parent look up conditions for that point without needing a search. */
  onMapClick?: (lat: number, lon: number) => void;
  /** Small translated hint shown over the map, e.g. "Click anywhere to check that location". */
  clickHintText?: string;
  /** National airspace layers (관제권, 비행제한구역, etc.) to draw as VWorld WMS
   * tile overlays — see src/lib/airspace-layers.ts. */
  airspaceOverlayLayers?: AirspaceOverlayLayer[];
  /** Arbitrary UI (e.g. the layer toggle panel) absolutely positioned on top
   * of the map, inside the same relative wrapper. */
  mapOverlay?: ReactNode;
  /** 정적 구역 데이터(싱가포르·대만)를 지도에 색 다각형으로 그린다. 클릭은 지도로 통과시킨다. */
  staticZoneLayers?: StaticZoneMapLayer[];
  /** staticZoneLayers 의 데이터 출처 표기(HTML, Leaflet attribution 형식). */
  staticZoneAttribution?: string;
  /**
   * 지도를 움직이거나 확대·축소해 멈춘 뒤(약 0.3초 지나 한 번) 현재 화면 범위를 알려 준다.
   * 조각 파일로 나뉜 정적 구역(일본)을 화면에 맞춰 불러오는 데 쓰며, 넘기지 않으면 아무 일도 하지 않는다.
   */
  onViewChange?: (view: MapViewInfo) => void;
};

/** 지도 화면 범위(경도는 -180~180으로 정규화하지 않은 Leaflet 값 — 받는 쪽에서 필요하면 wrap). */
export type MapViewInfo = {
  south: number;
  west: number;
  north: number;
  east: number;
  zoom: number;
};

function AddAttribution({ text }: { text: string }) {
  const map = useMap();
  useEffect(() => {
    map.attributionControl.addAttribution(text);
    return () => {
      map.attributionControl.removeAttribution(text);
    };
  }, [map, text]);
  return null;
}

function ViewChangeWatcher({
  onViewChange,
}: {
  onViewChange?: (view: MapViewInfo) => void;
}) {
  const map = useMap();
  // 렌더마다 새 함수가 넘어와도 이벤트를 다시 걸지 않도록 최신 콜백만 ref 로 보관한다.
  const callbackRef = useRef(onViewChange);
  useEffect(() => {
    callbackRef.current = onViewChange;
  });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const handle = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const b = map.getBounds();
        callbackRef.current?.({
          south: b.getSouth(),
          west: b.getWest(),
          north: b.getNorth(),
          east: b.getEast(),
          zoom: map.getZoom(),
        });
      }, 300);
    };
    map.on("moveend", handle);
    return () => {
      map.off("moveend", handle);
      if (timer) clearTimeout(timer);
    };
  }, [map]);
  return null;
}

function RecenterOnChange({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lon], map.getZoom() < 10 ? 12 : map.getZoom());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon]);
  return null;
}

function ClickHandler({
  onMapClick,
}: {
  onMapClick?: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      // 지도를 옆으로 여러 바퀴 드래그한 뒤 클릭하면 Leaflet이 경도를
      // -180~180 범위 밖의 값(예: 241.89 = -118.11 + 360)으로 돌려줄 수
      // 있다 — wrap()으로 정규화하지 않으면 국가 판별(country-coder,
      // src/lib/country-info.ts)이 좌표를 인식하지 못해 "국가를 확인할 수
      // 없습니다"로 빠지는 등 이 좌표를 쓰는 모든 로직에 영향을 준다.
      const wrapped = e.latlng.wrap();
      onMapClick?.(wrapped.lat, wrapped.lng);
    },
  });
  return null;
}

export function FlightMap({
  latitude,
  longitude,
  faaBoundary,
  krBoundary,
  restricted,
  onMapClick,
  clickHintText,
  airspaceOverlayLayers,
  mapOverlay,
  staticZoneLayers,
  staticZoneAttribution,
  onViewChange,
}: FlightMapProps) {
  const zoneColor = restricted ? "#ef4444" : "#3b82f6";

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-lg border border-border sm:h-96">
      <MapContainer
        center={[latitude, longitude]}
        zoom={12}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterOnChange lat={latitude} lon={longitude} />
        <ClickHandler onMapClick={onMapClick} />
        {onViewChange ? <ViewChangeWatcher onViewChange={onViewChange} /> : null}
        <Marker position={[latitude, longitude]} icon={markerIcon} />

        {faaBoundary ? (
          <Polygon
            positions={faaBoundary}
            pathOptions={{ color: zoneColor, weight: 2, fillOpacity: 0.15 }}
          />
        ) : null}

        {krBoundary
          ? krBoundary.map((polygon, i) => (
              <Polygon
                key={i}
                positions={polygon}
                pathOptions={{
                  color: zoneColor,
                  weight: 2,
                  fillOpacity: 0.15,
                }}
              />
            ))
          : null}

        {staticZoneLayers?.map((layer) =>
          layer.positions.length > 0 ? (
            <Polygon
              key={`static-${layer.id}`}
              positions={layer.positions}
              pathOptions={{
                color: layer.color,
                weight: 1,
                fillColor: layer.color,
                fillOpacity: 0.22,
                interactive: false,
              }}
            />
          ) : null,
        )}
        {staticZoneLayers && staticZoneAttribution ? (
          <AddAttribution text={staticZoneAttribution} />
        ) : null}

        {airspaceOverlayLayers?.map((layer) => {
          const url = layer.wmsUrl ?? VWORLD_WMS_URL;
          if (!url) return null;
          return (
            <WMSTileLayer
              key={layer.id}
              url={url}
              layers={layer.wmsLayers}
              format="image/png"
              transparent
              version="1.3.0"
              uppercase
              attribution={layer.attribution}
            />
          );
        })}
      </MapContainer>

      {mapOverlay}

      {clickHintText ? (
        <div className="pointer-events-none absolute bottom-2 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-background/90 px-3 py-1 text-xs text-muted-foreground shadow">
          {clickHintText}
        </div>
      ) : null}
    </div>
  );
}
