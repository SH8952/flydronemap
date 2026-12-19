/**
 * "국가별 드론 규정 안내" 신규 섹션(2026-09 협의, 미착수 상태에서 클라우드 전용
 * 클론으로 구현) 카탈로그. DJI FlySafe(fly-safe.dji.com)를 참고 모델로 사용자와
 * 합의한 범위:
 *   1) 기존 대시보드는 그대로 두고 별도 섹션/페이지로 신설
 *   2) 초기 지원국은 사이트가 이미 지원하는 4개 언어(en/ko/ja/es)에 대응하는
 *      미국·한국·일본·스페인 (2026-09-22: 지도 데이터가 있는 국가를 언어
 *      대응과 무관하게 넓히기로 하고 독일을 추가)
 *   3) 지도 데이터가 있는 미국(FAA)·한국(VWorld WMS)·스페인(ENAIRE ZGUAS,
 *      2026-09-07 추가)·독일(DIPUL WMS, 2026-09-22 추가)은 지도 색상 구역
 *      확인 방법을 안내하고, 아직 데이터가 없는 일본은 1차로 텍스트 요약 +
 *      공식 링크만 제공
 *
 * 이 파일은 번역되지 않는 구조적 데이터(국가 id, 지도 데이터 보유 여부, 공식
 * 링크 URL)만 담는다. 화면에 보이는 텍스트(국가명/규정 요약/링크 라벨)는 모두
 * messages/{locale}.json의 "Regulations" 네임스페이스에서 가져온다 — 다른
 * 정적 페이지(About/Guides 등)와 동일한 패턴.
 *
 * 주의: 이 페이지의 정보는 참고용 요약이며 법률 자문이 아니다. 실제 비행 전
 * 반드시 각국 공식 기관에서 최신 규정을 확인하도록 화면에 안내 문구를 둔다.
 */

export type RegulationCountryId =
  | "us"
  | "kr"
  | "jp"
  | "es"
  | "de"
  | "fr"
  | "ch"
  | "gb"
  | "ca"
  | "au"
  | "th"
  | "tw"
  | "sg"
  | "ph"
  | "hk";

export type RegulationLinkKey =
  | "official"
  | "registration"
  | "flightApproval"
  | "airspaceMap";

export type RegulationCountryDef = {
  id: RegulationCountryId;
  /** 이 사이트가 이미 실시간 공역 지도 오버레이 데이터를 가진 국가인지.
   * true: 홈 대시보드에서 위치 검색 시 색상 구역이 지도에 표시됨(미국 FAA,
   * 한국 VWorld WMS, 스페인 ENAIRE ZGUAS). false: 아직 지도 데이터 없음 —
   * 공식 링크만 안내. */
  hasMapData: boolean;
  /** 국가 선택 드롭다운에서 이 국가를 고르면 지도를 이동시킬 기준 좌표(수도). */
  capital: { latitude: number; longitude: number };
  links: { key: RegulationLinkKey; url: string }[];
  /** 이 국가 페이지 하단에 "관련 가이드"로 연결할 가이드 slug 목록(내부 링크 강화용).
   * 해당 언어에 없는 slug는 화면에서 자동으로 건너뜀. */
  relatedGuideSlugs: string[];
};

