#!/usr/bin/env python3
"""ED-269 구역 파일(노르웨이·룩셈부르크·핀란드)을 FlyDroneMap 정적 구역 형식으로 변환한다 (2026-12-07).

사용법: python3 -I build-ed269-zones.py <국가코드 no|lu|fi> <입력.json> <출력.json> [허용오차(도), 기본 0.0002]
출력 형식: {"zones":[{"c": 분류id, "n": 이름, "g": [다각형[링[[위도,경도],...]]]}], "asOf": 기준일, "count": N}

- 분류 id 는 ED-269 의 restriction(+reason) 로 정한다(src/lib/static-airspace.ts 의 ED269_CATEGORIES 와 동일해야 함).
  PROHIBITED → zProhibited / REQ_AUTHORISATION → zAuth<Reason> / CONDITIONAL → zCond<Reason> / NO_RESTRICTION 은 제외(허용 구역).
- 유효 기간(endDateTime)이 오늘보다 지난 구역은 제외한다.
- 좌표는 shapely 로 단순화(허용오차 도 단위, 위상 유지)하고 소수점 4자리(약 10m)로 줄인다.
"""
import json, sys, datetime
from shapely.geometry import Polygon

REASON = {"AIR_TRAFFIC": "Air", "SENSITIVE": "Sens", "NATURE": "Nature"}

def category(restriction, reasons):
    if restriction == "PROHIBITED":
        return "zProhibited"
    reason = REASON.get((reasons or ["OTHER"])[0], "Other")
    if restriction == "REQ_AUTHORISATION":
        return "zAuth" + reason
    if restriction == "CONDITIONAL":
        return "zCond" + reason
    return None  # NO_RESTRICTION 등

def expired(feature, today):
    ends = [a.get("endDateTime") for a in feature.get("applicability") or [] if a.get("endDateTime")]
    if not ends:
        return False
    return all(e[:10] < today for e in ends)

def strip_name(country, name):
    if country == "fi":
        for p in ("UAS-ilmatilavyöhyke ", "UAS-ilmatilavyohyke "):
            if name.startswith(p):
                return name[len(p):].strip()
    return name.strip()

def ring_latlon(ring, tol):
    return [[round(y, 4), round(x, 4)] for x, y in ring]

def convert(country, src, dst, tol):
    d = json.load(open(src, encoding="utf-8-sig"))
    feats = d["features"] if isinstance(d, dict) else d
    today = datetime.date.today().isoformat()
    zones, skipped = [], {"no_restriction": 0, "expired": 0, "bad_geom": 0}
    for f in feats:
        cat = category(f.get("restriction"), f.get("reason"))
        if cat is None:
            skipped["no_restriction"] += 1
            continue
        if expired(f, today):
            skipped["expired"] += 1
            continue
        polys = []
        for g in f.get("geometry", []):
            hp = g.get("horizontalProjection", {})
            if hp.get("type") != "Polygon":
                skipped["bad_geom"] += 1
                continue
            rings = hp["coordinates"]
            try:
                poly = Polygon(rings[0], rings[1:])
                if not poly.is_valid:
                    poly = poly.buffer(0)
                s = poly.simplify(tol, preserve_topology=True)
                parts = list(s.geoms) if s.geom_type == "MultiPolygon" else [s]
                for p in parts:
                    if p.is_empty or p.geom_type != "Polygon":
                        continue
                    polys.append([ring_latlon(p.exterior.coords, tol)] + [ring_latlon(h.coords, tol) for h in p.interiors])
            except Exception:
                skipped["bad_geom"] += 1
        if polys:
            zones.append({"c": cat, "n": strip_name(country, f.get("name", "")), "g": polys})
    out = {"zones": zones, "asOf": today, "count": len(zones)}
    with open(dst, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
    from collections import Counter
    print(country, "zones", len(zones), "skipped", skipped, dict(Counter(z["c"] for z in zones)))

if __name__ == "__main__":
    c, s, o = sys.argv[1], sys.argv[2], sys.argv[3]
    t = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0002
    convert(c, s, o, t)
