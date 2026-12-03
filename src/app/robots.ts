import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /airspace/ 는 지도 표시용 데이터 파일(JSON)이라 검색엔진이 수집할 필요가 없다(2026-12-03).
      disallow: ["/api/", "/airspace/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