export const REGULATION_COUNTRIES: RegulationCountryDef[] = [
  {
    id: "us",
    relatedGuideSlugs: ["faa-part-107-explained", "what-is-laanc-and-why-it-matters", "understanding-us-airspace-classes"],
    hasMapData: true,
    capital: { latitude: 38.9072, longitude: -77.0369 },
    links: [
      { key: "official", url: "https://www.faa.gov/uas" },
      {
        key: "registration",
        url: "https://faadronezone.faa.gov/#/",
      },
      {
        key: "flightApproval",
        url: "https://www.faa.gov/uas/getting_started/laanc",
      },
    ],
  },
  {
    id: "kr",
    relatedGuideSlugs: [
      "korea-drone-license-and-registration-guide",
      "night-flying-rules-for-drone-pilots",
    ],
    hasMapData: true,
    capital: { latitude: 37.5665, longitude: 126.978 },
    links: [
      { key: "official", url: "https://drone.onestop.go.kr" },
      {
        key: "registration",
        url: "https://drone.onestop.go.kr",
      },
      {
        key: "flightApproval",
        url: "https://drone.onestop.go.kr",
      },
    ],
  },
  {
    id: "jp",
    relatedGuideSlugs: ["japan-mlit-drone-regulations-overview", "wind-gust-checklist-before-drone-flight"],
    hasMapData: false,
    capital: { latitude: 35.6762, longitude: 139.6503 },
    links: [
      {
        key: "official",
        url: "https://www.mlit.go.jp/koku/koku_ua_dips.html",
      },
      {
        key: "registration",
        url: "https://www.ossportal.dips.mlit.go.jp/portal/top/",
      },
    ],
  },
  {
    id: "es",
    relatedGuideSlugs: ["spain-drone-regulations-and-enaire-zguas-explained", "eu-easa-drone-regulations-basics"],
    hasMapData: true,
    capital: { latitude: 40.4168, longitude: -3.7038 },
    links: [
      {
        key: "official",
        url: "https://www.seguridadaerea.gob.es/es/ambitos/drones",
      },
      {
        key: "registration",
        url: "https://www.seguridadaerea.gob.es/en/ambitos/drones/registro-de-operador-de-drones-uas",
      },
    ],
  },
  {
    id: "de",
    relatedGuideSlugs: [
      "eu-easa-drone-regulations-basics",
      "do-you-need-drone-insurance-checklist",
    ],
    hasMapData: true,
    capital: { latitude: 52.52, longitude: 13.405 },
    links: [
      {
        key: "official",
        url: "https://www.lba.de/DE/Drohnen/Drohnen_node.html",
      },
      {
        key: "registration",
        url: "https://www.lba.de/DE/Drohnen/UAS_Betreiberregistrierung/UAS_Betreiberregistrierung_node.html",
      },
      // 2026-12-19: 관제권(CTR) 비행의 FVK 신청 안내 — DFS 공식 "Anträge und Genehmigungen" 페이지(신청 양식 ais.dfs.de 연결).
      {
        key: "flightApproval",
        url: "https://www.dfs.de/homepage/de/drohnenflug/antraege-und-genehmigungen/",
      },
      {
        key: "airspaceMap",
        url: "https://www.dipul.de",
      },
    ],
  },
  {
    id: "fr",
    relatedGuideSlugs: [
      "france-drone-regulations-and-dgac-restriction-map-explained",
      "eu-easa-drone-regulations-basics",
      "night-flying-rules-for-drone-pilots",
    ],
    hasMapData: true,
    capital: { latitude: 48.8566, longitude: 2.3522 },
    links: [
      {
        key: "official",
        url: "https://www.ecologie.gouv.fr/politiques-publiques/exploitation-drones-categorie-ouverte",
      },
      // DGAC 공식 페이지가 직접 링크한 AlphaTango 포털(운영자 등록).
      {
        key: "registration",
        url: "https://alphatango.aviation-civile.gouv.fr/login.jsp",
      },
      {
        key: "airspaceMap",
        url: "https://www.geoportail.gouv.fr/donnees/restrictions-uas-categorie-ouverte-et-aeromodelisme",
      },
    ],
  },
  {
    id: "ch",
    relatedGuideSlugs: [
      "switzerland-drone-regulations-and-foca-drone-map-explained",
      "eu-easa-drone-regulations-basics",
      "do-you-need-drone-insurance-checklist",
    ],
    hasMapData: true,
    capital: { latitude: 46.948, longitude: 7.4474 },
    links: [
      { key: "official", url: "https://www.bazl.admin.ch/de/drohnen" },
      {
        key: "registration",
        url: "https://bazl.admin.ch/en/registration-drone-operator",
      },
      // BAZL 지리적 비행 제한 페이지가 직접 링크한 연방 드론 지도(map.geo.admin.ch).
      {
        key: "airspaceMap",
        url: "https://map.geo.admin.ch/#/map?lang=en&topic=aviation&layers=ch.bazl.einschraenkungen-drohnen&bgLayer=ch.swisstopo.pixelkarte-grau",
      },
    ],
  },
  {
    id: "gb",
    relatedGuideSlugs: [
      "remote-id-requirements-explained",
      "packing-a-drone-travel-bag-checklist",
      "do-you-need-drone-insurance-checklist",
    ],
    hasMapData: false,
    capital: { latitude: 51.5074, longitude: -0.1278 },
    links: [
      { key: "official", url: "https://www.caa.co.uk/drones/" },
      {
        key: "registration",
        url: "https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/registering-to-fly-drones-and-model-aircraft/",
      },
      {
        key: "airspaceMap",
        url: "https://nats-uk.ead-it.com/cms-nats/opencms/en/uas-restriction-zones/",
      },
    ],
  },
  {
    id: "ca",
    relatedGuideSlugs: [
      "flying-near-wildfires-drone-restrictions",
      "flying-drones-in-national-parks-rules",
      "checks-before-flying-near-an-airport",
    ],
    hasMapData: false,
    capital: { latitude: 45.4215, longitude: -75.6972 },
    links: [
      { key: "official", url: "https://tc.canada.ca/en/aviation/drone-safety" },
      {
        key: "registration",
        url: "https://tc.canada.ca/en/aviation/drone-safety/registering-your-drone",
      },
      {
        key: "airspaceMap",
        url: "https://nrc.canada.ca/en/drone-tool/",
      },
    ],
  },
  {
    id: "au",
    relatedGuideSlugs: [
      "night-flying-rules-for-drone-pilots",
      "flying-drones-in-national-parks-rules",
      "checks-before-flying-near-an-airport",
    ],
    hasMapData: false,
    capital: { latitude: -35.2809, longitude: 149.13 },
    links: [
      { key: "official", url: "https://www.casa.gov.au/drones" },
      {
        key: "registration",
        url: "https://www.casa.gov.au/drones/drone-registration",
      },
    ],
  },
  // 2026-12-03 1차 확대(아시아 여행 인기국). 지도 데이터는 없어 요약·핵심 규정·체크리스트·공식 링크만 제공.
  // 사이트맵에는 ko·en만 포함(sitemap.ts의 NEW_REGULATION_IDS).
  {
    id: "th",
    relatedGuideSlugs: [
      "do-you-need-drone-insurance-checklist",
      "packing-a-drone-travel-bag-checklist",
      "night-flying-rules-for-drone-pilots",
    ],
    hasMapData: false,
    capital: { latitude: 13.7563, longitude: 100.5018 },
    links: [
      { key: "official", url: "https://www.caat.or.th" },
      { key: "registration", url: "https://uasportal.caat.or.th" },
      { key: "flightApproval", url: "https://anyregis.nbtc.go.th" },
    ],
  },
  {
    id: "tw",
    relatedGuideSlugs: [
      "packing-a-drone-travel-bag-checklist",
      "night-flying-rules-for-drone-pilots",
    ],
    hasMapData: false,
    capital: { latitude: 25.033, longitude: 121.5654 },
    links: [
      { key: "official", url: "https://www.caa.gov.tw/article.aspx?a=188&lang=1" },
      { key: "registration", url: "https://drone.caa.gov.tw/en-US" },
    ],
  },
  {
    id: "sg",
    relatedGuideSlugs: [
      "remote-id-requirements-explained",
      "vlos-bvlos-explained",
      "packing-a-drone-travel-bag-checklist",
      "checks-before-flying-near-an-airport",
    ],
    hasMapData: false,
    capital: { latitude: 1.3521, longitude: 103.8198 },
    links: [
      { key: "official", url: "https://www.caas.gov.sg/unmanned-aircraft/" },
      { key: "registration", url: "https://www.caas.gov.sg/unmanned-aircraft/registration-deregistration/" },
      { key: "airspaceMap", url: "https://www.caas.gov.sg/unmanned-aircraft/no-fly-zones-and-ua-flying-areas/" },
    ],
  },
  {
    id: "ph",
    relatedGuideSlugs: [
      "night-flying-rules-for-drone-pilots",
      "vlos-bvlos-explained",
      "packing-a-drone-travel-bag-checklist",
    ],
    hasMapData: false,
    capital: { latitude: 14.5995, longitude: 120.9842 },
    links: [
      { key: "official", url: "https://www.caap.gov.ph/rpas-regulations/" },
      { key: "registration", url: "https://caap.gov.ph/rpa-registration-2" },
      { key: "flightApproval", url: "https://www.caap.gov.ph/types-of-operations/" },
    ],
  },
  {
    id: "hk",
    relatedGuideSlugs: [
      "do-you-need-drone-insurance-checklist",
      "packing-a-drone-travel-bag-checklist",
      "why-rain-is-dangerous-for-drone-flights",
    ],
    hasMapData: false,
    capital: { latitude: 22.3193, longitude: 114.1694 },
    links: [
      { key: "official", url: "https://www.cad.gov.hk/english/sua_overview_regulatoryreq.html" },
      { key: "registration", url: "https://esua.cad.gov.hk/web/?lang=en_US" },
      { key: "airspaceMap", url: "https://esua.cad.gov.hk/web/droneMap?lang=en_US" },
    ],
  },
];

