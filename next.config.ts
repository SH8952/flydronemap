import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Next.js가 browserslist 설정과 무관하게 항상 삽입하는 내부 폴리필 모듈
  // (next/dist/build/polyfills/polyfill-module)을 빈 파일로 치환 — 이미
  // browserslist에서 모던 브라우저만 지원하도록 설정했으므로(2026-09-14,
  // PageSpeed Insights "레거시 JavaScript" 진단 1차 반영) 실제 폴리필이
  // 전혀 필요하지 않은 상태에서 불필요하게 14KiB가 항상 다운로드되고
  // 있었음. 자세한 설명은 src/lib/empty-polyfill-module.js 참고.
  // ⚠️ 문서화되지 않은 Next.js 내부 경로에 의존하는 워크어라운드이므로
  // (vercel/next.js Discussion #64330, Issue #86785 참고), Next.js 버전을
  // 올릴 때 "레거시 JavaScript" 경고가 다시 나타나지 않는지 재확인 필요.
  turbopack: {
    resolveAlias: {
      "../build/polyfills/polyfill-module": "./src/lib/empty-polyfill-module.js",
      "next/dist/build/polyfills/polyfill-module": "./src/lib/empty-polyfill-module.js",
    },
  },
  // 2026-12-08 보안 응답 헤더(애드센스 신청 전 점검 반영). 광고·분석·지도 스크립트에
  // 영향이 없는 안전한 항목만 적용한다.
  //  - X-Content-Type-Options: 브라우저가 MIME 타입을 임의로 추측하지 못하게 함.
  //  - Referrer-Policy: 다른 사이트로 이동할 때 전체 주소 대신 출처(origin)만 전달.
  //  - X-Frame-Options: 다른 사이트가 이 사이트를 iframe 으로 끼워 넣는 것을 막음
  //    (같은 출처 iframe 은 허용 — 개발용 뷰포트 토글 등).
  //  - Permissions-Policy: 쓰지 않는 카메라·마이크만 끔. 위치(geolocation)는 현재 위치
  //    기능이 쓰므로 자기 사이트에서는 허용하고, 광고용 항목(browsing-topics 등)은
  //    건드리지 않는다.
  // ⚠️ Content-Security-Policy 는 애드센스·GA·지도 타일·동의 배너와 충돌해 광고/통계가
  //    깨질 위험이 커서 이번에는 적용하지 않음(필요하면 Report-Only 로 먼저 측정).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(self)",
          },
        ],
      },
    ];
  },
  images: {
    // 알리익스프레스 상품 이미지 도메인 — 상품마다 서브도메인 번호(a1, a2...)가
    // 달라질 수 있어 와일드카드로 등록 (2026-09-14, PageSpeed Insights 이미지
    // 전송 개선 진단 반영: 실제 렌더된 상품 이미지 URL을 로컬에서 직접 확인해
    // 도메인을 확정함). 쿠팡 상품 이미지 도메인은 아직 실제 값이 확인되지
    // 않아 이번에는 건드리지 않고 `unoptimized`를 유지함 — 도메인이 다르면
    // 잘못된 remotePatterns 때문에 이미지가 깨질 수 있으므로 확인 전까지 보류.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.aliexpress-media.com",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
