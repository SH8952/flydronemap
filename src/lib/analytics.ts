/**
 * GA4 맞춤 이벤트 전송 헬퍼 (2026-12-07).
 *
 * share-button.tsx의 trackShare와 같은 방식이다: window.gtag가 없으면 조용히 건너뛴다.
 * 동의 모드(Consent Mode v2)와 개발자 제외는 레이아웃의 GA 초기화 스크립트가 처리한다 —
 * dev_exclude 쿠키가 있으면 ga-disable 플래그가 켜져 이벤트가 전송되지 않고, EEA·영국·스위스
 * 방문자는 동의 전까지 analytics_storage가 거부 상태다. 이 헬퍼는 그 설정을 바꾸지 않는다.
 * 개인정보(검색어, 위치 좌표, 상품명)는 보내지 않고 국가 id·상품 id 같은 식별 불가 값만 보낸다.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsParams = Record<string, string | number | boolean>;

export function trackEvent(name: string, params: AnalyticsParams = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try {
    window.gtag("event", name, params);
  } catch {
    // 분석 전송 실패는 화면 동작에 영향을 주지 않는다.
  }
}