/**
 * 국가 페이지 하단 "함께 볼 나라" — 나라마다 직접 고른 비교 대상(2~4곳). 화면 문구는 messages의
 * Regulations.countries.<id>.alsoSeeLead / alsoSee.<대상 id> 에 나라 쌍마다 따로 쓰여 있다.
 * 고르는 기준: 같은 틀을 쓰는 이웃(예: EU 회원국), 같은 쟁점을 다르게 푸는 나라(예: 보험·등록 기준),
 * 여행 경로가 겹치는 나라. 대상을 바꾸면 해당 messages 키도 같이 바꿔야 한다(없는 키는 화면에서 건너뜀).
 */
export const ALSO_SEE_COUNTRIES: Record<RegulationCountryId, RegulationCountryId[]> = {
  us: ["kr", "ca", "gb"],
  kr: ["jp", "tw", "us"],
  jp: ["kr", "tw", "hk"],
  es: ["fr", "de", "ch"],
  de: ["es", "fr", "ch"],
  fr: ["es", "de", "gb"],
  ch: ["fr", "de", "es"],
  gb: ["fr", "ca", "au"],
  ca: ["us", "gb", "au"],
  au: ["ca", "sg", "gb"],
  th: ["sg", "ph", "hk"],
  tw: ["jp", "kr", "hk"],
  sg: ["hk", "th", "ph", "au"],
  ph: ["th", "sg"],
  hk: ["sg", "tw", "jp", "th"],
};

/**
 * 국가 목록 허브(/regulations)의 지역 묶음. 지역 제목·소개는 messages의 Regulations.regions.<키>.
 * 모든 국가가 정확히 한 지역에 속해야 한다(아래 검증 스크립트가 확인).
 */
export const REGULATION_REGIONS: { key: "americas" | "europe" | "asiaPacific"; countries: RegulationCountryId[] }[] = [
  { key: "americas", countries: ["us", "ca"] },
  { key: "europe", countries: ["gb", "fr", "de", "es", "ch"] },
  { key: "asiaPacific", countries: ["kr", "jp", "tw", "hk", "sg", "th", "ph", "au"] },
];

export function getRegulationCountry(
  id: string,
): RegulationCountryDef | undefined {
  return REGULATION_COUNTRIES.find((c) => c.id === id);
}

/**
 * 국가별 요약을 작성할 때 직접 열어 확인한 공식 자료(2026-10-12, 보강 2026-10-23). 요약 문구를 고치거나
 * 새 국가를 추가할 때는 이 목록과 확인일(REGULATIONS_VERIFIED_ON)도 함께 갱신할 것.
 * 화면에는 페이지 하단에 작은 글씨로 표시된다(번역하지 않는 고유 명칭·주소만 둔다).
 */
export const REGULATIONS_VERIFIED_ON = "2026-10-23";

/**
 * 국가별 확인일 — 여기에 있는 국가는 위 전역 확인일 대신 이 날짜를 화면에 표시한다.
 * 전역 확인일을 올리면 다른 국가도 그날 재확인한 것처럼 보이므로, 새로 추가·재확인한
 * 국가만 이 목록에 따로 적는다(2026-11-02: 프랑스·스위스는 DGAC·BAZL 공식 페이지를
 * 이 날짜에 직접 열어 확인하고 작성).
 */
export const REGULATIONS_VERIFIED_ON_BY_COUNTRY: Partial<
  Record<RegulationCountryId, string>
> = {
  fr: "2026-11-02",
  ch: "2026-11-02",
  // 2026-12-19: 국가 규정 최신화 — 아래 7개국은 새로 반영한 내용의 근거 페이지(공식 자료·보도)를 이 날짜에 직접 열어 확인.
  // 대만은 근거 페이지를 이번에 다시 열지 못해(민항국 본 사이트 robots 제한) 기존 확인일을 유지.
  kr: "2026-12-19",
  de: "2026-12-19",
  ca: "2026-12-19",
  // 2026-12-08: 일본은 MLIT 등록 포털(영문)·DIPS 2.0 안내·비행 허가 안내 페이지를 직접 열어 DIPS 2.0 항목을 보강.
  jp: "2026-12-19",
  // 2026-12-03: 1차 확대 5개국(각 공식 페이지를 이 날짜에 직접 열어 확인하고 작성)
  // 2026-12-07: 신청 전 점검 2차 — 태국·싱가포르·필리핀·홍콩은 공식 페이지를 다시 열어 보강.
  // 대만은 드론 포털만 열람 가능했고(민항국 본 사이트는 robots 제한) 기존 확인일을 유지.
  th: "2026-12-19",
  tw: "2026-12-03",
  sg: "2026-12-07",
  ph: "2026-12-19",
  hk: "2026-12-19",
};

export function getRegulationVerifiedOn(id: RegulationCountryId): string {
  return REGULATIONS_VERIFIED_ON_BY_COUNTRY[id] ?? REGULATIONS_VERIFIED_ON;
}

export const REGULATION_SOURCES: Record<
  RegulationCountryId,
  { name: string; url: string }[]
> = {
  us: [
    { name: "FAA — Recreational Flyers", url: "https://www.faa.gov/uas/recreational_flyers" },
    { name: "FAA — Become a Drone Pilot (Part 107)", url: "https://www.faa.gov/uas/commercial_operators/become_a_drone_pilot" },
    { name: "FAA — LAANC", url: "https://www.faa.gov/uas/getting_started/laanc" },
  ],
  kr: [
    { name: "드론원스톱 (국토교통부)", url: "https://drone.onestop.go.kr" },
    { name: "서울특별시 — 드론 비행 제한구역 안내", url: "https://news.seoul.go.kr/gov/archives/549810" },
    { name: "서울특별시 — 비행금지구역 내 미승인 드론, 9월 17일부터 처벌 강화(한국교통안전공단 안내)", url: "https://news.seoul.go.kr/gov/?p=580601" },
  ],
  jp: [
    { name: "国土交通省 — 無人航空機の飛行ルール", url: "https://www.mlit.go.jp/koku/koku_fr10_000042.html" },
    { name: "国土交通省 — 無人航空機登録制度", url: "https://www.mlit.go.jp/koku/info/index.html" },
    { name: "国土交通省 — DIPS 2.0", url: "https://www.mlit.go.jp/koku/koku_ua_dips.html" },
    { name: "MLIT — Unmanned Aircraft Registration Web Portal (English)", url: "https://www.mlit.go.jp/koku/drone/en/" },
    { name: "国土交通省 — 人口集中地区のうち工業専用地域の飛行(令和8年7月1日施行告示)", url: "https://www.mlit.go.jp/common/002009881.pdf" },
    { name: "警察庁 — 小型無人機等飛行禁止法関係(令和8年改正)", url: "https://www.npa.go.jp/bureau/security/kogatamujinki/index.html" },
    { name: "防衛省 — 小型無人機等飛行禁止法関係(対象防衛関係施設の周辺約1,000m)", url: "https://www.mod.go.jp/j/presiding/law/drone/index.html" },
  ],
  es: [
    { name: "AESA — Registro de operador de drones/UAS", url: "https://www.seguridadaerea.gob.es/en/ambitos/drones/registro-de-operador-de-drones-uas" },
    { name: "AESA — Zonas geográficas de UAS", url: "https://www.seguridadaerea.gob.es/en/ambitos/drones/zonas-geograficas-de-uas" },
    { name: "AESA — Training of UAS/drones pilots in the 'open' category", url: "https://www.seguridadaerea.gob.es/en/node/1531" },
    { name: "AESA — Drone/UAS class marking and direct remote identification (2024)", url: "https://www.seguridadaerea.gob.es/en/node/2821" },
  ],
  de: [
    { name: "LBA — Betreiberregistrierung", url: "https://www.lba.de/DE/Drohnen/UAS_Betreiberregistrierung/UAS_Betreiberregistrierung_node.html" },
    { name: "LBA — FAQ Drohnen", url: "https://www.lba.de/DE/Drohnen/FAQ/Uebersicht_FAQ_node.html" },
    { name: "DFS — Anträge und Genehmigungen (Flüge in Kontrollzonen, NfL 2026-1-3960)", url: "https://www.dfs.de/homepage/de/drohnenflug/antraege-und-genehmigungen/" },
    { name: "DFS Aviation Services — New regulations for drone flights in controlled airspace in Germany (NfL 2026-1-3981)", url: "https://dfs-as.aero/en/new-regulations-for-drone-flights-in-controlled-airspace-in-germany/" },
  ],
  fr: [
    { name: "DGAC — Exploitation de drones en catégorie ouverte", url: "https://www.ecologie.gouv.fr/politiques-publiques/exploitation-drones-categorie-ouverte" },
    { name: "DGAC — Formation catégorie ouverte UAS", url: "https://www.ecologie.gouv.fr/politiques-publiques/formation-categorie-ouverte-uas" },
    { name: "Géoportail — Restrictions UAS catégorie ouverte et aéromodélisme", url: "https://www.geoportail.gouv.fr/donnees/restrictions-uas-categorie-ouverte-et-aeromodelisme" },
    { name: "SIA — Données zones géographiques UAS (ED-269)", url: "https://www.sia.aviation-civile.gouv.fr/produits-numeriques-en-libre-disposition/donnees-zones-geographiques-uas.html" },
  ],
  ch: [
    { name: "BAZL — Flugregeln für Drohnen", url: "https://www.bazl.admin.ch/de/flugregeln-drohnen" },
    { name: "BAZL — Registration as a drone operator", url: "https://bazl.admin.ch/en/registration-drone-operator" },
    { name: "BAZL — Ausbildung und Zertifikate für Fernpiloten", url: "https://www.bazl.admin.ch/de/fernpiloten" },
    { name: "BAZL — Geografische Flugeinschränkungen", url: "https://www.bazl.admin.ch/de/geografische-flugeinschraenkungen" },
    { name: "BAZL — Häufig gestellte Fragen zu Drohnen (FAQ)", url: "https://www.bazl.admin.ch/de/faq-drohnen" },
  ],
  gb: [
    { name: "CAA — Registering to fly drones and model aircraft", url: "https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/registering-to-fly-drones-and-model-aircraft/" },
    { name: "CAA — Where you can fly", url: "https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/where-you-can-fly/" },
    { name: "CAA — Class marks", url: "https://www.caa.co.uk/drones/open-category/getting-started-with-drones-and-model-aircraft/class-marks/" },
    { name: "CAA — The Drone and Model Aircraft Code (March 2026)", url: "https://www.caa.co.uk/media/csmfqbs1/the-drone-code-march-2026.pdf" },
  ],
  ca: [
    { name: "Transport Canada — Basic operations", url: "https://tc.canada.ca/en/aviation/drone-safety/learn-rules-you-fly-your-drone/drone-operation-categories-pilot-certificates/basic-operations" },
    { name: "Transport Canada — Drone operation categories and pilot certificates", url: "https://tc.canada.ca/en/aviation/drone-safety/learn-rules-you-fly-your-drone/drone-operation-categories-pilot-certificates" },
    { name: "Transport Canada — Registering your drone", url: "https://tc.canada.ca/en/aviation/drone-safety/registering-your-drone" },
    { name: "Transport Canada — Where to fly your drone", url: "https://tc.canada.ca/en/aviation/drone-safety/learn-rules-you-fly-your-drone/where-fly-your-drone" },
    { name: "Transport Canada — 2025 Summary of changes to Canada's drone regulations", url: "https://tc.canada.ca/en/aviation/drone-safety/2025-summary-changes-canada-drone-regulations" },
    { name: "Transport Canada — Keep your drone pilot skills up to date (24-month recency)", url: "https://tc.canada.ca/en/aviation/drone-safety/drone-pilot-licensing/keep-your-drone-pilot-skills" },
  ],
  au: [
    { name: "CASA — Drone safety rules", url: "https://www.casa.gov.au/drones/drone-rules/drone-safety-rules" },
    { name: "CASA — Drone weight categories and requirements", url: "https://www.casa.gov.au/drones/operator-accreditation-certificate/drone-weight-categories-and-requirements" },
    { name: "CASA — Flying near airports", url: "https://www.casa.gov.au/drones/drone-rules/flying-near-airports" },
    { name: "CASA — Registration", url: "https://www.casa.gov.au/drones/drone-registration" },
  ],
  th: [
    { name: "Thailand Government — Flying a Drone in Thailand: Updated Guide for Tourists (from 6 Feb 2026)", url: "https://thailand.go.th/issue-focus-detail/flying-a-drone-in-thailand--updated-guide-for-tourists-from-6-feb-2026" },
    { name: "Thailand Government — Updated Guide for Tourists Regarding Flying a Drone in Thailand", url: "https://thailand.go.th/issue-focus-detail/updated-guide-for-tourists-regarding-flying-a-drone-in-thailand" },
    { name: "Tourism Authority of Thailand (TAT) — Flying a Drone in Thailand: Updated Guide for Tourists", url: "https://www.tatnews.org/2026/06/flying-a-drone-in-thailand-updated-guide-for-tourists/" },
    { name: "The Nation (news report on the CAAT announcement) — Thailand tightens drone rules from May 17, 2026", url: "https://www.nationthailand.com/news/general/40066155" },
  ],
  tw: [
    { name: "交通部民用航空局 — 無人機專區", url: "https://www.caa.gov.tw/article.aspx?a=188&lang=1" },
    { name: "民航局 — 第99條之14 遙控無人機操作規範", url: "https://www.caa.gov.tw/article.aspx?a=2430&lang=1" },
    { name: "民航局 — 第99條之12 外國人", url: "https://www.caa.gov.tw/article.aspx?a=2428&lang=1" },
    { name: "民航局 — 第99條之13 活動區域", url: "https://www.caa.gov.tw/article.aspx?a=2429&lang=1" },
    { name: "民航局 — 第118條之1~之3 罰則", url: "https://www.caa.gov.tw/article.aspx?a=2435&lang=1" },
    { name: "Remotely Piloted Aircraft Management Information System (CAA)", url: "https://drone.caa.gov.tw/en-US" },
  ],
  sg: [
    { name: "CAAS — Unmanned Aircraft", url: "https://www.caas.gov.sg/unmanned-aircraft/" },
    { name: "CAAS — Requirements for flying unmanned aircraft", url: "https://www.caas.gov.sg/unmanned-aircraft/requirements-for-flying-ua/" },
    { name: "CAAS — Operator and activity permits", url: "https://www.caas.gov.sg/unmanned-aircraft/operator-and-activity-permits/" },
    { name: "CAAS — UA registration and deregistration", url: "https://www.caas.gov.sg/unmanned-aircraft/registration-deregistration/" },
    { name: "CAAS — No-fly zones and UA flying areas", url: "https://www.caas.gov.sg/unmanned-aircraft/no-fly-zones-and-ua-flying-areas/" },
  ],
  ph: [
    { name: "CAAP — Philippine Civil Aviation Regulations (RPAS)", url: "https://www.caap.gov.ph/rpas-regulations/" },
    { name: "CAAP — Remotely Piloted Aircraft Registration", url: "https://caap.gov.ph/rpa-registration-2" },
    { name: "CAAP — Remotely Piloted Aircraft Controller Certificate", url: "https://www.caap.gov.ph/rpa-controller-certificate/" },
    { name: "CAAP — Types of Operations", url: "https://www.caap.gov.ph/types-of-operations/" },
    { name: "CAAP — PCAR Part 11, Aerial Work and Operating Limitations (July 2025 Edition)", url: "https://www.caap.gov.ph/wp-content/uploads/2025/07/PART-11-Aerial-Work-and-Operating-Limitations-for-Non-Type-Certificated-Aircraft.pdf" },
  ],
  hk: [
    { name: "CAD — Regulatory Requirements (small unmanned aircraft)", url: "https://www.cad.gov.hk/english/sua_overview_regulatoryreq.html" },
    { name: "CAD — General Safety Guidelines for Flying SUA", url: "https://www.cad.gov.hk/english/sua_safetyreg_safetyguidelines.html" },
    { name: "CAD — Tips for Visitors", url: "https://cad.gov.hk/english/sua_tipsforvisitors.html" },
    { name: "CAD — AC-014 Permission for Category C Small Unmanned Aircraft Operations", url: "https://www.cad.gov.hk/documents/AC-014.pdf" },
  ],
};
