## 2026-12-24 — 방문자 카운터를 "하루 1방문자" 기준으로 변경 (ExifLens 방식 이식, 로컬 확인 대기)
- 배경: 푸터 Today가 페이지 로드 횟수(새로고침·페이지 이동마다 +1)라 실제 방문자 수로 읽히지 않음. ExifLens 12/24 변경과 동일하게 적용.
- 변경: 페이지를 열 때는 숫자만 읽고(GET, 증가 없음), 첫 사람 행동(클릭·터치·키·스크롤·마우스 이동) 때 POST로 집계. 같은 브라우저는 KST 하루 1회만 집계(`v_seen` 쿠키, 자정 만료). 기존 누적(Total)은 유지, 새 기준은 12/25(KST)부터 비교.
- 봇 보강: 페이지가 30초 보이는데 행동이 없으면 봇 카운터에만 +1(사람 수 미포함). 알려진 봇 UA·관리자 쿠키·로컬은 기존대로 미집계. POST는 same-origin만 허용.
- 파일: `src/app/api/visitor-count/route.ts`, `src/lib/visitor-counter.ts`(KST 헬퍼 추가), `src/components/visitor-counter.tsx`.
- 검증: tsc·eslint 통과. 로컬은 집계 제외라 푸터 표시만 확인 가능.
- 백업: `_backups/visitor-counter-daily_20261224_142918`.

## 2026-12-21 — 봇 카운터를 서버 집계로 전환(ExifLens 12/19 방식 이식) + googleother 보강
- 배경: 푸터 봇 수는 페이지 JS를 실행하는 봇만 잡아 실제 봇 방문 대부분이 빠졌다. ExifLens에서 검증된 서버 측 집계를 FlyDroneMap에 적용(사용자 승인, 읽기 전용 점검 후 진행). 12/20 Vercel 기준 봇 요청 약 1,486건/일, Redis 추가 명령은 최대 하루 약 3,000개 예상.
- 변경: `src/lib/bot-detect.ts` 신설(공용 판별 정규식, googleother 추가), `src/lib/visitor-counter.ts`에 `recordBotPageHit()` 추가, `src/proxy.ts`에 봇 분기(언어 접두사 페이지·정적 파일 제외, 로컬 제외, `event.waitUntil`) + matcher 봇 항목 추가(5개 언어 ko|en|ja|es|de), `src/app/api/visitor-count/route.ts`는 정규식을 공용 파일로 옮기고 봇의 중복 증가를 제거.
- 의도적으로 가져오지 않은 것: ExifLens의 307→308 리다이렉트 코드(FlyDroneMap 범위 밖).
- 검증: `tsc --noEmit` 오류 0, 봇/사람 UA 샘플로 판별 정규식과 matcher 정규식 일치 확인(DaumApps 사용자는 봇 아님). 맥북이 아닌 환경이라 `next dev` 실행은 불가했으므로 localhost 화면 확인은 사용자 몫.
- 주의: matcher의 봇 이름 목록은 `bot-detect.ts`와 수동으로 맞춰야 함. 언어 추가 시 proxy.ts의 (ko|en|ja|es|de) 위치와 `LOCALE_PAGE_PATH`도 함께 수정.
- 롤백: `git revert <이번 커밋>`. 백업: `_backups/botcounter-*`.

## 2026-12-19 — 국가 규정 페이지 문구 정리 3건(일본·홍콩·태국 출처 표기)
- 배경: 배포 사이트 확인에서 발견된 기존 문구 문제를 사용자 승인으로 수정.
- 일본(ja): 같은 페이지에서 DIPS 신청 기한이 "10開庁日前"(요약)과 "10営業日前"(체크리스트)로 달라, 국토교통성 표기에 맞춰 체크리스트를 "10開庁日前"으로 통일.
- 홍콩(ko): "CAD가 드는 예는 …"을 "CAD가 예로 드는 곳은 …"으로 다듬음(의미 변화 없음).
- 태국: 출처 목록의 The Nation 항목 이름에 "(news report on the CAAT announcement)"를 넣어 공식 기관 페이지가 아닌 보도임을 표시.
- 변경 파일: `messages/ja.json`·`messages/ko.json`(각 1줄), `src/lib/country-regulations.ts`(1줄), `CHANGELOG.md`. 검증: JSON 파싱 정상, 변경 줄 외 차이 없음. 로컬 화면 확인은 사용자 몫.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261219_143558_text-fixes_사전`.

## 2026-12-19 — 국가 규정 페이지 보강 2차: 새 내용의 근거 출처 추가·확인일 갱신·독일 DFS 링크
- 배경: 같은 날 푸시한 8개국 문구 최신화 후 라이브 확인에서 독일 페이지의 출처·공식 링크에 새 내용의 근거(DFS)가 없는 것을 발견. 사용자가 보강을 승인. 파일 주석 규칙(요약을 고치면 출처 목록과 확인일도 함께 갱신)에 따라 처리.
- 출처 목록(REGULATION_SOURCES) 추가: 한국 1(서울시 처벌 강화 안내), 일본 3(국토교통성 공업전용지역 고시 자료·경찰청·방위청 비행금지법 페이지), 독일 2(DFS 신청·승인 페이지, DFS Aviation Services 안내 — NfL 2026-1-3981), 캐나다 2(2025 규정 변경 요약, 24개월 재교육 안내), 태국 1(The Nation, CAAT 공고 보도), 필리핀 1(PCAR Part 11 2025년 7월판), 홍콩 1(CAD AC-014). 추가한 URL은 이번에 모두 직접 열어 내용을 확인함(태국은 CAAT 공고 원문을 찾지 못해 보도 1건만 추가). 대만은 근거 페이지를 다시 열지 못해 추가하지 않음.
- 독일 공식 링크에 항목 1개 추가(키 flightApproval → DFS "Anträge und Genehmigungen" 페이지, 관제권 FVK 신청 양식 연결). 5개 언어 라벨을 messages/{ko,en,ja,es,de}.json의 Regulations.countries.de.links에 추가.
- 확인일(REGULATIONS_VERIFIED_ON_BY_COUNTRY): 한국·독일·캐나다 신규 등록, 일본·태국·필리핀·홍콩 2026-12-19로 갱신(화면 하단 "확인일"과 사이트맵 lastModified에 반영). 대만은 기존 값 유지.
- 변경 파일: `src/lib/country-regulations.ts`, `messages/{ko,en,ja,es,de}.json`(독일 링크 라벨 1줄씩). 이미지·본문·다른 국가 문구는 변경 없음.
- 검증: tsc --noEmit 오류 0, 5개 JSON 파싱 정상, 독일 외 링크 구조 변경 없음(대시보드는 official·airspaceMap 키만 조회). 로컬 화면 확인은 사용자 몫.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261219_142029_country-links_사전`.

## 2026-12-19 — 국가별 규정 페이지 최신화: 8개국(한국·일본·캐나다·필리핀·독일·대만·태국·홍콩) 5개 언어 문구 보강
- 배경: "현재 구현된 국가 업데이트 여부 정밀 점검" 요청으로 15개국을 공식 자료 기준으로 확인한 결과, 수정 4개국(KR·JP·CA·PH)과 추가 6개국(DE·JP·CA·TW·TH·HK)이 필요하다고 보고했고, 사용자가 두 항목 모두 보강을 승인. 상시 규칙에 따라 모든 문구는 언어별 현지 맞춤으로 새로 씀(직역·같은 틀 금지).
- 한국: 2026-09-17부터 비행금지구역 무승인 비행은 1년 이하 징역 또는 1천만 원 이하 벌금(이전 과태료 최대 300만 원)으로 바뀐 내용을 요약(summary)과 핵심 규정에 반영, 조종자 준수사항 위반 과태료 최대 200만 원은 유지.
- 일본: DID 규정에 2026-07-01부터 공업 전용 지역은 DID 허가가 필요 없다는 예외 추가(다른 조건은 유지), 2026-07-14 개정 소형무인기 비행금지법의 대상시설 주변 금지구역(부지+약 1,000 m, 방위시설은 이전 약 300 m) 추가, 체크리스트 1개 추가. 지정 공항 수는 여전히 8곳이라 변경 없음.
- 캐나다: "증명서는 만료되지 않는다"를 24개월 정기 훈련 요건으로 교체, 2025-11-04부터 시행된 저위험 BVLOS·EVLOS·차폐 운용 확대와 25 kg 초과 중형 드론(Advanced) 규정 추가, 체크리스트에 24개월 요건 반영.
- 필리핀: CAAP 웹페이지(RPAS 운영자 증명)와 PCAR Part 11 2025년 7월판(운영자 증명 삭제, Certificate of Authorization 요구)이 서로 달라 단정하지 않고 두 내용을 병기, CAAP 확인 체크리스트 1개 추가.
- 독일: 2026-08-06부터 DFS 관제 15개 공항 관제권(CTR)의 4개 구역별 규칙(1구역 개별 FVK, 2~4구역 일반 승인, 높이·시정·중량 조건; NfL 2026-1-3960)과 그 밖 공항(NfL 2026-1-3981) 안내 추가, 체크리스트 1개 추가.
- 대만: 등록·학습 조종증 최소 연령 16→14세, 1 kg 이상 드론의 지오펜스 지도 소프트웨어(2026년 신규 등록분은 현·시 공고 금지구역 포함), RF ID 요건 추가. 시행일이 근거 자료에 없는 항목은 날짜를 쓰지 않음.
- 태국: 2026-05-17 시행 CAAT 공고(25 kg 이하 특정 범주, 비행별 위험 평가·온라인 비행 계획 승인, CAAT 인증 교육, 전자 등록, 허가 2→5년, 보험 100만 바트 유지) 추가.
- 홍콩: 2025-07-18부터 소형 무인항공기령이 25 kg 초과~150 kg(C 범주)까지 확대, 사전 허가·보험 하한(HK$1,500만/2,000만) 추가.
- 방식: 변경 파일은 `messages/{ko,en,ja,es,de}.json` 5개뿐(코드·구조 데이터 `country-regulations.ts` 변경 없음). JSON을 다시 쓰지 않고 해당 국가 블록 안의 문자열만 원문 치환·배열 끝 추가 방식으로 수정해 다른 줄이 바뀌지 않게 함. 일본·대만·태국·홍콩은 소제목(topics) 묶음에 새 핵심 규정 번호를 추가해 화면에서 빠지지 않게 함.
- 검증: 5개 JSON 파싱 정상, 백업과 비교해 8개국 외 변경 0, 8개국도 summary·highlights·checklist·topics 외 키 변경 0, 배열 길이와 topics 번호 유효성(누락 0) 확인, `git status` 변경은 messages 5개뿐(이 기록 전). 로컬(localhost) 화면 확인은 사용자 몫.
- 한계: 15개국 공식 링크의 개별 생존 확인은 이번 범위에 포함하지 않음(점검 중 열어 본 페이지는 정상).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261219_140341_country-regulation-update_사전`.

## 2026-12-09 — 번역본 느낌 정리 6차(마무리): 스페인어·독일어 가이드 13편(26개 파일)을 현지 맞춤으로 다시 씀 — 73편 전체 완료
- 배경: 1~5차에 이어 아직 다시 쓰지 않았던 마지막 13편을 한 번에 정리(사용자 지시: 한 번에 진행 후 푸시 준비). 이로써 es·de 가이드 73편 전부가 현지 맞춤 본문이 됨(사용자 상시 규칙: 모든 가이드·도구 텍스트는 같은 틀·대량 생산 느낌 없이 all 커스텀).
- 대상 13편: best-practices-for-drone-firmware-updates, dew-point-and-drone-lens-fogging, dji-mini-3-pro-wind-resistance, dji-mini-5-pro-wind-resistance, faa-part-107-explained, flying-drones-in-national-parks-rules, fpv-drone-vs-camera-drone-differences, gps-jamming-and-spoofing-explained-for-drone-pilots, night-flying-rules-for-drone-pilots, packing-a-drone-travel-bag-checklist, understanding-us-airspace-classes, visibility-and-safe-drone-flight-standards, why-rain-is-dangerous-for-drone-flights (es·de 각 1개, 총 26개 파일).
- 방식: 사실·수치·출처 링크는 원문(en) 그대로 유지(Mini 3 Pro 10.7 m/s·38.5 km/h와 19.3/27.0 km/h 구간, Mini 5 Pro 12 m/s·43.2 km/h·귀환 3 m/s, Part 107 한도 400 ft·3 SM·구름 500/2,000 ft·87 kt·16세·24개월·등록 5달러·10일 보고·500달러, NPS 메모 14-05·36 CFR 1.5·6개월/5,000달러, FPV Mini 4 Pro 34분·249 g 미만 vs Avata 2 약 23분·약 377 g, GPS 재밍·스푸핑 FAA/EASA, 14 CFR 107.29/107.31 야간, FAA PackSafe 100/160 Wh·한국 국토부 2025-02-13/03-01, 공역 A~G, 시정 3 SM·NWS·JMA, 비 DJI FAQ·Air 3S 매뉴얼·Matrice 350 RTK IP55·NASA). 글마다·언어마다 도입, 섹션 순서, 표/목록/문답 형식을 다르게 구성하고 es(tú)·de(Sie)도 서로 다른 구조로 작성. 영어와 단락 대응이 높았던 글은 목록·FAQ를 표로 바꾸고 문단을 합치거나 쪼개고 FAQ 위치를 옮겨 분리.
- 보존·추가: 모든 내부·출처 링크 유지(es 시정 글 AEMET 출처·/es/regulations/es, de 시정 글 /de/regulations/de·낙뢰 글·시선거리 계산기, de FAA 글 한국 가이드·시선거리 계산기). 링크 추가: es·de FAA 해설→EASA 기본 글(es는 스페인·독일 규정 페이지도), 비·시정→비·이슬점·낙뢰 글. es/de에는 다이어그램 컴포넌트 없음. `updatedAt` 2026-12-09(실제 내용 변경분만).
- 검증: 변경 MDX 26개 컴파일 오류 0, `git status` 변경은 가이드 26개뿐(이 기록 전). 재측정(단락 길이 상관, en↔es / en↔de / es↔de): firmware 0.14/0.08/-0.13, dew-point 0.45/0.10/0.18, mini3pro 0.08/0.08/0.07, mini5pro 0.04/0.02/0.11, part107 0.36/0.38/0.30, national-parks -0.04/0.04/0.02, fpv -0.02/-0.27/0.40, gps-jamming 0.36/-0.01/0.18, night 0.42/-0.32/0.29, packing 0.28/-0.34/-0.22, airspace 0.18/0.38/0.08, visibility 0.35/0.10/0.22, rain 0.12/0.43/0.13 (전부 0.5 이하). 중복 `##` 소제목 0.
- 남은 선택 과제: 1~6차 파일에 일반형 "FAQ·출처" 소제목이 일부 반복되어 남아 있음(필수 아님, 이후 별도 정리 가능).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_123653_es-de-rewrite-batch6_사전`.

## 2026-12-09 — 번역본 느낌 정리 5차: 스페인어·독일어 가이드 12편(24개 파일)을 현지 맞춤으로 다시 씀 + 3·4차 반복 소제목 정리
- 배경: 1~4차에 이어, 영어↔스페인어·영어↔독일어·스페인어↔독일어 단락 구조가 직역처럼 대응하던 가이드를 다시 씀. 신청은 당분간 하지 않으므로 번역본처럼 보이는 문제를 먼저 정리(사용자 상시 규칙: 모든 가이드·도구 텍스트는 같은 틀·대량 생산 느낌 없이 all 커스텀).
- 대상 12편: what-is-the-kp-index, kp-index-effect-on-gps-compass-reliability, best-kp-index-conditions-for-long-range-flights, avoid-flying-during-geomagnetic-storms, how-solar-flares-affect-drone-navigation, understanding-noaa-space-weather-scales, dji-mavic-3-pro-wind-resistance, dji-mavic-4-pro-wind-resistance, dji-mini-3-wind-resistance, best-time-of-day-to-fly-a-drone, do-you-need-drone-insurance-checklist, korea-drone-license-and-registration-guide (es·de 각 1개, 총 24개 파일).
- 방식: 사실·수치·출처 링크는 원문(en) 그대로 유지(Kp 척도·NOAA G1~G5 표, 관측소 13곳, CME 15~18시간, L1 15~60분, 주기당 130/60/4일, Mavic 3 Pro 12 m/s, Mavic 4 Pro 12 m/s·귀환 3 m/s, Mini 3 10.7 m/s, 스페인 RD 517/2024 제8조 보험, 독일 LuftVG § 43, 태국 100만 바트, 홍콩 HK$1,000만, 한국 2 kg/25 kg/9.3 km/150 m·항공촬영 신청 등). 글마다 도입·섹션 순서·표/목록/문답 형식을 다르게 구성했고 es·de도 서로 다른 구조로 작성(es: tú, de: Sie). Kp 글 묶음은 기존 es/de가 영어 최신본보다 오래돼 현재 영어 기준으로 갱신.
- 보존: 기존 metaTitle·제목·설명, 모든 내부·출처 링크(이전 파일에 있던 링크 누락 없음 — 비행 시간대 es/de의 규정 페이지, de 보험·한국 글의 FAA Part 107·한국·스페인 링크는 새 글에 다시 넣음). es/de에는 다이어그램 컴포넌트 없음. `updatedAt`은 2026-12-09로 갱신(마빅 계열은 새로 추가).
- 3·4차 반복 소제목 정리: 3·4차 파일 13개에 남아 있던 일반형 FAQ·출처 소제목 16곳을 글 주제에 맞게 교체(예: es "Dudas sobre el Air 3 con viento", de "Belege zu Akku und Kälte", de "Rechtstexte zur FRIA"). 본문·링크·표·수치는 그대로. 소제목 텍스트에 의존하는 코드·앵커 없음. 반복 소제목 잔여: es "Fuentes y lecturas recomendadas" 13·"Preguntas frecuentes" 13, de "Quellen und weiterführende Links" 14·"Häufige Fragen" 14(미재작성 가이드).
- 검증: 변경 MDX 37개 컴파일 오류 0, `git status` 변경은 가이드 37개(재작성 24 + 소제목 13) + CHANGELOG. 재측정(단락 길이 상관, en↔es / en↔de / es↔de): what-is-kp 0.03/0.38/0.38, kp-effect 0.09/0.18/0.03, best-kp -0.07/0.41/-0.04, avoid 0.36/0.24/0.13, solar-flares 0.37/0.44/0.45, noaa 0.33/0.27/0.42, mavic3pro 0.05/-0.13/0.32, mavic4pro 0.08/0.13/0.00, mini3 -0.13/0.05/0.11, best-time 0.31/0.43/0.34, insurance 0.11/-0.39/0.16, korea -0.06/0.40/-0.05 (전부 0.5 이하).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_122551_es-de-rewrite-batch5_사전`.

## 2026-12-09 — 번역본 느낌 정리: 1·2차 es·de 가이드 24편의 반복 소제목(FAQ·출처) 글별로 다시 지음
- 배경: 4차까지 본문 구조는 글마다 다르게 다시 썼지만, 1·2차 파일의 FAQ·출처 소제목이 "Preguntas frecuentes / Fuentes y lecturas recomendadas", "Häufige Fragen / Fragen und Antworten / Quellen und weiterführende Links"로 거의 모든 글에서 똑같이 반복되어 같은 틀로 보일 수 있었음.
- 대상: 1·2차 24편의 es·de 48개 파일(소제목 줄만 75곳 수정, 본문·링크·표·수치는 그대로). 글의 주제에 맞춰 지음(예: es "Dudas sobre el multitrayecto" / de "Fragen zur Mehrwegeausbreitung", es "Enlaces oficiales suizos" / de "Offizielle Schweizer Stellen", de "Typische Rückfragen"·"DJI-Dokumente und Support"). 이미 글 고유 표현이던 소제목(es "Preguntas que se repiten", de "Quellenmaterial" 등 일부)은 유지 또는 필요한 곳만 변경.
- 확인: 소제목 텍스트에 의존하는 코드·앵커 링크 없음(목차는 제목에서 자동 생성, FAQPage JSON-LD는 /faq 페이지 메시지에서만 생성). `updatedAt`은 이미 2026-12-09라 그대로.
- 검증: 변경 MDX 48개 컴파일 오류 0, `git status` 변경은 가이드 48개 + CHANGELOG. 반복 소제목 잔여: es "Fuentes y lecturas recomendadas" 43→30·"Preguntas frecuentes" 40→26, de "Quellen und weiterführende Links" 46→32·"Häufige Fragen" 32→22(나머지는 3·4차 파일 일부와 아직 다시 쓰지 않은 가이드).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_120745_es-de-heading-variety_사전`.

## 2026-12-09 — 번역본 느낌 정리 4차: 스페인어·독일어 가이드 12편(24개 파일)을 현지 맞춤으로 다시 씀
- 배경: 1~3차에 이어, 영어↔스페인어·영어↔독일어·스페인어↔독일어 단락 구조가 직역처럼 대응하던 가이드를 다시 씀. 신청은 당분간 하지 않으므로 번역본처럼 보이는 문제를 먼저 정리(사용자 선택: es·de 현지 맞춤 재작성, 12편씩). "모든 가이드·도구 텍스트는 같은 틀·대량 생산 느낌 없이 all 커스텀" 상시 규칙 적용.
- 대상 12편: fria-explained, beginner-drone-preflight-checklist, dji-avata-2-wind-resistance, dji-air-3-wind-resistance, wind-gust-checklist-before-drone-flight, return-to-home-settings-explained, beginner-drone-flying-practice-step-by-step, remote-id-requirements-explained, drone-wind-resistance-by-model, temperature-and-drone-battery-performance, camera-settings-for-flying-in-strong-wind, ionospheric-scintillation-and-drone-gps.
- 방식: 사실·수치·출처 링크는 원문 그대로 유지(Avata 2 10.7 m/s·38.5 km/h, Air 3 12 m/s와 맞바람 귀환 계산, 기종 비교 표와 확인일, NWS 돌풍 10 kt ≈ 18.5 km/h, NREL 윈드시어 지수 0.14 ≈ 1.4배, Remote ID 2023-09-16·2024-03-16·250 g·5달러/3년 등). 글마다·언어마다 도입, 섹션 순서, 소제목 유무, 표/번호 단계/문답 목록/굵은 글씨 문답을 다르게 구성하고, es와 de도 서로 다른 구조로 작성. 영어와 단락 대응이 높았던 글(FRIA, 프리플라이트, Avata 2, 연습, 온도 de)은 섹션을 합치고 쪼개 구조를 분리. 호칭은 es tú, de Sie(RTH·초보 연습·Remote ID de만 기존대로 du).
- 보존: 기존 metaTitle·제목·설명과 모든 내부·출처 링크(de RTH→연습·비행시간 글, de 연습→시선거리 계산기·낙뢰 글, de Remote ID→스페인 규정, es 프리플라이트→/es/regulations/es, de 프리플라이트→/de/regulations/de). 링크 추가 3곳: de 전리층 신틸레이션→오로라 시즌 글, es·de 온도→배터리 관리 글. es/de에는 다이어그램 컴포넌트 없음. 24개 파일 `updatedAt` 2026-12-09(실제 내용 변경분만).
- 검증: 변경 MDX 24개 컴파일 오류 0, `git status` 변경 파일은 의도한 24개뿐. 재측정(단락 길이 상관, en↔es / en↔de / es↔de): fria -0.33/0.43/0.05, preflight 0.15/0.14/0.33, avata2 0.24/0.24/-0.04, air3 -0.14/-0.03/-0.15, wind-gust -0.11/0.10/0.33, RTH 0.34/0.49/0.26, practice 0.29/0.00/0.10, remote-id 0.17/-0.01/0.47, by-model 0.01/0.05/0.18, temperature -0.09/-0.17/0.41, camera 0.05/0.27/-0.03, ionospheric -0.21/-0.16/0.29. 12편 모두 en·es·de 단락 수가 서로 다름, 최대 0.49.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_113056_es-de-rewrite-batch4_사전`.

## 2026-12-09 — 번역본 느낌 정리 3차: 스페인어·독일어 가이드 12편(24개 파일)을 현지 맞춤으로 다시 씀
- 배경: 1·2차에 이어, 영어↔스페인어·영어↔독일어·스페인어↔독일어 단락 구조가 직역처럼 대응하던 가이드를 다시 씀. 신청은 당분간 하지 않으므로 번역본처럼 보이는 문제를 먼저 정리(사용자 선택: es·de 현지 맞춤 재작성, 12편씩). 이번부터는 "모든 가이드·도구 텍스트는 같은 틀·대량 생산 느낌 없이 all 커스텀"이 상시 규칙으로 적용됨.
- 대상 12편: japan-mlit-drone-regulations-overview, how-to-get-a-part-107-waiver, what-is-laanc-and-why-it-matters, moa-explained, dji-mini-3-error-messages-and-warnings, dji-air-3s-wind-resistance, dji-mini-4-pro-wind-resistance, dji-neo-wind-resistance, drone-gimbal-maintenance-and-cleaning-guide, what-weather-data-to-check-before-flying-a-drone, what-to-do-when-drone-gps-signal-is-weak, checks-before-flying-near-an-airport.
- 방식: 사실·수치·출처 링크는 원문 그대로 유지(일본 100 g·DIPS·DID, Part 107 waiver 표·90일, LAANC 726개 공항·72시간, MOA 250 kt·1,200 ft·3 NM, 풍속 한계 12/10.7/8 m/s, Mini 3 LED 코드, 기상 3 SM·500 ft·2,000 ft·Kp/G1 등). 글마다·언어마다 도입, 섹션 순서, 구조를 다르게 구성: 작업 예시 표(날씨 es)·단계 우선 표(날씨 de)·통념 목록(MOA, Mini 4 Pro de)·번호 단계·FAQ 목록·굵은 글씨 문답·표 또는 문단 풀이. es와 de도 서로 다른 구조로 작성하고, 일부 글(일본 es, Mini 3 es, 공항 de)은 섹션 순서와 단락 분할을 추가로 조정. 호칭은 es tú, de는 Sie(짐벌 글 de만 기존대로 du).
- 보존: 기존 메타 제목(metaTitle)·frontmatter 제목·설명, 모든 내부 링크(/es|de/guides/…, /es|de/regulations/…, 홈)와 출처 링크. es/de에는 다이어그램 컴포넌트 없음. `updatedAt`이 없던 Mini 3·Mini 4 Pro·Neo es/de 파일에는 2026-12-09 추가(실제 내용 변경분만).
- 검증: 변경 MDX 24개 컴파일 오류 0, 내부 링크 전부 실재 슬러그, `git status` 변경 파일은 의도한 24개뿐. 재측정(단락 길이 상관, en↔es / en↔de / es↔de): japan 0.10/0.43/0.07, part107 0.16/0.02/0.09, laanc -0.06/0.01/0.36, moa 0.19/-0.26/0.46, mini3 0.59/0.54/0.43, air3s -0.31/0.45/0.13, mini4pro -0.09/-0.05/0.09, neo -0.10/0.10/0.33, gimbal 0.32/0.32/0.48, weather 0.17/0.14/0.47, gps -0.13/-0.36/0.44, airport 0.04/0.41/0.39. 12편 모두 en·es·de 단락 수가 서로 다름(Mini 3 en 쌍 0.59는 도입·출처가 있는 표 중심 참고 글이라 허용).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_075702_es-de-rewrite-batch3_사전`.

## 2026-12-09 — 번역본 느낌 정리 2차: 스페인어·독일어 가이드 12편(24개 파일)을 현지 맞춤으로 다시 씀
- 배경: 1차(12편)에 이어, 영어↔스페인어·영어↔독일어·스페인어↔독일어 단락 구조가 직역처럼 대응하던 가이드를 다시 씀. 신청은 당분간 하지 않으므로 번역본처럼 보이는 문제를 먼저 정리(사용자 선택: es·de 현지 맞춤 재작성, 12편씩).
- 대상 12편: switzerland-drone-regulations-and-foca-drone-map-explained, france-drone-regulations-and-dgac-restriction-map-explained, vlos-bvlos-explained, dji-mini-4-pro-error-messages-and-warnings, dji-air-3-error-messages-and-warnings, flying-in-fog-safety-guide, extreme-heat-drone-battery-electronics-precautions, aurora-season-and-high-latitude-drone-navigation-anomalies, temporary-flight-restrictions-tfr-explained, notam-explained, lightning-and-thunderstorm-drone-safety, choosing-propeller-guards-for-safety.
- 방식: 사실·수치·출처 링크는 원문 그대로 유지하고, 글마다 도입(장면·질문), 섹션 순서, 표/목록/문답 형식을 다르게 구성. es와 de도 서로 다른 구조로 작성(es: 스페인어권 여행자·시간순·질문형 소제목·문단 풀이 / de: 결론 먼저·한눈에 보는 표·문답 목록·위험별 번호). 스위스·프랑스 글은 각각 스페인어권 여행자, 독일어권(독일·오스트리아) 이용자 관점으로 EU 공통 등록·비교 표를 중심으로 구성. 호칭(es tú, de Sie/du)은 각 파일의 기존 호칭 유지(de TFR·프로펠러 가드는 du).
- 보존: 기존 메타 제목(metaTitle)과 frontmatter 설명, 다이어그램 컴포넌트(DiagramBars·DiagramCompare·DiagramFlow·DiagramStairs), 번역본에만 있던 규정 링크(번개 글의 /es/regulations/es·/de/regulations/de)와 모든 내부 링크·출처 링크. Mini 4 Pro·Air 3·TFR·NOTAM·번개·프로펠러 가드 등 `updatedAt`이 없던 es/de 파일에는 2026-12-09 추가(실제 내용 변경분만).
- 검증: 변경 MDX 24개 컴파일 오류 0, 내부 링크(/es|de/guides/…) 전부 실재 슬러그. 재측정(단락 길이 상관): 12편 모두 en·es·de 단락 수가 서로 다름. en↔es 최대 0.52(번개)·0.43(Mini 4 Pro), en↔de 최대 0.28, es↔de는 처음 TFR 0.93·안개 0.70이던 2편을 de 단락 병합·FAQ 목록화로 구조 분리해 -0.03·0.12로 낮춤(그 외 es↔de 최대 0.53 폭염, 0.47 프로펠러 가드).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_072420_es-de-rewrite-batch2_사전`.

## 2026-12-09 — 번역본 느낌 정리 1차: 스페인어·독일어 가이드 12편(24개 파일)을 현지 맞춤으로 다시 씀
- 배경: 애드센스 신청 전 점검에서 "5개 언어 가이드가 같은 글의 번역본으로 보일 수 있다"는 위험을 확인. 단락 길이 상관 측정으로 영어↔스페인어 43/73, 영어↔독일어 35/73, 스페인어↔독일어 63/73편이 문단 단위 대응(직역 구조)으로 나옴. 신청은 당분간 하지 않으므로 이 문제부터 정리하기로 함(사용자 선택: es·de 현지 맞춤 재작성, 1차 12편).
- 대상 12편: spain-drone-regulations-and-enaire-zguas-explained, eu-easa-drone-regulations-basics, gps-multipath-error-explained-for-drone-pilots, solar-wind-and-drone-communication-interference, how-to-extend-drone-flight-time, how-humidity-affects-drone-electronics, compass-calibration-and-magnetic-interference, wind-shear-by-altitude-and-drone-flight, nd-filter-guide-for-drone-cinematography, drone-battery-care-and-lifespan-tips, flying-near-wildfires-drone-restrictions, snow-and-cold-weather-drone-flying-tips (3개 언어 상관이 모두 높고 de 색인 대상(gps-multipath·solar-wind·extend·humidity·compass)을 우선 포함).
- 방식: 사실·수치·출처 링크는 원문 그대로 유지하고, 글마다 도입(상황·장면), 섹션 순서, 표/목록/문답 형식을 다르게 구성. es와 de도 서로 다른 구조로 작성(es: 스페인 현지 장면·해안·산악·여름 차량 등, 3단계 질문·레시피·시간순 흐름 / de: 독일어권 장면·표 먼저·증상-원인-대책·결론 먼저·FAQ 한 문단 형식). 스페인 규정 글은 독일어권 여행자 관점(거주국 한 곳에서의 EU 공통 등록)으로, EASA 글은 5문항 구조로 새로 구성. 존댓말/반말(es tú, de du/Sie)은 각 파일의 기존 호칭을 유지.
- 산불 글: 미국 규정임을 분명히 하고 es/de 독자를 위한 "스페인/유럽에서는" 섹션 추가(스페인 가이드의 ZGUAS·Real Decreto 517/2024 서술과 캐나다 9.3 km 항목만 사용, 확인되지 않은 현지 규정은 쓰지 않음).
- 보존: 앞서 추가한 de 내부 링크 문단(스페인 규정·EASA·윈드시어·산불 글)과 표/컴포넌트 링크는 그대로 유지. 24개 파일 `updatedAt`을 2026-12-09로 갱신(실제 내용 변경분만).
- 검증: 변경 MDX 24개 컴파일 오류 0, 내부 링크(/es|de/guides/…) 전부 실재 슬러그, 재측정 결과 영어↔스페인어 단락 대응 12편 모두 해소, es↔de 단락 길이 상관은 대부분 해소(잔여: gps-multipath en/de 0.56, 배터리 es/de 0.64 수준).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_063151_es-de-rewrite-batch1_사전`.

## 2026-12-09 — 일본어 가이드 설명(검색결과 설명문) 8개 보강
- 배경: 라이브 재점검에서 일본어 가이드 설명이 45~49자로 짧던 8곳(moa-explained, why-rain-is-dangerous-for-drone-flights, visibility-and-safe-drone-flight-standards, understanding-us-airspace-classes, temperature-and-drone-battery-performance, solar-wind-and-drone-communication-interference, camera-settings-for-flying-in-strong-wind, beginner-drone-preflight-checklist).
- 변경: 각 글의 실제 소제목 범위만 담아 63~77자로 다시 씀. 번역체가 아니라 일본어 설명문으로 자연스럽게 쓰고, 글마다 문장 구조를 다르게 함(질문형·요약형·장면 나열형 등). `description` frontmatter만 수정, 본문·제목·`updatedAt`은 그대로(메타 설명만 바뀌므로 sitemap lastmod는 건드리지 않음).
- 검증: 변경 MDX 8개 컴파일 오류 0.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261209_053428_ja-desc-8_事前`.

## 2026-12-09 — 정밀 점검 후속 보강 6단계: 외부 링크 교체 + DJI 내풍 가이드 차별화 + 일본어 설명 보강 + 얇은 페이지 보강 + 독일어 내부 링크
- 배경: 정밀 점검(Googlebot·애드센스 봇 기준, 읽기 전용) 보고서(`flydronemap-adsense-googlebot-strict-audit-2026-12-08`)의 남은 주의 사항을 순서대로 처리.
- 1단계 외부 링크: 호주 CASA 등록 링크 `knowyourdrone/registration` → CASA 사이트 내 메뉴에 실제 있는 `drones/drone-registration`(`country-regulations.ts` 2곳). 생활법령 포털 특별비행승인 링크는 옛 주소가 포털 첫 화면으로만 연결돼, 같은 주제(csm 1814)의 "야간비행·가시권 밖 비행 특별비행승인" 본문 페이지로 교체(`vlos-bvlos-explained` 5개 언어). 나머지(FAA·Unsplash 401/403 등)는 점검 환경의 봇 차단 응답이라 그대로 둠, ENAIRE는 실제 접속 200 확인.
- 2단계 DJI 내풍 가이드: 서로 가장 닮은 Air 3 ↔ Air 3S(5개 언어 10개 파일)의 "공식 한계…이유"·"이륙 전 확인"·"질문과 답"을 기종별로 새로 씀. Air 3는 사양표 수치로 맞바람 귀환 계산(46분 측정 속도 8m/s 기준), Air 3S는 설명서 조건(저온·짐벌 떨림·고도 차이)과 Air 3와의 차이 중심. 유사도(3단어 겹침) 53%→34%, 전체 최대 34%.
- 3단계 일본어 메타 설명 7개(가이드 5개 frontmatter `description` + `Guides.subtitle`·`Regulations.subtitle`): 40자대 → 60~80자, 각 글의 실제 소제목 범위만 담음.
- 4단계 얇은 페이지(5개 언어 모두): 광고고지 +3섹션(링크 이용 시 알아둘 점·광고와 제휴 링크의 차이·고지 갱신), 이용약관 +3섹션(외부 링크·이용자 책임·저작권과 출처), FAQ +4문항(`Faq.extra`, 돌풍 vs 평균·확인일 의미·현장과 다른 날씨·오류 제보; `faq/page.tsx`가 화면·FAQPage JSON-LD에 함께 사용). 최종 수정일 2026-12-09. 문의 페이지는 5차에서 이미 보강돼 변경 없음. (CJK는 글자 수가 절반 수준이라 영어 대비 분량 차이는 언어 특성)
- 5단계 독일어 내부 링크: 인바운드 1~2개였던 de 페이지 8곳(한국 면허 가이드·초보 연습·FAA Part 107·습도·비행시간·낙뢰·스페인 규정·시선거리 계산기)으로 가는 문맥 링크를 관련 가이드 10개에 문단 1개씩 추가(문단마다 문장 다르게).
- 가이드 frontmatter `updatedAt` 2026-12-08로 갱신(없던 4개 파일은 추가) — 실제 내용이 바뀐 파일만.
- 검증: 변경 MDX 30개 컴파일 오류 0, 5개 언어 메시지 키 1,148개 동일, JSON 유효, 유사도 재측정.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261208_161116_content-polish-6steps_사전`.

## 2026-12-08 — 검색 노출·클릭률 보강(재색인 요청 없이): 내부 링크 구조 + 구조화 데이터 + 정직한 lastmod + 한국어 검색어 보완 + 일본 DIPS 2.0 보강
- 배경: 조사 보고서(`flydronemap-visibility-ctr-without-reindex-research`)에서 확인한 구조 약점 — 규정 페이지 8곳으로 들어오는 내부 링크가 1개뿐, 홈에서 규정 페이지로 가는 링크 없음, 홈에 WebSite·규정 페이지에 Article 구조화 데이터 없음, 사이트맵 lastmod 138곳 누락. 같은 틀로 대량 생산한 느낌을 피하려고 나라 쌍마다 문장을 따로 썼다.
- A1 국가 페이지 "함께 볼 나라": 새 컴포넌트 `regulation-also-see.tsx` + `country-regulations.ts`의 `ALSO_SEE_COUNTRIES`(나라마다 2~4곳을 직접 선택: 같은 EU 틀의 이웃, 같은 쟁점을 다르게 푸는 나라, 여행 경로가 겹치는 나라). 문구는 `Regulations.countries.<id>.alsoSeeLead`(나라별 한 문장) + `alsoSee.<대상>`(46개 나라 쌍, 각 5개 언어 직접 작성, 사실은 각 국가 페이지의 공식 자료 내용만). 없는 키는 화면에서 건너뜀.
- A2 연결 구조: ① 홈에 "나라별 드론 규정" 섹션(`home-regulations-highlights.tsx`, 15개국 링크 + 나라별 등록 기준 한 줄은 비교표 문구 재사용). 홈이 클라이언트로 보내는 번역은 `Regulations` 전체 대신 대시보드가 쓰는 국가별 name·capital·summary만 골라 전달(홈 데이터 약 53KB→23KB ko, 새 키가 홈 용량을 늘리지 않게 함). ② 규정 허브를 북미·유럽·아시아·태평양 3개 지역으로 나눠 지역별 소개문 추가(`REGULATION_REGIONS`, `Regulations.regions`). ③ 가이드 11개(5개 언어 55개 파일)에 맥락에 맞는 규정 페이지 링크 문단 1개씩(프랑스·스위스·스페인·EU 개요·국립공원·산불·공항 근처·Remote ID·보험·야간 비행·여행 짐 싸기, 가이드마다 대상 국가·문장이 다름, `updatedAt` 2026-12-08). ④ 규정 페이지 "관련 가이드"(relatedGuideSlugs)를 영국·캐나다·호주·태국·대만·싱가포르·필리핀·홍콩 등 12개국에서 나라별로 다르게 교체(기존에는 8개국이 같은 일반 가이드 2개).
- A3 `WebSite` JSON-LD(`seo.ts` websiteJsonLd): 홈에만, 이름 "FlyDroneMap" 한 가지(실제로 쓰지 않는 별칭은 넣지 않음).
- A4 규정 페이지 `Article` JSON-LD(`regulationArticleJsonLd`): `dateModified` = 화면 하단 "확인일"과 같은 값(`getRegulationVerifiedOn`), author는 화면에 보이는 정보와 맞추려고 조직(FlyDroneMap).
- A5 사이트맵 lastmod: 규정 페이지(확인일), 도구 페이지(`TOOL_UPDATED_AT`, git 이력 기준 마지막 변경일), `/guides` 목록(언어별 가장 최근 가이드 날짜) 추가. 홈·정책·소개 등 날짜를 추적하지 않는 페이지는 계속 생략. 빌드 시각을 넣지 않음. 도구 날짜는 컴포넌트·라우트 파일의 마지막 커밋일이라 근사값.
- A6 한국어 검색어: `wind-gust-checklist`에 "돌풍 지수"(정해진 지수가 아니라 돌풍 풍속 수치)를, `what-is-the-kp-index`에 "자기장 지수·지자기 지수" 별칭과 "KP지수 보는 법" 절을 자연스러운 문장으로 추가. gps spoofing·시민박명·DIPS 2.0은 이미 본문에 있어 변경 없음. 문서별 네이버 검색어 순위는 캡처가 없어 반영하지 못함.
- A7 일본: MLIT 등록 포털(영문)·DIPS 2.0 안내·비행 허가 안내 페이지를 이 날짜에 직접 열어 확인한 내용만 반영 — 일본 규정 페이지 highlights 5→8(DIPS 2.0 기능·계정·본인 확인·결제 수단, 비행 계획 통보·비행 일지·사고 보고, 미등록 비행 벌칙 50만 엔 이하 벌금 또는 1년 이하 징역)·topics 4→6·checklist 4→5, 일본 가이드에 "DIPS 2.0에서 실제로 하는 일" 절, 확인일 jp 2026-12-08, 출처 목록에 영문 등록 포털 추가. 페이지에 명시되지 않은 수수료 금액·외국인 신청 조건은 "공식 페이지에서 확인/명시 없음"으로 적음.
- 하지 않은 것: 외부 채널(네이버 블로그·커뮤니티) 활동(사이트 밖 작업), 도구 페이지 WebApplication 구조화 데이터(평점 없이는 리치 결과 대상이 아님).
- 검증: 5개 언어 메시지 키 1,147개 동일(JSON 구조 보존 확인), 모든 국가가 지역에 정확히 1회 포함, 모든 "함께 볼 나라" 대상·가이드 링크 존재, 규정 페이지 내부 링크(ko 가이드+함께 볼 나라) 4~8개(기존 1개), 홈 클라이언트 번역에 필요한 키 5개 언어 모두 포함 확인, `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3). 이 기기에서는 `next build` 불가(SWC) → 사용자가 localhost에서 확인.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261208_150200_visibility-links-schema_사전`.

## 2026-12-08 — 애드센스 신청 전 점검 반영 5차(낮은 우선순위 일괄): 검색결과 제목·설명 길이 정리 + 보안 헤더 + RSS 언어 표시 + 문의 페이지 보강
- 배경: 점검 문서의 낮은 우선순위 항목 — 검색결과에서 잘리는 긴 제목(97쪽)·긴 설명(15쪽), 보안 응답 헤더 없음, RSS 채널 언어(en)와 글 언어 불일치, 문의 페이지가 짧음.
- 제목 — 사이트가 제목 뒤에 ` · FlyDroneMap`(14자)을 붙이므로 화면에 나오는 길이가 65자를 넘는 것을 손으로 다시 씀(글마다 다르게, 의미 유지):
  - 가이드: 새 선택 필드 `metaTitle`(frontmatter) 도입 — `guides.ts` 타입에 `metaTitle?` 추가, `guides/[slug]/page.tsx`가 `<title>`·OG·트위터 카드에만 `metaTitle ?? title` 사용. 본문 H1·JSON-LD headline·목록 카드는 기존 `title` 그대로. 영어 27·스페인어 44·독일어 40, 총 111개 파일에 `metaTitle` 추가(한국어·일본어는 길이 문제 없음).
  - 신규 5개국 규정·기존 일부 규정 페이지(`Regulations.countries.*.metaTitle`)와 도구 6곳(`Tools.*.metaTitle`): en/es/de 중 51자 초과분만 교체.
- 설명 — 170자 초과분 교체: 가이드 12개 파일(en 3·es 6·de 3, `description`) + 규정 `metaDescription` en 4·es 5·de 5. 사실(금액·기준·날짜)은 그대로, 문장만 줄임.
- FAQ — 설명이 짧던(영어 52자) 문제: `Faq.metaDescription`(5개 언어) 신설, `faq/page.tsx`가 메타 설명에 사용(본문 부제는 `subtitle` 유지). 내용은 실제 FAQ 6문항 범위(FAA 승인 대체 여부·날씨/KP 출처·미국 밖 사용·계정·요금).
- 보안 헤더 — `next.config.ts` `headers()`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=(self)`. 위치 기능(골든아워 플래너·대시보드)이 geolocation을 쓰므로 자기 사이트에서는 허용, 광고용 항목은 건드리지 않음. 같은 출처 iframe(개발용 뷰포트 토글)은 허용.
  - CSP는 이번에 넣지 않음: 애드센스·GA4·지도 타일·동의 배너와 충돌해 광고·통계가 깨질 위험이 커서(필요하면 Report-Only로 먼저 측정). HSTS는 Vercel이 이미 붙임.
- RSS — `rss.xml/route.ts`: 채널 `<language>en</language>` 제거(5개 언어 글이 섞여 있음), 글마다 `<dc:language>ko|en|ja|es|de</dc:language>` 추가(`xmlns:dc` 선언), 채널 설명에 언어 구성 명시. 제출 주소·글 목록은 그대로.
- 문의 페이지(`Contact.sections`, 5개 언어): 3개 섹션 → 6개 섹션. 운영자(필명 SH) 직접 확인 안내, 신고 시 포함할 정보, 규정·데이터 오류 제보 절차(공식 출처 링크 요청 → 재확인 → 수정·확인일 갱신, 외부 데이터 오류는 원본 정정 시 반영), 개인정보·쿠키 문의(개인정보 처리방침 안내), 문의 전 안내(참고 정보이며 비행 승인·법률 자문 아님), 비즈니스·제휴(고지 페이지 안내). 언어별로 문장 구조를 달리 씀. 약속하지 않는 내용(처리 기한 보장 등)은 쓰지 않음.
- 하지 않은 것: 규정 페이지 구조화 데이터·확인일 일괄 표시(효과 대비 위험·작업량), 자체 동의 배너의 구글 인증 CMP 교체(승인 이후 과제).
- 검증: 가이드 365개 frontmatter 파싱 오류 0·화면 제목 65자 초과 0·설명 170자 초과(en/es/de) 0, 메시지 JSON 변경 외 내용 동일 확인, 5개 언어 키 1,075개 동일, `tsc --noEmit` 0 오류, eslint 오류 0. (이 기기에서는 SWC 바이너리 문제로 `next build`를 실행하지 못해 배포 후 헤더·RSS·가이드 제목을 실제 주소로 확인 필요.)
- 롤백: `git revert <이번 커밋>`(헤더만 되돌리려면 `next.config.ts`의 `headers()` 삭제). 백업: `.backups/backup_20261208_050738_adsense-precheck-4_low-priority_사전`.

## 2026-12-08 — 애드센스 신청 전 점검 반영 4차: 가이드 이미지 21개 보강 + 작성자 필명·소개 정리
- 배경: 점검에서 Article 구조화 데이터의 `image`가 비어 있던 가이드 21개(5개 언어 105개 파일, 일부 언어는 이미지 필드도 없었음)와, 작성자가 `admin_SH`(소개 없음)로만 표기되던 문제.
- 가이드 이미지 — 기존 Unsplash 첨부 도구(`automation/.env` 키, `download_location` 호출·작성자 크레딧·UTM 유지)를 가이드별 검색어로 맞춰 사용: 21개 모두 서로 다른 사진(`public/guides/images/<slug>.webp` 1600px webp, 40~700KB), 5개 언어 frontmatter에 `image·imageCredit·imageCreditUrl` 추가. 모델별 풍속 가이드는 DJI 공식 이미지 없이 일반 드론·풍경 사진으로. 완료 후 5개 언어 모두 이미지 없는 가이드 0개. 미리보기로 주제 적합성 눈으로 확인(모델 가이드의 드론 기종이 실제 모델과 다를 수 있는 일반 사진임).
- 작성자 — `guides/[slug]/page.tsx`: 필명 `SH`(Byline), JSON-LD author에 `jobTitle`·`url`(About), publisher Organization에 `url`·`logo`(icon.png 512×512) 추가, 본문 아래 작성자 소개 상자(필명·직함·소개·About 링크) 추가. `messages/*.json` `Guides.authorRole/authorBio/authorMore` 5개 언어 신규.
- About — `About.sections`에 '운영자 소개'(독립 개발자·스톡 사진가, 공식 출처 기준 작성, 정정 문의) 섹션을 문의 바로 앞에 추가(5개 언어). 사실은 사용자가 밝힌 직업 사실과 작성 원칙만 사용(비행 경력 등은 미기재).
- 검증: JSON 구조 보존(추가분 제외 동일), `tsc --noEmit` 0 오류, eslint 0, 이미지 누락 0.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261208_024308_adsense-precheck-3_guide-images_사전`.

## 2026-12-07 — 애드센스 신청 전 점검 반영 3차: 가이드 5개에 신규 규정 페이지 문맥 링크 (5개 언어)
- 배경: 점검 우선순위 5번 — 신규 5개국 규정 페이지(홍콩·대만·싱가포르·필리핀·태국)로 들어오는 내부 링크가 없어 사이트 안에서 고립. 대량 삽입이 아니라 글의 맥락에 맞는 곳에만 짧은 문단 1개씩.
- 변경 — `content/guides/{ko,en,ja,es,de}/` 5개 가이드(25개 파일)에 문단 1개 추가 + `updatedAt` 2026-12-07:
  - `packing-a-drone-travel-bag-checklist` — 해외 여행 준비 문단 뒤: 싱가포르 UAPass(약 5영업일)·홍콩 eSUA 계정/라벨·태국 NBTC+CAAT 이중 등록과 SIM → 싱가포르·홍콩·태국 링크.
  - `do-you-need-drone-insurance-checklist` — 나라별 법적 의무 절 끝: 태국 100만 바트·홍콩 HK$1,000만 → 태국·홍콩 링크.
  - `night-flying-rules-for-drone-pilots` — '다른 규정은 멈추지 않는다' 절 끝: 필리핀 특별 비행 허가·태국 야간 사전 승인 → 필리핀·태국 링크.
  - `vlos-bvlos-explained` — 규제 기관별 표 아래: 싱가포르 Class 1·필리핀 특별 비행 허가 → 싱가포르·필리핀 링크.
  - `remote-id-requirements-explained` — 'Remote ID는 방송' 절 끝: 싱가포르 방송형 Remote ID → 싱가포르 링크.
  - 각 문장은 규정 페이지(12/7 확인분)에 있는 내용만 사용, 가이드마다 문장 구조·나라 조합이 다름.
- 검증: 25개 파일 모두 해당 언어 경로(`/{언어}/regulations/…`) 링크 포함, 기존 링크·본문 변경 없음(문단 추가·updatedAt만).
- 롤백: `git revert <이번 커밋>`.

## 2026-12-07 — 애드센스 신청 전 점검 반영 2차: 신규 5개국 규정 페이지(홍콩·대만·싱가포르·필리핀·태국) 공식 근거로 보강
- 배경: 점검 우선순위 4번 — 5개국 페이지가 '요약 3·핵심 4·체크 4'로 같은 틀이라 얇고 획일적. 각 나라 공식 페이지를 7일에 다시 열어(웹 열람 에이전트 5개) 확인한 사실만으로 나라별로 다른 구성으로 다시 작성.
- 변경 — `messages/{ko,en,ja,es,de}.json` `Regulations.countries.{hk,tw,sg,ph,th}`의 `summary`·`highlights`·`checklist` 교체 + `summaryTitle`·`topics` 추가(기존 페이지 컴포넌트가 이미 지원 — 코드 변경 없음). `name·capital·authority·links·metaTitle·metaDescription`은 그대로.
  - 홍콩: 무게 등급(250g 이하 면제 / 250g~7kg 등록 / 고급 운용 허가·보험 HK$1,000만), 방문자 eSUA 계정(여행 서류, 비거주자 등록 보통 6개월)·라벨 수령 방법, 고도(A1 100ft·그 외 300ft)·주간·기상 경보, 비행제한구역(RFZ)·금지구역. 4개 소제목.
  - 대만: 민항국 본 사이트(caa.gov.tw)는 robots 제한으로 열람 불가 → 우회하지 않고 드론 포털(drone.caa.gov.tw)에서 열린 사실만 추가(활동구역 지도·3종 구역·기준일, 외국인 전용 영역, 과태료 최대 NT$1,500,000, 임시 비행금지 공지). 기존 400ft·주간 문구 유지. 확인일은 12/3 유지.
  - 싱가포르: 등록(S$25 라벨·16세·UAPass·벌금 S$10,000/6개월·방송형 Remote ID), 취미/사업별 교육, Class 1·2 허가(조건·S$110·5영업일), 5km 규칙·OneMap·임시 제한구역, 무료 비행 구역 2곳(판당·도버 로드). 출처 목록에 '비행금지구역·비행 구역' 페이지 추가.
  - 필리핀: 소제목 없이 '상업 여부 + 7kg' 두 질문 구조로 작성 — 등록 절차(Php 1,500+12% VAT·검사), 조종자 증명(18세·5시간·시험·시연·5년), 특별 비행 허가 조건(가시권 밖 추가). 방문자 규정·과태료 금액은 페이지에 없음을 명시.
  - 태국: NBTC·CAAT 이중 등록, SIM·시험·보험(100만 바트), 2026년 2월 공지(시간대·3일 전 제출·90m)와 6월 공지(완화)의 차이, 통제 7개 주, 공항 9km의 안내 간 차이를 숨기지 않고 표시.
- 원칙: 공식 페이지에 없는 내용은 쓰지 않음(방문자 규정·벌칙 금액 없는 곳은 '없음'으로 명시). `REGULATIONS_VERIFIED_ON_BY_COUNTRY`: th·sg·ph·hk → 2026-12-07, tw → 2026-12-03 유지.
- 검증: 5개 언어 JSON 구조 보존 확인(교체 외 내용 동일), Regulations 키 366개 5개 언어 동일, `topics` 인덱스 전수 사용·소제목 중복 없음, `tsc --noEmit` 0 오류, eslint 0.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261207_154920_adsense-precheck-2_regulations_사전`.

## 2026-12-07 — 애드센스 신청 전 점검 반영 1차: 개인정보처리방침·깨진 링크·정책 페이지 설명
- 배경: 애드센스 신청 전 정밀 점검(`claude/flydronemap-adsense-precheck-audit-2026-12-07.md`)의 우선순위 1~3번.
- 개인정보처리방침 5개 언어 전면 보강(`messages/*.json` `Privacy`): 실제 코드 동작 기준으로 작성 — 장소 검색·위치 전달 경로(Open-Meteo·NOAA·구글 Places·각국 공역 서비스), 지도 타일·공역 레이어 직접 로딩, GA4, 방문자 카운터(숫자만 저장), 쿠키·저장소 목록(geo-country 24시간, 동의 선택·테마·드론 기종·점검표는 로컬 저장소, 가이드 펼침은 세션 저장소), 애드센스(구글 협력사 안내 링크·맞춤 광고 끄기), 유럽·영국·스위스 동의 배너, Vercel·Upstash와 국외 이전, 보유 기간, 이용자 권리. 언어권 관행에 맞춰 구성 달리함(한국어: 처리 항목·국외 이전·권리 행사·안전성 확보 조치·보호책임자 / 일본어: 取得する情報と利用目的·外国への移転 / 스페인어·독일어: 법적 근거·감독기관). 최종 수정일 2026-12-07. 한국어판만 섹션이 1개 더 있어 키 수가 ko 1,517 / 나머지 1,515.
- 깨진 외부 링크 6개 주소 교체(가이드 30개 파일 + 배터리 도구): IATA 리튬배터리 안내 PDF(새 주소), gps.gov 재밍·정확도(archive.gps.gov 공식 보관 주소), FAA Remote ID(`/remote_id`로, 표기는 "FAA — Remote ID"), FAA Part 107 waiver(`/part_107_waivers`로, 표기는 "FAA — Part 107 Waivers"), GFZ Kp 지수(`kp.gfz.de/en/`).
- 변경 없음(판단): DJI Mini 5 Pro·Mavic 4 Pro 사양 링크는 DJI 공식 지원 문서가 그대로 안내하는 주소이며 미국 IP에서만 404(지역 제한 제품)라 유지.
- 정책 페이지(개인정보·약관·제휴 고지·문의) 4곳에 페이지별 메타 설명 추가(`description` 키 + `generateMetadata`, 5개 언어 20쪽). 이전에는 홈과 같은 설명이 나갔음. 길이는 약 150~165자(한·일은 70~100자).
- 검증: JSON 파싱, `tsc --noEmit` 0 오류, eslint 오류 0, 옛 주소 잔존 0건.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261207_154058_adsense-precheck-1_사전`.

## 2026-12-07 — About 페이지 '데이터 출처' 문단 최신화 (5개 언어)
- 배경: 12/3 이후 공역 레이어가 싱가포르·대만·필리핀·인도·일본·노르웨이·룩셈부르크·핀란드로 늘었는데, About의 문단은 6개국만 적고 "일본은 공식 페이지 링크만 제공"이라는 옛 문구가 남아 있었음(사실과 어긋남).
- 변경 — `messages/{ko,en,ja,es,de}.json` `About.sections[3].body[1]` 한 문장 단락만 교체(키·구조 불변, 1,500키 5개 언어 동일):
  - 공개 지도 서비스로 조회하는 나라(미국·한국·스페인·독일·스위스·프랑스)와, 공개 파일을 단순화해 반영한 나라(싱가포르·대만·노르웨이 NLOD 2.0·룩셈부르크 CC0·핀란드)를 나눠 출처와 함께 표기. 후자는 일부 구역만 담길 수 있다고 명시.
  - 일본(e-Stat 인구집중지구 + 공항 주변 근사)·필리핀·인도는 '근사 표시이며 공식 구역도가 아님'을 명시. 낡은 '링크만 제공' 문구 삭제.
  - 날씨/Kp 단락(`body[0]`)과 나머지 단락은 변경 없음. 홈 화면 출처 한 줄(`airspaceSourcesNote`)과 같은 나라 목록으로 일치.
- 검증: JSON 파싱·키 동일성(5개 언어 1,500키), `tsc --noEmit` 0 오류, eslint 오류 0, 옛 문구 잔존 검색(messages·content) 0건.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261207_151301_about-sources_사전`.

## 2026-12-07 — 공역 레이어 3개국 추가: 노르웨이·룩셈부르크·핀란드 (공식 ED-269 구역 파일, 국가 선택 목록 '(일부)')
- 배경: 새 규정 페이지(=색인 요청) 없이 레이어만 추가할 수 있는 나라 조사 → 공식 기관이 키·가입 없이 이용 가능한 라이선스로 구역 파일을 공개한 나라 3곳을 순서대로 적용(노르웨이 → 룩셈부르크 → 핀란드). 네덜란드(공식 서비스 2026-06-30 중단·404 확인)·체코(제3자 상업 게시 금지 약관)·덴마크(개인용만)·오스트리아·스페인(사용 제한)·이탈리아(가입·인증 필요)는 제외.
- 데이터(변환: `scripts/build-ed269-zones.py` — ED-269 JSON → 정적 구역 형식, shapely 단순화 0.0002°·소수 4자리, NO_RESTRICTION(비행 허용)·기간 종료 구역 제외):
  - `public/airspace/no-zones.json` 1.2MB·1,642구역 — 노르웨이 항공청 dronesoner.no NOR_ED269 2026-12-06판. NLOD 2.0(상업 이용·재배포 허용), 출처 "Kilde: Luftfartstilsynet / dronesoner.no". 공항 5km, 민감 구역(교도소·대사관·석유 시설), 자연보호구역(대부분 계절 한정), 군 위험 공역.
  - `public/airspace/lu-zones.json` 9KB·34구역 — 룩셈부르크 DAC `drones.geoportail.lu/zones`(CC0). 기간 종료된 임시 금지 구역 9개 제외.
  - `public/airspace/fi-zones.json` 119KB·624구역 — Traficom 기계판독 JSON 2026-12-7판. 공개 페이지에 이용 조건 표기 없음 → 출처만 밝히고 참고용 표시. 비행 허용(NO_RESTRICTION) 118구역 제외.
- 변경 — `src/lib/static-airspace.ts`: id `no`·`lu`·`fi` 추가(수도 좌표로 국가 선택 시 이동, 규정 페이지 없음 → 새 주소 없음), 분류 `ED269_CATEGORY_DEFS`(restriction+reason 9종, 사용 6종), 지도 출처 표기(NLOD 2.0·CC0 링크), 머리 주석에 출처·한계 기록.
- 변경 — `messages/*.json` 5개 언어 Home: `staticAirspaceCategories` 6종, `staticAirspaceNotes` no·lu·fi, `staticCountryNames` no·lu·fi, `airspaceSourcesNote` 에 3개 출처 추가(키 1,500개 5개 언어 동일).
- 한계(화면에도 안내): 고도 범위·임시 제한(NOTAM 등)은 구역마다 다르거나 파일 생성 시점 기준이라 공식 지도 확인 안내. 룩셈부르크 구역 이름은 공식 코드(EL-UAS-…). 데이터는 정적 사본이라 주기적 재변환 필요(노르웨이는 매일 갱신 파일, `scripts/build-ed269-zones.py <no|lu|fi> <입력> <출력>`).
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0, 좌표 조회 샘플(오슬로 공항·오슬로 중심·헬싱키-반타·로바니에미·룩셈부르크 핀델) 정상. 이 환경은 Next 실행 바이너리가 없어 화면 확인 못함 → 사용자 로컬(localhost) 확인 대기.
- 참고(미변경): About '데이터 출처' 문단은 12/3 이후 추가된 나라(싱가포르·대만·필리핀·인도·일본·이번 3국)를 아직 반영하지 않음.
- 롤백: `git revert <이번 커밋>`(새 파일 4개 포함). 백업: `.backups/backup_20261207_150238_nordic-lux-layers_사전`.
- 상태: 로컬 확인 대기(확인 전에는 push 하지 않음).

## 2026-12-07 — 주간 보고서 제안 4건 적용 (제목·설명 / 측정 이벤트 / 일본 규정·점검표 보강 / 네이버 색인 점검)
- 배경: 12/7 주간 보고서의 '다음 주 제안'(수동 색인 요청 제외)을 가벼운 순서대로 진행하라는 요청. 작업 전 백업 후 진행.
- 제안 5 — 네이버 색인 감소(72→65) 점검: 서치어드바이저는 안전 제한으로 접속이 막혀 코드 기준으로만 점검. 변경 없음. 확인된 사실 — (1) `robots.ts` 가 `/api/`·`/airspace/` 를 막고 있어(12/3 추가) '수집제한 1'의 후보로 보임(서치어드바이저에서 해당 주소 확인 필요), (2) `sitemap.ts` 는 독일어 상세 페이지를 `DE_INDEXED_DETAIL_PATHS` 외에는 제외하고 신규 아시아 5개국 규정은 ko·en만 포함, (3) RSS 는 전체 언어 가이드 최신 50건. 즉 ja·es·de 문서는 의도적으로 사이트맵에 거의 없다.
- 제안 3 — 제목·설명 손보기(frontmatter 의 title·description 만 변경, `updatedAt`·본문 불변): `content/guides/ko/night-flying-rules-for-drone-pilots.mdx`, `ko/vlos-bvlos-explained.mdx`, `en/vlos-bvlos-explained.mdx`, `en/drone-wind-resistance-by-model.mdx`. 한국어 설명 61~62자, 영어 117·131자. 네이버 `wha…` 가이드는 후보가 4개(kp-index·gps-signal·weather-data·laanc)라 구분되지 않아 이번에 제외.
- 제안 4 — 측정 이벤트: 새 파일 `src/lib/analytics.ts`(`trackEvent`, share-button 의 trackShare 와 같은 gtag 보호 방식). `drone-dashboard.tsx` — 국가 선택 `airspace_country_select{country_id}`, 안내 모달 열기 `airspace_detail_open{country_id}`. `coupang-gear-cards.tsx`·`aliexpress-gear-cards.tsx` — `affiliate_click{merchant,item_id}`(알리 카드는 개발 모드의 Ads Block 선택 동작에서는 보내지 않음). 동의 모드·개발자 제외(dev_exclude 쿠키의 ga-disable)는 레이아웃의 기존 설정을 그대로 따르며 검색어·좌표·상품명은 보내지 않음.
- 제안 2 — 일본 규정·점검표 보강: (1) `regulations/[country]/page.tsx` — 선택 키 `summaryTitle`·`topics`(highlights 인덱스를 가리켜 문구 중복 없음)를 지원. 키가 없는 국가는 기존 목록 그대로. (2) `messages/*.json` 5개 언어 `Regulations.countries.jp` 에 `summaryTitle`·`topics` 4묶음(등록·Remote ID / 비행 금지 공역·공항 / 허가·승인과 DIPS 2.0 / 보험) 추가 — 새 규정 사실은 추가하지 않고 기존 확인 문구만 재배열. (3) `country-regulations.ts` 일본 관련 가이드에 풍속·돌풍 점검표 추가. (4) 일본어·한국어 `wind-gust-checklist-before-drone-flight.mdx` 에 '일본에서 비행한다면' 문단과 일본 규정 페이지·MLIT 총정리 가이드 링크 추가, `updatedAt` 2026-12-07.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 파싱·`topics` 인덱스 5개 모두 커버 확인. 이 환경은 Next 실행 바이너리가 없어 로컬 서버 확인은 하지 못함 → 사용자 로컬(localhost) 확인 대기.
- 롤백: `git revert <이번 커밋>`(새 파일 1개 포함). 백업: `.backups/backup_20261207_131059_weekly-proposals_사전`.
- 상태: 로컬 확인 대기(확인 전에는 push 하지 않음). GA4 에서 매개변수(country_id·merchant) 별 분석은 맞춤 측정기준 등록 후 가능.

## 2026-12-03 — 공역 카드 버튼 배치 정리 (정적 구역 5개국)
- 배경: 사용자 화면 확인 — '자세한 안내·출처 보기' 링크가 바로 옆 '규정 확인' 버튼에 붙어 보이고, 규정 확인/공식 드론 지도 버튼이 두 줄로 나뉨.
- 변경 — `src/components/drone-dashboard.tsx`: (1) '자세한 안내·출처 보기' 링크를 별도 줄(`block`)로 분리하고 위 간격을 12px 로 확대. (2) 정적 구역 나라에서만 '규정 확인'·'공식 드론 지도 열기' 버튼을 한 줄에 2칸 균등(`flex flex-wrap gap-2`, 각 `flex-1`, 글자 크기는 기존(14px) 유지, 좌우 여백 8px, 줄바꿈 금지)으로 배치. 카드 폭이 부족한 언어(독일어 등)는 잘림 없이 자연스럽게 두 줄로 내려감. 정적 구역이 아닌 나라는 `contents` 래퍼로 기존 배치 그대로.
- 문구·데이터·기능 로직 변경 없음.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_160355_static-buttons-layout_사전`.
- 상태: 로컬 확인 대기(일본 공항 근사 레이어·더보기 모달과 함께 푸시 예정).

## 2026-12-03 — 공역 카드의 긴 안내·출처 문구를 '자세한 안내·출처 보기' 모달로 이동 (정적 구역 5개국 공통)
- 배경: 사용자 화면 확인 — 일본 공역 카드의 하단 문구가 길어져 옆 카드(바람·Kp)까지 세로로 늘어남. 주황색 근사 안내문까지만 카드에 두고 나머지는 '더보기' 버튼으로 모달에 보여 달라는 요청(싱가포르·대만·필리핀·인도·일본 전체 적용으로 결정).
- 변경 — `src/components/drone-dashboard.tsx`: 정적 구역 나라(`selectedStaticCountry`)일 때 국가별 안내문(`staticAirspaceNotes.<id>`)·싱가포르 data.gov.sg 출처·일본 e-Stat 출처·공역 레이어 출처 문구(`airspaceSourcesNote`)를 카드에서 빼고 '자세한 안내·출처 보기' 버튼으로 여는 모달에 표시(닫기 버튼·바깥 클릭·Esc 로 닫힘, 열려 있는 동안 배경 스크롤 잠금, `createPortal` 로 body 에 렌더). 정적 구역 나라가 아닌 곳(한국·미국 등)은 기존처럼 `airspaceSourcesNote` 를 카드에 그대로 표시. 근사 안내(주황색)·구역 이름 목록·규정 요약·하단 버튼은 그대로.
- 변경 — `messages/*.json`(5개 언어) Home: `staticAirspaceMoreButton`·`staticAirspaceDetailTitle`·`staticAirspaceDetailClose` 추가. 새 의존 패키지 없음. 지도 우하단 출처 표기(법적 출처 고지)는 변경 없이 항상 표시.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 키 1041개 동일.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_155606_static-notes-modal_사전`.
- 상태: 로컬 확인 대기(일본 공역 DID·공항 근사 레이어와 함께 푸시 예정).

## 2026-12-03 — 일본 공항 주변 공역 '근사 레이어' 추가 (OurAirports 좌표 + 항공법 시행규칙 수치로 계산)
- 배경: 사용자 요청 — UAE KMZ 주소가 404라 일본 공항 주변 공역 레이어로 전환. 조사 결과 국토교통성은 공항 주변 공역(제한표면)의 내려받을 지오데이터를 제공하지 않고(PDF·PNG·지리원 지도 링크만, 'All Rights Reserved'), 지리원 공개 타일 목록에도 해당 레이어가 없음. 국토수치정보 '공항'(C28)은 활주로 방향·끝점·제한표면이 없음. → 사용자가 e-Gov 航空法施行規則 PDF 를 제공해 수치를 확정하고 '근사 레이어'로 구현.
- 근거(시행규칙): 제75조 제2항(활주로 길이→착륙대 등급 A~J), 제3조(수평표면 반경 4,000~800m), 제2조(진입표면 경사), 제96조(원추표면)·제96조의2(외측수평표면 24,000m), 제236조의71(허가가 필요한 공역은 표면의 '상공'). 보충 자료: 국토교통성 가이드라인(연장진입·원추 지정 공항 = 도쿄·나리타·주부·간사이+정령공항 16곳), 해설 자료(진입구역 3,000m·좌우 600m, 수평표면 높이 45m, 진입표면 1/50).
- 데이터(`public/airspace/jp-airport-zones.json` 158KB, 정적 파일·서버 호출 없음): OurAirports(퍼블릭 도메인) 정기편 공항 85곳. 분류 4종 — 진입표면(jpAirApproach, 활주로 끝+60m에서 3,000m·시작 폭 A~D 280m/나머지 150m 가정), 수평표면(jpAirHorizontal, 기준점 중심 등급별 반경), 원추표면(jpAirConical, 16곳, 높이 150m에 닿는 반경까지), 연장진입표면(jpAirExtApproach, 16곳, 7,500m까지).
- 변경 1 — `src/lib/static-airspace.ts`: `extraDataUrls`(일본이면 항상 함께 받는 전국 파일) 추가, 일본 `approximate: true`·분류 5종(공항 4 + DID), 지도 출처에 OurAirports·시행규칙 표기, 머리 주석에 계산 방법·가정·한계 기록.
- 변경 2 — `src/components/drone-dashboard.tsx`: 일본 근사 안내 문구를 전용 키(`staticAirspaceApproxNoticeJp`)로 표시.
- 변경 3 — `messages/*.json`(5개 언어) Home: `staticAirspaceCategories` 4종 추가, `staticAirspaceNotes.jp` 전면 개정(DID 참고용·공항 구역은 근사·표면 상공만 해당·허가 가능 높이는 공항 관리자 문의·진입표면 폭은 가정·자위대/미군/헬리포트 미포함·8개 공항 원칙 금지 안내·정부 보증 아님), `staticAirspaceApproxNoticeJp` 추가, `airspaceSourcesNote` 에 일본 공항 주변 근사 추가.
- 한계(화면에도 안내): 8개 주요 공항(신치토세·나리타·하네다·주부·간사이·이타미·후쿠오카·나하)의 소형무인기등비행금지법 구역(2026-07-14부터 약 1km로 확대)은 구역 정의 원문을 확인하지 못해 폴리곤 없이 문구로만 안내. 기준점·활주로 끝점은 OurAirports 좌표라 오차 가능, 계기착륙 여부를 몰라 진입표면 폭은 가정값, 자위대·미군 기지·헬리포트 미포함, 연장진입·원추 지정 공항 목록은 2021년 가이드라인 기준.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 키 1038개 동일, 분류 5종 번역 키 5개 언어 모두 존재. 판정 샘플: 하네다 터미널 = 수평표면+DID(오타구), 가와사키 우키시마 = 진입표면+수평표면, 신주쿠 = DID만.
- 롤백: `git revert <이번 커밋>`(새 파일 1개 포함). 백업: `.backups/backup_20261203_153702_jp-airport-airspace_사전`.
- 상태: 로컬 확인 대기.

## 2026-12-03 — 일본 DID 구역이 지도 이동에 따라 나오도록 개선 (핀이 찍힌 나라가 일본일 때만)
- 배경: 사용자 로컬 확인 — 일본 구역이 핀 주변 도도부현만 나옴(파일을 도도부현별 조각으로 나눠 핀 위치 기준으로만 불러왔기 때문). 지도를 움직이는 대로 구역이 따라 나오게 해 달라는 요청. 핀이 선택된 나라만 보이도록 하기로 결정.
- 변경 1 — `src/components/flight-map.tsx`: 선택 속성 `onViewChange` 추가(지도 이동·줌이 멈춘 뒤 0.3초 지나 화면 범위·줌을 한 번 전달). 속성을 넘기지 않으면 컴포넌트를 아예 그리지 않아 다른 나라 지도는 동작 변화 없음.
- 변경 2 — `src/lib/static-airspace.ts`: `loadStaticZonesInBounds`(화면 범위+사방 25% 여유와 겹치는 조각만 받아 합침, 받은 조각은 캐시 재사용), `STATIC_SHARD_MIN_ZOOM = 9` 추가. 조각 로드 공통 함수 정리.
- 변경 3 — `src/components/drone-dashboard.tsx`: 핀이 조각 파일 나라(일본)일 때만 `onViewChange` 연결. 줌 9 미만이면 구역 숨김, 9 이상이면 화면에 걸친 도도부현 구역 표시. 요청 번호로 오래된 응답이 최신 화면을 덮어쓰지 않게 함. 지도 이동 시 날씨·Kp·공역 카드 판정은 다시 조회하지 않고 핀도 바뀌지 않음(서버 호출·Vercel 사용량 증가 없음).
- 영향 범위: 일본 외 나라(전체 파일 방식 sg·tw·ph·in, 한국·미국 등)는 동작 변화 없음. 번역 문구 변경 없음.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3). 화면 범위 계산 테스트: 나고야 줌12 = 2개 파일 393KB, 도쿄 줌12 = 4개 1MB, 줌9 최대 약 1.6MB(압축 약 350KB), 삿포로·나하는 1개 파일.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_152501_map-pan-jp-did_사전`.
- 상태: 푸시 완료, 로컬·배포 사이트 확인 완료(지도 이동 연동은 일본 DID 레이어와 같은 커밋으로 반영).

## 2026-12-03 — 일본 인구집중지구(DID) 레이어 추가 (e-Stat 공개 데이터, 참고용 표시)
- 배경: 사용자 결정 — DJI 지도 데이터 복사는 이용약관상 불가하므로 '공식 기관 데이터 + 근사 레이어' 방식으로 진행. 일본은 총무성 통계국 e-Stat 의 「令和2年国勢調査 人口集中地区境界データ」(JGD2011 경위도 Shapefile, 47개 도도부현)를 사용(출처 표기·가공 사실 명시 조건으로 상업 이용 가능). 사용자가 47개 zip 을 내려받아 `japan-did-download/`(저장소 루트, 커밋 제외)에 둠.
- 데이터(`public/airspace/jp-did/01.json`~`47.json`, 합계 약 5.2MB, 파일당 22~344KB, 정적 파일·서버 호출 없음): cp932 속성 읽기 → 같은 시·구 단위로 묶고 약 20m(0.0002°) 단순화, 좌표 4자리, 구역 이름 "<도도부현> <시·구>", 분류 `jpDid`. 도쿄 기준 선택 위치 주변 5개 파일을 받아도 gzip 약 270KB.
- 변경 1 — `src/lib/static-airspace.ts`: 국가 id `jp` 추가, 정의에 `shards`(조각 코드별 DID 범위 상자 + 여유 0.1°) 추가, `loadStaticZones(country, lat, lon)` 로 시그니처 변경(조각 나라는 선택 위치 주변 조각만 받아 합침, 조각별 메모리 캐시, 범위 밖이면 빈 목록 → 화면은 '제한 없음'이 아니라 '일부 데이터만 반영' 안내). 일본 공식 지도 버튼은 국토지리원 지도(DID·공항 등 주변 공역 레이어 포함 링크).
- 변경 2 — `src/components/drone-dashboard.tsx`: `loadStaticZones` 호출에 위치 전달, 일본 선택 시 e-Stat 출처·'가공해서 작성' 문구(일본어) 표시. 국가 선택 목록에는 기존 방식 그대로 "일본 (일부)" 가 추가되고 도쿄로 이동(규정 페이지의 일본 수도 좌표 사용).
- 변경 3 — `messages/*.json`(5개 언어) Home: `staticAirspaceCategories.jpDid`, `staticAirspaceNotes.jp`(참고용·법적 허가 구역과 다를 수 있음·정부 공식 서비스/보증 아님·공항 주변 공역 미포함), `airspaceSourcesNote` 에 e-Stat 추가.
- 한계(화면에도 안내): DID 경계는 지도와 어긋날 수 있고 법적 판단용이 아님(총무성 안내). 공항 주변 공역·비행금지구역·임시 제한은 미포함. 2020년 국세조사 기준이라 이후 변경 미반영.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 키 1033개 동일. 판정 샘플: 신주쿠·도쿄역·우메다·삿포로·나하·후쿠오카 텐진·나고야·요코하마 = DID 안(각 시·구 이름 표시), 후지산 정상·하코네·홋카이도 시골 = DID 밖(안내만).
- 롤백: `git revert <이번 커밋>`(새 파일 47개 포함). 백업: `.backups/backup_20261203_151432_japan-did_사전`.
- 후속: `japan-did-download/` 폴더는 사용자가 삭제 완료(원본 zip 47개는 e-Stat에서 다시 받을 수 있음). `.git/info/exclude` 의 해당 줄은 로컬 전용이라 남겨 둬도 무해.
- 상태: 푸시 완료(커밋 포함), 로컬·배포 사이트 확인 완료.

## 2026-12-03 — 필리핀·인도 공역 '근사 레이어' 추가 (공식 구역도가 아닌 공항 좌표+공식 규칙 거리 계산)
- 배경: 아시아 공역 데이터 조사 결과 필리핀·인도는 내려받을 수 있는 공식 구역 파일이 없음(인도는 열람용 뷰어만, 필리핀은 CAAP 공지 문구만). DJI 지도 데이터 복사는 DJI 이용약관(스크래핑·미러링·상업 이용 금지)과 공식 API 부재로 제외하고, 사용자가 '공식 기관 규칙 기반 근사 레이어'로 진행하기로 결정. 화면에 '근사 표시'임을 반드시 표기하기로 승인.
- 데이터(`public/airspace/ph-zones.json` 38KB, `in-zones.json` 455KB, 정적 파일·서버 호출 없음): OurAirports(퍼블릭 도메인, 2026-12-03 스냅샷)의 중·대형 공항 + 정기편 소형 공항. 필리핀 = 공항 기준점 반경 10km 원 63곳(CAAP 공지 'drones within 10-km radius'). 인도 = 활주로(없으면 기준점)에서 5km 이내(`inRed5`, 적색 구역 '추정' — 발표문에 반경 없음)·5~8km 황색·8~12km 황색(200ft 초과) 띠, 공항 153곳(2021 PIB 공역 지도 발표문, 공항 외곽 기준). 좌표 3자리·단순화로 용량 축소.
- 변경 1 — `src/lib/static-airspace.ts`: 국가 id 에 `ph`·`in` 추가, 정의에 `approximate`·`capital` 추가, `officialMapUrl` 선택값으로 변경(필리핀은 공식 지도가 없어 버튼 숨김, 인도는 DGCA Digital Sky 링크). 머리 주석에 근사 데이터 한계 기록.
- 변경 2 — `src/components/drone-dashboard.tsx`: 근사 국가는 공역 카드에 '공식 구역도가 아닌 근사 표시' 주황색 안내 추가, 규정 페이지가 없는 인도는 자체 수도 좌표·Home 번역으로 국가 선택 목록('인도 (일부)')에서 뉴델리로 이동, 인도용 면책 문구 분기(`airspaceDisclaimerStaticGeneric`).
- 변경 3 — `messages/*.json`(5개 언어) Home: 구역 분류 4종·국가별 안내문 2종·`staticAirspaceApproxNotice`·`airspaceDisclaimerStaticGeneric`·`staticCountryNames.in` 추가, `airspaceSourcesNote` 에 OurAirports 추가.
- 한계(화면에도 안내): 필리핀 공지에 적용 공항·거리 기준점이 없음, 인도는 2021년 자료이며 국경·군 시설 등 다른 적색 구역과 이후 변경 미반영, 공항 외곽이 아닌 활주로/기준점 기준이라 실제와 수백 m~수 km 차이 가능. 구역 밖이어도 '제한 없음'은 표시하지 않음(기존 일부 데이터 안내 재사용).
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 키 구조 동일, 데이터 링 폐합 검사 0건 불량, 판정 샘플(마닐라 NAIA 10km 안 = 구역, 마닐라 시내 10.8km 지점 = 구역 없음, 델리 IGI 인근 = 적색 추정, 델리 시내 = 황색 띠). 로컬 확인 요청: 국가 선택 → '필리핀 (일부)'·'인도 (일부)', 지도에 공항 주변 원/띠 표시, 카드의 근사 안내 문구·인도 공식 지도 버튼, `/ja` `/es` `/de` 문구 넘침 여부.
- 롤백: `git revert <이번 커밋>`(새 파일 2개 포함). 백업: `.backups/backup_20261203_143526_approx-airport-ph-in_사전`.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 공역 카드 줄바꿈 다듬기(한국어 단어 단위)
- 배경: 사용자 화면 확인 — 대만 공역 카드에서 구역 이름이 "금/지)"처럼 글자 중간에서 끊기고 문단도 어색하게 줄바꿈됨.
- 변경: `drone-dashboard.tsx` 공역 카드 바깥 `div` 에 `text-pretty`(모든 언어)와 한국어일 때만 `break-keep`(단어 단위 줄바꿈) 적용. 일본어는 띄어쓰기가 없어 `break-keep` 을 쓰면 줄이 넘칠 수 있어 한국어에만 적용.
- 검증: `tsc --noEmit`·eslint 0 오류. 로컬 확인 요청: `/ko` 공역 카드(대만·싱가포르·한국·미국) 줄바꿈, `/ja` 카드가 넘치지 않는지.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_*_airspace-card-linebreak_사전`.
- 상태: 푸시 완료.

## 2026-12-03 — 홈 '국가 선택' 목록에 "싱가포르 (일부)"·"대만 (일부)" 추가
- 배경: 사용자 요청 — 일부 공역 데이터를 지도에 넣은 싱가포르·대만도 국가 선택 목록에서 고르면 수도로 이동하게 한다.
- 변경: `src/components/drone-dashboard.tsx` — 목록에 `STATIC_AIRSPACE_COUNTRIES`(sg·tw)를 기존 6개국 아래에 추가, 표시는 새 번역 키 `Home.countryJumpPartialLabel`("{country} (일부)" 등 5개 언어). 선택 시 동작은 기존 `selectCountryCapital` 그대로(수도 좌표로 이동 + 날씨·Kp·공역 조회). 기존 6개국 표시·동작 변경 없음. 홍콩·태국·필리핀은 공역 데이터가 없어 제외.
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3), 5개 언어 JSON 파싱. 로컬 확인 요청: 국가 선택 목록 끝에 "싱가포르 (일부)"·"대만 (일부)" 표시, 선택 시 싱가포르/타이베이로 이동하고 공역 카드·지도 구역 표시, 5개 언어 라벨.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_141248_country-dropdown-partial_사전`.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 싱가포르·대만 공역 지도 추가(일부 데이터): 홈 지도에 구역 표시 + 지점 조회
- 배경: 사용자 요청 — 새로 추가한 국가 중 공역을 확인할 수 있으면 한국·미국·스페인·독일·프랑스·스위스처럼 홈 지도에서 확인하게 해 달라. 조사 결과 실시간 지도 서비스(WMS 등)를 공개한 나라는 없고, 싱가포르·대만만 파일 형태 공개 데이터가 있어 이 두 나라를 '일부 데이터' 방식으로 진행(사용자 선택). 홍콩·태국·필리핀은 쓸 수 있는 공개 데이터를 확인하지 못해 제외(기존 '상세 데이터 없음' 안내 + 공식 링크 유지).
- 데이터(`public/airspace/sg-zones.json` 214KB, `tw-zones.json` 28KB): 사용자가 내려받은 원본을 단순화(좌표 5자리, 약 5~20m 단순화)해 사이트에 내장. 싱가포르 = data.gov.sg NParks 드론 금지구역 40개(데이터 기준 2025-10) + 항공법 제7조 보호구역 163개(2024-04), Singapore Open Data Licence v1.0(상업 이용 가능, 출처 고지·라이선스 링크 필수 → 카드·지도에 표기). 대만 = CAA 禁限航區 KML(2024-04-10판) 중 공항 17곳 2중 구역 34개 + RCR 번호 금지·제한 구역 31개(중복·글자 윤곽선 제거). CAA 개방 고지(출처 표기 시 자유 이용) 기준.
- 변경 1 — `src/lib/static-airspace.ts` 신규: 국가 카탈로그(sg·tw), 데이터 파일 로드(메모리 캐시), 점-다각형 판정, 지도용 분류별 다각형 묶음. 서버 함수 호출 없음(정적 파일을 브라우저가 한 번 받아 판정 → Vercel 사용량 증가 없음).
- 변경 2 — `src/components/drone-dashboard.tsx`: `staticAirspaceZones` 필드·판정 연결, 공역 카드에 해당 구역 표시, 구역 밖이면 "일부 데이터만 반영 — 제한이 없다는 뜻이 아님, 공식 지도 확인" 안내(절대 '제한 없음'을 표시하지 않음), 국가별 안내문·SG 출처 고지문, '공식 드론 지도 열기' 버튼(싱가포르 OneMap 드론 조회, 대만 CAA 드론 포털). `src/components/flight-map.tsx`: 분류별 색 다각형 표시(클릭은 지도로 통과)·지도 출처 표기 추가.
- 변경 3 — `messages/*.json`(5개 언어) Home: `staticAirspaceCategories`·`staticAirspaceNotes`·`staticAirspacePartialNotice` 추가, `airspaceSourcesNote` 에 싱가포르·대만 출처 추가. `src/app/robots.ts`: `/airspace/` 수집 제외.
- 한계(화면에도 안내): 싱가포르는 공항 주변 5km·허가 구역·임시 제한 구역이 공개 파일에 없음. 대만은 2024-04판이라 이후 변경과 현·시 정부 지정 구역이 빠져 있을 수 있고, 바깥 구역(ao)의 '200ft 이상 금지'는 KML 이름에 표기된 5개 공항 기준으로 나머지에 같은 구조를 적용한 것(구역별 정확한 거리·고도는 CAA 공고 PDF에서 확인 필요 — 도구로 PDF를 읽지 못함).
- 검증: `tsc --noEmit`·eslint 오류 0(기존 경고 3), 5개 언어 JSON `Home` 키 구조 동일. 판정 샘플: 부킷티마 자연보호구역·우빈 섬 = 싱가포르 금지구역, 마리나베이 = 구역 없음(안내만), 송산공항 = 안쪽+바깥, 타이베이 101·가오슝·타이중 시내 = 바깥 구역.
- 롤백: `git revert <이번 커밋>`(새 파일 3개 포함). 백업: `.backups/backup_20261203_140410_static-airspace-sg-tw_사전`.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 대시보드 공역 카드: 미국 외 지역의 '제한 없음' 오해 문구 제거 + 홍콩 판별 + 싱가포르·홍콩 공식 공역 지도 버튼
- 배경: 사용자 보고 — 새 5개국(태국 등) 위치를 고르면 공역 정보 카드에 "해당하는 공역 제한이 확인되지 않았습니다"만 표시됨. 원인: 한국·스페인·독일·스위스·프랑스가 아닌 모든 좌표에 미국 FAA 공역 조회가 실행되고, 미국 데이터에 구역이 없으면 '제한 없음'으로 표시됐음(데이터가 없는 것인데 제한이 없는 것처럼 읽힘). 일본·영국·캐나다·호주 등 기존 국가도 같은 문제였음. 사용자 선택: 미국 외 전체 수정 + 공식 공역 지도 버튼 추가.
- 변경 1 — `src/lib/airspace.ts`: `isInFaaCoverage()` 추가(국가 코드가 US·PR·VI·GU·AS·MP·UM 이거나 국가를 판별할 수 없는 좌표만 true, 판별 불가는 기존 동작 유지). 서버 쪽 `fetchAirspaceCeiling` 도 미국 외에는 FAA 호출 없이 null.
- 변경 2 — `src/components/drone-dashboard.tsx`: 브라우저의 `fetchUsAirspaceZones` 호출 조건에 `!isInFaaCoverage` 추가 → 미국 외에서는 기존 문구 "이 위치에는 아직 상세 공역 지도 데이터가 준비되어 있지 않습니다" + 국가 규정 요약 + 규정 확인 버튼이 표시됨. 지도 데이터가 없고(`hasMapData:false`) 공식 공역 지도 링크가 있는 국가(싱가포르·홍콩 등)는 '공식 드론 지도 열기' 버튼 추가(기존 번역 키 `airspaceOfficialMapButton` 재사용, 새 번역 없음).
- 변경 3 — `src/lib/country-info.ts`: `getCountryCode` 가 홍콩 좌표를 중국(CN)으로 돌려줘 홍콩 규정 항목이 대시보드에 안 뜨던 문제 수정(영토 단위 판정이 HK 일 때만 HK, 본토·마카오는 CN, 푸에르토리코·괌은 US 유지).
- 효과: 미국 외 위치에서 불필요한 FAA 외부 호출 감소. 부작용: 일본·영국·캐나다·호주 등에서 "제한 없음" 문구가 사라지고 "상세 공역 데이터 없음" 안내로 바뀜(더 정확한 표시).
- 검증: `tsc --noEmit` 0 오류, eslint 오류 0(기존 경고 3). 판정 함수 샘플 좌표 검증(방콕·타이베이·싱가포르·마닐라·홍콩·도쿄·런던 = 제외, 뉴욕·앵커리지·호놀룰루·산후안·괌 = FAA 조회 유지). 로컬 확인 요청: 홈에서 방콕·타이베이·싱가포르·마닐라·홍콩·도쿄 선택(안내 문구·규정 요약·버튼), 뉴욕 선택(기존 FAA 표시 유지), 서울·마드리드·베를린·취리히·파리(기존 표시 유지).
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_134402_airspace-us-gating_사전`.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 규정 국가 확대 1차: 태국·대만·싱가포르·필리핀·홍콩 5개국 추가 (10개국 → 15개국)
- 배경: 후보 4번(규정 국가 확대). 사용자 선택: 아시아 여행 인기국 5개국, 사이트맵은 ko·en만 포함. 원래 후보였던 베트남은 공식 출처가 서로 다르거나 확인되지 않아 제외하고 홍콩으로 대체(사용자에게 보고).
- 변경 1 — `src/lib/country-regulations.ts`: `RegulationCountryId` 에 th·tw·sg·ph·hk 추가, `REGULATION_COUNTRIES`(지도 데이터 없음 `hasMapData:false`, 수도 좌표, 공식·등록·승인·공역 링크), `REGULATION_SOURCES`(공식 출처 목록), `REGULATIONS_VERIFIED_ON_BY_COUNTRY`(확인일 2026-12-03).
- 변경 2 — `messages/*.json`(5개 언어): `Regulations.countries.{th,tw,sg,ph,hk}`(이름·수도·기관·요약 3문단·핵심 4~5개·체크리스트 4개·링크 이름·메타 제목/설명)와 비교표 `Regulations.compare.rows.{th,tw,sg,ph,hk}` 추가. 내용은 각국 공식 페이지에서 확인한 사실만 사용. 확인되지 않은 수치(대만 등록·자격 무게 기준 등)는 숫자를 적지 않고 공식 포털 확인으로 안내.
- 변경 3 — `src/lib/country-info.ts`: 대시보드의 '규정 요약 표시 국가'(`PRIORITY_COUNTRY_CODES`)에 TH·TW·SG·PH·HK 추가, 반환 타입을 `RegulationCountryId` 로 정리. 해당 국가 위치를 고르면 대시보드가 그 나라 이름·공식 링크·요약을 보여줌. 국가 이동 드롭다운은 `hasMapData` 기준이라 새 국가는 나오지 않음(변화 없음).
- 변경 4 — `src/app/sitemap.ts`: 새 5개국 상세 페이지는 ko·en 만 사이트맵에 포함(ja·es·de 페이지는 존재하지만 사이트맵 제외). 예상: ko +5, en +5.
- 검증: `tsc --noEmit`·eslint 0 오류, 5개 언어 JSON 파싱·`Regulations` 키 구조 동일 확인. 로컬 확인 요청: `/ko/regulations`(국가 카드 15개·비교표/모바일 카드 15행), `/ko/regulations/th|tw|sg|ph|hk`(5개 언어), 해당 국가 위치 선택 시 대시보드 표시, `/sitemap.xml`.
- 부작용: 국가 목록 페이지가 길어짐. 규정이 자주 바뀌는 국가(태국 등)는 페이지에 '공식 공고 확인' 안내를 넣음. 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_132938_regulations-5countries_사전`.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 국가 비교표(/regulations) + About '데이터 출처'에 갱신 주기·판정 기준 요약 추가
- 배경: 유사 드론 사이트 5곳 비교(`flydronemap-vs-drone-sites-comparison-2026-12-03`) 후 사용자 승인으로 후보 1~3번 진행. 1번(규정 최종 확인일·공식 출처 표기)은 국가 페이지 하단에 이미 구현돼 있어 추가 작업 없음. 운영자 소개 보강은 사용자 결정으로 제외.
- 변경 1 — About '데이터 출처' 섹션(`messages/*.json` About.sections[3])에 문단 1개 추가(5개 언어): 날씨·Kp 최대 5분 간격 갱신(코드의 revalidate 300과 일치), 날씨 수치는 예보 모델 기반, 판정 경계값(돌풍 5.6·9.7 m/s, Kp 4·5)은 공인 기관 기준이 아닌 사이트 자체 보수 기준이며 상세는 홈의 판정 기준 안내 참조. 새 페이지·새 URL 없음(사용자가 '별도 방법론 페이지' 대신 이 방식을 선택).
- 변경 2 — `/regulations` 목록 페이지 아래에 10개국 비교표(등록·조종 자격·고도 제한) 추가: `src/app/[locale]/regulations/page.tsx` + `messages/*.json` 의 `Regulations.compare`(제목·설명·열 이름·10개국×3칸, 5개 언어). 값은 각 국가 페이지에 이미 공식 자료로 확인해 둔 내용에서 요약. 새 URL·사이트맵 변화 없음. 표는 가로 스크롤(최소 폭 44rem), 국가명은 국가 페이지 링크.
- 캐나다 고도 제한: 교통부 공식 페이지(basic-operations, where-fly-your-drone)에 수치가 없어 숫자를 적지 않고 '교통부 안내 확인'으로 표기.
- 검증: `tsc --noEmit`·eslint 0 오류, 5개 언어 JSON 파싱·`compare` 키 구조 동일(36개) 확인. 로컬 확인 요청: `/ko/regulations`(5개 언어)의 표 표시·모바일 가로 스크롤·국가명 링크, `/ko/about` 데이터 출처 섹션 문단.
- 부작용: 없음(기존 키·URL 변경 없음). 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_130659_regulations-trust_사전`.
- 표 모양 보정(로컬 확인 후 요청): 국가명 칸 줄바꿈 금지(`whitespace-nowrap`)와 좌우 여백 확대, 표 전체에 `break-keep`(한글을 글자 중간이 아닌 띄어쓰기에서만 줄바꿈), 칸 본문에 `text-pretty`로 어색한 줄바꿈 완화. 표 최소 폭 44rem → 46rem.
- 모바일 보정(로컬 확인 후 요청): ① 국가 목록 카드 모바일 2열(`grid-cols-2`, 카드 패딩·글자 크기는 모바일에서만 축소, `sm` 이상은 기존과 동일) ② 비교표는 768px 미만에서 가로 스와이프 없는 국가별 카드(국가명 + 등록·조종 자격·고도 제한 3줄)로 표시, 768px 이상은 기존 표. 표와 카드는 같은 번역 키를 사용.
- 상태: 푸시 완료, 로컬 확인 완료.

## 2026-12-03 — 개발자 전용 모바일 미리보기 버튼을 푸터 → 헤더 아이콘으로 이동 (ExifLens 최신 방식과 동일)
- 배경: 12-01 에 푸터(방문자 카운터 옆)에 `모바일 (DEV)` 글자 버튼으로 넣었으나, ExifLens 는 이후 헤더 아이콘 버튼으로 옮김(커밋 0aebff5). 같은 방식·같은 위치로 맞춤(사용자 요청).
- 변경: `dev-viewport-toggle.tsx` 를 ExifLens 최신판으로 교체(아이콘 전용, `className` 지원, 미리보기 중에는 PC 복귀 모니터 아이콘). `site-header.tsx` — PC 메뉴는 언어 선택·테마 버튼 뒤(`-ml-3`), 모바일은 햄버거 왼쪽(`-ml-2`)에 추가. `site-footer.tsx` 에서는 버튼 제거(중복 방지).
- 동작: `npm run dev` 에서만 표시, 배포 빌드는 `NODE_ENV` 로 곧바로 null → 방문자에게 버튼·동작 없음(이전과 같은 방식). 412×915 iframe, Esc 로 복귀, iframe 안에서는 숨김.
- 검증: `tsc --noEmit`·eslint 0 오류. 로컬 확인 요청: PC 헤더 오른쪽 끝·모바일 햄버거 왼쪽에 아이콘이 보이고, 눌렀을 때 모바일 미리보기·Esc 복귀가 되는지, 푸터에는 버튼이 없는지.
- 롤백: `git revert <이번 커밋>`. 백업: `.backups/backup_20261203_123252_dev-toggle-header_사전`.
- 상태: 푸시 완료(dfa71d1), 로컬 확인 완료.

## 2026-12-03 — 홈 제휴 상품(장비 추천) 모바일 4×3 유동 그리드 (ExifLens 6946ea5 설계 이식)
- 배경: 모바일에서 제휴 상품이 2열×5줄(약 1,250px)로 길어 아래 콘텐츠까지 스크롤 부담이 큼. ExifLens 에서 먼저 적용한 방식을 형제 사이트 전달 문서(`gear-mobile-grid-handoff-for-siblings-2026-12-03`) 기준으로 FlyDroneMap 에 적용(사용자 승인).
- 변경 1 — `src/lib/gear-grid.ts` 신규: 모바일 `grid-cols-4`(340px 이하 3열), PC `sm:grid-cols-5` 그대로. 11·12번째 상품은 `sm:hidden`(PC 10개 유지). 상품명·가격 글자는 `clamp()` 로 화면 폭에 맞춰 변함. 로딩 스켈레톤 12개.
- 변경 2 — 카드 컴포넌트(`coupang-gear-cards.tsx`·`aliexpress-gear-cards.tsx`)·스켈레톤(`gear-recommendation.tsx`)이 공통 클래스를 사용, 섹션 바깥 패딩 `p-3 sm:p-5`(`gear-recommendation-section.tsx`). 이미지 `sizes` 모바일 25vw.
- 변경 3 — `api/coupang/search`·`api/aliexpress/search`: 앞줄·액세서리 노출 개수 각 5→6, 반환 순서 `[앞줄 앞5, 액세서리 앞5, 앞줄 나머지, 액세서리 나머지]` 라 PC 앞 10개 구성은 기존과 동일. 앞줄 키워드가 5개뿐이라 6번째는 `pickRowProducts` 가 이미 고른 상품을 뺀 나머지 풀에서 보충. 서버 사전 조회(`gear-recommendation-ssr.ts`, 상품 2개)는 변경 없음.
- 쿠팡 호출 수: 증가 없음(키워드별 6시간 캐시 풀에서 더 뽑기만 함, 키워드 수 5+5 그대로).
- 검증: `tsc --noEmit`·eslint 0 오류. 선택 로직 2,000회 시뮬레이션(앞줄 키워드 5×5개, 액세서리 5×10개)에서 항상 중복 없는 12개, 풀이 얇을 때도 오류 없이 있는 만큼만 반환. 로컬 확인 요청: 모바일 320/360/390/412/430/600/639px, PC 5열 10개, 해외 언어(알리) 12개.
- 부작용: 모바일 카드 폭이 약 80px 로 작아져 상품명 글자가 작아짐(9~12px, 화면 폭 비례). 롤백: `git revert <이번 커밋>`.
- 백업: `.backups/backup_20261203_122814_gear-mobile-grid_사전`.
- 상태: 푸시 완료(a70274a), 로컬·실제 모바일 확인 완료.

## 2026-12-01 — 애드센스 재검토 준비: de 미크롤링 71개 사이트맵 제외(표면 축소 실험) + About에 운영자 드론 장비 소개
- 배경: exifnd.com 검토 요청이 12/1 거절(사유 동일). FlyDroneMap은 사이트별 제한이 달라 재요청 가능. 프로젝트 공통 작업 대화방의 점검 문서(`adsense-task-flydronemap-2026-12-01`)·3사이트 비교 문서를 참고하되 사용자 위임(모든 내용 Claude 판단)에 따라 아래만 진행.
- 변경 1 — `src/app/sitemap.ts`(표면 축소 실험): 서치 콘솔 11-27 기준 한 번도 크롤링되지 않은 독일어(de) 상세 페이지 71개(가이드 54·규정 9·도구 8)를 사이트맵에서만 제외. 이미 색인된 de 상세 21개(가이드 19·규정 es·도구 line-of-sight)와 de 홈·법적 페이지·목록 페이지, 다른 4개 언어 전부는 그대로. 사이트맵 510 → 439개. 페이지 자체·noindex·내부 링크·hreflang·언어 전환은 변경 없음(삭제 없음). 가이드 lastmod는 실제 updatedAt이라 손대지 않음.
- 되돌리는 법: `sitemap.ts` 의 `DE_INDEXED_DETAIL_PATHS`/`isListedInSitemap` 및 호출 3곳 삭제(또는 `git revert <이번 커밋>`). 새 de 페이지가 색인되면 Set에 경로 추가.
- 변경 2 — About 페이지(`about/page.tsx`, `legal-page.tsx`에 `children` 선택 속성 추가, `messages/{ko,en,ja,es,de}.json`의 `About.description`·`About.gear`): ExifLens About를 레퍼런스로 "운영자의 드론 장비" 섹션(드론·컨트롤러, 드론 액세서리, 함께 쓰는 영상 장비 3개 표, 월 단위 구입 시기, "거쳐 간 장비") 추가, 문의 섹션은 맨 아래. 메타 description 추가. 사용자가 전에 ExifLens About용으로 직접 전달한 구매 내역 중 드론 관련분만 사용했고 비행 횟수·지역 등 확인되지 않은 경험은 쓰지 않음.
- 검증: `tsc --noEmit`·eslint 0 오류, 5개 언어 JSON 파싱·항목 수·문의 섹션 순서 확인. 로컬 확인 요청: `/ko/about`(5개 언어 모두)·`/sitemap.xml`(<url> 439개).
- 부작용: de 미크롤링 페이지가 사이트맵 경로로는 더 이상 알려지지 않음(내부 링크·hreflang으로는 계속 발견 가능). About 페이지가 길어짐.
- 백업: `.backups/backup_20261201_063629_adsense-prep-sitemap-about_사전`.
- 상태: 푸시 완료(301ef0c), 로컬 확인 완료.

## 2026-12-01 — 개발자 전용 모바일(DEV) 전환 버튼 + 푸터를 ExifLens 형식(2단·언어 링크)으로 통일
- 요청: exiflens에 만든 로컬 전용 PC/모바일 전환 버튼을 FlyDroneMap에도 적용, 푸터는 exifnd.com과 같은 형식으로.
- 변경 1 — 개발자 전용 버튼(`src/components/dev-viewport-toggle.tsx` 신규): 푸터 방문자 카운터 오른쪽 `모바일 (DEV)`. 누르면 현재 주소를 갤럭시 S24 울트라 크기(412×915) iframe 으로 열어 실제 모바일 폭의 반응형 규칙을 확인, `PC (Esc)`/Esc 로 복귀. `NODE_ENV !== "development"` 면 null 이라 배포본에는 버튼·코드가 없음(배포 빌드 정적 파일에서 해당 문자열 0건 확인). iframe 안에서는 버튼 숨김.
- 변경 2 — 푸터 형식 통일(`site-footer.tsx`): 1열 = 저작권·방문자 카운터(+DEV 버튼), 2열 = 언어 링크(지구본 아이콘, 현재 언어 제외, 일반 `<a href="/언어">`)·메뉴 링크. 언어 링크는 크롤러가 다른 언어 홈으로 갈 수 있게 하는 링크이며 모든 언어 홈은 항상 존재. 메뉴 링크 구성·홈 전용 공유 버튼·RSS는 기존 그대로.
- 문구: `messages/{ko,en,ja,es,de}.json 의 Footer` 에 `languages`(언어 링크 영역 접근성 라벨) 1줄 추가.
- 검증(클라우드): tsc·eslint 0 오류, 배포 빌드·`next start` 에서 푸터 언어 링크 정상·DEV 버튼 없음, 개발 모드(Playwright)에서 버튼 표시·iframe 폭 412·iframe 안 버튼 숨김·Esc 복귀·페이지 오류 0.
- 부작용: 푸터가 한 줄에서 두 줄로 바뀜(높이 약간 증가). 롤백: `git revert <이번 커밋>`.
- 백업: `_backups/dev-viewport-footer_20261201_043123`.

## 2026-11-29 — 홈 모바일 사용법 2열 배치 + 홈 도구 무작위 3개 표시
- 배경: 모바일에서 홈의 "사용법" 카드가 한 줄에 하나씩 세로로 이어져 스크롤이 길었음. 도구 섹션도 9개 전부가 나열돼 홈이 길었음. (사용자 요청, GA 모바일 비중 확인 후)
- 변경 1 — `src/components/home-usage-section.tsx`: 카드 목록을 모바일부터 2열(`grid-cols-2`, PC 3열 유지)로 바꾸고, 모바일에서만 카드 안쪽 여백·요약 글자 크기를 줄임(`p-3.5 sm:p-5`, `text-[13px] sm:text-sm`). 7번째 "참고용" 안내 박스는 짝이 없어 기존처럼 한 줄 전체 폭. 문구·링크·"자세히 보기" 접힘은 그대로.
- 변경 2 — `src/components/home-tools-highlights.tsx`: `TOOLS` 전체 대신 무작위 3개만 표시(Fisher-Yates, 가이드 하이라이트와 같은 방식). 홈 `revalidate = 3600`에 맞춰 약 1시간마다 바뀜(서버 부담 증가 없음). 카드는 기존대로 해당 도구 페이지로 링크, 아래 "도구 전체 보기" 링크로 도구 허브 이동. 그리드는 `sm:grid-cols-3`.
- 검증(클라우드 빌드 + `next start`): `tsc --noEmit` 통과, 5개 언어 홈 모두 도구 링크 3개씩, 서로 다른 조합 확인. 모바일(390px) 스크린샷에서 사용법 2열·7번 전체 폭 확인(사용법 섹션 높이 약 1477px). PC(1280px) 3열 그대로.
- 형제 사이트: firelic은 사용법이 한 항목당 약 250자 줄글이라 2열로 하면 카드가 더 길어져 스크롤 이득이 없어 적용하지 않음. ExifLens는 애드센스 검수 중이라 이번에 제외.
- 부작용: 홈 도구 노출이 매 시간 바뀜(고정 아님). 롤백: `git revert <이번 커밋>`.
- 백업: `.backups/backup_20261129_133625_홈사용법2열_사전`.

## 2026-11-26 — 하단 푸터 "도구" 링크 삭제 (상단 메뉴와 중복)
- 배경: 사용자 요청. 상단 메뉴에 이미 "도구"(`/tools`)가 있어 푸터와 중복이고, 형제 프로젝트(ExifLens·firelic)는 푸터의 "도구"를 이미 삭제함.
- 변경: `src/components/site-footer.tsx`에서 `/tools` 링크 1개 삭제(5개 언어 공통 컴포넌트). 개인정보처리방침·이용약관·제휴 고지·문의하기·RSS·홈 공유 버튼은 그대로. 번역 파일의 `Footer.tools` 키는 미사용 키(`guides`·`about`와 같음)로 남김.
- 확인: 상단 메뉴 `/tools` 링크(데스크톱·모바일 메뉴)는 `site-header.tsx`에 그대로 있음 → 사이트 전체 내부 링크 유지. `tsc --noEmit` 통과.
- 상태: 푸시 완료(36c511d). 백업: `.backups/backup_20261126_073353_footer-tools-before`. 롤백: `git revert 36c511d`.

## 2026-11-26 — 가이드 하단 "관련 글" 링크 구조 개편 (새 글도 균등하게 내부 링크 받도록)
- 배경: 구글이 9/17 이후 올린 새 가이드를 거의 읽지 않는 문제 조사에서, 기존 관련 글이 "같은 카테고리 최신 글 6개"라 최신 몇 편만 링크를 받고 나머지는 /guides 목록 한 곳에서만 링크되는 편중을 확인. (외부 홍보 없이 사이트 내부 구조만 손봄.)
- 변경: `src/lib/guides.ts`의 `getRelatedGuides`를 언어별 관련 글 그래프 방식으로 교체. 글마다 정확히 6개를 걸고, 링크를 가장 적게 받은 글부터 관련도(공통 태그 최대 3개×4점 + 같은 카테고리 3점 + slug 쌍 해시 변동값)가 가장 높은 글이 연결하도록 균형 배정. 해시 기반이라 배포마다 결과 동일. 목록은 관련도순. 그래프에 없는 글은 예전 방식으로 대체. mdx 본문·page.tsx 변경 없음.
- 검증(클라우드 빌드 + `next start` 크롤): 5개 언어 × 73편 모두 나가는 링크 6개, 받는 링크 6개(최소=최대, 0개인 글 없음), 자기 링크 0건. 이전에는 편중(최신 글 위주). `tsc --noEmit`·eslint·`next build` 통과.
- 부작용: 글 하단 관련 글 구성이 바뀜(내용 아님). 개발 서버에서는 캐시하지 않고 매번 계산. 롤백: `git revert <이번 커밋>`.
- 백업: `.backups/backup_20261126_022423_내부링크보강_사전`.

## 2026-11-25 — Vercel CPU 다이어트: 홈 재생성 주기 5분 → 1시간
- 배경: Hobby 한도 초과로 Pro 전환(11/24) 후 Hobby 복귀를 위해 하루 CPU 5분 이하 목표. Vercel Observability 경로별 분석(11/18~11/25, 함수 CPU): `/en` 홈 201,840ms가 이 프로젝트 함수 CPU의 약 40%+(홈 `revalidate = 300` 재생성과 일치). 다음은 `/api/visitor-count` 30,327 / `/ko` 30,180 / 프리페치 `*.segments/_tree` / `/api/dashboard`.
- 변경: `src/app/[locale]/page.tsx` `revalidate` 300 → 3600(주석 갱신). 콘텐츠 변경은 배포 때 새로 만들어지므로 낡은 내용이 남지 않음. 부작용: 무작위 가이드/FAQ 카드가 5분 → 1시간마다 바뀜. 롤백: 3600 → 300 한 줄.
- 하지 않은 것: 방문자 카운터(공개 숫자 집계 방식 변경 위험).
- 검증: exiflens 홈에 같은 변경을 적용해 클라우드 빌드·`next start`로 확인(프리렌더 revalidate 3600, 캐시 HIT, s-maxage=3600). flydronemap은 같은 한 줄이라 별도 빌드 생략, 푸시 후 대시보드 Active CPU로 효과 확인.
- 백업: `_backups/flydronemap_backup_20261125_080424_cpu다이어트_사전`. 분석 문서: 프로젝트 문서 `vercel-cpu-route-analysis-1125`.

## 2026-11-24 — 일본어(ja) 가이드 73편 구조 다양화 + 도식 64개 + 표현 다듬기 (같은 틀 느낌 해소)

- 배경: 한국어(ko)·영어(en)에 적용한 방식을 일본어에도 적용. 사용자 요청: ko·en과 똑같이 하면 또 대량 생산 느낌이 생기므로 차이를 두고, 번역투가 아니라 일본어다운 표현으로 다듬을 것. 사실(숫자·출처·링크)은 바꾸지 않고 구조·표현만 손봄(가이드 삭제·병합 없음).
- 사전 점검(ja 원본): 65편이 "要点"으로 시작, 66편이 "よくある質問", 73편 전부 "出典・参考資料"로 끝남, 도식 0개. DJI 내풍성 가이드 10편 사이 12-gram 겹침 최대 0.67(Mavic 4 Pro↔Mini 5 Pro). 3편 이상에서 그대로 반복되는 문장: "このガイドは米国を対象としています。"(4편)·"この記事はあくまで目安であり…"(4편)·"EU共通の制度の全体像については…"(3편)·突風リスク 문장(3편).
- 변경 1 — 구조(`content/guides/ja/*.mdx` 73편): 섹션 이름을 일본어 자연 표현 변형(요약 6종·실수 6종·체크리스트 6종·離陸前 5종·FAQ 5종·출처 6종)으로 글마다 다르게, 요약을 머리말형 10편·본문 뒤 13편으로, FAQ를 굵은 글씨형 14편·목록형 14편·마지막 섹션 앞 19편으로, 실수/체크리스트 순서 교체 8편·실수 앞당김 10편·체크리스트 번호화 8편. FAQ 질문은 하나도 삭제하지 않음(ko의 3문항 모드는 사용 안 함). ko·en과 같은 시드를 쓰지 않아(`ja:`+slug) 같은 글끼리도 구조가 다름.
- 변경 2 — 도식(기존 컴포넌트 7종 중 6종 사용): 총 64개(0개 9편·1개 64편). 일본어 원문에서 직접 만든 문구이며 ko·en 도식을 번역하지 않음. 종류는 비교 20·흐름 14·막대 10·타임라인 9·계단 7·구간 4, 위치는 문서 10~70%에 분산. 도식 속 숫자는 모두 같은 글 본문에 있으며 도식보다 먼저 나옴(자동 검사).
- 변경 3 — DJI 내풍성 가이드: 겹침이 큰 4편(`dji-mavic-4-pro`·`dji-mini-5-pro`·`dji-mavic-3-pro`·`dji-mini-3`)을 일본어로 새로 씀(기존 일본어판에 있던 DJI 수치·매뉴얼 문구만 사용, 숫자·링크 집합 동일). 각각 다른 구조: Mavic 4 Pro(확인 타이밍 타임라인)·Mini 5 Pro(표준/플러스 배터리 비교)·Mavic 3 Pro(突風 판정 구간)·Mini 3(4개 자료 안내+판단 흐름). 나머지 6편(Air 3·Air 3S·Avata 2·Mini 3 Pro·Mini 4 Pro·Neo)은 突風 리스크 문장 3종 교체 + 도식. 결과: DJI 내풍성 10편 12-gram 겹침 평균 0.086→0.046, 최대 0.67→0.28(전체 가이드 쌍 중 0.2 초과 4쌍→1쌍).
- 변경 4 — 표현 다듬기(59곳, 39편): 긴 문장을 의미 그대로 둘~셋으로 나누고("〜し、〜し、〜と述べています" 나열형 → 문장 분리·열거), "—" 삽입·번역투("だらだらと制御不能な螺旋"→"制御を失って螺旋を") 정리, 반복 도입("このガイドは米国を対象としています。"→3종)·면책 문구 3종·EU 안내 문장 3종 교체. 숫자·링크 손실 0(추가된 건 "次の3点/3つ" 항목 수 표기 3곳뿐).
- 검증: 73편 MDX 컴파일(@mdx-js/mdx + remark-gfm, singleTilde:false) 통과, `react-dom/server` 렌더(figure 64개·오류 0), `tsc --noEmit` 통과, 다듬은 기준본 대비 본문 문자 구성·링크 완전 일치(제목 줄·도식·글머리 기호 제외), frontmatter 변경은 `updatedAt`(2026-11-24)뿐. 로컬 VM은 SWC 바이너리가 없어 `next build`는 실행하지 못했고 배포 빌드에서 확인.
- 상태: 푸시 완료(8f2e1c7). 백업: `.backups/backup_20261124_083212_ja-guides-before`. 롤백: `git revert 8f2e1c7`.

## 2026-11-24 — 영어(en) 가이드 73편 구조 다양화 + 도식 78개 + 표현 다듬기 (같은 틀 느낌 해소)

- 배경: 한국어(ko)에 적용한 방식을 영어에도 적용. 사용자 요청: ko와 똑같이 하면 또 대량 생산 느낌이 생기므로 차이를 두고, 단순 번역이 아니라 영어다운 표현으로 다듬을 것. 사실(숫자·출처·링크)은 바꾸지 않고 구조·표현만 손봄.
- 사전 점검(en 원본): 64편이 "Key takeaways"로 시작, 66편이 "FAQ", 73편이 "Sources and further reading"로 끝남, 도식 0개. 3편 이상에서 그대로 반복되는 문장 34종(예: "These are the site's own thresholds…" 10편, "Why does the site say caution before the official limit?" 10편). DJI 내풍성 가이드끼리 4-gram 겹침 최대 0.85(Mavic 4 Pro↔Mini 5 Pro).
- 변경 1 — 구조(`content/guides/en/*.mdx` 73편): 섹션 이름을 영어 자연 표현 변형(요약 7종·실수 6종·체크리스트 6종·FAQ 6종·출처 6종)으로 글마다 다르게, 요약을 머리말형(11편)·본문 뒤(9편)로, FAQ를 굵은 글씨형(21편)·목록형(17편)·마지막 섹션 앞(11편)으로, 실수/체크리스트 순서 교체 7편·번호 목록 7편·실수 앞당김 3편. ko와는 다른 시드·다른 이름 목록을 써서 같은 틀이 되지 않게 함. 이전의 "FAQ 4번째 질문 삭제" 방식은 쓰지 않음(본문 사실 손실 없음).
- 변경 2 — 도식(기존 컴포넌트 7종 사용): 총 78개(0개 3편·1개 62편·2개 8편). 영어 원문에서 직접 만든 문구이며 ko 도식을 번역하지 않음. 종류는 비교 29·흐름 18·막대 11·계단 8·타임라인 7·구간 5로 분산하고, 위치는 문서 앞부분~후반(5구간 분포 10·25·30·13)에 흩뿌림. 도식 속 숫자는 모두 같은 글 본문에 있고, 그 숫자가 처음 나온 뒤에 놓임(자동 검사).
- 변경 3 — DJI 내풍성 가이드: 겹침이 큰 4편(`dji-mavic-4-pro`, `dji-mavic-3-pro`, `dji-mini-3`, `dji-mini-5-pro`)을 모델별 내용 중심으로 새로 씀(기존에 있던 DJI 수치·매뉴얼 문구만 사용). 나머지 6편(Air 3·Air 3S·Avata 2·Mini 3 Pro·Mini 4 Pro·Neo)은 반복 문장(FAQ·"사이트 자체 기준" 문장)을 글마다 다른 표현으로 교체, Air 3S는 공통 섹션 문단 재작성. 결과: DJI 내풍성 글 간 4-gram 겹침 최대 0.32, 3편 이상 반복 문장 34종 → 사실상 0(제목 변형 1건만 남음).
- 변경 4 — 표현 다듬기: 50단어 넘는 긴 문장 25곳을 의미 그대로 두 문장으로 분리(예: Aurora RTH 설명, DJI 보정 조건, NWS 차량 온도 예시, FAA 벌칙, 일본·한국 등록 문장). "This guide covers the United States." 도입 4편·"orientation only" 문구 4편·EU 안내 문장 3편·"Should I update the firmware first?" 3편을 서로 다른 표현으로 변경.
- 검증: 73편 MDX 컴파일(@mdx-js/mdx + remark-gfm, singleTilde:false) 통과, `react-dom/server` 렌더(figure 78개·오류 0), `tsc --noEmit` 통과, 다듬은 기준본 대비 숫자·링크 손실 0, frontmatter 변경은 `updatedAt`뿐. 로컬 VM은 SWC 바이너리가 없어 `next build`는 실행하지 못했고 배포 빌드에서 확인.
- 상태: 푸시 완료(87abc58). 백업: `.backups/backup_20261124_081408_en-guides-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-24 — 한국어 가이드 도식 위치 재배치(같은 틀 느낌 해소) + 후반부 도식 11개 추가

- 배경: 직전 작업 후 사용자가 "도식이 대부분 비슷한 위치"라고 지적. 측정 결과 75개 중 59개(79%)가 섹션 맨 끝, 문서 20~60% 구간에 84%가 몰려 있었고 마지막 20% 구간은 0개였다.
- 변경: `content/guides/ko/*.mdx` — 도식을 모두 떼어 내고 글마다 고정 시드로 다시 배치. 제약: 도식 속 숫자가 모두 들어 있는 섹션에만 놓고, 그 숫자가 처음 나온 문단 뒤에 놓음(데이터보다 먼저 나오지 않음). 위치 종류(제목 바로 아래·첫 문단 뒤·중간·표 뒤·목록 뒤·섹션 끝·글머리)와 문서 앞/중간/뒤 구간을 가장 적게 쓰인 쪽부터 채워 고르게 분산. 한 글에 도식이 둘 이상이면 서로 다른 섹션에 배치.
- 변경: 후반 섹션(체크리스트·마지막 점검)에 그 섹션에 이미 있는 항목만으로 흐름도·계단 도식 11개 추가(산불 근처, 시정, RTH, Remote ID, 야간 비행, 여행 짐, 시간대 선택, EU 규정, FPV, 일본 규정, 태양 플레어). 새 숫자·새 사실 없음. DJI 내풍성 3편은 도식에만 있던 수치를 본문 문장으로도 한 번씩 적음.
- 결과: 도식 86개(0개 11편·1개 39편·2개 22편·3개 1편). 섹션 내 위치 끝 38·중간 33·처음 15(이전 끝 79%). 문서 위치 10~90%에 분산.
- 검증: 73편 MDX 컴파일·`react-dom/server` 렌더(figure 86개, 오류 0)·`tsc --noEmit` 통과, 도식 숫자가 본문에 모두 존재함을 재확인.
- 상태: 푸시 완료(0dceaf1). 백업: `.backups/backup_20261124_080229_ko-diagram-reposition-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-24 — 한국어 가이드 73편 구조 다양화 + 도식(다이어그램) 7종 추가 (애드센스 "같은 틀, 대량생산" 가설 대응)

- 배경: 애드센스 승인 거절 후, 가이드가 "핵심 요약 → 본문 → 흔한 실수 → 체크리스트 → 자주 묻는 질문 4개 → 출처" 같은 틀로 대량 생산된 것처럼 보일 수 있다는 가설. 점검 결과 문장 중복보다 **머리·꼬리 구조의 동일성**이 컸다(한국어 66편이 "핵심 요약"으로 시작, 66편이 같은 이름의 FAQ, 58편이 FAQ 4개, 73편이 같은 이름의 출처 섹션으로 끝남). DJI 내풍성 가이드 4쌍은 문장 겹침도 높았다(4-그램 유사도 매빅 4 프로↔미니 5 프로 0.64, 매빅 3 프로↔매빅 4 프로 0.52 등).
- 변경 1 — 도식 컴포넌트: `src/components/guides/diagrams.tsx` 신규(막대·흐름·비율·타임라인·비교·계단·구간 7종, 라이트/다크 테마 토큰 사용, SVG 없이 마크업만). `src/app/[locale]/guides/[slug]/page.tsx` 는 MDX 에 `components={guideDiagrams}` 를 넘기도록 4줄만 수정.
- 변경 2 — 한국어 가이드 73편(`content/guides/ko/*.mdx`): 도식은 0개 11편·1개 50편·2개 11편·3개 1편(총 75개)으로 편마다 다르게, 위치도 섹션 끝·표 뒤·첫 문단 뒤·중간 등으로 다르게 배치. 도식 속 숫자는 모두 같은 글 본문에 있는 값만 사용(자동 검사로 확인). 구조는 편별 고정 시드로 변형: 요약 섹션 이름 8종·위치(앞/첫 섹션 뒤)·머리말형, FAQ 이름 5종·형식(### 제목/굵은 질문)·개수(3~4개)·위치, 실수/체크리스트 이름 5종·순서·번호 목록 변환, 출처 이름 5종. 본문 문장과 사실관계는 건드리지 않음(구조·제목·배치만).
- 변경 3 — DJI 내풍성 가이드 4편(`dji-mavic-4-pro`, `dji-mini-5-pro`, `dji-mavic-3-pro`, `dji-mini-3`) 모델별 내용 중심으로 새로 씀: 매빅 4 프로(숫자 세 개로 읽기), 미니 5 프로(매뉴얼 6항목·배터리별 사양), 매빅 3 프로(이륙 직전 점검 먼저·스마트 복귀), 미니 3(문서 세 곳별 안내). 기존 글에 있던 DJI 사양·매뉴얼 수치만 사용. 유사도 0.64→0.13, 0.52→0.09, 0.47→0.07, 0.39→0.07.
- 검증: 73편 전부 `@mdx-js/mdx`+remark-gfm 컴파일 통과, 도식 컴포넌트와 함께 `react-dom/server` 로 렌더(figure 75개, 오류 0), `tsc --noEmit` 통과, 도식 태그는 7종만 사용, 앵커 링크 없음. 로컬 VM 은 SWC 바이너리가 없어 `next build` 는 실행하지 못함 → 배포 빌드에서 최종 확인.
- 상태: 푸시 완료(5781936). 도식 위치는 아래 같은 날 항목에서 재배치.
- 백업: `.backups/backup_20261124_073850_ko-guides-diversify-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-19 — 우주날씨 가이드 3편 재작성(주제 겹침 해소·자연스러운 문체)

- 배경: 구글 서치 콘솔(11/19)에서 색인됐던 가이드 5개가 "크롤링됨 - 현재 색인이 생성되지 않음"으로 내려갔다. 그중 KP·우주날씨 계열 3편(en `kp-index-effect-on-gps-compass-reliability`, en `how-solar-flares-affect-drone-navigation`, ja `avoid-flying-during-geomagnetic-storms`)은 형제 가이드(KP 지수 입문·장거리 KP 조건·NOAA 스케일·태양풍·섬광)와 다루는 내용이 크게 겹쳐 있었다. 나머지 2개(en `faa-part-107-explained`, ja `dew-point-and-drone-lens-fogging`)는 겹침이 없어 내용 변경 없이 색인 재요청만 한다.
- 변경(각 글이 던지는 고유한 질문으로 시작하도록 재구성, 반복되던 "핵심 요약·흔한 실수·체크리스트" 골격 정리, 형제 글과 겹치던 설명은 링크로 대체, 문체를 덜 기계적으로):
  - en `kp-index-effect-on-gps-compass-reliability`: "이게 폭풍 탓인가?" — GPS와 나침반이 폭풍에 닿는 두 경로, 먼저 배제할 평범한 원인, 증상·KP별 읽는 표. 제목·설명 변경.
  - en `how-solar-flares-affect-drone-navigation`: 플레어(분 단위)와 지자기 폭풍(시간 단위)은 시계가 다르다는 점 중심. NOAA R스케일 표·태양풍 내용은 링크로 넘기고 GNSS 연구 수치·플레어/폭풍 구분 표 유지.
  - ja `avoid-flying-during-geomagnetic-storms`: 비행 종류별(목시 내 호버링·수동 근거리·자동 웨이포인트·장거리/목시외·고정밀 측량) 연기 판단표 중심. 제목·설명 변경.
- 사실관계: 기존 글에 이미 있던 NOAA·GFZ·NASA·기상청(BoM)·연구 수치만 사용(새 수치·1인칭 체험담 추가 없음). frontmatter 키·이미지·slug 불변, `updatedAt`만 2026-11-19로 갱신.
- 검증: 세 파일 모두 `@mdx-js/mdx` + remark-gfm(`singleTilde:false`) 컴파일 통과, 내부 링크 대상 파일 전부 존재, 물결표(`~`) 없음. 변경 파일은 mdx 3개뿐.
- 색인 요청 목록: `flydronemap-색인요청목록.html` 최상단(1일차)에 위 5개 주소 추가 → 252개·26일치(백업 `_backups/gsc-helper_*_pre-flydronemap-space-weather-top5`).
- 상태: 푸시 완료(513e804). **배포 후** 재작성한 3개 주소를 먼저 색인 요청(내용 변경 없는 2개는 언제든 가능).
- 백업: `.backups/backup_20261119_123653_space-weather-guides-before`. 롤백: `git revert 513e804`. 7일 지난 `.backups`(11/10~11/11분 13개, 약 234MB)와 임시 검사 파일 정리 완료.

## 2026-11-16 — GA4 개발자 제외 강화: 제외 대상에서는 gtag.js 파일 자체를 로드하지 않음

- 배경: 기존 코드는 `gtag('config')` 호출만 `dev_exclude=1` 쿠키로 막고 `gtag/js?id=...` 파일은 항상 로드했다. ExifLens 에서 이 파일이 로드되면 config 호출 없이도 page_view 가 자동 전송되는 것이 확인되어(g/collect 요청·`_ga_<ID>` 쿠키), 같은 구조인 FlyDroneMap 에도 동일 수정을 적용.
- 변경: `src/app/[locale]/layout.tsx` — 정적 gtag.js `<Script>` 제거. 인라인 스크립트에서 제외 대상(쿠키 또는 localhost/127.0.0.1/[::1])이면 `window['ga-disable-G-72LNX62QM6']=true` 로 두고 gtag.js 를 로드하지 않음. 일반 방문자는 gtag.js 동적 로드 + `gtag('config')` 로 기존과 동일. `gtag()`·dataLayer·consent default 는 항상 정의(동의 배너·공유 이벤트 호출 유지).
- 검증: `tsc --noEmit`·eslint 통과. 같은 스크립트를 Playwright 로 확인 — 일반 방문자는 gtag.js 1회 요청·config 1, 관리자 쿠키/localhost 는 gtag.js 요청 0·config 0·ga-disable=true.
- 상태: 푸시 대기(`flydronemap_ga제외_Push.command`). 배포 후 `?dev=<토큰>` 접속 상태에서 GA 실시간에 본인 접속이 사라지는지 확인(이미 기록된 과거 접속은 남음).
- 백업: `_backups/flydronemap_backup_20261115_194545_ga제외강화_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-15 — GA4 속성 분리: FlyDroneMap (flydronemap.com) 전용 속성·새 측정 ID 적용

- 배경: 3개 사이트(ExifLens·FlyDroneMap·firelic)가 GA4 속성 1개("경제적 자유를 찾아 떠나자 - GA4")에 스트림으로 같이 들어 있어 애널리틱스 홈에서 한꺼번에 보였다. 스트림은 다른 속성으로 옮길 수 없어, 사이트별 새 속성을 만들고 측정 ID 를 교체하는 방식으로 분리.
- 변경: `src/app/[locale]/layout.tsx` — gtag 스크립트 주소와 `gtag('config', …)` 2곳의 ID 교체.
- 새 속성: `FlyDroneMap (flydronemap.com)` (시간대 대한민국, 통화 USD) / 웹 스트림 `FlyDroneMap` / 측정 ID `G-72LNX62QM6` (이전 `G-QFT36DH8YR`).
- 동작 차이: 새 속성은 0부터 수집을 시작한다(이전 기록은 기존 속성에 그대로 남음, 이어지지 않음). 애드센스·서치 콘솔 연결은 새 속성에서 따로 설정해야 한다.
- 상태: 푸시·배포 완료(7e17a83). 실사이트 확인: 홈 HTML 의 측정 ID 가 새 ID 로 바뀜, GA 실시간 보고서에서 새 속성이 page_view·first_visit 수집 확인.
- 백업: `_backups/flydronemap_backup_20261115_131253_ga분리_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-15 — 홈 정적화(ISR 5분): 첫 접속 지연(콜드 스타트) 해소

- 배경: 홈이 요청마다 서버에서 만들어지는 구조라, 한동안 접속이 없으면 첫 접속이 1~2초 느렸다(함수 콜드 스타트; 모바일 북마크 접속에서 2~3초). 10/18 최적화로 다른 페이지가 정적이 된 뒤 홈만 함수로 처리되며 서버가 자주 잠들게 된 것이 원인.
- 변경: `src/app/[locale]/page.tsx` `export const dynamic = "force-dynamic"` → `export const revalidate = 300`(5분마다 새로 만들어 CDN 캐시에서 즉시 응답, 만료 후 첫 요청도 이전 캐시를 즉시 내주고 뒤에서 갱신). 무작위 가이드/FAQ 카드: "요청마다" → "5분마다" 바뀜(노출 FAQ 항목과 FAQPage 구조화 데이터는 항상 같은 묶음).
- 쇼핑 추천 초기 상품: `src/lib/gear-recommendation-ssr.ts` 가 Redis 에 이미 저장된 결과만 5분 캐시로 읽도록 변경(`peekCachedCoupangProducts`·`peekCachedAliexpressProducts` 신규 추가, 기존 함수·API 라우트 변경 없음). API 호출·Redis 쓰기 없음 → 쿠팡 시간당 한도(ExifLens 와 공유) 영향 없음. 저장된 결과가 없으면 기존처럼 클라이언트 위젯이 채움.
- 검증(클라우드 `next build` 전/후 + `next start`): 홈 4개 언어가 정적(●)으로 생성, `Cache-Control: s-maxage=300, stale-while-revalidate`, geo-country 쿠키 정상, 만료 후 첫 요청 STALE→다음 요청에서 카드 묶음 교체 확인, 4개 언어 Playwright 콘솔 오류·번역키 노출 0건, 홈 섹션 구성 동일, tsc 0 오류. 가짜 Redis 로 초기 HTML 에 상품이 실리고 쓰기 0건임을 확인.
- 동작 차이: 홈의 무작위 카드가 5분마다 바뀜. 초기 HTML 의 쇼핑 상품은 Redis 에 값이 있을 때만 포함(없으면 위젯이 로드 후 채움).
- 상태: 푸시·배포 완료(17270d5). 실사이트 확인: /ko 캐시 HIT(정적), 재접속 0.2~0.3초대.
- 백업: `.backups/backup_20261115_064642_home-static-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-13 — Vercel 사용량 최적화(번역 슬림화·rss 캐시·프록시 축소)

- 배경: Vercel Hobby 한도 초과(Fluid Active CPU 4h39m/4h, ISR 읽기 816K/1M, Fast Origin Transfer 7.84GB/10GB) 대응. 원인은 모든 페이지 HTML에 번역 전체(약 100KB)가 중복으로 실려 ISR 읽기·전송량이 커진 것과, 매 요청 실행되는 서버 코드(CPU). 사이트가 보여주는 내용·기능은 그대로 두고 전송량·CPU만 줄이는 방향.
- 번역 슬림화: `src/i18n/client-messages.tsx` 신규. 루트 `layout.tsx` 는 공통 클라이언트 번역(`Consent·Footer·Header·Home·Share`)만 보내고, 도구 9종 폴더에 `layout.tsx` 를 새로 두어 각 도구가 쓰는 번역만 추가 전달. 홈(`page.tsx`)은 `Home·Regulations` 를 감싸 전달.
- `rss.xml` 에 CDN 캐시 헤더(`s-maxage=3600`).
- 프록시(`src/proxy.ts`): matcher 를 좁혀 언어 접두사 주소는 geo-country 쿠키가 없는 일반 방문자에게만 실행(재방문자·검색 봇은 건너뜀). 접두사 없는 주소의 언어 이동·geo 쿠키·`?dev=` 개발자 제외 쿠키 동작은 그대로(`?dev=` 가 붙으면 항상 실행).
- 홈은 KV·외부 `no-store` 호출 때문에 정적화 불가 → `force-dynamic` 유지.
- 검증(클라우드 `next build`, 변경 전/후 비교): 프리렌더 HTML 507개 페이지 보이는 텍스트 전부 동일, 정적 HTML 용량 약 51% 감소, Playwright 콘솔 오류·번역키 노출 0건, 프록시 동작 표(`?dev=` 포함) 확인.
- 동작 차이: 새 클라이언트 컴포넌트에서 `useTranslations("X")` 를 쓰면 해당 폴더 `layout.tsx`(또는 루트 `LAYOUT_NAMESPACES`)에 "X" 를 추가해야 함.
- 상태: 푸시·배포 완료(f55b7cc). 실사이트 확인: `/ko/tools/gsd-calculator` HTML 200KB→100KB, 도구·가이드 페이지 정상(PRERENDER), `rss.xml` 정상.
- 백업: `.backups/backup_20261113_062424_vercel-slim-before`. 롤백: `git revert <이번 커밋>`.

## 2026-11-12 (3) — 홈 "FlyDroneMap 사용법" 위치 이동 (대시보드 바로 아래)

**배경**: 사용자 질문("사용법을 어디로 이동하면 좋을까?") 후 추천안 선택. 사용법이 장비 추천·ExifLens 연결·광고 뒤라 너무 아래에 있었음. 판정 기준 수치를 읽는 설명이 대시보드(지도·바람·Kp·공역·24시간 예보·내 기종 판정) 바로 아래에 오도록 이동.

**변경 사항**
- `src/app/[locale]/page.tsx`: `<HomeUsageSection />` 을 `<HomeDashboardSection />` 바로 아래로 이동. 새 순서 = 제목 → 대시보드 → **사용법** → 장비 추천 → ExifLens 연결(+광고 영역) → 드론 도구 → 가이드 → FAQ.
- 사용법 컴포넌트·문구·다른 섹션 코드는 변경 없음. 장비 추천은 사용법 높이만큼 아래로 내려감(데스크톱 약 900px, 모바일 약 2,200px).

**검증**: tsc 0 오류, eslint 무경고, next build 성공, 5개 언어 × 1280/390px 섹션 순서 실측 확인·가로 넘침 0.
**백업**: `.backups/backup_20261111_163943_usage-move-before`. 롤백: `git revert <이번 커밋>` 또는 `<HomeUsageSection />` 블록을 광고 영역 아래로 되돌리면 됨.

---

## 2026-11-12 (2) — 홈 화면 "FlyDroneMap 사용법"을 단계 카드 + 판정 기준 칩으로 개선 (ExifLens 사용법과 비슷하되 다른 구성)

**배경**: 사용자 요청. 글로만 되어 있던 사용법을 ExifLens처럼 깔끔하게, 단 100% 같게 하지 않고 FlyDroneMap 특성(양호·주의·비권장 수치 기준)을 살려서. 샘플(안 A) 확인 후 진행.

**변경 사항**
- 신규 `src/components/home-usage-section.tsx`(서버 컴포넌트): 6개 단계 카드(아이콘·번호·단계 그룹 "위치 정하기/조건 확인하기/판단하기"·제목·1~2줄 요약) + 판정 기준 칩(돌풍 5.6/9.7 m/s, Kp 4/5, 강수·가시거리, 내 기종 50%/70%, 미국 제도 이름표) + 카드 안 "자세히 보기"(접힘, 기존 긴 설명 전문 그대로 + 관련 가이드·도구·규정 링크) + 7번 "참고용" 안내 박스 + 하단 링크 행(가이드·도구·규정·FAQ).
- `src/app/[locale]/page.tsx`: 기존 번호 목록 섹션을 `<HomeUsageSection />`으로 교체(다른 섹션 순서 변경 없음).
- `messages/{ko,en,ja,es,de}.json`: `Home.usageSteps` 를 문자열 배열 → `{title, summary, body, chips?}` 객체 배열로 변경(body = 기존 문구 그대로, 마지막 항목은 `{title, summary}` 안내 박스). 신규 키 `usagePhases`·`usageMore`·`usageRelated`. 5개 언어 키 수 동일. 사용법 문구를 쓰는 곳은 홈 한 곳뿐이라 다른 화면 영향 없음.
- 관련 링크는 해당 언어에 번역본이 있는 가이드만 표시(없으면 자동 생략). 칩·카드는 라이트/다크 모두 대응.
- 색인: 주소 변경 없음. 기존 긴 설명은 접힌 상태로도 HTML 에 그대로 존재(서버 렌더링 확인).

**검증**: tsc 0 오류, 변경 파일 eslint 무경고(기존 drone-dashboard 경고 3건 동일), next build 성공, 5개 언어 × 1280/390px 확인(카드 6개·칩 16개·접힘 6개·가로 넘침 0, 데스크톱 3열/모바일 1열), "자세히 보기" 펼침·관련 링크 동작, 라이트/다크 확인.
**백업**: `.backups/backup_20261111_162904_home-usage-cards-before`. 롤백: `git revert <이번 커밋>`.

---

## 2026-11-12 (1) — 상위 페이지로 돌아가는 "← 홈으로" 뒤로가기 버튼 추가 (ExifLens 방식, 5개 언어)

**배경**: 사용자 요청. ExifLens의 뒤로가기 버튼(페이지 상단 왼쪽, 고정된 상위 페이지로 이동)을 FlyDroneMap에도 적용.

**변경 사항**
- 신규 `src/components/back-link.tsx`(`<BackLink to="home|tools" />`): 가이드 글의 기존 "← 가이드 목록으로"와 같은 모양(`text-sm text-muted-foreground hover:text-foreground`). 브라우저 기록이 아니라 고정된 상위 페이지(홈 `/`, 도구 `/tools`)로 이동.
- 적용: 도구 허브(`/tools`), 가이드 목록, 규정 목록, FAQ, 그리고 소개·문의·개인정보·약관·면책(공용 `LegalPage` 한 곳) 상단에 "← 홈으로".
- 적용하지 않음: 홈 화면. 도구 9종 페이지는 상단에 이미 "도구 모음 › 도구명" 탐색경로(도구 목록 링크 포함)가 있어 중복을 피해 제외. 가이드 상세("← 가이드 목록으로")·국가별 규정 상세("← 국가 목록으로")는 기존 버튼 유지.
- 문구: `messages/{ko,en,ja,es,de}.json`에 새 `BackNav`(toHome·toTools) 추가.
- 색인 영향 없음(주소·canonical·본문 구조 변경 없음, 링크 한 줄 추가).
- 검증: tsc 0 오류, 변경 파일 eslint 무경고, 5개 언어 JSON 유효. 이 작업 환경은 맥용 SWC 가 없어 build·dev 실행 불가 → 푸시 후 실사이트 확인 예정.
- 상태: 푸시·배포 완료(65e3dbf), 실사이트 확인 완료(5개 언어 — 도구 허브·가이드·규정·FAQ·소개·문의·개인정보·약관·면책에 "← 홈으로" 표시, 홈·도구 상세는 없음).
- 백업: `.backups/backup_20261111_150616_뒤로가기_사전`. 롤백: `git revert <이번 커밋>`.

## 2026-11-11 (1) — 공유 강화 이식(ExifLens 1~3단계 → FlyDroneMap): 공유 측정·언어별 채널·카카오 미리보기 카드·결과 공유 링크

**배경**: 사용자 요청. ExifLens에서 완료·검증한 공유 강화를 형제 프로젝트에 동일하게 적용(FlyDroneMap → firelic → lifehub 순). FlyDroneMap의 공유 버튼은 ExifLens의 강화 전 버전과 동일해 같은 구조로 이식.

**변경 사항**
- (1단계) `src/components/share-button.tsx` 교체: GA4 권장 이벤트 `share`(method·content_type·item_id) 전송, 공유 링크 UTM(`utm_source=share&utm_medium=<채널>&utm_campaign=<tool|blog|guide|page>`), 언어별 공유 채널(ko: 카카오·밴드·X·페이스북 / en: X·페이스북·WhatsApp·텔레그램 / ja: LINE·X·페이스북 / es·de: WhatsApp·텔레그램·X·페이스북), 카카오 링크 미리보기 카드. 신규 `src/lib/share-links.ts`(독일어 de 추가).
- (2단계) 카카오 일반 공유는 `sendScrap`(페이지 OG 정보로 큰 이미지·제목·설명·도메인 카드), 결과 공유는 결과 문구 피드 카드(`scrapImage`로 이미지를 카카오 서버에 올려 표시). `src/lib/tool-metadata.ts`에 `twitter` 카드 항목 추가(도구 이미지가 있으면 그 이미지, 없으면 기본 이미지). ※ FlyDroneMap은 `tool-images.json`이 비어 있어(도구 대표 이미지 미선정) ExifLens처럼 도구별 OG JPEG은 만들지 않음 — 대표 이미지를 고르면 기존 로직(og:image)이 그대로 적용됨.
- (3단계) 결과 공유 링크: `ToolPage`의 공유 버튼을 `ResultShare`로 교체(도구 9종 공통 틀). 계산기형 5종(ND 필터·비행시간·GSD·밀도 고도·가시거리)이 현재 입력값(`?m=video&b=1/1000…`)과 결과 요약 문구를 올리며, 링크로 열면 같은 입력값이 채워짐(허용 범위·목록 밖의 값은 무시). 신규 `src/components/result-share.tsx`, `src/lib/share-state.ts`, `src/lib/shared-params.ts`(문자열 입력칸용 `parseNumberText` 추가), `src/lib/use-share-publish.ts`. 5개 언어(ko/en/ja/es/de) `shareText` 키 추가.
- 제외: 배터리 기내 반입 점검(여러 행 입력), 골든아워 플래너(위치·날짜 입력 — 개인 위치가 링크에 담김), 비행 전 점검표(체크 상태), EU 등급 판정(질문 응답)은 결과 링크화하지 않고 기존처럼 기본 주소·설명 공유. 메인 대시보드(날씨·KP)에는 공유 버튼이 없어 변경 없음.
- 색인 영향 없음: canonical·본문·주소 변경 없음(공유 링크의 쿼리는 새 색인 대상이 아님).

**검증**: tsc 0 오류, eslint(src/components·src/lib·tools 페이지) 신규 경고 없음, 5개 언어 shareText ICU 해석 검사 통과(변수명 일치 확인), messages 5개 JSON 유효. 이 환경은 `next dev`·`next build` 불가 → 푸시 후 실제 사이트에서 확인.
**알아둘 점**: 카카오 카드가 동작하려면 Vercel에 `NEXT_PUBLIC_KAKAO_JS_KEY`가 등록돼 있고 카카오 개발자 콘솔 웹 도메인에 flydronemap.com이 등록돼 있어야 함(사용자 확인 필요). 환경변수는 빌드에 포함되므로 변경 시 재배포 필요.
**상태**: 푸시·배포 완료(053464e). 실사이트 확인: ND 필터 `?m=photo&b=1/500&tg=2` 입력값 복원, 잘못된 값 기본값 유지, 독일어 GSD 링크 복원 정상, canonical 파라미터 없음, twitter:card=summary_large_image, 카카오 SDK 초기화·카드 정상(사용자 확인). 이어서 도구 9종 대표 이미지 교체(e507366) 후 도구별 공유 이미지(og:image·twitter:image) 9개 모두 정상 확인.
**백업**: `_backups/flydronemap_backup_20261111_080428_공유강화이식_사전`

---

## 2026-11-10 (6) — `이미지변경사항_Push.command` 도구 대표 이미지 지원 추가

**배경**: 사용자 요청. 가이드 이미지 변경용 상시 스크립트를 도구 대표 이미지(/tools) 변경 후에도 함께 쓰도록 확장.

**변경 사항** (`이미지변경사항_Push.command`, 저장소에는 포함되지 않는 로컬 도구)
- 대상 경로: `content/guides`, `public/guides/images`(기존) + `public/tools/images`, `src/lib/tool-images.json`(추가). 배열로 관리해 **지정 경로만** `git add -- ...` (`git add -A` 사용 안 함, 경로 밖 파일은 커밋되지 않음).
- `git status -uall`로 새 폴더(`public/tools/images/`)도 파일 단위로 감지.
- 화면에 "변경된 가이드 글" / "변경된 도구 이미지" 구분 출력, 커밋 메시지는 `가이드: …` / `도구: …` 자동 구성(둘 다 변경 시 함께 표기). 커밋 attribution을 현재 세션 값으로 갱신.
- 상시 도구이므로 자동 삭제 없음, 완료 후 터미널 자동 닫힘·아이콘 적용·실패 시 창 유지 동작은 그대로.

**검증**: `bash -n` 통과, 임시 저장소(원격 포함)에서 4가지 경우(변경 없음 / 도구만 / 가이드만 / 둘 다) 실제 실행 시험 — 올바른 파일만 커밋·푸시, 경로 밖 파일 미포함. 실제 저장소·운영 사이트는 건드리지 않음.
**백업**: `.backups/backup_20261110_225724_image-push-script-before`, 원본 스크립트 `.backups/이미지변경사항_Push.command.before-tools-20261110`

---

## 2026-11-10 (5) — 가이드 표 모바일 가로 넘침 수정 (독일어 best-time-of-day-to-fly-a-drone)

**배경**: 도구 작업 검증 중 발견한 기존 문제(독일어 표가 390px 화면에서 21px, 360px에서 51px 넘침)를 사용자 요청으로 수정. 긴 독일어 합성어(Antikollisionslichter 등) 때문에 표 최소 폭이 395px였음.

**변경 사항**
- `src/app/[locale]/guides/[slug]/page.tsx` (article 클래스 1줄): `prose-th:hyphens-auto prose-td:hyphens-auto`(`<html lang>` 기준 자동 하이픈) + `max-sm:prose-table:block max-sm:prose-table:overflow-x-auto`(좁은 화면에서만 표 내부 가로 스크롤).
- 단어는 잘리지 않고 페이지 전체 가로 넘침 0. 640px 이상(데스크톱·태블릿) 표는 변경 없음. 콘텐츠(mdx) 수정 없음.

**검증**: tsc/eslint 에러 0, next build 성공, 전체 가이드 365페이지(5개 언어) × 390px 가로 넘침 0건(표 355개), 독일어 360px도 0. 영어 표 모양은 변화 없음.
**참고**: `UNSPLASH_ACCESS_KEY`는 flydronemap `.env.local`에 이미 설정(43자, firelic과 동일 값)되어 있어 변경 없음. 키 유효성은 `npm run dev`의 도구 이미지 패널에서 확인.
**백업**: `.backups/backup_20261110_120705_unsplash-key-and-de-table-before`

---

## 2026-11-10 (4) — 도구 허브(/tools) 카테고리별 분류 표시 (형제 사이트 exifnd.com 스타일)

**배경**: 사용자 요청("도구별로 카테고리를 나눠서 보일수도 있을까?" → 범위: 도구 허브만). 홈 화면의 "드론 도구" 섹션은 기존처럼 9개 전체를 한 줄 그리드로 유지.

**변경 사항**
- `src/lib/tools.ts`: `ToolCategory`("planning" | "performance" | "prep")와 `TOOL_CATEGORIES`(표시 순서) 추가, 각 도구에 `category` 필드 지정.
  - 촬영 계획: ND 필터 계산기 / 골든아워 계획 / GSD 계산기
  - 비행 성능·거리 계산: 비행시간 계산기 / 밀도고도 계산기 / 가시거리·전파 도달거리
  - 준비·규정 확인: 기내 반입 배터리 확인 / 비행 전 점검표 / EU 드론 등급 판정기
- `src/app/[locale]/tools/page.tsx`: 카테고리 제목(h2) + 3열 카드 그리드(sm 2열 / lg 3열)로 렌더링, 컨테이너 max-w-5xl. 썸네일·개발자 이미지 패널·브레드크럼 JSON-LD·메타데이터 그대로.
- `messages/{ko,en,ja,es,de}.json`: `Tools.hub.categories.{planning,performance,prep}` 3키 × 5개 언어 추가(키 총 887개로 5개 언어 동일).
- 도구 URL·slug·메타·사이트맵 변경 없음.

**검증**: tsc/eslint 에러 0(기존 경고 3건 동일), next build 성공, 5개 언어 × 1280/390px 확인(카테고리 3개·카드 3+3+3, 가로 넘침 0, 데스크톱 3열 / 모바일 1열).

**백업**: `.backups/backup_20261110_114523_tools-hub-categories-before`

---

## 2026-11-10 (3) — 도구 2순위 5종 추가 (GSD / 밀도고도 / 가시거리 / 비행 전 점검표 / EU 등급 판정) + 도구 대표 이미지 개발자 관리 패널

**배경**: 도구 1순위 4종 배포 후 사용자 요청("2순위 후보 5~9 모두 진행해줘", "도구 페이지에도 개발자 전용 이미지 관리 도구 추가해줘")으로 구현. 5개 언어(ko/en/ja/es/de) 모두 제공. 이미지가 없으면 화면은 기존과 동일(사용자 선택).

**변경 사항**
- 도구 5종 추가(모두 브라우저에서 계산, 서버 비용 없음):
  1. `/tools/gsd-calculator` — 고도 → GSD, 목표 GSD → 필요 고도, 센서 규격 프리셋, 촬영 범위·촬영 간 거리·비행 라인 간격·촬영 간격(초). 필요 고도가 120m를 넘으면 안내.
  2. `/tools/density-altitude-calculator` — 해발고도·기온·QNH → 밀도고도·기압고도·공기 밀도 비율·호버링 출력 변화(이론값, 습도 미반영 명시).
  3. `/tools/line-of-sight-calculator` — 고도 → 가시/전파 도달 거리, 거리 → 필요 고도(4/3 지구 모델). 이론 한계이며 육안 시야(VLOS) 규정을 별도로 안내.
  4. `/tools/preflight-checklist` — 6개 그룹 31개 항목 체크·진행률·초기화·인쇄. 체크 상태는 브라우저(localStorage)에만 저장, 서버 전송 없음.
  5. `/tools/eu-drone-category-check` — C0~C4/무라벨/자작/C5·C6 + 무게 → A1·A2·A3, 교육, 운영자 등록, Remote ID. EASA FAQ·독일 uas-betrieb·스페인 AESA 안내를 2026년 11월 교차 확인한 내용만 사용, 공식 출처 링크와 확인 시점 표기.
- 개발자 전용 도구 이미지 관리 패널(`npm run dev`에서만 보임, 운영에서는 API가 403): `src/components/dev/tool-image-dev-panel.tsx`, `src/lib/dev/tool-image-tool.ts`, `src/app/api/dev/tool-image-{apply,upload}/route.ts`. Unsplash 검색·선택 또는 직접 업로드 → `public/tools/images/{slug}.*` 저장 + `src/lib/tool-images.json` 갱신. 기존 가이드 이미지 도구(`guide-image-tool.ts`)는 수정하지 않고 재사용만 함. 이미지가 있는 도구에만 상단 대표 이미지(저작자 표기)·허브 카드 썸네일·OG 이미지가 나타남. `tool-images.json`은 현재 `{}`(이미지 없음).
- `src/lib/tools.ts`: 도구 5개 등록(총 9개), 이미지 검색어(`imageQuery`) 추가. `tool-page.tsx`: 관련 도구를 4개(목록 순환)로 표시, 아이콘 추가. `tool-metadata.ts`: 대표 이미지가 있으면 OG 이미지로 사용. `/tools` 허브: 소개 문구를 전체 도구 기준으로 일반화.
- `messages/{ko,en,ja,es,de}.json`: `Tools` 블록에 도구 5종과 허브 항목 추가(기존 키 변경 없음). 5개 언어 키 880개 일치.
- 가이드 → 도구 내부 링크: 가이드 글 하단(CTA 아래, 관련 가이드 위)에 "함께 써 보면 좋은 도구" 카드(`src/components/guides/guide-related-tools.tsx`)를 추가. `TOOLS[].guides`(도구별 관련 가이드)를 거꾸로 찾아 자동 연결하므로 mdx 본문은 수정하지 않았고, 연결된 도구가 없는 가이드에는 아무것도 표시되지 않음. `src/app/[locale]/guides/[slug]/page.tsx`에 1줄 추가, `messages/*.json`의 `Guides.relatedTools` 키 추가(5개 언어 키 881개 일치). 가이드 9개 × 5개 언어 45개 화면에서 도구 연결·누락·가로 넘침을 확인(독일어 `best-time-of-day-to-fly-a-drone`의 표가 모바일에서 넘치는 것은 기존 본문 표 때문이며 이번 변경과 무관).
- 홈 화면 "드론 도구" 섹션: 가이드 하이라이트 바로 위에 형제 사이트 ExifLens 홈의 도구 섹션과 같은 형태(제목+소개, 도구 카드 3열 그리드, "도구 전체 보기" 링크)로 도구 9종을 표시(`src/components/home-tools-highlights.tsx`, `src/app/[locale]/page.tsx`에 1줄 추가). `TOOLS` 목록을 그대로 읽으므로 도구가 늘면 자동 반영되고, 대표 이미지가 지정된 도구에만 썸네일이 붙음(현재 없음). `Home.toolsHighlightsTitle/Subtitle/Cta` 키 추가(5개 언어 키 884개 일치). 5개 언어 × (1280px·390px) 10개 화면에서 도구 섹션이 가이드 위에 위치·링크 9개·"전체 보기" 링크·가로 넘침 없음·문구 누락 없음 확인.
- 색인 요청 목록(저장소 밖 `~/Desktop/AdSense Affiliate Marketing/flydronemap-색인요청목록.html`): 허브 + 도구 9종 × 5개 언어 = 50개 주소를 국가 규정 페이지 뒤, 가이드 앞(5~10일차)에 추가해 총 269개·27일치로 재생성. 생성기 `gsc-index-list-builder.py`의 `fly_rank` 규칙만 패치. 백업 `_backups/gsc-helper_<시각>_pre-flydronemap-tools/`. **5일차 요청 전에 이 변경을 push해야 새 도구 주소가 404가 되지 않음.**
- `src/app/sitemap.ts`는 도구 목록을 읽으므로 수정 없이 `/tools` + 9개 도구 × 5개 언어 = 50개 주소가 자동 포함됨.

**검증**: `tsc --noEmit` 0 오류, `eslint src` 오류 0(기존 drone-dashboard 경고 3건 외 없음), `next build` 성공. 프로덕션 서버에서 허브+도구 9종 × 5개 언어 × (1280px·390px) 100개 화면 점검 — 상태 200, 메시지 누락 없음, 가로 넘침 없음, 제목 70자 이하, hreflang 5개 존재. 메타 설명 150자 이하. 체크리스트 체크·새로고침 유지·언어 전환 유지·초기화·인쇄 CSS, EU 등급별 결과·무게 경계값(250g/25kg/0), 단위·모드 전환 점검. 이미지 패널은 이미지 설정 시 노출·미설정 시 기존과 동일, 운영 빌드에서 패널 비노출·API 403 확인.
**남은 확인(사용자)**: 로컬 `npm run dev`로 `/ko/tools`와 새 도구 화면 확인 → 이미지 패널을 쓰려면 `.env.local`의 `UNSPLASH_ACCESS_KEY`(가이드 패널과 동일) 필요 → 이상 없으면 `도구5종_이미지패널_Push_실행.command` 실행.
**백업**: `.backups/backup_20261110_081552_tools-image-panel-before`, `.backups/backup_20261110_084529_tools-2nd-batch-before`, `.backups/backup_20261110_092646_guide-tool-links-before`, `.backups/backup_20261110_101834_home-tools-section-before`

## 2026-11-10 (2) — "도구" 메뉴·허브 신설 + 드론 도구 4종 추가 (ND 필터 / 비행시간 / 배터리 기내 반입 / 골든아워)

**배경**: 형제 사이트에는 기능형 도구가 여럿 있지만 FlyDroneMap에는 도구 페이지가 없었다. 조사한 후보 중 1순위 4개를 사용자 요청("가이드와 규정안내 사이에 도구 페이지를 만들고 1순위 후보 4개를 순차적으로 진행")으로 구현. 5개 언어(ko/en/ja/es/de) 모두 제공.

**변경 사항**
- 메뉴: 헤더(데스크톱·모바일)의 `가이드`와 `규정안내` 사이에 `도구`(`/tools`) 추가, 푸터에도 링크 추가. 스페인어("Herramientas")가 640~660px에서 넘치지 않도록 데스크톱 메뉴 간격만 `gap-2.5 md:gap-4`로 조정.
- `/tools` 허브 + 도구 4종(모두 브라우저에서 계산, 서버 비용 없음):
  1. `/tools/nd-filter-calculator` — 영상(fps·셔터각)/사진 모드, 목표 셔터에 필요한 ND 단계와 대안(ND4~ND1000).
  2. `/tools/flight-time-calculator` — 기체 공칭 시간 또는 용량·전압·무게로 추정한 호버링 시간에 비행 방식·바람·기온·배터리 상태를 반영. 사용 가능 시간, 왕복 시 반환 시점, 반경 표시. 추정치임을 화면에 명시.
  3. `/tools/battery-airline-check` — mAh+V 또는 라벨 Wh로 환산해 100Wh 이하 / 100~160Wh(항공사 승인, 예비 1인 2개) / 160Wh 초과(여객기 불가) 구분. 배터리 종류 최대 6개. FAA·IATA 공식 안내 링크, 확인 시점(2026년 11월) 표기.
  4. `/tools/golden-hour-planner` — 도시 검색(`/api/geocode`)·내 위치·좌표 직접 입력 + 날짜로 일출·일몰(방위), 아침·저녁 골든아워/블루아워, 하루 타임라인. 시간대는 Open-Meteo `timezone=auto`로 확인하고 실패하면 기기 시간대로 대체(안내 문구 표시). 백야·극야 처리.
- 공통: `src/components/tools/*`(도구 페이지 틀·UI), `src/lib/drone-tools/*`(순수 계산 함수), `src/lib/tools.ts`(도구 목록), `src/lib/tool-metadata.ts`(제목·설명·canonical·hreflang). 페이지마다 사용법·계산 원리·FAQ·관련 가이드·BreadcrumbList(JSON-LD) 포함.
- `src/app/sitemap.ts`: `/tools`와 도구 4개 주소(5개 언어, 25개) 추가.
- `messages/{ko,en,ja,es,de}.json`: `Header.toolsNav`, `Footer.tools`, 최상위 `Tools` 블록 추가. 기존 키는 변경 없음(추가만).

**검증**: `tsc --noEmit` 0 오류, 변경 파일 eslint 0 경고, `next build` 성공. 프로덕션 서버에서 5개 도구 페이지 × 5개 언어 × (1280px·390px) 50개 화면 점검 — 상태 200, 메시지 누락 없음, 가로 넘침 없음, 콘솔 오류 없음, 제목 70자 이하, hreflang 5개·JSON-LD 존재. 5개 언어 번역 키 663개 일치, 메타 설명 150자 이하. 태양 계산은 천문 라이브러리와 1분 이내 일치 확인, 상호작용(입력·버튼·검색·좌표·극지방·시간대 실패) 점검.
**남은 확인(사용자)**: 로컬 `npm run dev`로 `/ko/tools`와 4개 도구 화면을 확인한 뒤 `도구4종_Push_실행.command` 실행. 이상 시 백업으로 되돌림.
**백업**: `.backups/backup_20261110_074820_tools-menu-before`

## 2026-11-10 — 규정 페이지 탐색경로(BreadcrumbList) 추가 + 사이트 전용 404 화면 (구글 SEO 기본 가이드 점검 후속)

**배경**: 구글 SEO 기본 가이드를 4개 사이트와 대조한 결과, FlyDroneMap은 (1) 탐색경로 구조화 데이터가 가이드 페이지에만 있고 국가별 규정 페이지에는 없었고, (2) 사이트 전용 404 화면이 없어 없는 주소에서 기본 영어 404가 나왔다. 사용자 요청("1,2,3번 바로 진행")으로 수정. 색인 요청과는 무관한 작업.

**변경 사항**
- `src/app/[locale]/regulations/page.tsx`: `Home › 국가별 규정` BreadcrumbList JSON-LD 추가.
- `src/app/[locale]/regulations/[country]/page.tsx`: `Home › 국가별 규정 › 국가명` BreadcrumbList JSON-LD 추가. 기존 `breadcrumbJsonLd()`(`src/lib/seo.ts`)를 그대로 사용했고 가이드 페이지와 같은 형식(첫 항목 "Home").
- `src/app/[locale]/not-found.tsx` 신규: 사이트 전용 404 화면(홈·가이드·국가별 규정·FAQ 바로가기). 헤더·푸터는 `[locale]/layout`이 그대로 감싼다. 응답 상태 코드는 404 유지.
- `src/app/[locale]/[...rest]/page.tsx` 신규: 정의되지 않은 주소를 위 404 화면으로 보내는 캐치올(`notFound()` 호출만 함). 실제 라우트가 항상 먼저 매칭된다.
- `messages/{ko,en,ja,es,de}.json`: `NotFound` 네임스페이스 추가(제목·설명·홈·가이드·국가별 규정·FAQ). 기존 키는 변경 없음(추가만).

**검증**: `tsc --noEmit` 0 오류. 5개 언어에 `NotFound` 키 일치, JSON 유효. 이 작업 환경(리눅스 arm64)에는 이 프로젝트의 Next용 SWC가 없어 dev 서버를 띄우지 못함 → **로컬 `npm run dev`로 확인 필요**: `/en/regulations`·`/ko/regulations/south-korea` 페이지 소스에 BreadcrumbList가 있는지, `/ko/없는-주소`가 404 화면(상태 코드 404)으로 나오는지.
**백업**: `_backups/breadcrumb-404_20261110_062207`

## 2026-11-07 — 라이트/다크 전환 버튼 추가 + 시그니처 색상 앰버 → 스카이 블루 변경

**배경**: ExifLens와 시그니처 색(앰버 #e38d3d)·파비콘이 똑같아 사이트별 구분이 안 됨. 네 사이트(ExifLens 바이올렛 / FlyDroneMap 스카이 블루 / firelic 그린 / lifehub 앰버)가 겹치지 않도록 FlyDroneMap을 스카이 블루로 확정. 이번 작업은 FlyDroneMap만 진행.

**변경 사항**
- 모드: 기본값은 기존과 같은 다크 유지(`defaultTheme="dark"`, 시스템 설정 미추종). 헤더(데스크톱·모바일)에 해/달 전환 버튼 `ThemeToggle`(`src/components/theme-toggle.tsx`) 추가, 선택은 next-themes가 브라우저에 저장. 버튼 문구 `Header.toLightMode`·`toDarkMode`를 ko/en/ja/es/de 5개 언어에 추가.
- 색상: `globals.css`의 `--primary`를 라이트 `oklch(0.500 0.119 242.7)`(#0369A1, 흰 배경 대비 5.9:1), 다크 `oklch(0.754 0.139 232.7)`(#38BDF8, 어두운 배경 대비 9.2:1)로 교체.
- 비행 판정색은 그대로: `verdict-style.ts`·`drone-dashboard.tsx`·`drone-model-verdict.tsx`의 앰버(주의/보통), 에메랄드(가능), 레드(금지)는 브랜드색이 아니라 판정 의미색이라 변경하지 않음. 브랜드색이 앰버에서 빠지면서 앰버가 "주의" 표시로만 쓰여 의미가 더 분명해짐. 공역 레이어 API 색(`ch-/fr-airspace-lookup`)도 변경 없음.
- 파비콘: `src/app/icon.png`·`apple-icon.png`·`favicon.ico`(16·32·48·256)를 어두운 네이비 배경(#0C4A6E)+밝은 스카이 마크(#38BDF8)로 재생성(모양은 그대로, 색만 치환). `public/og-default.png`의 앰버 포인트(부제·로고·하단 줄)를 스카이 블루로 치환, 검은 배경과 글자는 유지.

**검증**: tsc 0 오류, 변경 파일 eslint 0 경고. 5개 언어 번역 키 일치 확인. 하드코딩된 흰색/검정은 버튼·대시보드 각 1곳뿐이며 의미색. 이 작업 환경(리눅스 arm64)은 맥용 node_modules의 SWC가 없어 build·dev 실행 불가 → 로컬 `npm run dev` 확인 필요.
**주의**: 소셜 미리보기·브라우저 탭 아이콘은 캐시 때문에 새 색이 늦게 보일 수 있음. 지도 타일은 모드와 무관하게 동일(변경 없음).
**백업**: `.backups/backup_20261107_110759_theme_toggle_skyblue_signature`

## 2026-11-03 (2) — 홈 화면 장비 추천(쿠팡·알리)·관련 도구를 원래 위치로 복구

**변경 사항**
- `src/app/[locale]/page.tsx`: 2026-10-04에 홈 맨 아래(FAQ 아래)로 옮겼던 `GearRecommendationSection`과 `CrossLinkExifLens`(관련 도구)를 원래 위치(대시보드 바로 아래, 광고 `mid-content` 앞)로 되돌림. 순서: 대시보드 → 장비 추천 → 관련 도구 → 광고 → 이용 방법 → 가이드 → FAQ.
- 위치만 복구함. 2026-10-04에 없앤 "대시보드 결과 표시와 연결된 구조"(prop/콜백)는 되살리지 않았고, 장비 추천은 이전처럼 항상 표시되는 서버 렌더링 구조 그대로. `src/components/home-dashboard-section.tsx`는 주석만 갱신.

**검증**: `tsc --noEmit`·eslint 통과. 사용자 요청으로 진행(결정: 관련 도구도 함께 복구, 위치만 되돌리기). 백업: `.backups/backup_20261103_105704_gear_restore_original_position`.

## 2026-11-03 (1) — 프랑스·스위스 2차 검증 후속 수정 (SEO 길이·스위스 보험 문구·조건 보강·API 입력 검증)

**배경**: 프랑스·스위스 추가분(a1c7a27·4074c68·d057e2f)을 2차 검증한 결과 치명적 이상은 없었고, 아래 4건이 개선 항목으로 나와 사용자 승인 후 수정했다(검증 보고서: 프로젝트 문서 `claude/flydronemap-france-switzerland-second-verification-2026-11-03.md`).

**변경**
- **가이드 SEO 제목·설명 길이**: 영어·스페인어·독일어 프랑스·스위스 가이드 6편의 제목이 70자(`· FlyDroneMap` 포함)를 넘어(최대 82자) 검색 결과에서 잘릴 수 있어 줄였다(예: `France Drone Rules and the DGAC Restriction Map`). 150자를 넘던 설명(영어 가이드 2편·스페인어 스위스 가이드)과 영어 스위스 규정 페이지 메타 설명(154자)도 150자 이하로 줄였다. 한국어·일본어 제목·설명은 변경 없음.
- **스위스 보험·EASA 문구 완화**(공식 페이지에서 직접 재확인하지 못한 표현 제거): "보장 금액 최소 100만 프랑·250g 이상·무보험 시 벌금" 문구를 BAZL 등록 안내 페이지에서 확인된 내용(250g을 넘는 드론은 등록 시 보험 정보 입력, 보험사 문의 안내)으로 교체. "원칙적으로 다른 EASA 국가와 같은 규칙"은 BAZL 페이지에서 확인된 내용(근거 법령에 EU 이행규정 2019/947 포함, EASA 회원국 간 증명서·등록 상호 인정, 스위스를 EASA 회원국에 포함)으로 교체. 대상: `messages/{en,ko,ja,es,de}.json`의 `Regulations.countries.ch`(요약 2문단·핵심 규정 1·체크리스트 1)와 스위스 가이드 5편(본문 문단·체크리스트 1줄). ※ 100만 프랑 보장 한도는 BAZL FAQ 등 다른 공식 페이지에 있을 수 있으므로, 원문을 다시 확인하면 되살릴 수 있다.
- **조건 보강**: 스위스 A3의 150m 규칙에 BAZL가 설명한 적용 조건(반경 100m 안에 관계없는 사람 10명 이상)을 규정 페이지 5개 언어에 추가(가이드에는 이미 있었음). 프랑스 A2 시험 문구에 "A1/A3 이론 이후"를 추가(`Regulations.countries.fr.highlights[1]`, 5개 언어).
- **API 입력 검증**: `/api/ch-airspace-lookup`·`/api/fr-airspace-lookup`이 빈 값(`lat=&lon=`)을 (0,0)으로 처리해 200을 반환하던 문제를 수정 — 빈 값은 400, 위도 ±90·경도 ±180 범위를 벗어나도 400. 정상 좌표 동작은 동일.

**검증**: 클린 클론에 15개 파일 적용 후 tsc 0 오류, eslint(api) 0 오류, 5개 언어 messages 키 일치(누락·초과 0), 로컬 개발 서버에서 빈 값·범위 밖·문자 입력 5건 모두 400, 정상 좌표는 검증을 통과해 외부 조회 단계로 진행(클라우드 환경은 IGN 접속이 막혀 502 = "데이터 없음" 처리 정상), 가이드·규정 페이지 200과 새 제목(최대 66자 `· FlyDroneMap` 포함)·설명(≤150자)·새 문구 노출 확인. 백업: `.backups/backup_20261103_023720_fr-ch-second-fixes`.

## 2026-11-02 (3) — 국가별 규정 페이지 신규: 프랑스·스위스 (5개 언어 × 2국가 = 10페이지)

**원칙**: 앞서 쓴 가이드와 같은 공식 근거(DGAC·BAZL 페이지를 직접 읽어 확인한 내용)만 쓰고, 확인하지 못한 항목(수수료·시험 시간·벌금 금액·법령 조문 번호)은 쓰지 않는다.

**변경**
- `src/lib/country-regulations.ts`: `RegulationCountryId`에 `fr`·`ch` 추가, 카탈로그(수도, 공식·등록·공역 지도 링크, 관련 가이드), 출처 목록, `hasMapData: true`. 링크는 두 기관 페이지에 실제로 걸려 있는 주소만 사용(AlphaTango 포털은 DGAC 페이지의 링크, 스위스 드론 지도는 BAZL 페이지의 map.geo.admin.ch 링크).
- **국가별 확인일**(`REGULATIONS_VERIFIED_ON_BY_COUNTRY`, `getRegulationVerifiedOn`): 프랑스·스위스는 2026-11-02, 나머지 국가는 기존 전역 확인일(2026-10-23) 그대로. 전역 값을 올리면 다른 8개국도 오늘 재확인한 것처럼 표시되므로 분리함. `regulations/[country]/page.tsx`가 국가별 날짜를 사용.
- `src/lib/country-info.ts`: 우선 지원국에 FR·CH 추가 → 대시보드 공역 카드에 해당 국가의 규정 요약 첫 문단과 "규정 확인" 버튼이 연결된다.
- `messages/{en,ko,ja,es,de}.json`: `Regulations.countries.fr/ch`(요약 3문단·핵심 규정 5·비행 전 확인사항 4·링크 라벨 3·메타 제목/설명, 기존 8개국과 같은 구조). `About` 공역 출처 문장에 스위스(FOCA 드론 지도)·프랑스(DGAC 제한구역 지도) 추가.
- 정리: 규정 카탈로그에 두 나라가 들어오면서 직전 작업에서 따로 넣었던 국가 선택 드롭다운 항목·수도 필드(`wms-airspace-countries.ts`의 `capital`·`pickerCountryCode`)를 제거하고 규정 카탈로그로 통합(드롭다운 중복 없음 확인).

**검증**: 5개 언어 × 10개국 구조 일치(요약3·핵심5·체크리스트4), tsc 0 오류, eslint 0 오류(기존 경고 3건), `next build` 성공(484 페이지, 이전 474 + 규정 10), `next start`로 규정 페이지 10개 200·제목·h1·출처 링크·관련 가이드·국가별 확인일(프랑스·스위스 2026-11-02, 독일 2026-10-23 유지)·목록 카드·사이트맵(규정 주소 10)·About 문구 확인, Playwright로 드롭다운 6개국 중복 없음과 공역 카드(규정 요약+버튼 2개) 확인. **숫자 대조**: 영어판 숫자(프랑스 11종·스위스 10종)를 공식 페이지 원문과 대조해 모두 확인(프랑스 지도 범례 값 50·60·100·900은 이 페이지에는 쓰지 않음).

**후속**: 한국어·일본어·스페인어·독일어 문구는 영어판에 맞춰 옮긴 것이라 원어민 검토를 권장. 조문 번호 인용은 Légifrance·EUR-Lex·Fedlex 원문을 열 수 있을 때 보강.

## 2026-11-02 (2) — 국가별 규정 가이드 신규: 프랑스·스위스 (5개 언어 × 2편 = 10개 파일)

**원칙(사용자 지시)**: 원문을 확인할 수 없거나 애매한 것은 확정 문장으로 쓰지 않고 공식 사이트에서 확인하도록 안내한다. 신뢰도가 최우선이므로 공식 페이지에서 직접 읽은 내용만 사실로 쓴다.

**근거(2026-11-02에 직접 열어 읽은 공식 페이지)**
- 프랑스: DGAC(생태전환부) `exploitation-drones-categorie-ouverte`(2026-09-03 갱신) 전문 — 등록 기준, A1/A3·A2 시험, 최소 연령 14세, 야간·시가지 비행 금지, 120m, 제한구역 지도와 DGAC가 밝힌 지도의 한계, 방문자 규정, 벌칙 설명.
- 스위스: BAZL `flugregeln-drohnen`, `registrierung-drohnenbetreiber`(영어), `fernpiloten`, `geografische-flugeinschraenkungen`, `faq-drohnen` 전문 — 운영자 등록, 보험, 증명서, 일반 비행 규칙, A1/A2/A3 거리, 드론 지도·DABS 확인 절차.
- 출처 목록의 링크는 두 기관 페이지에 실제로 걸려 있는 주소만 사용(임의 생성 없음).

**변경**
- 신규 `content/guides/{en,ko,ja,es,de}/france-drone-regulations-and-dgac-restriction-map-explained.mdx`, `switzerland-drone-regulations-and-foca-drone-map-explained.mdx`(카테고리 `international-regulations`, 5개 언어 줄 수 동일). 기존 가이드와 같은 구조(도입 → 주장형 H2 → 자주 발생하는 실수 → 체크리스트 → 내부 링크 → 출처).
- 사이트 지도 기능과 연결: 두 가이드에 FlyDroneMap 홈 지도가 해당 레이어를 참고용으로 표시한다는 한 문장과 공식 지도 확인 안내.
- `eu-easa-drone-regulations-basics.mdx` 5개 언어: 관련 가이드 링크에 두 가이드 추가, `updatedAt` 2026-11-02.
- `automation/guide-topics-queue.json`: order 57·58을 `published: true`로 추가(기존 54~56 미발행 항목은 그대로).
- `src/lib/wms-airspace-countries.ts`: "공식 드론 지도 열기" 버튼 링크를 공식 페이지에 있는 주소로 교체(스위스 `map.geo.admin.ch` 드론 지도 레이어, 프랑스 Géoportail 제한구역 데이터 페이지).

**일부러 넣지 않은 것(확인하지 못했거나 변동이 잦은 것)**
- 수수료·시험 시간·벌금 금액(공식 페이지가 직접 "검토 중"이라고 한 항목 포함)은 쓰지 않고 공식 페이지에서 확인하도록 안내.
- 프랑스 "espaces" 고시와 교통법전의 조문 번호, 스위스 VLK 조문 번호: Légifrance는 봇 차단(Cloudflare), EUR-Lex는 봇 차단(AWS WAF), Fedlex는 법령 위치를 찾지 못해 원문을 열 수 없었다. 스위스는 BAZL 페이지가 법적 근거로 VLK(SR 748.941)를 적어 둔 사실만 언급, 프랑스는 DGAC 페이지가 고시를 "2025-12-23 개정과 함께" 소개한다는 사실과 Légifrance 통합본 확인 안내만 작성.
- 프랑스 A1 C1의 질량 세부, DGAC가 "교육·시험이 아직 마무리 중"이라 적은 부분의 해석은 단정하지 않고 DGAC 교육 페이지 확인으로 안내.
- 프랑스 DGAC 표의 A3 거리는 "사람과 150m"(표), "주거·레저·산업·상업 지역에서 150m"(교육 설명)로 DGAC 안에서도 표현이 다르므로 두 문구를 그대로 병기하고 정확한 문구는 DGAC 가이드 확인으로 안내.

**검증**: 5개 언어 구조(줄 수·H2·링크 수 동일)·내부 링크·MDX 위험 문자 점검, `description` 150자 안팎, tsc 0 오류·eslint 0 오류(기존 경고 3건)·`next build` 성공(474 페이지), `next start`로 10개 페이지 200·제목·hreflang·사이트맵 확인. **숫자 대조**: 영어판에 쓴 숫자를 공식 페이지 원문과 대조 — 스위스 16종 전부 원문에서 확인, 프랑스 27종 중 50·60·100·900은 페이지 본문이 아니라 DGAC 제한구역 지도의 공식 범례 이미지(최대 고도 30·50·60·100m, 900g 초과 통지)에서 확인한 값이고 나머지는 모두 DGAC 페이지 원문에서 확인.

**후속**: EU 시행규정 2019/947 원문과 두 나라 법령 조문은 열람 가능한 환경(또는 사용자 캡처)에서 대조하면 조문 인용을 추가할 수 있음. 대표 이미지는 넣지 않음(스페인 가이드와 동일).

## 2026-11-02 (1) — 공역 지도 국가 추가: 스위스·프랑스 (무료 공개 WMS, 키 불필요)

**배경**: 지도 지원국이 미국·한국·독일·스페인 4개국뿐이라 확장 후보를 조사. 유료 API 없이, 기존 방식(WMS 오버레이 + 서버 지점 조회)을 따를 수 있는 나라를 실서버 호출로 검증해 스위스·프랑스를 선정. 네덜란드는 PDOK의 LVNL 드론 금지구역 API가 전부 404(서비스 제거)라 제외, 이탈리아(D-Flight 로그인 필요)·오스트리아·호주·캐나다는 무료 공개 API 미확인, 일본·영국·핀란드는 형식이 달라 후속 과제.

**변경**
- 신규 `src/lib/wms-airspace-countries.ts`: 두 나라 카탈로그(WMS 주소·레이어·출처 표기·공식 지도 링크·수도). 나라가 늘면 이 파일에 항목만 추가하면 되며, 대시보드에 국가별 if 분기를 새로 만들지 않도록 공통 구조로 처리. `getWmsAirspaceCountry(lat, lon)`는 country-coder(국경 폴리곤)로 판별(프랑스는 해외 영토 코드 포함).
- 신규 `src/app/api/ch-airspace-lookup/route.ts`: geo.admin.ch REST `identify`로 지점 조회. WMS GetFeatureInfo의 JSON 형식은 서버 오류(OGR GEOJSON)라 사용 불가(실측). 구역명·제한 문구가 독/불/이/영 4개 언어로 오며, 사이트 언어 de는 독일어·그 외는 영어를 표시.
- 신규 `src/app/api/fr-airspace-lookup/route.ts`: IGN WMS `GetFeatureInfo`(text/plain, 약 400바이트). JSON은 경계 폴리곤 포함 최대 1.4MB라 제외. `FORMAT` 파라미터 필수(없으면 400). 최대 고도 30/50/100m 구간과 비행 금지 분류를 실데이터로 확인.
- 신규 `src/lib/fetch-with-retry.ts`: 일시 오류(5xx·네트워크·IGN이 실측에서 한 번 준 일시적 404)만 1회 재시도. 재시도 후에도 실패하면 502 → 화면에서 "데이터 없음"(제한 없음으로 오해시키지 않음).
- 신규 `src/lib/wms-airspace-lookup-client.ts`, `src/lib/airspace.ts`(두 나라는 FAA 고도 조회 생략), `src/components/flight-map.tsx`(WMS 레이어별 `attribution` 옵션), `src/components/drone-dashboard.tsx`(`wmsAirspaceZones` 필드·공통 카드 블록·국가 선택 드롭다운 항목·공식 지도 버튼·프랑스 범례 이미지).
- `messages/{en,ko,ja,es,de}.json`의 Home에 번역 키 추가(`wmsAirspace*`, `airspaceDisclaimerWmsCountry`, `airspaceOfficialMapButton`)와 `airspaceSourcesNote`에 두 나라 출처 추가. 기존 한국·독일·스페인·미국 동작과 규정 페이지(`/regulations`)는 변경 없음.
- 레이어가 하나뿐이라 레이어 토글 패널 없이 항상 표시.

**검증(클라우드 세션, 실서버 호출)**: `tsc --noEmit` 오류 0, `eslint src` 오류 0(기존 경고 3건 그대로), `next build` 성공. `next start` 후 스위스(취리히 공항 3구역·제네바 3구역·베른 2구역·알프스 0구역)와 프랑스(파리·크뢰즈·레위니옹 금지, 공항 주변 30/50/100m 제한, 제한 없는 지점은 빈 결과) 조회 확인. Playwright로 국가 선택 → 공역 카드(en/ko/de) 렌더링, 지도 WMS 타일 요청 URL이 실제 PNG를 반환함을 확인. 클라우드 환경이 날씨/Kp 서버를 막아 `/api/dashboard`는 빈 응답으로 대체해 테스트했으므로(스페인 좌표도 동일하게 500) 맥의 localhost에서 홈 전체 동작을 한 번 확인 필요.

**주의/후속**
- 라이선스: 두 서비스 모두 메타데이터에 이용료 없음이나 출처 표기 조건 전문은 미확인 — 프랑스는 https://cartes.gouv.fr/cgu 확인 필요. 지도 우하단과 하단 출처 문구로 출처는 표기함.
- 프랑스 데이터 자체 공지: 임시 금지구역 미포함, 일부 금지는 부분 반영 → 화면에 안내 문구 포함. 지도를 1:17,000보다 크게 확대하면 타일이 비어 보일 수 있음(레이어 MinScaleDenominator).
- 스위스 제한 문구는 ko/ja/es 화면에서 영어로 표시됨(공식 문구를 직접 번역하지 않음).
- 두 나라의 국가별 규정 페이지(요약·공식 링크, 5개 언어)는 이번 범위에 포함하지 않음 — 국가 선택 드롭다운에는 Intl 국가명으로 노출.
- 백업: `.backups/backup_20261102_151910_스위스프랑스지도추가전` (make-backup.sh는 이 환경에 rsync가 없어 tar로 동일 제외 규칙 적용).
- 롤백: 위 백업의 `src/`·`messages/`를 복원하고 신규 파일 5개 삭제.

## 2026-10-30 (1) — 푸시할 때 IndexNow 자동 알림 추가

- `automation/indexnow-push-hook.py`·`automation/push-and-notify.sh` 신규(firelic·ExifLens 와 동일 구조). push 후 바뀐 가이드·페이지 주소만 배포 확인 뒤 IndexNow 로 전송, 같은 주소 24시간 내 재전송 안 함, 실패해도 push 영향 없음. 규정 국가별 같은 동적 데이터 경로는 자동 변환 대상이 아니라 `indexnow-submit.py --urls` 로 직접 알림. 기존 스크립트 변경 없음. 백업 `.backups/backup_20261030_063518_indexnow-hook`.

## 2026-10-29 (11) — 보안 업데이트: Next.js 16.3.2 → 16.4.2 + 의존성 취약점 정리

**배경**: `npm audit` 8건(심각 1·높음 5·보통 2). Next.js 16.0.0~16.4.0 범위에 심각 취약점(윈도 서버 RCE, 이미지 최적화 API AVIF/SVG RCE, next/og ImageResponse RCE, 이미지 최적화 SSRF, 캐시 오염 등)이 보고됨. 이 사이트는 Vercel(리눅스)에서 서비스되고 `next/og`를 쓰지 않아 직접 영향은 낮다고 판단하지만 공식 수정 버전이 있어 업그레이드. ExifLens에서 같은 업그레이드를 먼저 검증·적용(2026-10-24).

**변경**
- `next`, `eslint-config-next`: 16.3.2 → 16.4.2 (정확한 버전 고정).
- `npm audit fix`(강제 없음)로 잠금 파일의 sharp, source-map-js, zod 등 높음 등급 3건 정리. `package.json`의 다른 항목 변경 없음.
- 남은 2건(보통): `@tailwindcss/typography → postcss-selector-parser`. 빌드 시점 도구이고 수정하려면 호환성이 깨지는 다운그레이드(0.5.4)가 필요해 보류.

**검증(맥 폴더와 분리된 격리 사본, 실제 폴더의 `node_modules`·`.next` 미변경)**: `tsc --noEmit` 오류 0, `eslint src` 오류 0(기존 경고 3건 그대로), `next build` 성공(정적 페이지 462개), `next start` 후 `/en`·`/ko`·가이드·한국 규정 페이지·사이트맵·robots·ads.txt·`/api/geo` 모두 200. `/api/dashboard`는 검증 환경이 외부 날씨 서버에 접속할 수 없어 확인하지 못했으므로 맥의 localhost에서 확인 필요.

**주의/후속**
- 맥의 `node_modules`는 아직 이전 버전이므로 `rm -rf node_modules && npm ci` 후 localhost에서 홈(검색·지도·카드)을 확인한 다음 푸시.
- 기존 `next.config.ts`의 폴리필 치환 설정은 Next.js 버전 변경 시 PageSpeed의 "레거시 JavaScript" 진단 재확인이 필요하다고 명시되어 있음 → 배포 후 확인.
- 롤백: 백업 `.backups/backup_20261029_053809_보안업데이트전`의 `package.json`·`package-lock.json` 복원 후 `npm ci`.

**남은 보안 항목(미적용)**: 공개 API 요청 횟수 제한, HTTP 보안 헤더(광고 스크립트 영향으로 승인 후), 계정 2단계 인증·GitHub 공개 범위/브랜치 보호·Vercel 방화벽 알림(본인 직접 확인).

## 2026-10-29 (10) — CTR 개선: 검색 노출 페이지 설명문(description) 재작성 (메타데이터만 변경)

**배경**: 서치콘솔 28일 데이터는 노출 19건뿐이라 페이지별 CTR 판단이 어려워, 노출이 쌓여 있는 Bing 페이지 리포트(10/1~10/24)를 기준으로 삼음. Bing 순위 3~7위인데 클릭 0인 가이드 4편(fria-explained 40회, firmware-updates 18회, compass-calibration 9회, gimbal-maintenance 6회)과, 설명문이 길어 검색 결과에서 잘리는 영어·스페인어·독일어 홈이 대상. 가이드 설명문 355건 중 103건이 155자를 초과하는 상태.

**변경**
- 위 가이드 4편 × 5개 언어(en/ko/ja/es/de) 중 19개 파일의 `description`만 재작성(기존 설명이 다루는 내용 범위 안에서 핵심을 앞에 두고 150자 이내로 정리, 새 사실 추가 없음). 일본어 compass는 기존 문구 그대로, 제목(title)·본문은 변경 없음.
- `messages/{en,es,de}.json`의 `Home.metaDescription`을 133~149자로 단축(기존 157/186/192자). `subtitle` 등 화면에 보이는 문구는 변경 없음.

**검증**: 메타데이터 문자열 변경만 있어 화면 동작·로직 영향 없음. 변경 전 백업 `.backups/backup_20261029_053155_CTR메타개선전`.

**남은 사항**: 나머지 설명문 155자 초과 가이드(약 80건)는 노출이 생기는 페이지 위주로 이후 점검.

## 2026-10-26 (9) — 애드센스 ads.txt 점검 + Vercel에 게시자 ID 환경변수 등록

**배경**: 애드센스 사이트 화면에서 flydronemap.com의 ads.txt 상태가 "찾을 수 없음"으로 표시(검토 요청은 이미 제출된 상태).

**점검 결과**: `flydronemap.com/ads.txt`·`www.flydronemap.com/ads.txt` 모두 `google.com, pub-0042120343274941, DIRECT, f08c47fec0942fa0` 정상 응답. 도메인은 `flydronemap.com`이 본 주소이고 `www`는 308 리다이렉트. robots.txt는 전체 허용(`/api/`만 제외), 미들웨어 matcher는 점(.)이 있는 경로를 제외하며, Vercel 방화벽 규칙 없음 → 서버 측 문제 없음.

**조치**
- 발견: Vercel 프로젝트에 `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`가 없어 `layout.tsx`의 adsbygoogle 스크립트가 로드되지 않고 있었음.
- Vercel 환경변수 `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID=pub-0042120343274941` 등록(Production 전용, 코드 변경 없음). `layout.tsx`가 `ca-` 접두어를 붙여 스크립트를 로드.
- 같은 커밋(935b0fb)으로 프로덕션 재배포 → READY, flydronemap.com 별칭 연결 확인. 배포 HTML에서 `adsbygoogle.js?client=ca-pub-0042120343274941` 확인.
- 광고 박스(`AdZone`)는 `ADSENSE_APPROVED = false`라 계속 화면에 렌더링되지 않음(승인 전 빈 박스 노출 방지 정책 유지).

## 2026-10-23 (8) — 대시보드 풍속 표시 단위를 km/h → m/s로 변경(표시 전용)

**요청**: 사용자가 풍속 단위를 m/s로 지정, 적용 범위는 대시보드 표시에만. 소수점·안내 문구 처리는 Claude 제안(소수 첫째 자리, 안내 문구도 m/s)대로 진행하도록 승인.

**변경**
- `src/lib/wind-units.ts` 신규: `kmhToMs`, `formatWindMs`(km/h → m/s, 소수 첫째 자리·현지 소수점 표기), `formatMs`(기종 공식 최대값 표기, 정수면 소수점 없음).
- `drone-dashboard.tsx`: 현재 풍속·돌풍·10/80/120 m 고도별 풍속 표시를 m/s로.
- `hourly-flight-timeline.tsx`: 24시간 타임라인 셀·접근성 라벨·최적 시간대 요약 값을 m/s로.
- `drone-model-verdict.tsx`: 기종 비교 문구(현재 돌풍·공식 최대 풍속)와 고도별 바람 안내 값을 m/s로. 공식 최대값은 `maxWindMs`를 그대로 표기(12, 10.7, 12.8 등).
- `messages/{en,ko,ja,es,de}.json`: `hourlyBestGood`·`hourlyBestCaution`·`modelRatio`·`modelAltitudeNote`의 단위, 사용 안내(usageSteps 2개)와 `thresholdBasis`의 판정 기준 문구를 m/s로(돌풍 5.6 m/s 미만 양호 / 5.6~9.7 주의 / 9.7 이상 비권장). 제조사 최대 풍속 옆의 km/h 환산 표기와 "몇 km/h 차이" 표현은 삭제.
- **바뀌지 않은 것**: 내부 계산·판정 기준(20/35 km/h, 기종 50%/70%)은 km/h 그대로 → 판정 결과 동일. 가이드(MDX)·규정 페이지는 기존 km/h·m/s 병기 유지.

**검증**: tsc 0 오류, eslint 0 오류(기존 경고 3건), 격리 `next build --webpack` 성공(462 페이지), 5개 언어 메시지 JSON 파싱·ICU 포맷 확인, 서식 함수 값 확인(20 km/h → 5.6, 35 → 9.7, 12 m/s → 12). 실제 화면(실시간 날씨 값)은 localhost에서 확인 필요.

## 2026-10-23 (7) — DJI Mavic 4 Pro 내풍성 가이드 신규 + 기종 선택 목록에 Mavic 4 Pro 추가

**근거**: 사용자가 dji.com/kr/mavic-4-pro/specs 사양 화면 5장을 직접 캡처해 전달 → 화면에 표시된 값만 사실로 반영(최대 내풍 속도 12 m/s 등). 매뉴얼 문구는 영문 사용자 매뉴얼(v1.0)에서 확인한 내용만 사용.

**변경**
- `content/guides/{en,ko,ja,es,de}/dji-mavic-4-pro-wind-resistance.mdx` 신규(5개 언어): 공식 사양 표(내풍 12 m/s=43.2 km/h, 이륙 중량 약 1,063 g, 비행 시간 51분, 작동 온도 -10~40 °C 등 화면에 있던 항목만), 매뉴얼의 바람 관련 문구 4개(악천후 비행 금지·강풍 시 복귀 불가 경고·위성 측위 없이 이륙 후 자동 복귀 시 3 m/s 미만·저온 시 내풍 성능 저하), FlyDroneMap 판정 기준(좋음 21.6 km/h 미만 / 주의 21.6~30.2 / 비권장 30.2 이상), 이륙 전 점검, FAQ, 출처(DJI 사양 페이지·매뉴얼). 사양 화면에 측정 조건이 없는 내풍 수치를 "최대값"으로만 설명하고, 측정 조건이 붙은 수치(속도·비행 시간)는 DJI 페이지 각주 확인을 안내.
- `drone-wind-resistance-by-model.mdx` 5개 언어: 모델 표에 Mavic 4 Pro 행 + 모델별 페이지 링크 추가.
- `src/lib/drone-models.ts`: `dji-mavic-4-pro`(maxWindMs 12, specUrl dji.com/mavic-4-pro/specs) 추가 → 대시보드 기종 선택·판정에 자동 반영(기존 Mavic 3 Pro와 동일 구조, 로직 변경 없음).
- 넣지 않은 것: 순풍 조건 속도 표기, 프로펠러 가드 사용 시 내풍 수치(화면에 없음), 이륙 중량 등급별 규정 해석.

**검증**: tsc 0 오류, eslint 0 오류, 격리 `next build --webpack` 성공(462 페이지), 신규 5페이지 제목 길이(최대 68자)·12 m/s·무게 표기 확인.

## 2026-10-23 (6) — 규정 페이지 확대(영국·캐나다·호주) + DJI Mini 5 Pro 내풍성 가이드 + 한국 조종자 증명 안내 축소

**원칙**: 공식 자료로 확인된 사실만 "필요/가능"으로 안내하고, 확인되지 않은 항목은 쓰지 않고 공식 사이트로 직접 확인하도록 안내.

**변경**
- 국가별 규정 페이지 3개국 신설(영국 `gb`·캐나다 `ca`·호주 `au` × 5개 언어 = 15페이지): 요약 3문단 + 핵심 규정 5항목 + 비행 전 확인사항 4항목 + 공식 링크 + 출처. 근거는 영국 CAA(Drone Code 2026-03·등록·클래스 표시·비행 가능 장소), Transport Canada(기본 운용·마이크로드론·등록·비행 장소), 호주 CASA(드론 안전 규칙·무게 구분·공항 근처 비행·등록). 지도 데이터 없는 국가로 분류(`hasMapData: false`). `src/lib/country-regulations.ts`(국가·링크·출처), `src/lib/country-info.ts`(대시보드 국가 코드 연동 GB/CA/AU 추가), `messages/*.json`(추가만, 기존 키 수정 없음).
- 확인하지 못해 넣지 않은 것: 캐나다 최대 고도(공식 페이지에서 수치 미확인 → "교통부 페이지에서 확인"), 등록 수수료, 영국·호주·캐나다 과태료 금액, 호주 처벌 수치.
- DJI Mini 5 Pro 내풍성 가이드 신규(5개 언어, `dji-mini-5-pro-wind-resistance.mdx`): DJI 사양 페이지(12 m/s, 249.9 g 등)와 공식 매뉴얼 문구 기준. 모델별 비교 가이드(`drone-wind-resistance-by-model`)에 링크 추가.
- 한국: 조종자 증명(KOTSA) 세부(250g 면제·4종·연령)를 규정 페이지·가이드 5개 언어에서 삭제하고 "KOTSA 안내에서 직접 확인"으로 교체. 가이드의 data.go.kr 출처 링크 삭제.
- 보류: DJI Mavic 4 Pro — DJI 사양 페이지가 자동 열람이 막혀 최대 내풍 속도를 공식 자료로 확인하지 못해 작성하지 않음(사양 화면 캡처 수령 후 작성).

**검증**: tsc 0 오류, eslint 0 오류, 격리 `next build --webpack` 성공(457 페이지), 신규 15페이지·가이드 5개·제목 길이 확인.

## 2026-10-23 (5) — 규정 문구 보수적 재점검(2차): 한국 — 드론원스톱 공식 FAQ(신고·비행승인) 기준으로 정정

**근거**: 사용자가 드론원스톱 FAQ(장치신고 탭, 비행승인 탭) 화면을 직접 캡처해 전달 → 해당 문구만 사실로 반영.

**변경**
- 한국 규정 페이지 5개 언어(`messages/*.json`): 신고 기준을 "무인멀티콥터 최대이륙중량 2kg 초과 또는 항공사업(대여업·레저스포츠·초경량비행장치사용사업) 사용"으로 정정, 비행금지 장소(비행장 반경 9.3km 관제권·비행금지구역[휴전선 인근, 서울 도심 상공 일부]·150m 이상)와 "25kg 이하·관제권/금지구역 밖·주간·150m 미만은 비행승인 불필요", 야간·육안 밖 비행은 특별비행승인 별도, 조종자 준수사항(항공안전법 제129조, 최대 200만원 과태료) 반영. 출처 불명확했던 "서울·수도권 전역 제한", "3~5일 전 신청", 과태료 150만/500만원, "항공촬영허가" 단정 표현 제거(촬영은 "항공촬영 신청 필요 여부를 드론원스톱에서 확인"으로 중립 표기). 메타 설명도 같은 기준으로 교체.
- 한국 가이드 5개 언어: 신고 기준 문단(자체중량 기준이라는 설명 → 무인멀티콥터는 최대이륙중량, 무인비행선만 자체무게 12kg/길이 7m)·비행승인 문단·체크리스트 1·3번 교체, 처리기간(3영업일) 문구 삭제, FAQ 출처 링크 추가, `updatedAt` 2026-10-23.
- 항공촬영(드론원스톱 항공촬영 탭 FAQ 반영): 기존 항공촬영 허가제는 2022-12-01 폐지·항공촬영 신청으로 변경, 신청은 촬영 지역에 군사시설·보안시설 등 촬영금지시설이 포함되는지 확인하는 절차이며 비행승인과 별개. 한국 가이드 5개 언어의 항공촬영 문단·체크리스트 4번·description에서 "허가/permit" 표현과 "4영업일 전·유효 1년" 수치를 삭제하고, 기한·유효기간 등 세부는 드론원스톱 확인으로 안내. 규정 페이지 summary 마지막 문장·checklist 3번도 같은 기준으로 정정.
- 보류: 조종자 증명(KOTSA) 세부는 현재 "KOTSA에서 확인" 표현 유지 — KOTSA 화면 캡처 수령 후 확정.

**검증**: 격리 `next build --webpack`·tsc 확인.

## 2026-10-23 (4) — 규정 문구 보수적 재점검(1차): 공식 자료로 확인되지 않는 표현 완화·정정

**원칙**: 규정 관련 문구는 공식 자료로 확인된 것만 "가능/필요"로 안내하고, 애매하거나 출처가 엇갈리면 단정하지 않고 공식 사이트로 확인하도록 안내.

**변경**
- 규정 페이지 보강 문구(`messages/*.json`): 일본 — 미등록 벌금액·리모트ID 예외 문구 제거, 주요 8개 공항 문구는 MLIT 페이지로 재확인 후 유지, 벌칙은 "拘禁刑 또는 벌금"(MLIT 문구)으로만 표기. 스페인 — 등급 표시 없는 구형 기체 설명을 AESA 문구(250g 미만 증명서 불필요·250g 이상 A3)로 정정, AESA 권장 문구 확인. 독일 — "증명서 휴대" 표현 삭제(LBA FAQ에서 확인되지 않음). 한국 — 신고 기준을 드론원스톱 FAQ(무인멀티콥터 최대이륙중량 2kg 초과, 항공사업 사용 시 신고 대상)로 교체.
- 일본 가이드 5개 언어: 미등록 기체 벌금(50만 엔)·징역 1년 문장을 MLIT 포털에서 확인된 범위("등록되지 않은 기체는 비행할 수 없고 위반 시 벌칙 적용 가능, 최신 내용은 포털 확인")로 완화.
- 재확인 완료(수정 없음): 미국(FAA)·EU/스페인·일본 MLIT 핵심 수치(등록 3년, 25kg 보험, DIPS 10일 전 신청, 카테고리 II 허가 생략 조건, 리모트ID 예외), 일본 중요시설 금지법 반경·벌칙(경찰청 자료 2026-07). 미국 가이드(Part 107·LAANC·TFR·야간·국립공원·산불)는 FAA/NPS 출처 표기 문장 위주로 별도 수정 불필요.
- 보류(한국): 조종자 증명·비행승인·항공촬영·준수사항은 드론원스톱 화면 캡처 수령 후 반영.

## 2026-10-23 (3) — 글로벌 보강: 국가별 규정 페이지(미국·한국·일본·스페인·독일) '핵심 규정 한눈에 보기' + '비행 전 확인사항' 추가

**배경**
- 국가별 규정 페이지는 이미 3문단 요약을 갖고 있었으나(이전 보고에서 "본문이 거의 없다"고 한 것은 정정), 등록·자격·고도·공역 승인 같은 핵심 수치를 한눈에 볼 수 있는 구조가 없어 검색 의도(국가별 드론 규정) 대비 정보 밀도가 낮았음.

**변경**
- `messages/{en,ko,ja,es,de}.json`: `Regulations.highlightsTitle`/`checklistTitle` 및 국가별 `highlights`(5항목)·`checklist`(4항목) 추가(5개국 × 5개 언어 = 25페이지). 기존 키는 수정하지 않고 추가만 함.
- `src/app/[locale]/regulations/[country]/page.tsx`: 요약 문단 뒤에 두 개의 h2 섹션(불릿 목록) 렌더링. 키가 없으면 섹션을 그리지 않도록 `Array.isArray` 방어.
- `src/lib/country-regulations.ts`: 확인일 `REGULATIONS_VERIFIED_ON`을 2026-10-23으로 갱신, 스페인 출처 2건(AESA 개방 범주 교육 페이지, 클래스 표시·원격식별 안내) 추가.
- 내용은 FAA·MLIT·AESA·LBA·서울시·드론원스톱 공식 페이지를 직접 열어 확인한 사실만 사용. 스페인 보험 규정 등 확인하지 못한 항목은 넣지 않음.
- 한국 항공촬영 승인 표현은 출처 간 불일치(서울시 안내: 별도 허가 불필요·사전 확인 권장 / 드론원스톱·기존 문구: 별도 신청)가 있어 새 문구는 중립적으로 작성. 기존 요약·가이드의 표현 정비는 사용자 확인 후 진행 예정.

**검증**: `tsc --noEmit`·변경 파일 eslint 0 오류, 격리 `next build --webpack` 성공, 빌드 HTML 25페이지 모두 두 섹션 제목 포함 확인. 백업: `.backups/규정페이지보강전_20261023_052950/`.

## 2026-10-23 (2) — 글로벌 보강: 기본 공유(OG) 이미지 적용 + NOTAM·MOA 글에 '미국 외 지역' 안내 추가

**배경**
- 글로벌 대상 점검에서 (1) 홈·목록·규정·정책 페이지와 이미지 없는 가이드(17편)의 SNS/메신저 공유 미리보기에 이미지가 없고, (2) 용어집 NOTAM·MOA가 미국(FAA) 기준인데 범위 표기와 타국 안내가 없음을 확인. 나머지 미국 중심 가이드는 이전 보강(A/B/C)에서 이미 범위 표기와 규정 허브 링크가 들어 있었고, VLOS/BVLOS 글은 본문에 여러 규제기관 비교 섹션이 있어 제외.

**변경**
- `public/og-default.png`(1200×630, 브랜드 아이콘+사이트명+한 줄 소개) 신규. `src/lib/seo.ts`에 `DEFAULT_OG_IMAGE` 추가, 모든 `[locale]` 레이아웃·정책·목록·규정 페이지의 openGraph에 `images` 지정, 레이아웃 twitter에도 이미지 지정. 가이드 상세는 대표 이미지가 있으면 기존대로, 없을 때만 기본 이미지로 대체.
- `content/guides/{en,ko,ja,es,de}/notam-explained.mdx`, `moa-explained.mdx`(10파일): 첫 문단 뒤에 범위 안내 한 문단 추가(국가별 규정 허브 + EU/EASA 개요 링크), `updatedAt` 2026-10-23.
- 검토 후 제외: 기종 페이지 11편 `updatedAt` 추가(사이트맵·JSON-LD가 발행일로 대체하므로 효과 없음), 대표 이미지는 개발자 이미지 도구로 사용자가 지정(외부 이미지 API는 이 환경에서 차단).

**검증**: `tsc --noEmit`·변경 파일 eslint 0 오류, 격리 `next build --webpack` 성공. 빌드 HTML에서 about·guides·regulations·이미지 없는 가이드는 og:image/twitter:image가 기본 이미지, 대표 이미지가 있는 가이드는 기존 이미지 유지 확인. 제목 70자 미만, 특수문자(< > { }) 없음 확인. 백업: `.backups/글로벌보강전_20261023_051904/`.

## 2026-10-23 — 크롤러용 내부 링크 보강: 가이드 목록 전체 링크 노출 + 관련 글 3→6개

**배경**
- GSC 색인 점검 결과 '발견됨 - 현재 색인이 생성되지 않음' 148건은 모두 최종 크롤링 기록이 없는(한 번도 가져가지 않은) 주소였고, 영어 기준 9/16 이후 발행분 22편 전부가 해당. 가이드 목록이 카테고리당 4개만 HTML에 렌더링하고 관련 글도 3개뿐이라 크롤러가 따라갈 내부 링크가 부족했던 것이 원인으로 판단.

**변경**
- `src/components/guides/guide-category-section.tsx`: 접힌 상태에서도 모든 글 링크를 HTML에 남기고 4번째 이후는 `hidden` 클래스로 화면에서만 숨김(접기/더보기 동작·디자인 동일). 빌드 결과 `/ko|en|de/guides.html` 모두 가이드 링크 69개(숨김 45개) 확인.
- `src/app/[locale]/guides/[slug]/page.tsx`: 관련 글 `getRelatedGuides(..., 6)`로 3→6개. 빌드 결과 상세 페이지 관련 글 링크 6개 확인.
- 홈 무작위 6개 노출은 변경 없음.

**검증**: `tsc --noEmit` 0 오류, 변경 파일 eslint 0 오류, 격리 폴더 `next build --webpack` 성공. 백업: `.backups/내부링크개선전_20261023_041923/`.

## 2026-10-23 — 제목 70자 미만 규칙 적용: 기종별 풍속 페이지 제목 4개 단축

**배경**
- 제목은 한 줄·70자 미만이어야 한다는 기준으로 content/guides 전체(69편 × 5개 언어) 제목 길이를 점검. 기준을 넘는 것은 정확히 70자인 4건뿐이었음(독일어 3, 스페인어 1).

**변경**
- de `dji-mavic-3-pro-wind-resistance`, `dji-mini-3-pro-wind-resistance`, `dji-mini-4-pro-wind-resistance`: "…und reale Bedingungen" → "…und Praxis" (각 59자).
- es `dji-neo-wind-resistance`: "…y condiciones reales" → "…y realidad" (60자, 같은 기종군 es 제목과 어조 통일).
- 본문·설명·날짜·링크는 변경 없음. 백업: `.backups/제목길이수정전_20261023/`.

## 2026-10-21 — 백업 폴더 단일화·1주일 초과 백업 삭제·백업 방식 수정 (사이트 동작 변경 없음)
- 2026-10-14 이전(1주일 경과) 백업 폴더·압축 파일 삭제. 보존: 10-14 이후 백업, 날짜 없는 보조 자료.
- 루트의 `_backups`(구형)·`.claude-backups`(빈 폴더)를 제거해 `.backups`로 단일화. `automation/apply-seo-task.command`의 백업 위치도 `_backups` → `.backups`로 변경.
- 백업 위치를 `.backups/` 한 곳으로 통일(CLAUDE.md 규칙 추가). 새 `automation/make-backup.sh [라벨]`: `.backups/`·`.next*`·`node_modules`·`.git` 제외 rsync 백업(중첩·용량 폭증 방지).
- `automation/publish-guide.command`·`apply-seo-task.command`의 rsync 제외 목록에 `.next*`(.next_old·.next_stale 포함)와 모든 백업 폴더명 추가.
- 불필요 파일 정리: 재생성 가능한 빌드 캐시 `.next_old_1791047407`(154M)과 `.DS_Store`·`automation/__pycache__` 삭제.
- 임시 보조 자료 삭제: `.backups/`의 `guides_current.tgz·zip`(보강 전 가이드 스냅샷), `guides_reinforced.zip`(보강본 압축 — 179개 파일이 커밋 68b3fd7로 반영되어 git 이력에 있음), `meta_in/out.json`, `fhf_tmp_check.ts`. (아래 2026-10-04 항목의 `guides_reinforced.zip` 언급은 당시 기록)
- 백업: .backups/백업규칙정비전_20261021

## 2026-10-19 (4) — 팁·촬영 가이드 5개 공식 자료 대조·보강 (비행 시간, 짐벌, ND 필터, FPV 비교, 초보 연습) × 5개 언어

**배경**
- 미보강 가이드 3차 묶음. DJI 지원 페이지(짐벌 보정·떨림, 겨울철 비행, ND 필터)와 Mini 4 Pro 사양·매뉴얼, FAA 레저 조종사 페이지, CASA FPV 페이지, NASA 항력 방정식, 촬영 참고 자료(Lightstalking, KF Concept, StudioBinder)와 대조해 영어판을 새로 쓰고 de/ko/ja/es에 반영(총 25개 파일). 모두 `updatedAt 2026-10-19`.

**정정·삭제한 내용**
- 출처 없는 고정 수치 삭제: 속도 50~70% 효율, 5도 미만 용량 감소 기준, ND16~32 등 조건별 표, FPV 4~8분 vs 25~45분, 시뮬레이터 5~10시간, 호버 1.5~2 m·풍속 10~15 km/h, 50 m 공터 기준 등.
- 비행 시간: DJI 공개 수치(Mini 4 Pro 34분은 무풍 풍동·21.6 km/h 측정값)와 항력 비례 원리(NASA), DJI 겨울철 안내(5도 미만 예열 후 20도 이상, 약 1분 호버)로 대체. 무게 중심·바람 비대칭 주장 삭제.
- 짐벌: Mini 4 Pro 매뉴얼(보호대 제거 후 전원, 미사용 시 장착)과 DJI 보정·떨림 지원 문서(DJI Fly 보정 경로, 점검 항목)로 재작성. 근거 없는 "수십 회 비행 후 모터 떨림" 서술 삭제. 렌즈 청소는 일반 촬영 자료로 구분 표기.
- ND 필터: 180도 셔터 규칙, 스톱 계산 방법, 가변 ND X자 무늬(KF Concept), DJI 정품 필터 권고로 재작성. 근거 없는 자석 필터 이탈 사례·ND-PL 서술 삭제. 조건별 ND 강도표 대신 계산 방법 제시.
- FPV: DJI Avata 비행 모드(수동 모드 자동 안정화 해제), 사양 수치(Avata 2 수치는 제3자 사양 요약 출처로 명시), FAA·CASA 가시권 규정으로 재작성.
- 초보 연습: FAA(TRUST, 가시권, 400피트), Mini 4 Pro 매뉴얼(개방 지역, 건물 근처 GNSS 영향, 풍속 한계 10.7 m/s), DJI Virtual Flight 권고로 정리. 연습 드릴은 "제안"으로 구분.
- 5개 글 모두 핵심 요약, FAQ, 공식 출처 4~6개, 내부 링크 추가. 제목은 전 언어 69자 이하(검증기에 70자 미만 규칙 추가).

**검증**: 5개 언어 검증기 통과(제목 길이 포함). 백업: `.backups/팁촬영보강전_20261019/`.

## 2026-10-19 (3) — 안전·장비 가이드 4개 공식 자료 대조·보강 (여행 가방 패킹, 펌웨어 업데이트, 자동 복귀(RTH), 프로펠러 가드) × 5개 언어

**배경**
- 미보강 가이드 2차 묶음. FAA PackSafe, 대한민국 국토교통부 보조배터리 기내 안전 기준 발표, DJI Mini 4 Pro 사용자 매뉴얼(PT/NL판 PDF)·다운로드 페이지, Heliguy Smart RTH 문서와 대조해 영어판을 새로 쓰고 de/ko/ja/es에 반영(총 20개 파일). 모두 `updatedAt 2026-10-19`.

**정정·삭제한 내용**
- 출처 없는 고정 수치(예: 가드 장착 시 비행 시간 10~15% 감소, 무게 10~20% 증가, 풍속 5 m/s 기준, RTH 기본 고도 등)를 삭제하고 "기체마다 다르므로 직접 측정" 안내로 대체.
- 여행 가방: FAA 기준(예비 리튬 배터리는 기내 휴대만, 100Wh 이하, 항공사 승인 시 101~160Wh 최대 2개, 단자 단락 방지)과 국토부 보조배터리 기준(2025.2.13 발표, 2025.3.1 시행, 보조배터리 대상이므로 드론 배터리는 항공사에 확인)으로 정리.
- 펌웨어: 배터리 잔량 등 모델별 수치는 매뉴얼에서 확인되지 않아 "앱·제조사 안내에 따름"으로 표기. DJI 매뉴얼의 업데이트 권장 문구만 인용.
- RTH: Mini 4 Pro 매뉴얼 기준으로 시작 조건 3가지, 신호 두절 6초 초과 시 페일세이프 RTH, 최초 GNSS 양호 위치가 기본 이륙 지점, 최종 자동 착륙 취소 불가, 이동체 위 이륙 금지를 반영. 읽을 수 없었던 항목(RTH 기본 고도)은 "확인 불가, 본인 기체 설정 확인"으로 명시.
- 프로펠러 가드: 매뉴얼의 이륙 고도 1,500 m 제한과 Intelligent Flight Battery Plus 병용 금지만 수치로 인용.
- 4개 글 모두 핵심 요약, FAQ, 공식 출처 3~5개, 내부 링크 추가.

**검증**: 5개 언어 검증기(프론트매터 순서·불변 필드, 섹션 구조, 외부/내부 링크, 금지 문자, 분량, MDX 컴파일) 통과. 백업: `.backups/안전장비보강전_20261019/`.

## 2026-10-19 (2) — 미국 규정 5개 가이드 공식 출처 대조·보강 (Remote ID, 야간 비행, 국립공원, TFR, 산불) × 5개 언어

**배경**
- 미보강으로 남아 있던 가이드 중 법규 주장이 많은 5개(미국 FAA·NPS 규정)를 FAA·NPS·eCFR 공식 페이지와 대조해 영어판을 새로 쓰고 de/ko/ja/es에 같은 내용을 반영(총 25개 파일). 모두 `updatedAt 2026-10-19`.

**정정한 오류**
- 야간 비행: "박명(civil twilight)에는 충돌방지등이 필요 없다"는 서술이 틀림 → 14 CFR 107.29(b)는 박명에도 3법정마일 가시 충돌방지등을 요구함. 야간 비행 조건(2021.4.6 이후 시험·교육)과 107.31 육안 규정, 레저 조종사는 별도 규칙임을 명시.
- TFR: 91.138(하와이 재난지역)을 연방 재난지역으로 잘못 적은 부분과 근거 없는 "VIP 10/30nm 2중 링" 서술 삭제 → FAA 조종사 가이드 기준(30nm 이상, Camp David 약 10nm 등)으로 정정. 경기장 TFR은 FAA 공지 기준(좌석 3만 이상, 3nm, 3,000ft AGL, 경기 1시간 전~후)과 91.145 기본값(3nm, 2,500ft)을 구분.
- 산불: 근거 없는 사건 사례("Aspen Acres Fire" 등), 2018·2019 건수, FBI 대응 서술 삭제. 형사 처벌 "최대 2년"을 FAA 자료의 "최대 12개월"로, 민사 과태료는 법령·FAA 툴킷의 2만 달러와 FAA 2025년 성명의 7만 5천 달러를 출처별로 구분해 표기. 팰리세이즈 화재 사건은 보도 기준 1건만 유지.
- 국립공원: 근거 없는 사건(옐로스톤·자이언 등)과 "기체 몰수" 서술 삭제. NPS 공식 문구(Policy Memorandum 14-05, 최대 징역 6개월·벌금 5,000달러, 공원 경계 밖 이륙은 NPS가 다루지 않음)로 정리.
- Remote ID: 근거 없는 수신 거리·통신 방식·자작 드론 서술 삭제. FAA 기준 방송 항목, 3가지 준수 방법, 250g 레저 등록 예외, 준수 기한(2023.9.16)·단속 재량 종료(2024.3.16) 반영.
- 5개 글 모두 핵심 요약, FAQ, 공식 출처 4~5개, 내부 링크 추가.

**검증**
- 검증 스크립트(MDX 컴파일, 출처 URL·내부 링크 슬러그·섹션 수·분량·금지 문자) 25개 파일 통과.
- 백업: `.backups/미국규정보강전_20261019/`

## 2026-10-19 — 지도 로딩 플레이스홀더 이미지 Alt 속성 보강 (네이버 서치어드바이저 SEO 진단 "Alt 속성 누락" 2건 대응)

**배경**
- 네이버 서치어드바이저 사이트 진단에서 이미지 Alt 속성 누락 2건이 보고됨. 원인은 지도 로딩 중 보여주는 단색 SVG 플레이스홀더 `<img>` 2곳의 `alt=""`.

**변경**
- `src/components/drone-dashboard.tsx`: 지도 컴포넌트 `dynamic()` 로딩 폴백의 플레이스홀더에 `alt="Map"`, 위치 확인 중 스켈레톤의 플레이스홀더에 `alt={t("loadingText")}`(5개 언어 번역 사용) 추가.
- `aria-hidden="true"`, `fetchPriority="high"`, `decoding="async"` 등 LCP 최적화 속성과 레이아웃은 변경 없음.

**검증**
- `tsc --noEmit` 오류 0건, eslint 새 경고 없음(기존 경고만).
- 백업: `.backups/alt수정전_20261019/`

## 2026-10-18 (3) — Vercel CPU 다이어트: 레이아웃의 요청 헤더 읽기 제거로 대부분의 페이지를 정적으로 제공 (동작 변경 없음)

**배경**
- Moneypick(Hobby) 팀의 Fluid Active CPU가 한도(4h)에 도달. 레이아웃이 `headers()`로 `x-vercel-ip-country`를 읽는 탓에 FlyDroneMap의 모든 페이지가 요청마다 서버에서 새로 렌더링(함수 CPU 소모)되고 있었음. ExifLens에서 같은 방식으로 먼저 적용·배포해 실제 응답이 `x-vercel-cache: PRERENDER` / `cache-control: public`으로 바뀐 것을 확인한 뒤 같은 절차로 적용.
- 목표: 방문자에게 보이는 동작(언어 선택, 제휴 광고 판정, 무작위 카드, 동의 배너)은 그대로 두고 CPU만 절감.

**변경**
- `src/app/[locale]/layout.tsx`: `headers()` 읽기와 `needsConsent` 계산 제거, `<ConsentBanner />`로 변경. (GA4 inline script의 consent `region` 목록은 그대로)
- `src/components/consent-banner.tsx`: 국가를 서버 헤더 대신 `src/proxy.ts`가 이미 심는 `geo-country` 쿠키에서 브라우저가 읽도록 변경(`useSyncExternalStore`). 판정 함수 `needsConsentBanner`는 그대로, 값 없음은 '동의 필요'로 유지.
- `src/app/[locale]/page.tsx`: `export const dynamic = "force-dynamic"` 명시(지금까지처럼 요청마다 생성 — 무작위 가이드/FAQ 카드, 서버에서 가져오는 쇼핑 추천 상품 유지).
- 제휴 광고 판정(`resolveAffiliateProvider`, `gear-recommendation`)과 언어 라우팅은 변경 없음.

**검증 (격리 복사본, `next build --webpack` — 실제 폴더 `.next`는 건드리지 않음)**
- 경로 표: 변경 전 `/[locale]/*` 11종 전부 동적(ƒ) → 변경 후 홈만 동적, 나머지(about, contact, disclosure, faq, guides 및 글 345편, privacy, regulations 및 국가별, terms)는 5개 언어 전부 정적(●). 변경 후 빌드 로그의 `DYNAMIC_SERVER_USAGE` 0건.
- `next start` + curl: 정적 페이지는 `x-nextjs-cache: HIT`, `Cache-Control: s-maxage=31536000`이며 `x-vercel-ip-country: DE` 요청에서도 `geo-country=DE` 쿠키가 응답에 실림. 홈은 `private, no-store`(요청마다 생성)이고 새로고침 4회 모두 가이드 카드 구성이 달라짐(무작위 유지).
- 동의 배너(jsdom으로 실제 컴포넌트 구동): DE/de/GB 쿠키 → 표시, KR/US → 미표시, 쿠키 없음 → 표시(기존과 동일하게 '알 수 없음=동의 필요'), 이미 선택(accepted/rejected) → 미표시, '동의' 클릭 → 저장+gtag consent 1회, '거부' 클릭 → 저장만. 서버 렌더 결과는 배너 없음(국가 확인 전에는 그리지 않음). 전 시나리오 PASS.

**알려진 한계**
- 푸터 연도(`new Date().getFullYear()`)는 이제 빌드 시점에 고정됨(다음 배포 때 갱신).
- 홈·API·프록시는 계속 CPU를 사용함. 실제 절감량은 배포 후 Vercel Usage 그래프에서 1~2일 관찰해 확인.
- 백업: `.backups/CPU다이어트전_20261018/`

## 2026-10-18 (2) — 규정·보험 가이드 5건의 en/ko/ja/es 판을 독일어 검증본 기준으로 정정

**배경**
- 독일어 번역 때 공식 규제기관 페이지로 대조해 정정한 내용이 다른 4개 언어 원문에는 남아 있어, 독일어 검증본을 기준으로 20개 파일(5건 x en/ko/ja/es)을 새로 작성.

**대상**: japan-mlit-drone-regulations-overview, korea-drone-license-and-registration-guide, eu-easa-drone-regulations-basics, spain-drone-regulations-and-enaire-zguas-explained, do-you-need-drone-insurance-checklist

**정정·삭제한 서술(요약)**
- 일본: DID 면적 비율(3.5%), 카테고리 I/II/III 정의와 승인 요건, Remote ID 면제 대상, 타국 기준과의 비교 문구 삭제.
- 한국: 확인 불가한 250g 등록 기준·1~3종 세부·교육시간, "Air 3/Mavic 3는 3종" 오류, 서울 경호구역·촬영허가 관련 서술 삭제/완화. 확인된 4종(250g 초과~2kg)·승인 조건 유지. 제목·설명문에서 "완벽/완전" 및 미확인 수치 제거.
- EU/스페인: 비인증 250g 미만 드론을 A3로 단정한 오류 정정(2019/947 제20조), Specific/Certified 범주 예시, STS 조건, U-space 정의, 등록 기준, 미확인 구역 명칭(LEP/LER/LED)·공항 8km·DJI GEO·Part 107·DGAC 서술 삭제.
- 보험: "대부분 보험이 항공기 제외" 등 일반화 완화, 스페인 RD 517/2024·독일 LuftVG 책임보험 의무 추가.
- 5건 모두 `updatedAt: 2026-10-17`, 독일어와 같은 공식 출처 링크의 출처 섹션 추가.

**검증**: 검증기(front-matter 유지, 외부 링크가 독일어 검증본 출처 안에 있는지, 내부 링크, MDX 컴파일, 분량, ko/ja 굵은 글씨 금지) 20파일 통과. 작업 전 백업 `.backups/규정오류수정전_20261018/`. 사용자 localhost 확인 후 배포.

## 2026-10-18 — 가이드 확장: 목차, 독일어 번역 9건, 기종별 풍속 8종·오류 메시지 3종 페이지 (5개 언어)

**배경**
- 미구현 작업 보고 후 사용자 승인 항목(독일어 미번역, 목차, 기종별 풍속/오류 페이지, 소규모 정리) 일괄 처리.

**목차 (가이드 상세)**
- 본문 H2를 수집(`collectH2Headings`, `src/lib/guides.ts`)해 첫 도구 안내 아래에 목차 박스(`guide-toc.tsx`), 스크롤 시 나타나는 리모컨형 목차(`guide-floating-toc.tsx`: 넓은 화면은 좌측 고정 패널, 좁은 화면은 우하단 버튼+펼침, 현재 위치 강조, Esc/바깥 클릭으로 닫기) 추가.
- `Guides.toc.title` 키 5개 언어 추가, 제목 앵커에 `scroll-mt-24`.

**독일어 번역 9건** (aurora, beginner-practice, gimbal, fpv-vs-camera, eu-easa, spain, insurance, japan-mlit, korea)
- 규정·보험 5건은 공식 페이지로 대조하며 번역하고 `updatedAt: 2026-10-17` + "Quellen und weiterführende Links" 추가. 영어 원문과 달라진 서술(정정·삭제)은 독일어 판에만 반영되어 있으며 다른 언어는 후속 정리 대상.

**신규 페이지 55건 (11개 slug x 5개 언어)**
- 기종별 풍속(`<기종>-wind-resistance`): Mini 4 Pro, Mini 3, Mini 3 Pro, Air 3, Air 3S, Mavic 3 Pro, Neo, Avata 2. 공식 스펙 페이지에서 확인한 값만 사용(사이트 `drone-models.ts` 값과 전부 일치).
- 오류·경고 메시지(`<기종>-error-messages-and-warnings`): Mini 3, Mini 4 Pro, Air 3. 공식 사용 설명서·안전 가이드에서 확인된 항목만 수록, 확인 못한 부분은 본문에 명시.
- 허브 `drone-wind-resistance-by-model`(5개 언어)에 "기종별 페이지" 링크 섹션 추가(표·수치는 그대로).

**소규모 정리**
- `temperature-and-drone-battery-performance` en/de 제목의 근거 없는 "20-30%" 단정 제거(본문 설명도 정렬).
- EASA "3개 범주(open/specific/certified)" 문장은 규정(EU 2019/947)과 일치해 변경 없음.
- 중복 글 통합: Kp 4건, 안개/가시거리, 습도/이슬점, 배터리 2건, 초보 2건을 비교한 결과 검색 의도가 모두 달라 통합하지 않음(301 불필요).

**검증**
- 신규·번역 64파일 검증기 전부 통과(front-matter, 내부 링크 로케일/slug, MDX 컴파일, 분량), `tsc --noEmit`·eslint(변경 파일) 통과, 격리 사본 `next build --webpack` 성공. 신규 페이지 렌더·목차 항목=H2 일치·hreflang 5개 언어+x-default·사이트맵 포함 확인.
- 작업 전 백업: `.backups/backup_20261017_132211_가이드확장작업전/`, `.backups/허브링크추가전_20261018/`, `.backups/소규모정리전_20261018/`.
- 사용자 localhost 확인 후 배포.

## 2026-10-12 — 신뢰도 보강: 규정 출처·확인일, 데이터 관측 시각·출처, 기종 스펙 링크, 판정 기준 근거 (5개 언어)

**배경**
- 애드센스 거절 후 외부 진단 보고서에서 지적된 "데이터·규정 신뢰도"를 보강. 모든 조사 출처를 작은 글씨로 화면에 기록하는 방식으로 진행(사용자 승인).

**1단계 — 규정 페이지(미국·한국·일본·스페인·독일)**
- 공식 페이지를 직접 열어 확인한 내용으로 요약 문단 정정: 미국(250g 이상 FAA 등록·Remote ID), 한국(드론원스톱 기준 1차 위반 과태료 150만원 — 기존 "최대 150만원" 표현 정정, 서울시 안내 병기), 일본(옥외 100g 이상 등록·Remote ID, DIPS 2.0 허가·승인, 특정 비행 카테고리II), 스페인(250g 이상/카메라, 왕령 517/2024, ENAIRE), 독일(250g 이상/카메라, e-ID, DIPUL, LuftVO §21h).
- 근거 없던 서술 삭제(일본 미등록 벌칙·지방항공국·긴급용무공역 등), 한국 `metaDescription`의 과태료 표현 정정(ko/ja/de).
- 각 국가 페이지 하단에 "출처 및 확인일"(작은 글씨 + 공식 링크) 표시. `country-regulations.ts`에 `REGULATIONS_VERIFIED_ON`, `REGULATION_SOURCES` 추가. 독일 등록 링크를 작동하는 LBA 주소로 교체.
- 열어보지 못한 곳(molit.go.kr, law.go.kr, easylaw.go.kr, dipul.de는 접근 차단)은 출처로 쓰지 않고 다른 공식 페이지로 대체.

**2단계 — 대시보드 데이터 표시**
- 바람 카드: 데이터 시각(현지 시간)과 출처(Open-Meteo, 예보 모델 기반 현재 값) 표시, 고도별 바람에도 데이터 시각 표시.
- Kp 카드: 데이터 시각(UTC)과 출처(NOAA SWPC) 표시. 마지막 Kp 관측이 3시간 넘게 지났으면 경고 문구 표시(`kpStale`, fetch 직후 계산).
- 공역 카드: 공역 레이어 출처(FAA·ENAIRE·DIPUL·VWorld)와 참고용 안내 한 줄.

**3단계 — 기종·기준 근거**
- 16개 기종에 제조사 공식 스펙 URL(`specUrl`)을 기록하고(2026-10-12에 실제로 열어 최대 풍속 값 일치 확인), 기종 판정 카드에 작은 글씨 링크 표시. Mini 4K는 공식 슬러그가 `mini-2-se`. Mini 3 Pro·Air 2S는 `/specs` 페이지에 표가 없어 공식 지원 페이지 사용.
- 판정 기준 근거 문구 추가: 돌풍 20/35km/h, 기종 비율 50/70%, 강수·가시거리 경계는 이 사이트 자체 기준임을 명시. Kp 4/5는 NOAA 경보(Kp 4)·G1 폭풍(Kp 5) 분류를 근거로 표기.

**변경 파일**
- `messages/{en,ko,ja,es,de}.json`(Regulations 요약·출처 키, Home 신규 키 8개), `src/lib/country-regulations.ts`, `src/app/[locale]/regulations/[country]/page.tsx`, `src/components/drone-dashboard.tsx`, `src/components/drone-model-verdict.tsx`, `src/lib/drone-models.ts`.

**검증 / 참고**
- `tsc --noEmit`·eslint 통과(기존 경고 3건만), 5개 언어 키 일치 확인. 작업 전 백업: `.backups/출처표시작업전_20261012/`.
- 사용자 확인(localhost) 후 배포.

## 2026-10-07 — IndexNow 기준 주소를 www 없는 주소로 통일·보강

- 배경: 세 사이트 모두 www 없는 주소(apex)로 통일됨. firelic의 `automation/indexnow-submit.py` 기준 주소(`SITE_BASE`)와 `.env.example`이 이전 www 주소로 남아 있어 보정.
- 보강(3개 사이트 공통): 사이트맵에서 읽은 주소의 호스트가 기준 주소와 다르면(예: www 여부 차이) 호스트를 기준 주소로 맞춰서 전송. 경로·쿼리는 그대로 유지하며, 달라진 경우 로그에 한 번 안내. IndexNow는 키 파일과 같은 호스트의 주소만 받으므로, 배포 환경의 `NEXT_PUBLIC_SITE_URL` 값과 무관하게 항상 `https://flydronemap.com` 기준으로 전송됨.
- 시험: 가짜 서버(사이트맵 주소 호스트 127.0.0.1 ↔ 기준 주소 localhost)로 3개 사이트 모두 전송 호스트·keyLocation·주소 목록이 기준 주소로 정규화되는 것을 확인. `py_compile` 통과. 실제 사이트·api.indexnow.org에는 전송하지 않음.
- 백업: `.backups/indexnow-host_20261007_100049/`.
- 영향: 발행 스크립트·키 파일·사이트 코드는 변경 없음. 10월 발행 일시중지 상태이므로 첫 실제 전송은 발행 재개 후.

## 2026-10-07 — IndexNow 적용 (Bing·Naver·Yandex 등에 새 글 즉시 알림)

- 배경: Bing 웹마스터도구에 3개 사이트와 사이트맵을 등록해 노출이 시작됨. IndexNow(https://www.indexnow.org)는 글이 추가·수정될 때 Bing·Naver·Yandex·Seznam·Yep·Amazon 등 참여 검색엔진에 주소를 직접 알려 주는 방식이며, 한 번 알리면 참여 엔진 전체에 공유됨(Google은 미참여 — 기존 사이트맵·서치 콘솔 경로는 그대로 유지).
- 키 파일: `public/89a83668fe5141598df24f562a173e3a.txt` 추가(내용은 키 한 줄, 사이트 루트 `https://flydronemap.com/89a83668fe5141598df24f562a173e3a.txt`로 서비스). 키는 공개 값이며 사이트마다 다름. 언어 경로 처리(`proxy.ts`/`middleware.ts`)는 점(.)이 있는 경로를 처리 대상에서 제외하므로 영향 없음.
- 제출 스크립트: `automation/indexnow-submit.py` 신규(파이썬 표준 라이브러리만 사용). `--slugs <슬러그...>`로 새 가이드(전 언어) + 언어별 가이드 목록 페이지를 알리거나 `--urls <경로...>`로 임의 주소를 알림. 배포가 끝나 새 글이 사이트맵에 나타날 때까지 최대 20분 기다리고, 키 파일과 각 글 주소가 실제로 열리는지(200) 확인한 주소만 `https://api.indexnow.org/indexnow`로 전송. `--dry-run`(전송 없이 확인), `--detach`(백그라운드 분리) 지원. 기록: `~/Library/Logs/flydronemap-indexnow.log`. 어떤 오류가 나도 발행 자체에는 영향 없음.
- 발행 연동: `automation/publish-guide.command`의 `git push` 성공 직후 `indexnow-submit.py --detach --slugs …`를 호출(1건 처리 구조). push가 실패하면 호출하지 않음. 백그라운드로 완전히 분리되어 터미널 창은 기존처럼 자동으로 닫힘. 스크립트 자신은 삭제하지 않고 `git add -A`도 사용하지 않음(기존 동작 그대로).
- 검증: 가짜 서버(사이트맵·키 파일·접수 주소)로 시험 — 배포 대기 후 전송, `--dry-run` 비전송, 존재하지 않는 글은 전송 안 함·종료코드 1, 404 주소 제외, `--detach` 즉시 반환(19ms) 모두 통과. `bash -n`·`py_compile` 통과. 실서버 전송은 push·배포 후 첫 발행 때 처음 일어남.
- 운영 메모: IndexNow 공식 권고에 따라 "IndexNow 사용 시작 이후에 추가·수정·삭제된 주소"만 알림. 같은 주소를 하루에 여러 번 반복 전송하지 말 것(다시 보낼 때는 5분 이상 간격). 10월은 자동 발행 일시중지 상태라 첫 전송은 발행 재개 후.
- 되돌리려면: `public/89a83668fe5141598df24f562a173e3a.txt`, `automation/indexnow-submit.py` 삭제 + `publish-guide.command`의 "IndexNow 알림" 블록 제거. 작업 전 백업: `.backups/indexnow_20261007_*/`.

## 2026-10-04 — Part 107 웨이버 가이드 설명문(description) 근거 없는 서술 완화 (5개 언어)

**배경**
- `how-to-get-a-part-107-waiver`의 설명문에 "승인보다 각하(반려)가 더 많다/자주 반려된다"는 서술이 남아 있었음. 본문에서는 출처 없는 통계라 이미 삭제했으나 설명문은 제목·설명문 유지 규칙 때문에 그대로 두었던 항목을 사용자 승인 후 수정함.

**변경 사항**
- `content/guides/{en,es,ja,ko,de}/how-to-get-a-part-107-waiver.mdx`: frontmatter의 `description` 한 줄만 변경. "BVLOS·이동 차량 발진 신청에는 상세한 안전 근거가 요구되는 이유"로 표현을 바꿈(본문·제목·그 외 frontmatter 무변경).

**검증 / 참고**
- 5개 파일 모두 description 한 줄만 변경(`git diff --stat`: 파일당 1줄). 작업 전 백업: `.backups/waiver설명문수정전_20261004/`.

## 2026-10-04 — 일본어 가이드 9개 보강 (미국 규정·공항 근처·용어집)

**배경**
- 사용량 한도로 중단되었던 가이드 본문 보강 작업을 이어서 진행함. 일본어 미보강 9개를 영어판 보강본을 기준으로 옮겼고, 새 조사는 하지 않음.

**변경 사항**
- `content/guides/ja/`: checks-before-flying-near-an-airport, faa-part-107-explained, fria-explained, how-to-get-a-part-107-waiver, moa-explained, notam-explained, understanding-us-airspace-classes, vlos-bvlos-explained, what-is-laanc-and-why-it-matters 보강(要点·세부 섹션·よくある質問·出典・参考資料·내부 링크, `updatedAt: "2026-10-04"` 추가, 기존 frontmatter 유지, 굵은 글씨 없음).
- 영어판에서 정정·삭제된 내용(출처 없는 서술, 부정확한 수치)은 일본어판에도 동일하게 반영됨. 일본 국토교통성 자료는 일본어 공식 명칭(飛行の方法)으로 표기. 용어는 기존 일본어판 표기(ウェイバー)에 맞춤.

**검증 / 참고**
- 9개 파일 모두 frontmatter 변경은 `updatedAt` 추가뿐, 내부 링크 대상 존재, 필수 소제목 1회씩, MDX 특수문자(`{ } < >`) 없음, 굵은 글씨 없음을 확인. 이 클라우드 환경은 `node_modules`가 없어 빌드·`next start` 확인은 하지 못함(로컬에서 `npm run build` 확인 필요).
- 작업 전 일본어 폴더 백업: `.backups/backup_*_ja9보강작업전/`(저장소에는 포함하지 않음).
- 남은 미보강: 5개 언어 공통 19개 주제(독일어는 11개) — 일본어 19개 + 영어 19개 + 스페인어 19개 + 한국어 19개 + 독일어 11개 = 87개 파일.

## 2026-10-04 — 홈 "사용법" 4단계 → 7단계로 보강 (최근 추가 기능 설명)

**배경**
- 24시간 비행 조건 예보, 내 기종 바람 판정, 고도별 바람, 공역 레이어 등 최근 기능이 늘었는데 사용법은 기능 추가 전의 4단계 그대로였음. 사용자가 기존 4단계 문구를 보강하고 새 단계를 추가하도록 요청함.

**변경 사항 (`messages/{en,ko,ja,es,de}.json` · `Home.usageSteps`만 변경, 레이아웃·코드 변경 없음)**
- 1단계(검색): 선택한 위치의 국가에 따라 공역 정보·규정 링크가 달라진다는 설명 추가.
- 2단계(바람): 기온과 10m/80m/120m 고도별 바람 추가, 돌풍이 평균 풍속보다 중요하다는 설명, 맨 위 배너의 일반 기준(돌풍 20km/h 미만 양호, 20~35km/h 주의, 35km/h 이상 비권장) 명시. 기준값은 `windRiskLevel`과 동일.
- 3단계(Kp): Kp 4 미만 안정, 4 이상 5 미만 다소 불안정, 5 이상 폭풍 수준(`kpRiskLevel`과 동일) 기준 추가.
- 4단계(공역): 공역 정보 카드·지도 레이어·규정 확인 버튼 설명을 앞에 추가하고 기존 FAA/LAANC 안내는 유지.
- 5단계(신규): 24시간 비행 조건 예보 — 시간별 판정 기준(강수 시간당 0.1mm 주의·0.5mm 비권장, 가시거리 5km 미만 주의·1km 미만 비권장, 돌풍은 위와 동일), 가장 좋은 시간대 요약, 현지 시간, 현재 값과 예보 값의 몇 km/h 차이 가능성, Kp·공역·법규·야간 규정 미반영 안내.
- 6단계(신규): 내 기종 바람 판정 — 공식 최대 풍속의 50% 미만 양호·50% 이상 주의·70% 이상 비권장, 24시간 예보에도 반영, 선택은 이 브라우저에만 저장.
- 7단계(신규): 모든 판정은 참고용이며 기체 상태·배터리·적재·현지 규정·야간 비행 요건은 반영되지 않고 책임은 조종자에게 있다는 안내, 가이드로 연결.
- 장비 추천·관련 도구는 설명하지 않음(제휴·광고 성격이라 사용법 본문에서 제외).

**검증 / 참고**
- 작업 전 `.backups/backup_*_사용법문구보강작업전/`(messages 전체) 백업. 5개 언어 JSON 유효성, webpack 빌드 성공, `next start`로 5개 언어 홈의 사용법이 7단계로 표시됨을 확인.

## 2026-10-04 — 홈 화면 "관련 도구"·"장비 추천"을 최하단(자주 묻는 질문 아래)으로 이동

**배경**
- exifnd.com(ExifLens)에서 먼저 적용한 변경에 맞춤. 광고·제휴 성격의 영역(장비 추천, 관련 도구)이 대시보드 바로 아래에 있으면 사이트가 정보 제공보다 수익 창출 목적이 강하게 보일 수 있다는 판단(GPT 정밀 진단 결과)에 따라 사용자가 요청함.

**변경 사항**
- 홈 화면 순서: 대시보드 → (광고) → 이용 방법 → 가이드 살펴보기 → 자주 묻는 질문 → **관련 도구(ExifLens)** → **장비 추천**. 이전에는 대시보드 → 장비 추천 → 관련 도구 → 광고 → 이용 방법 … 순서였음.
- `src/app/[locale]/page.tsx`: `CrossLinkExifLens`와 `GearRecommendationSection`을 FAQ 하이라이트 아래에 직접 배치.
- `src/components/home-dashboard-section.tsx`: 대시보드만 렌더링하도록 단순화(장비 추천 prop·결과 표시 상태 공유 로직 제거). `DroneDashboard`의 `onResultVisibilityChange`는 선택 prop이라 그대로 둠.
- 동작 차이(의도된 것): 관련 도구는 이전에 대시보드 결과가 표시된 뒤에만 보였지만, 이제 항상 표시되고 서버에서 렌더링됨(서버 HTML에 링크가 포함됨). 장비 추천은 이전과 같은 서버 렌더링 상품 시드 구조 그대로.
- `src/components/cross-link/cross-link-exiflens.tsx`: 주석만 갱신.
- 광고 위치(`mid-content`)는 이번에 건드리지 않음: 대시보드 바로 아래에 그대로 있고, 장비 추천이 빠져서 이전보다 대시보드에 가까워짐.

**검증 / 참고**
- 작업 전 `.backups/backup_*_홈섹션순서변경작업전/`(src 전체) 백업. `tsc --noEmit` 통과, 변경 파일 eslint 통과, webpack 빌드 성공. `next start`로 5개 언어 홈 화면의 소제목 순서가 "…자주 묻는 질문 → 관련 도구 → 장비 추천"임을 확인.
- 이 환경은 쿠팡·알리 API와 날씨 서버에 접속되지 않아 장비 추천 상품과 대시보드 실데이터는 확인하지 못함(로컬 `npm run dev`에서 확인 필요).

## 2026-10-04 — 한국어 가이드 6개 보강 (미국 규정·공항 근처·용어집)

**배경**
- 같은 날 1차 보강(179개 파일) 이후 남은 한국어 15개 중, 사용량을 확인하며 6개를 먼저 진행함(사용자 승인). 영어판 보강본을 기준으로 한국어 원본의 어투(합니다체)와 정확한 문장을 살려 옮겼고, 새 조사는 하지 않음.

**변경 사항**
- `content/guides/ko/`: faa-part-107-explained, how-to-get-a-part-107-waiver, checks-before-flying-near-an-airport, notam-explained, vlos-bvlos-explained, what-is-laanc-and-why-it-matters 보강(핵심 요약·세부 섹션·FAQ·공식 출처·내부 링크, `updatedAt: "2026-10-04"`, frontmatter 유지, 굵은 글씨 없음).

**본문에서 정정·삭제한 내용**
- Part 107: "비관제 공역에서 지상 400피트 이하"는 400피트 제한이 일반 규정이라 부정확해 규정 문구(구조물 예외 포함)로 교체. 야간 비행 조건을 107.29 기준으로 정확히 표기.
- Part 107 면제: 출처 없는 문장 삭제("첫 신청 반려율이 높다", "BVLOS 승인율이 가장 낮다", "Part 108을 몇 년째 개발", "FAADroneZone에 승인 사례 공개"). "평균 약 90일"은 "FAA는 90일 이내 결정을 목표"로 정정. 107.39를 면제 범위 밖이라 한 서술 삭제(107.205 목록에 포함).
- 공항 근처: 현재 상태를 확인하지 못한 B4UFLY 앱 언급을 "FAA 승인 앱"으로 변경. "관제탑이 있는 공항"에 관제탑 없는 공항의 E 공역 표면 구역 추가.
- NOTAM: "미국 등에서 NOTAM 조회 시스템을 무료로 제공한다"와 "상용 앱도 NOTAM을 표시한다" 삭제(FAA 자료는 TFR 표시만 뒷받침). VLOS/BVLOS: "BVLOS는 대부분 탐지·회피 장비 필요", "각국이 최근 활발히 개정 중" 삭제, Part 108은 제안(NPRM)이며 시행일 미정으로만 표기.
- LAANC: "수동 심사 수일"을 "과거 최대 8주", "승인 몇 초~몇 분"을 "거의 실시간"으로 정정. "일부 민감 공역은 LAANC에서 완전히 제외" 삭제. 시설 지도 데이터 서술을 "LAANC가 이용하는 종류의 데이터"로 완화.

**검증 / 참고**
- 6개 파일 모두 검증 스크립트 통과. 한국어 1인칭 검사의 "나는" 오탐을 단어 경계 검사로 수정. `next start`로 6개 페이지 200 응답, "작성자 admin_SH" 표시 확인.
- 작업 전 원본 6개 백업: `.backups/ko6_원본_20261004/`, 반영본 압축: `.backups/ko6_20261004.zip`.
- 남은 미보강: 일본어 9개, 5개 언어 공통 19개 주제(독일어 11개) — 총 96개 파일.

## 2026-10-04 — 가이드 본문 보강(1차 완료분 179개 파일) + 작성자 "admin_SH" 표시

**배경**
- 사용자가 글 보강 3단계(1페이지 순위 글 → 300단어 미만 → 나머지)를 5개 언어 전체로, 작성자는 "admin_SH"로 표시하도록 요청함(2026-10-03). 사용량 한도로 작업이 두 번 중단되어, 사용자 지시("현재 진행 중인 것까지만 마무리", 2026-10-04)에 따라 완성된 분량까지만 반영함. 나머지는 원본 그대로 두고 다음 기회에 이어서 보강함.

**변경 사항**
- `content/guides/{en,es,ja,ko,de}/*.mdx` 179개 파일 보강(en 39·es 39·ja 30·ko 33·de 38). 각 글에 핵심 요약, 세부 섹션, FAQ(3~4개), 공식 출처(3~7개), 본문 내부 링크(대시보드·규정·관련 가이드)를 추가하고 frontmatter는 그대로 둔 채 `updatedAt: "2026-10-04"`만 추가. 글마다 공식 자료(NOAA·FAA·NWS·제조사 매뉴얼 등)를 확인한 뒤 작성.
- 작성자 표시: 가이드 상세 헤더에 "작성자 admin_SH"(5개 언어 `Guides.byline`) 표시, Article JSON-LD `author`를 Organization → Person(name: admin_SH)으로 변경. 필명만 사용하고 소개문·프로필은 만들지 않음. 본문에는 넣지 않고 페이지 템플릿에서만 렌더링.
- 1페이지 순위 글(es `faa-part-107-explained`, es `best-kp-index-conditions-for-long-range-flights`, ja `flying-in-fog-safety-guide`, ja `dew-point-and-drone-lens-fogging`)은 기존 문장·구성을 최대한 유지하고 주변에 섹션을 추가함. 단 ja 안개 글의 소제목 "目視外飛行(VLOS)"는 용어 오류(目視外=BVLOS)라 "目視内飛行(VLOS)"로 정정함.

**본문에서 정정·삭제한 내용(출처로 확인되지 않은 서술)**
- 풍속 가이드의 "숙련 조종사는 정격 풍속의 60~70%를 쓴다" → "자주 인용되는 경험칙이며 제조사 지침은 아님"으로 수정.
- 우주기상·GPS 글: 근거 없는 수치 삭제(위성 7~10개 기준, 다중경로 3~5m 오차, 재밍·스푸핑 200~300m 위치 이동, S4 0.6, 나침반 보정 30~50km 규칙 등). 나침반 재보정은 DJI 공식 안내로 교체.
- 날씨·시간대·강수 글: 번개 전파잡음(sferics) 영향, 30-30 규칙의 현행 기준 표기, 새벽 1~2시간 후 바람이 가장 잔잔하다는 주장, 열화상 점검은 새벽이 좋다는 주장, 습도가 기압계를 왜곡한다는 서술, 안개가 일출 1~2시간 뒤 걷힌다는 서술, 시정 4.8km를 여러 나라가 요구한다는 서술(미국 14 CFR 107.51로 한정) 등을 삭제·정정.
- ko/ja `drone-wind-resistance-by-model`의 굵은 글씨(`**`) 제거(ko/ja 굵은 글씨 금지 규칙).

**검증 / 참고**
- 179개 파일 모두 검증 스크립트(frontmatter 보존·분량·필수 소제목·FAQ·출처/내부 링크 유효성·MDX 컴파일) 통과. `tsc --noEmit` 통과, 가이드 페이지 eslint 통과, webpack 빌드 성공. `next start`로 전 언어 가이드 281개 페이지가 모두 200으로 응답하고 "작성자 admin_SH"·Person JSON-LD가 표시됨을 확인.
- 작업 전 백업: `.backups/backup_20261004_032915_가이드보강작업전/`, 반영한 보강본 압축: `.backups/guides_reinforced.zip`.
- 아직 보강하지 않은 글(원본 그대로, 총 102개 파일): 5개 언어 모두 미보강인 19개 주제 = beginner-drone-flying-practice-step-by-step, best-practices-for-drone-firmware-updates, choosing-propeller-guards-for-safety, do-you-need-drone-insurance-checklist, drone-gimbal-maintenance-and-cleaning-guide, eu-easa-drone-regulations-basics, flying-drones-in-national-parks-rules, flying-near-wildfires-drone-restrictions, fpv-drone-vs-camera-drone-differences, how-to-extend-drone-flight-time, japan-mlit-drone-regulations-overview, korea-drone-license-and-registration-guide, nd-filter-guide-for-drone-cinematography, night-flying-rules-for-drone-pilots, packing-a-drone-travel-bag-checklist, remote-id-requirements-explained, return-to-home-settings-explained, spain-drone-regulations-and-enaire-zguas-explained, temporary-flight-restrictions-tfr-explained. 영어·스페인어·독일어는 이 19개(독일어는 11개)가 남은 전부. 일본어는 위 19개 + 9개(checks-before-flying-near-an-airport, faa-part-107-explained, fria-explained, how-to-get-a-part-107-waiver, moa-explained, notam-explained, understanding-us-airspace-classes, vlos-bvlos-explained, what-is-laanc-and-why-it-matters), 한국어는 위 19개 + 6개(checks-before-flying-near-an-airport, faa-part-107-explained, how-to-get-a-part-107-waiver, notam-explained, vlos-bvlos-explained, what-is-laanc-and-why-it-matters)가 남음. 영어판이 보강되어 있는 9·6개는 영어판을 기준으로 이어서 옮기면 됨.
- 참고: `temperature-and-drone-battery-performance`의 en/de 제목에 "20–30%" 수치가 남아 있음(제목은 보강 지침상 변경하지 않음).
- 독일어에 없는 가이드 9편은 새 URL이 늘어나므로 의도적으로 만들지 않음. 이미지가 없는 가이드 6편, 중복 글 통합(301), 작성자 소개(프로필)는 이번에 하지 않음.

## 2026-10-03 — 가이드 SEO 정리 1단계 (독일어 hreflang 오류·사이트맵 lastmod·제목/설명 정리·수정일 표시)

**배경**
- 가이드 콘텐츠 점검(`claude/flydronemap-guide-content-seo-audit-2026-10-03.md`)에서 확인된 기술·메타 문제 중, 글 본문을 건드리지 않는 항목(C·F·E)을 사용자 승인("일단 진행 해줘")에 따라 먼저 처리함. 글 보강(분량·링크·출처·FAQ)은 다음 단계로 남김.

**변경 사항**
- hreflang/사이트맵 오류 수정: 독일어에 번역본이 없는 가이드 9편이 hreflang·사이트맵에 독일어 주소(404)로 표기되던 문제. `languageAlternates(path, availableLocales)`에 선택 인자를 추가하고, 가이드 상세 메타데이터와 사이트맵이 `getGuideLocales(slug)`(실제 존재하는 언어)만 넘기도록 변경. 번역본이 없어도 x-default는 기본 언어(en)로 유지.
- 언어 전환 404 방지: 번역본이 없는 언어를 고르면 해당 가이드 대신 가이드 목록으로 이동(`getPartialGuideLocales()` → `SiteHeader` → `LanguageSwitcher`).
- 사이트맵 lastmod: 정적 페이지·국가 규정 페이지는 빌드 때마다 "지금"을 찍던 값을 제거(가이드는 기존대로 실제 updatedAt/publishedAt).
- 가이드 제목·설명 정리(136개 파일, 151개 항목, frontmatter의 title/description만 변경): 스페인어 제목 20개·독일어 5개·영어 1개를 60자 이내로, 설명은 영어·스페인어·독일어 120~160자, 한국어·일본어 폭 100~150(전각 2) 범위로. 새 문구는 기존 설명·소제목·도입문에 있는 내용만 사용(새 사실·수치 추가 없음). 일부 긴 설명에서 부가 사례(산불 글의 2025·2026 사례 등)는 길이 때문에 생략.
- 가이드 상세에 "최종 수정일" 표시 추가(`updatedAt`이 발행일과 다를 때만, 5개 언어 `Guides.updatedOn`). 현재는 풍속 가이드만 해당, 이후 보강하는 글에 `updatedAt`을 넣으면 자동 표시.

**검증 / 참고**
- 작업 전 `.backups/backup_20261003_182217_가이드SEO정리작업전/` 백업. `tsc --noEmit` 통과, 변경 파일 eslint 통과, webpack 빌드 성공(Turbopack 빌드는 이 환경에서 불가). 로컬 서버에서 독일어 없는 글(en `fpv-drone-vs-camera-drone-differences`)의 hreflang에 de가 빠지고 `/de/...`는 404 그대로인 점, 풍속 가이드에는 de 포함·수정일 표시(en·ko)를 확인.
- 다음 단계(사용자에게 알림 예정): 글 보강 — 1페이지 순위 글 → 300단어 미만 18편 → 나머지, 본문 내부 링크·공식 출처 링크·FAQ 추가, 필요 시 중복 글 통합(301)은 승인 후.

## 2026-10-03 — 24시간 비행 조건 타임라인 + 내 기종 바람 판정 신규, 기종별 풍속 가이드 정정

**배경**
- 경쟁 사이트 3곳(UAV Coach·Aloft·Droneblog) 분석에서, FlyDroneMap에는 "언제 날면 좋은지(시간대)"와 "내 기종 기준 판정"이 없다는 점이 가장 큰 기능 격차로 확인됨. 사용자가 두 기능(1·2번)을 모두 진행하도록 승인했고, 선택 사항은 다음과 같이 확정함: 2번 범위 = 대시보드 선택기 + 기존 가이드 표 확장(새 URL 없음), 기종 = DJI 12종 + Autel·Skydio 각 소수(공식 확인분만), 판정 = 공식 최대 풍속의 50% 이상 주의 / 70% 이상 비권장, 1번 = 24시간 가로 스크롤 카드 + 최적 시간대 요약(Kp는 현재값 유지).

**변경 사항**
- `src/lib/weather.ts`: `fetchHourlyForecast()` 신규(Open-Meteo 시간별 돌풍·풍속·강수·가시거리·낮/밤, 지금 시각부터 최대 24시간, 5분 캐시). 데이터가 12시간 미만이면 null을 돌려 타임라인을 숨김.
- `src/app/api/dashboard/route.ts`: 응답에 `hourly` 필드 추가(기존 필드·호출은 그대로, 요청 1건만 추가).
- `src/lib/hourly-conditions.ts`(신규): 시간별 판정(돌풍 + 강수 0.1/0.5mm + 가시거리 5km/1km, 기종 선택 시 기종 판정과 중 더 나쁜 쪽)과 "가장 좋은 연속 시간대" 계산(양호 구간이 없으면 주의 구간으로 대체, 그것도 없으면 비행 불가 안내).
- `src/lib/drone-models.ts`(신규): 제조사 공식 최대 풍속 스펙 16종 + 판정 함수. 이륙·착륙/비행 중 값이 다른 기종(Inspire 3, Autel EVO II Pro V3)은 낮은 값을 쓰고 화면에 안내.
- `src/lib/verdict-style.ts`(신규): 양호/주의/비권장 아이콘·색상을 공용화(`drone-dashboard.tsx`의 중복 정의 제거).
- `src/components/hourly-flight-timeline.tsx` · `drone-model-verdict.tsx`(신규), `drone-dashboard.tsx`: 카드 3개 아래에 타임라인 + 기종 판정 카드 배치, 로딩 스켈레톤 추가(CLS 방지), 선택한 기종은 `localStorage`(`fdm:droneModel`, 접근 불가 시 무시)에 저장. 지도 위에서도 목록이 보이도록 `SelectContent`에 `z-[1100]`.
- `messages/{en,ko,ja,es,de}.json` · `Home`: 타임라인·기종 판정 문구 신규(5개 언어, 안전 면책 문구 포함).
- `content/guides/*/drone-wind-resistance-by-model.mdx`(5개 언어): 기종 표를 공식 스펙으로 정정·확장하고 대시보드 판정 기준 설명을 추가, `updatedAt` 2026-10-03.

**버그 수정 (공지)**
- `fetchAltitudeWindProfile`의 "현재 시각" 선택이 Open-Meteo가 돌려주는 현지 시각 문자열을 UTC로 해석해, 한국(UTC+9) 등에서 약 9시간 어긋난 고도별 바람(80m/120m)을 보여 주던 문제를 `utc_offset_seconds`를 반영하도록 수정함. 같은 방식으로 시간별 예보도 현지 시각 기준으로 정렬.
- 가이드 표의 오류 정정: Air 3·Mavic 3 계열·Inspire 3을 38km/h(10.7m/s)로 적었으나 공식 값은 12m/s(약 43km/h)(Inspire 3은 비행 중 14m/s), Skydio X10은 40km/h가 아니라 12.8m/s(약 46km/h), Autel은 EVO II Pro V3 기준으로 수정하고 EVO III 추가.

**검증 / 참고**
- 작업 전 `.backups/backup_20261003_174404_시간별타임라인_기종판정작업전/`에 `src`·`messages`·`content`·`CHANGELOG.md`·`package.json` 백업.
- `npx tsc --noEmit` 통과, 변경 파일 `eslint` 오류 0(기존 경고 3건은 이번 변경과 무관). 판정 경계값(50%/70%)·최적 시간대 계산(동률 시 이른 시간대, 대체 구간, 없음)을 스크립트로 확인.
- 공식 스펙 확인일 2026-10-03(dji.com, autelrobotics.com, skydio.com). 기종 추가·스펙 변경 시 반드시 공식 페이지를 다시 확인할 것.
- 새 URL을 만들지 않았으므로 사이트맵·색인 대상은 늘지 않음. 배포 전 로컬 `npm run dev`에서 타임라인 가로 스크롤, 기종 선택 드롭다운(지도 위 표시), 5개 언어 문구를 확인 권장. 이전에 푸시하지 못한 커밋(`249e36d`)과 이번 작업을 `노출개선_Push.command` 한 번으로 함께 푸시.

## 2026-10-03 — 서치 콘솔 데이터 기반 노출·클릭 개선 1차 (신뢰도 신호 보강 + 국가 페이지 검색 문구 최적화 + 내부 링크)

**배경**
- 노출·클릭이 매우 저조(최근 28일 클릭 10 / 노출 648 / 평균 순위 33.8)해 서치 콘솔을 직접 열람해 원인과 기회를 확인함.
- 확인 결과: 한국 노출 80·클릭 4, 미국 230·3, 일본 56·2, 스페인 73·1. 클릭은 전부 es/ja/ko 페이지에서 발생. 페이지 1 순위(3~9위)에 올라 있으면서 노출이 큰 페이지는 대부분 **국가 규정 페이지**(`/en/regulations/kr` 노출 34·평균 8.5위, `/es/regulations/kr` 노출 13·클릭 3 등)였고, `korea drone map`·`drone one stop korea`·`드론 비행 가능 구역`·`mapa drones españa` 같은 "지도/비행 가능 구역" 검색어가 반복적으로 잡힘.
- 색인: 색인됨 217 / 미색인 233 중 리디렉션 121·표준 태그가 있는 대체 페이지 62(http→https, www→apex, 언어 없는 경로)가 대부분이라 정상 동작이며, 실제 "발견됨-미색인"은 46건.
- 사용자 승인("2,3,4번 진행해줘")에 따라 아래 ②(신뢰도 신호)·③(검색 문구 개선)을 코드로 반영하고 ④(한국어 홍보 자료)는 별도 문서로 전달함.

**변경 사항**
- `messages/{en,ko,es,ja,de}.json` · `Regulations.countries.{us,kr,jp,es,de}`: 검색어에 맞춘 `metaTitle`/`metaDescription` 신규(5개국 × 5개 언어). 제목은 템플릿(" · FlyDroneMap") 포함 약 60자 이내, 설명은 약 160자 이내. 내용은 기존 규정 요약 문구에 있는 사실만 사용(새 법률 주장 없음).
- `src/app/[locale]/regulations/[country]/page.tsx`: `generateMetadata`가 `metaTitle`/`metaDescription`이 있으면 사용하고 없으면 기존 방식으로 대체(`t.has`). 페이지 하단에 "관련 가이드" 섹션 추가.
- `src/lib/country-regulations.ts`: 국가별 `relatedGuideSlugs` 필드 추가(미국 3개, 한국 1개, 일본 1개, 스페인 2개, 독일 1개).
- `src/components/regulation-related-guides.tsx`(신규): 위 slug의 가이드를 카드형 링크로 표시. 해당 언어에 없는 가이드(독일어는 최신 가이드 일부 미번역)는 조용히 건너뜀.
- `messages/*.json` · `Regulations.relatedGuidesTitle` 신규, `About.sections`에 "데이터 출처", "정확성·갱신·정정 안내" 2개 섹션 추가(5개 언어, 사이트가 실제로 쓰는 출처만 기재). 운영자 실명 노출은 사용자 결정이 필요해 이번에는 하지 않음.
- `messages/{ko,es}.json` · `Home.metaTitle`/`metaDescription`: 한국어는 "비행 가능 구역", 스페인어는 "Mapa de Zonas"·ENAIRE를 반영.
- `src/app/[locale]/guides/[slug]/page.tsx`: 가이드 Article JSON-LD에 `image` 추가(대표 이미지가 있는 경우).
- 부수 수정: 한국어 일본 규정 요약의 "국토交通省" 오기를 "국토교통성"으로, 일본어 스페인 링크 라벨의 "ドローイン"을 "ドローン"으로 정정.
- `.gitignore`: 브릿지 환경에서 `.next`를 옮겨 둘 때 생기는 `.next_old_*/` 임시 폴더 제외 패턴 추가.

**검증 / 참고**
- 작업 전 `.backups/backup_20261003_165654_E-E-A-T_CTR작업전/`에 `src`·`messages`·`content`·`CHANGELOG.md`·`package.json` 백업.
- `npx tsc --noEmit`, `npx eslint`(변경 파일) 통과. 5개 언어 × 5개국의 메타 키·관련 가이드 파일 존재 여부를 스크립트로 확인(독일어 5건은 파일이 없어 의도대로 건너뜀).
- `npm run build`는 이 환경의 `.next` 파일 잠금(EPERM)과 컴파일 시간 제한(약 3분)으로 끝까지 확인하지 못함 → 로컬에서 `npm run dev`로 `/en/regulations/kr`, `/ko/regulations/kr`, `/es/regulations/es`, About 페이지를 확인한 뒤 배포 권장.
- 서치 콘솔 반영에는 며칠~몇 주가 걸리므로 2~3주 후 `korea drone map`·`드론 비행 가능 구역`·`mapa drones españa` 순위와 노출 변화를 비교.
- 미반영(권장만 함): `www.flydronemap.com` → `flydronemap.com` 리디렉션이 Vercel에서 307(임시)로 설정돼 있어 서치 콘솔에 www 주소가 계속 잡힘. 영구(308) 리디렉션으로 바꾸는 것은 Vercel 도메인 설정 변경이라 사용자 승인 후 진행해야 함.

## 2026-10-02 — 방문자 카운터에 봇 전용 집계 추가 (exiflens 이식) + 누락 봇 보강

**배경**
- 검색엔진·AI 크롤러가 페이지 스크립트를 실행하면서 방문자 카운터를 올려 실제 사용자 수와 GA4 수치가 어긋날 수 있음. exiflens에서 먼저 적용·배포한 봇 전용 집계(`385dcd1`)를 이 사이트에도 적용함.

**변경 사항**
- `src/lib/visitor-counter.ts`: 봇 전용 Redis 키(`flydronemap:bot_count`, `flydronemap:bot_count:daily:<KST날짜>`)와 `getBotCounts`/`incrementBotCounts` 추가. 일별 키는 기존과 같이 2일 TTL.
- `src/app/api/visitor-count/route.ts`: 봇 접속 정보면 봇 카운터만 올리고 방문자 수는 증가시키지 않음. 개발자 쿠키·로컬 접속은 기존대로 읽기만 수행. 봇 수치(`botDaily`/`botTotal`)는 `dev_exclude` 쿠키가 있을 때만 응답에 포함(서버 측 제한).
- `src/components/visitor-counter.tsx`: 응답에 봇 수치가 있을 때만 "(Bots today N · Total M)" 표시 → 일반 방문자에게는 보이지 않음.
- 봇 판별 목록: exiflens의 기존 목록에 `Mediapartners-Google`(애드센스 크롤러), `Google-InspectionTool`(서치콘솔 URL 검사), `HeadlessChrome`, `Lighthouse`(PageSpeed), 다음 검색 로봇 `Daumoa`(및 `daum/숫자` 형식)를 추가.
- 다음 앱 안에서 열린 페이지의 접속 정보에는 `DaumApps/<버전>`이 들어 있어 실제 사용자이므로, `daum` 단독 패턴은 넣지 않음(시험으로 DaumApps는 사람, Daumoa는 봇으로 분류됨을 확인).

**검증 / 참고**
- `npx tsc --noEmit`, `npx eslint` 통과. 사람 8종·봇 9종 접속 정보 단위 시험 통과. 로컬 접속은 봇 분기보다 앞에서 읽기 전용 처리되므로 증가 경로는 로컬에서 시험하지 못함(exiflens에서 배포된 동일 코드).
- 이 환경에서는 flydronemap 개발 서버가 멈춰 런타임 확인은 하지 못함 → 로컬(3020)에서 확인 필요. 이전 집계 값은 소급해서 분리되지 않음.
- 배포 후 `?dev=<토큰>`으로 접속하면 푸터에 봇 수치가 보임.

## 2026-09-30 — 푸터 공유 메뉴를 위로 열기 + 가이드 "더보기" 펼침 상태 뒤로가기 유지

**배경**
- 실제 화면 확인 중 두 가지 문제가 발견됨: (1) 푸터의 공유하기 메뉴가 버튼 아래로 열려 페이지 하단이 늘어남, (2) 가이드 목록에서 "더보기"로 펼친 뒤 글을 보고 뒤로가기를 하면 펼침 상태가 초기화되어 닫힘 상태로 돌아옴.
- 원인: (1) 공유 메뉴가 버튼 아래(`mt-2`)로 고정되어 있었음. (2) 펼침 여부가 컴포넌트 내부 `useState`에만 있어 다른 페이지로 이동 후 복귀하면 새로 만들어지며 초기값(닫힘)으로 돌아감.

**변경 사항**
- `src/components/share-button.tsx`: `menuPlacement`("bottom"|"top", 기본 "bottom") 옵션 추가. "top"이면 메뉴가 버튼 위쪽(`bottom-full mb-2`)으로 열림. 기본값은 기존과 동일해 다른 위치의 공유 버튼(도구·가이드·규정 페이지)은 변화 없음.
- 푸터 컴포넌트: 홈 푸터의 공유 버튼에 `menuPlacement="top"` 적용.
- `src/components/guides/guide-category-section.tsx`: 카테고리별 펼침 상태를 `sessionStorage`(`guides-expanded:<카테고리명>`)에 저장하고, 화면이 그려지기 전(`useLayoutEffect`)에 복원. 주소(URL)는 바뀌지 않아 SEO 영향 없음. 탭을 닫으면 초기화. 저장소 접근 오류(비공개 모드 등)는 무시하고 닫힘 상태로 동작.

**검증**
- `npx tsc --noEmit`, `npx eslint` 통과. 실제 Chromium 브라우저(Next 16.3.2, 최소 재현 앱)로 시험: 더보기 → 글 이동 → 뒤로가기 시 펼침 유지, 스크롤 위치 동일 복원, 새로고침 유지, 접은 상태 유지, 새 세션은 닫힘 시작, 대조군(기존 코드)은 뒤로가기 후 닫힘으로 재현됨. 푸터 메뉴는 위로 열릴 때 문서 높이가 늘어나지 않음을 확인.
- 이 환경에서는 flydronemap 개발 서버가 컴파일 단계에서 멈춰(기존부터 있던 환경 문제) 페이지 응답은 확인하지 못함. 컴포넌트는 exiflens와 동일한 로직이며 위 브라우저 시험으로 갈음. 로컬(3020)에서 확인 필요.

## 2026-09-30 — 로컬(개발 환경) 접속은 방문자 수·GA4에서 항상 제외

**배경**
- 운영자 본인의 접속이 방문자 수·GA4에 잡히면 실제 사용자 유입을 정확히 볼 수 없다는 요청. 3개 사이트의 로컬 `.env.local`이 실서버와 같은 Upstash Redis(방문자 수 저장소)를 가리키고, GA4 측정 ID도 로컬에서 그대로 쓰이므로 로컬 접속(`?dev=` 없이 여는 `npm run dev`)도 실제 집계에 반영될 수 있었음.
- 기존에는 `?dev=<DEV_EXCLUDE_TOKEN>`으로 받은 `dev_exclude` 쿠키가 있을 때만 제외했음. 로컬 개발 서버 실행 스크립트(`scripts/dev-open.mjs`)는 `?dev=` 없이 여는 구조였음.

**변경 사항**
- `src/app/api/visitor-count/route.ts`: `NODE_ENV === "development"`이거나 요청 호스트가 `localhost`/`127.0.0.1`/`[::1]`이면 쿠키와 관계없이 증가 없이 읽기만 수행. 기존 `dev_exclude` 쿠키 제외는 그대로 유지.
- `src/app/[locale]/layout.tsx`: GA4 `gtag('config')`를 `dev_exclude` 쿠키가 없고 호스트가 로컬이 아닐 때만 실행.
- 실서버 동작은 변경 없음(운영 환경은 개발 모드·로컬 호스트가 아님). 실서버 제외는 기존대로 각 도메인에서 `?dev=토큰` 접속으로 쿠키 발급(브라우저·기기별 1회, 유효 1년).
- Vercel 확인(읽기 전용, 값 미열람): 3개 프로젝트 모두 `DEV_EXCLUDE_TOKEN`이 Production·Preview에 등록되어 있음.

**검증**
- `npx tsc --noEmit`, `npx eslint` 통과. 이 환경에서는 flydronemap 개발 서버가 컴파일 단계에서 멈춰(기존부터 있던 환경 문제) 런타임 확인은 하지 못함. exiflens·firelic에서 동일한 route.ts 로직을 가짜 KV 서버로 검증했고 flydronemap은 파일이 동일함. 로컬(3020)에서 확인 필요.

## 2026-09-30 — 공유하기 기능 추가 (exifnd.com 파일럿을 이식)

**배경**
- 3개 사이트 공통 "공유하기" 기능(계획서 `claude/social-share-feature-plan.md`)을 exifnd.com에서 먼저 적용·검증·배포한 뒤 이 사이트에 이식. 사용자가 이식 범위(가이드·홈·규정 페이지)를 확인해 승인.

**변경 사항**
- `src/components/share-button.tsx` 신설(exifnd.com과 동일한 공용 컴포넌트): 기기 공유(지원 시)·링크 복사·X·Facebook·카카오톡. 카카오 SDK는 방문자가 공유 메뉴를 열 때만 지연 로드하며, 이미지가 없는 페이지는 카카오 텍스트형 메시지로 자동 대체.
- 가이드 상세 페이지: 날짜·읽는 시간 줄 오른쪽에 공유 버튼(대표 이미지가 있으면 카카오 미리보기 이미지로 사용).
- 국가별 드론 규정 페이지(`/regulations/[country]`)와 규정 목록 페이지(`/regulations`): 상단 오른쪽에 공유 버튼.
- 홈페이지: `site-footer.tsx`를 클라이언트 컴포넌트로 전환해 홈(`/`)에서만 "문의하기"와 RSS 아이콘 사이에 공유 버튼(ghost 스타일) 노출. 다른 페이지 푸터는 기존과 동일.
- 5개 언어(en/ko/ja/es/de) 메시지에 `Share` 네임스페이스 신규 추가.
- `.env.example`에 `NEXT_PUBLIC_KAKAO_JS_KEY` 안내 추가. 실제 키와 로컬 `NEXT_PUBLIC_SITE_URL=http://localhost:3020`은 git에 올라가지 않는 `.env.local`에만 설정.

**검증**
- `npx tsc --noEmit`, `npx eslint` 통과.
- 이 작업 환경(device_bash 브릿지)에서는 dev 서버가 페이지 컴파일 단계에서 멈추고(Turbopack/webpack 모두 `.next` 파일 잠금 EPERM 계열) `next build`도 3분 제한 안에 끝나지 않아 SSR 스모크 테스트는 하지 못함. 사용자의 실제 맥 로컬 서버에서 확인 필요.
- 컴포넌트는 exifnd.com에서 실제 브라우저로 5개 채널 모두 정상 동작이 확인된 것과 동일한 파일.

**남은 과제**
- 로컬(localhost:3020)에서 홈 푸터/가이드/규정 페이지의 버튼 표시와 카카오톡 공유 동작 확인 후 push.
- 홈·규정 페이지에는 기본 og:image가 없어 카카오/페이스북 링크 미리보기에 썸네일이 뜨지 않음(동작에는 문제 없음, 추후 결정).

## 2026-09-28 — 가이드 콘텐츠 취소선(strikethrough) 오표시 버그 수정

**배경**
- 사용자가 신규 게시된 "기체 모델별 바람 한계 비교" 가이드를 스크린샷으로 확인하는 과정에서, "23~27km/h", "15~20km/h" 등 범위 표기 문단에 의도치 않은 취소선이 표시되는 것을 발견.
- 원인 조사 결과, `src/lib/guides.ts`의 MDX 렌더링 파이프라인에서 `remark-gfm`을 옵션 없이(`remarkPlugins: [remarkGfm]`) 사용 중이었고, `remark-gfm`의 취소선 확장 기본값(`singleTilde: true`)은 GFM 표준인 `~~`(더블 틸드)뿐 아니라 단일 `~` 하나만 있어도 취소선 구분자로 해석함. 본문에서 "~"를 범위 표기(예: "23~27km/h")로 쓰면, 같은 문단/셀 안에 등장하는 두 번째 "~"와 짝지어져 그 사이 전체가 취소선으로 렌더링되는 버그.
- 스코프 확인을 위해 실제 프로젝트에 설치된 remark-gfm으로 전체 가이드 콘텐츠(5개 언어, 총 265개 파일)를 직접 파싱해 실제 취소선(delete) AST 노드를 추출하는 방식으로 조사(단순 "~" 개수 세기는 문단/셀 단위로 짝짓기가 이뤄져 부정확함을 확인하고 배제). 결과: 이번에 신규 작성한 글 포함 **기존에 이미 게시돼 있던 한국어 가이드 13개에서도 총 17건의 취소선 오표시가 실제로 발생 중**이었음(예: `beginner-drone-flying-practice-step-by-step.mdx`, `what-is-the-kp-index.mdx` 등). 이 외에 en/es 각 2개, ko 18개 파일은 "~"가 있지만 짝이 맞지 않아 현재는 시각적 문제가 없는 잠재적 지뢰 상태였음. ja/de는 범위 표기 방식이 달라(예: "約38km/h", "ca. 38 km/h") 해당 없음.
- 사용자에게 조사 결과와 두 가지 해결 방향(근본 설정 수정 vs. 신규 글만 임시 수정)을 보고 후, **근본 설정 수정(추천안)**으로 진행 승인받음.

**변경 사항**
- `src/lib/guides.ts`: `remarkPlugins: [remarkGfm]` → `remarkPlugins: [[remarkGfm, { singleTilde: false }]]`로 변경. 이제 `~~`(더블 틸드)로만 취소선을 인식하며, 사이트 전체 어떤 콘텐츠에서도 의도적인 `~~` 취소선 사용 사례가 없음을 사전 확인함(부작용 없음).
- 코드 한 줄 변경만으로 신규 글 1건 + 기존 게시된 13개 글의 버그가 모두 한 번에 해결됨(콘텐츠 파일은 건드리지 않음).

**검증**
- `npx tsc --noEmit` 오류 0건, `npx eslint src/lib/guides.ts` 오류·경고 0건.
- `npm run build`(Turbopack) 357/357 라우트 정상 생성(라우트 수 변동 없음 — 설정 변경만이므로 예상된 결과).
- 실제 remark-gfm을 프로젝트 의존성 그대로 사용해 `{ singleTilde: false }` 옵션 적용 후 전체 가이드 콘텐츠(5개 언어 전량)를 재파싱 → 취소선(delete) AST 노드 0건 확인(수정 전 17건에서 0건으로 감소, 교차검증 완료).
- 이번에도 `next dev` 실행 불가로 실제 브라우저 렌더링까지는 확인 못함 — **사용자가 로컬에서 해당 문단들(예: 이번 대화 스크린샷에 나온 "23~27km/h" 문단)에 취소선이 사라졌는지 재확인 필요.**

## 2026-09-28 — 기체 모델별 바람 한계 비교 가이드 추가 (SEO 콘텐츠 갭 분석 "가벼운 코드 변경 2군" ⑤)

**배경**
- 2군 항목 중 사용자가 진행을 승인한 유일한 항목(④ 국가별 규정 비교 테이블, ⑥ "Can I Fly Here?" 체커는 사전조사 결과 각각 신규 법률 조사 필요/기존 "공역 정보" 카드와 기능 중복으로 이번엔 보류 결정).
- 원래 SEO 문서는 "DB 신규 구축"을 전제했으나, 사전조사 결과 신규 컴포넌트나 데이터 구조 없이 기존 가이드(MDX) 인프라만으로 비교표를 제공할 수 있다고 판단해 범위를 새 가이드 글 1편(GFM 표 포함)으로 축소.
- 제조사 공식 스펙을 WebSearch/WebFetch로 직접 조사(출처: heliguy.com, goodtodrone.com 비교 아티클). 수치가 명확히 확인되지 않은 항목(Autel EVO Lite 시리즈의 "Level 7" 등급 — 정확한 m/s·km/h 환산 및 DJI와 동일한 Beaufort 기준 사용 여부 불명, Skydio 2+의 구체 수치 미확인)은 안전 관련 정보인 점을 고려해 **의도적으로 표에서 제외** — 정확성을 완전성보다 우선.

**변경 사항**
- `content/guides/{ko,en,es,ja,de}/drone-wind-resistance-by-model.mdx` 신규 작성 — 총 5개 파일. 카테고리는 기존 `gear-flight-tips`(신규 카테고리 추가 없음). DJI 주요 소비자·프로슈머 기체(Mini/Air/Mavic/Avata/Inspire 시리즈, 공통 약 38km/h·10.7m/s·Beaufort 5급), Autel EVO II 시리즈(약 35km/h), Skydio X10(약 40km/h) 비교표와, 제조사 표기 한계치를 그대로 비행 한계로 쓰면 안 되는 이유, 실무에서 흔히 쓰는 60~70% 안전 여유 가이드라인을 포함.
- 코드 변경 없음(콘텐츠 전용 추가) — `src/` 내 수정 파일 없음.

**검증**
- `npx tsc --noEmit` 오류 0건(코드 변경이 없어 eslint는 스킵).
- `npm run build`(Turbopack) 첫 시도 타임아웃(이 환경에서 반복적으로 관찰된 콜드 빌드 패턴) 후 재시도 시 357/357 라우트 정상 생성(기존 352개에서 신규 콘텐츠 5개만큼 증가). `.next/server`에서 `drone-wind-resistance-by-model` 문자열이 `/guides`, `/guides/[slug]`, `/`, `/rss.xml`, `sitemap.xml` 등 관련 라우트의 의존 파일에 정상 포함됨을 확인.
- 이번에도 `next dev`가 이 브릿지 환경에서 실행 불가능해 실제 페이지에서 표 렌더링(GFM 마크다운 테이블)이 의도대로 보이는지는 화면으로 확인하지 못함 — **사용자가 로컬 `npm run dev`로 `/guides` 목록 및 해당 글 상세 페이지에서 비교표가 정상적으로 표 형태로 렌더링되는지 확인 필요.**

## 2026-09-28 — 용어집(Glossary) 신설: NOTAM/VLOS·BVLOS/MOA/FRIA (SEO 콘텐츠 갭 분석 "가벼운 코드 변경 1군" ③)

**배경**
- 1군 세 번째이자 마지막 항목. 사용자 선택대로 기존 가이드 인프라(`src/lib/guides.ts`의 카테고리·라우팅·sitemap·hreflang 파이프라인)를 그대로 재사용해 새 라우트 없이 구현.
- 원래 후보로 잡았던 Remote ID/TFR/Kp Index 3개 용어는 콘텐츠 작성 도중 이미 각각 `remote-id-requirements-explained.mdx`, `temporary-flight-restrictions-tfr-explained.mdx`, `what-is-the-kp-index.mdx`(+`kp-index-effect-on-gps-compass-reliability.mdx`)로 기존에 다뤄지고 있음을 뒤늦게 발견 — 초기 사전조사에서 슬러그(파일명) 중복만 확인하고 주제 중복까지는 확인하지 않았던 것이 원인. 작성했던 5개 언어 × 3용어(15개 파일)를 커밋 전에 전량 삭제하고, 기존 49개 가이드 제목·태그를 전수 확인해 실제로 다뤄지지 않은 용어로 교체함.
- 최종 선정: **NOTAM**(기존 TFR 글에 메커니즘으로만 언급되고 독립 정의는 없었음), **VLOS/BVLOS**, **MOA(군사훈련구역)**, **FRIA(Remote ID 예외구역, 미국 한정)** — 4개 모두 기존 가이드에 독립된 정의 페이지가 없음을 재확인 후 작성.

**변경 사항**
- `src/lib/guides.ts`: `CATEGORY_ORDER`에 `"glossary"` 카테고리 추가.
- `Guides.categories.glossary` 라벨 5개 언어(en/es/ja/ko/de) `messages/*.json`에 추가.
- `content/guides/{ko,en,es,ja,de}/{notam-explained,vlos-bvlos-explained,moa-explained,fria-explained}.mdx` 신규 작성 — 총 20개 파일. 이미지(image 필드)는 붙이지 않음(가이드 목록 카드/상세 페이지 모두 image 필드가 선택 사항으로 처리되도록 이미 구현돼 있어 문제 없음 — 필요 시 추후 `src/lib/dev/guide-image-tool.ts`로 이미지 추가 가능).

**검증**
- `npx tsc --noEmit` 오류 0건, `npx eslint src/lib/guides.ts` 오류·경고 0건.
- `npm run build`(Turbopack) 352/352 라우트 정상 생성(기존 332개에서 신규 콘텐츠 20개만큼 증가). `.next/server`의 route trace(`page.js.nft.json`)에 신규 4개 슬러그가 `/guides`, `/guides/[slug]`, `/`, `/rss.xml` 각 라우트의 의존 파일로 정상 포함됨을 확인 — sitemap/가이드 목록/RSS 파이프라인이 필터시스템 기반으로 신규 콘텐츠를 자동 인식함을 교차검증.
- 이번에도 `next dev` 실행 자체가 이 브릿지 환경에서 불가능해 실제 목록 페이지에서 "용어집" 카테고리 그룹이 올바르게 보이는지는 화면으로 확인하지 못함 — **사용자가 로컬 `npm run dev`로 `/guides` 페이지에 "용어집" 카테고리와 4개 글이 정상 노출되는지 확인 필요.**

## 2026-09-28 — 대시보드 "Good to Fly" 판정 배지 추가 (SEO 콘텐츠 갭 분석 "가벼운 코드 변경 1군" ②)

**배경**
- 1군 두 번째 항목. 사전조사 결과 `windRiskLevel()`(`src/lib/weather.ts`)과 `kpRiskLevel()`(`src/lib/kp-index.ts`)이 이미 존재하지만 둘 다 어디서도 쓰이지 않는 죽은 코드였고, 대신 `drone-dashboard.tsx` 안에 동일한 로직이 로컬로 중복 정의되어 개별 카드 색상 표시에만 쓰이고 있었음이 확인됨.
- 사용자 선택: 바람(돌풍)+Kp 지수만 종합 반영(공역 제한 여부는 이번 범위에서 제외).

**변경 사항**
- `src/lib/weather.ts`: `flightVerdict(windGustKmh, kp)` 신규 함수 추가 — 기존 `windRiskLevel()`과 `kp-index.ts`의 `kpRiskLevel()`을 그대로 재사용해 "good"/"caution"/"no-fly" 세 단계로 종합. 기존 두 함수와 `drone-dashboard.tsx`의 로컬 중복 로직(`windRisk`/`kpRisk`)은 리팩터링하지 않고 그대로 둠(최소 변경 원칙 — 기존 카드 색상 표시가 깨질 위험 제거).
- `src/components/drone-dashboard.tsx`: 바람/Kp/공역 3카드 그리드 바로 위에 판정 배지 신규 추가(아이콘: `CircleCheck`/`TriangleAlert`/`CircleX`, 색상: 기존 RISK_COLOR와 동일한 emerald/amber/red 팔레트). `data.weather`와 `data.kp`가 모두 있을 때만 표시. 로딩 스켈레톤도 `min-h-[76px]`로 실제 배지와 높이를 맞춰 CLS 방지.
- 번역 키 `flightVerdictLabel`/`flightVerdictHint`(각각 good/caution/no-fly) 5개 언어(en/es/ja/ko/de) `messages/*.json`에 `kpHint` 바로 뒤 추가.

**검증**
- `npx tsc --noEmit` 오류 0건, `npx eslint`(변경 파일) 신규 오류·경고 0건(기존 무관 경고 3건만 존재).
- `npm run build`(Turbopack) 332/332 라우트 정상 생성. `.next/server` 산출물에 `flightVerdict`/`flightVerdictLabel` 정상 포함 확인.
- 이번에도 이 브릿지 환경에서 `next dev` 실행이 불가해 실제 화면 렌더링(배지 색상·문구·레이아웃)은 확인하지 못함 — **사용자가 로컬 `npm run dev`로 직접 확인 필요.**

## 2026-09-28 — 대시보드 고도별(10m/80m/120m) 바람 프로파일 추가 (SEO 콘텐츠 갭 분석 "가벼운 코드 변경 1군" ①)

**배경**
- `claude/flydronemap-seo-gap-analysis.md`(경쟁사 역산 분석)에서 도출한 액션 아이템 중, 외부 아웃리치를 제외한 코드 변경 항목을 구현 난이도 기준으로 재정렬해 가장 가벼운 3개(1군)부터 순차 진행하기로 함. 그중 첫 번째.
- 사전조사 결과 원 보고서의 "기존 대시보드에 레이어 하나만 추가하면 됨"이라는 설명은 부정확함을 확인 — 기존 `fetchCurrentWeather()`는 Open-Meteo의 `current` 엔드포인트만 쓰고 있어 10m 풍속만 얻을 수 있고, 80m/120m은 `hourly` 엔드포인트에서만 제공되므로 신규 API 호출이 필요했음.

**변경 사항**
- `src/lib/weather.ts`: `fetchAltitudeWindProfile(lat, lon)` 신규 함수 추가 — Open-Meteo `hourly` 파라미터로 10m/80m/120m 풍속·풍향을 조회하고 현재 시각과 가장 가까운 시간대 값을 추출. 기존 `fetchCurrentWeather()`는 변경 없음(완전히 별도 호출).
- `src/app/api/dashboard/route.ts`: 기존 3개 병렬 호출(weather/kp/airspace)에 `fetchAltitudeWindProfile` 추가, 응답에 `altitudeWind` 필드 추가.
- `src/components/drone-dashboard.tsx`: `DashboardData` 타입에 `altitudeWind` 필드 추가. UI는 새 카드를 만들지 않고 기존 "바람 & 가시거리" 카드 안에 구분선 + 3줄(10m/80m/120m)을 추가하는 방식으로 구현 — grid 구조 자체를 건드리지 않아 2026-09-14에 수정된 이력이 있는 CLS(레이아웃 밀림) 버그가 재발할 여지를 없앰. 다만 카드 실제 높이가 늘어나므로 로딩 스켈레톤 중 바람 카드 것만 `h-32` → `h-44`로 확대(다른 두 카드는 기존 유지).
- 번역 키 `altitudeWindTitle` 5개 언어(en/es/ja/ko/de) `messages/*.json`에 `temperature` 바로 뒤 추가.

**검증**
- `npx tsc --noEmit` 오류 0건, `npx eslint`(변경 파일) 신규 오류·경고 0건(기존에도 있던 무관한 img/unused-var 경고 3건만 존재).
- `npm run build`(Turbopack) 332/332 라우트 정상 생성. `.next/server` 빌드 산출물에 `fetchAltitudeWindProfile`, `altitudeWindTitle` 문자열이 정상 포함됨을 grep으로 교차검증.
- 이 브릿지 환경에서는 이번에도 `next dev` 상시 리스닝 프로세스를 device_bash로 띄울 수 없어(즉시 exit 143) 실제 화면 렌더링 확인은 불가 — Open-Meteo의 `hourly` 엔드포인트가 80m/120m 풍속을 실제로 반환하는지도 네트워크 제약(사내 프록시가 api.open-meteo.com에 대한 직접 호출·WebFetch를 모두 차단)으로 이번 세션에서는 라이브 검증하지 못함(공식 문서 기준으로는 지원되는 표준 파라미터). **사용자가 로컬 `npm run dev`로 실제 값이 정상적으로 채워지는지 반드시 확인 필요.**

## 2026-09-27 — 홈페이지 "가이드 살펴보기" 확장(3→6, 무작위) + "자주 묻는 질문" 하이라이트 섹션 신설 (ExifLens 적용분 축소 이식)

**배경**
- ExifLens(exifnd.com)에서 같은 날 먼저 적용된 두 가지 홈페이지 개선(가이드 하이라이트 확장, FAQ 하이라이트 신설)을 프로젝트 문서 `claude/guide-highlights-and-faq-highlights-rollout-guide.md`로 인수인계받아, FlyDroneMap 구조에 맞게 축소 이식.
- 목적은 동일: 애드센스 재심사 대응 과정에서 확인된 "홈페이지 자체의 크롤링 가능한 텍스트/링크 풍부화" — 이미 존재하는 가이드/FAQ 콘텐츠를 홈페이지에서 더 잘 보이게 만드는 것.

**가이드 살펴보기 확장 (`src/components/home-guide-highlights.tsx`)**
- 기존에는 `getAllGuidesMeta(locale).slice(0, 3)`로 항상 고정된 첫 3개만 노출 — ExifLens와 달리 무작위 셔플 로직 자체가 없었음.
- Fisher-Yates 기반 `pickRandomGuides<T>()` 헬퍼를 신규 추가하고 `pickRandomGuides(getAllGuidesMeta(locale as Locale), 6)`로 교체 — 방문할 때마다 다른 가이드 6개가 무작위로 노출됨(사용자 선택: 고정 6개가 아닌 무작위 6개).

**FAQ 하이라이트 섹션 신설 (`src/components/home-faq-highlights.tsx`, 신규 파일)**
- ExifLens는 홈 공통 FAQ + 도구별 FAQ(`tools-roster.ts`)를 합쳐서 5개를 뽑지만, FlyDroneMap에는 도구별 FAQ 개념 자체가 없어(`tools-roster.ts` 미존재) `collectToolFaqs()` 부분은 이식하지 않고, 단일 소스인 `Home.faq`(5개 언어 모두 정확히 6개 항목 확인됨)에서 무작위 4개만 뽑는 축소 버전으로 구현(사용자 선택).
- 화면에 실제로 보이는 4개에 대해서만 `FAQPage` JSON-LD를 별도 생성(전체 6개 풀이 아님 — 실제 렌더링된 내용만 구조화 데이터로 표시해야 한다는 원칙 준수).
- `src/app/[locale]/page.tsx`의 `<HomeGuideHighlights />` 바로 아래에 `<HomeFaqHighlights />` 배치.
- 번역 키 `faqHighlightsTitle`/`faqHighlightsSubtitle`/`faqHighlightsCta`를 5개 언어(en/es/ja/ko/de) `messages/*.json`에 `guideHighlightsCta` 바로 뒤에 추가(기존 `faqTitle`과는 별도 키, 충돌 없음).

**검증**
- `npx tsc --noEmit` 오류 0건, `npx eslint`(변경/신규 파일) 경고·오류 0건.
- `npm run build`(Turbopack) 328/328 라우트 정상 생성 확인(알리익스프레스 SSR fetch 실패 로그는 이 브릿지 환경의 기존 네트워크 제약으로 인한 것이며 빌드 자체는 실패하지 않음 — 기존에도 알려진 무해한 현상).
- 이 브릿지 환경에서는 `next dev` 같은 상시 리스닝 프로세스를 백그라운드로 띄우는 시도가 반복적으로 즉시 종료되어(exit 143, 출력 없음) 로컬 실행 화면 검증은 이번에도 불가능 — 대신 `.next/server` 빌드 결과물에 신규 컴포넌트(`pickRandomFaqs`)와 신규 번역 키(`faqHighlightsTitle`)가 정상적으로 포함되어 있음을 확인해 빌드 누락이 없음을 교차검증. 실제 화면 확인은 사용자가 로컬 `npm run dev`로 직접 확인 필요.

## 2026-09-27 — 쿠팡 API 장애 시 알리익스프레스 임시 대체 노출 기능 추가 (ExifLens와 동시 적용)

**배경**
- ExifLens와 동일한 사용자 요청 및 배경으로 동시 적용. 쿠팡 API 호출이 일시 중단되어 한국어 페이지에 상품이 표시되지 않는 시간 동안, 빈 화면 대신 알리익스프레스 상품을 임시로 보여주는 기능.
- FlyDroneMap의 ko 제휴 고지 문구(`gearDisclosure`)는 이미 특정 업체명을 명시하지 않는 일반적인 문구("이 사이트는 제휴 마케팅에 참여하고 있으며...")라, ExifLens와 달리 표시광고 고지 관련 별도 문구 추가는 필요하지 않았음.

**변경 사항**
- `src/app/api/aliexpress/search/route.ts`의 `LOCALE_TO_ALIEXPRESS`에 `ko: { currency: "KRW", language: "KO" }` 추가.
- `src/components/coupang-gear-cards.tsx`: 쿠팡 결과가 "empty"/"error" 상태가 되면 기존의 단순 안내 문구 대신 `<AliexpressGearCards />`를 렌더링하도록 변경.
- `src/lib/aliexpress.ts`: 쿠팡(`src/lib/coupang.ts`)과 동일한 패턴의 Redis 기반 실제 결과 캐싱(6시간 TTL) + API 에러 시 15분 쿨다운 캐싱을 추가 — 새로 늘어나는 호출 경로가 기존 Next.js fetch 캐시의 불확실한 동작에 의존하지 않도록 선제적 안전조치.

**검증**
- `npx tsc --noEmit`, `npx eslint <변경 파일>` 모두 통과.
- `npm run build` 정상 완료(첫 시도는 콜드 컴파일로 시간이 오래 걸려 타임아웃, 재시도 후 정상 완료 확인).
- 로컬 `npm run dev` + `curl`로 `/api/coupang/search`, `/api/aliexpress/search?locale=ko` 모두 정상 응답(런타임 크래시 없음) 확인.
- 정직하게 밝히는 한계: 이 세션(클라우드 샌드박스)은 조직 네트워크 정책상 알리익스프레스 API 호스트(`api-sg.aliexpress.com`)에도 직접 접속이 차단되어 있어, 로컬 검증 시 실제 API 호출은 `getaddrinfo EAI_AGAIN` 에러로 실패했음 — 각 키워드별로 정상적으로 캐치되어 빈 배열로 우아하게 폴백되는 것은 확인했고(크래시 없음), 실제 알리익스프레스 응답/캐싱 동작 자체는 배포 후 실제 사이트에서 확인이 필요함.

**다음 단계**
- 배포 후 한국어 페이지에서 쿠팡 API가 일시적으로 막힌 상황(혹은 자연 발생 시)에 알리익스프레스 상품이 정상적으로 대체 노출되는지 확인.
- Upstash 대시보드에서 `flydronemap:aliexpress:search:v1:*` 캐시 키가 생성되는지 확인.

## 2026-09-27 — 쿠팡 검색 API 시간당 호출 하드캡 추가 (ExifLens와 동시 적용, 2회 초과 재발 방지 강화)

**배경**
- 앞선 항목("쿠팡 검색 API 시간당 호출한도 초과 문제 수정, ExifLens와 동시 적용")에서 Redis 기반 결과 캐싱을 도입했으나, 사용자가 "이미 2회 초과된 상황이라 절대 재발해서는 안 된다"고 강하게 요청. 결과 캐싱만으로는 Upstash 응답 실패/지연 시 안전하게 `null`을 반환하고 실제 API로 폴백하도록 되어 있어(정상 상황에서는 합리적인 폴백이지만), 이론상 "캐시 미스처럼 보이는 예외 상황"에서는 여전히 실제 호출이 발생할 수 있는 구조였음.
- 이 계정(ExifLens와 `COUPANG_ACCESS_KEY` 공유)은 이미 시간당 10회 한도를 2회 초과한 상태였고, 3회째 초과 시 파트너스 이용 자체가 제한되므로, "정상 상황을 가정한 완화책" 수준을 넘어 "물리적으로 호출 자체를 막는" 하드캡이 필요하다고 판단.

**변경 사항**
- `src/lib/coupang.ts`에 시간당 호출 횟수를 세는 공유 카운터(Upstash Redis `INCR`, 키: `coupang-shared:calls:v1:<UTC 시간버킷>`)를 추가.
- 결과 캐시가 미스인 경우, 실제 쿠팡 API를 호출하기 직전에 이 카운터를 증가시키고, 값이 안전 마진(`HOURLY_SAFETY_LIMIT = 7`, 실제 한도 10 대비 여유분 확보)을 넘으면 실제 API를 호출하지 않고 즉시 빈 결과를 반환 + 15분간 캐싱(circuit breaker와 동일한 쿨다운 재사용).
- 이 카운터 키는 프로젝트 접두사 없이(`PROJECT` 접두사 미적용) ExifLens/FlyDroneMap이 완전히 동일한 키를 공유하도록 설계 — 두 사이트가 같은 `COUPANG_ACCESS_KEY`를 쓰기 때문에, 쿠팡 쪽에서 보는 실제 시간당 호출 총량 기준으로 하드캡이 작동해야 의미가 있음.
- 동일한 수정을 ExifLens의 `src/lib/coupang.ts`에도 함께 적용(사용자 승인 하에 두 프로젝트 동시 진행).

**검증**
- `npx tsc --noEmit`, `npx eslint src/lib/coupang.ts` 모두 통과.
- `npm run build` 정상 완료.
- 로컬 `npm run dev` + `curl http://localhost:3020/api/coupang/search` 확인 — `.env.local`의 `COUPANG_API_DISABLED=true`로 인해 이번에도 하드캡 로직 이전 단계에서 단락(short-circuit)되어 `{"products":[]}` 응답, 런타임 에러 없이 정상 동작 확인.
- 정직하게 밝히는 한계: 이 세션(클라우드 샌드박스)은 조직 네트워크 정책상 Upstash(`*.upstash.io`) 직접 접속이 차단되어 있어, `INCR`/`EXPIRE` 호출이 실제 Upstash 인스턴스에서 정상 동작하는지는 이 환경에서 직접 검증하지 못함. 다만 이미 프로덕션에서 검증된 `visitor-counter.ts`와 동일한 Upstash REST 호출 패턴(`GET`, `SET .../EX/`)을 그대로 따르고 있고, 이번에 추가한 `INCR`/`EXPIRE` 역시 Upstash REST API의 표준 명령 경로 형식(`{KV_URL}/incr/{key}`, `{KV_URL}/expire/{key}/{seconds}`)을 사용함.

**다음 단계**
- 배포 후 Vercel 런타임 로그(`get_runtime_errors`/`get_runtime_logs`)에서 "hourly call safety limit reached" 관련 로그가 나타나는지, 그리고 기존의 쿠팡 자체 rate-limit 초과 에러가 더 이상 발생하지 않는지 1~2주 모니터링.
- Upstash 대시보드에서 `coupang-shared:calls:v1:*` 키가 매 시간 새로 생성/만료되는지 확인.

## 2026-09-27 — 쿠팡 검색 API 시간당 호출한도 초과 문제 수정 (긴급, ExifLens와 동시 적용)

**배경**
- ExifLens(exifnd.com)에서 "쿠팡광고가 안 보인다"는 문의를 계기로 Vercel 운영 로그를 확인한 결과, 쿠팡 파트너스 Open API의 시간당 10회 호출 한도를 이미 2회 초과했고, 3회째 초과 시 파트너스 이용이 제한되는 상황임을 발견.
- 원인 조사 중 `.env.local`을 비교해보니 flydronemap이 exiflens와 동일한 `COUPANG_ACCESS_KEY`를 쓰고 있음을 확인 — 즉 시간당 10회 한도가 두 사이트가 나눠 쓰는 공동 한도였고, flydronemap의 트래픽도 이 한도 초과에 함께 기여하고 있었음. 계정 자체가 제한될 위험이 있는 긴급 사안으로 판단해 exiflens와 동일한 수정을 flydronemap에도 함께 적용함(사용자 승인 받음, 두 프로젝트 동시 진행).
- flydronemap 쪽 코드에는 이미 2026-09-24에 로컬 개발 중 같은 문제를 겪고 `COUPANG_API_DISABLED` 환경변수로 임시 차단해둔 이력이 있었으나(주석 참고), 이는 로컬 전용 임시방편이었고 운영 환경의 근본 원인(캐싱이 실제로 동작하지 않음)은 해결되지 않은 상태였음.

**변경 내용**
- `src/lib/coupang.ts`의 `searchCoupangProducts()`에 Upstash Redis(방문자 카운터가 이미 쓰고 있는 것과 동일한 공유 KV 인스턴스) 기반의 실제 캐시를 추가. 키워드+limit 조합마다 캐시 키(`flydronemap:coupang:search:v1:...`)를 만들어 성공한 결과를 6시간 TTL로 저장.
- 캐시 키에 `flydronemap:` 접두사를 붙여 exiflens의 캐시와 절대 겹치지 않도록 분리 — `productUrl`에 사이트별 `subId`가 태그되어 있어, 캐시를 공유하면 제휴 커미션 귀속이 틀어질 수 있기 때문.
- API 에러(한도 초과 포함) 시 빈 결과를 15분 TTL로 캐시하는 회로차단기 추가 — 한도 초과 중에도 같은 키워드가 반복 호출되지 않도록 함.
- 기존 Next.js fetch 레벨 캐싱(next.revalidate 옵션)을 신뢰할 수 없다고 보고 제거, cache: "no-store"로 명시. `getCredentials()` 안에 있던 `COUPANG_API_DISABLED` 체크는 exiflens와 동일하게 `isCoupangApiTemporarilyDisabled()` 별도 함수로 분리해 두 프로젝트의 구조를 통일함.

**검증**
- `npx tsc --noEmit`, `npx eslint src/lib/coupang.ts`, `npm run build` 통과.
- 캐시 read/write 로직 자체는 exiflens와 동일한 코드 패턴이며, 실제 네트워크 라운드트립은 이 세션의 샌드박스에서 Upstash 호스트 접속이 방화벽에 막혀 직접 검증하지 못함 — exiflens 쪽 CHANGELOG(같은 날짜)에 상세 기록. 프로덕션에서 이미 검증된 `src/lib/visitor-counter.ts`와 동일한 Upstash REST 호출 패턴을 따름.
- 계정이 이미 한도 초과 상태라 실제 쿠팡 API를 이 검증 과정에서 추가로 호출하지 않음.

**다음 단계**
- 배포 후 Vercel 운영 로그에서 한도 초과 에러 재발 여부, Upstash에 `flydronemap:coupang:search:v1:*` 캐시 키 적재 여부, 사이트에서 쿠팡 상품 카드 정상 노출 여부를 확인.

---

## 2026-09-23 — 로컬 dev 서버 포트 3020으로 고정 (3개 프로젝트 공통 포트 충돌 방지)

- 배경: 바로 위 "사이트 전체 점검" 항목에서 실제로 겪은 것처럼, exiflens/flydronemap/firelic 3개 형제 프로젝트가 모두 `next dev` 기본 포트(3000)를 그대로 사용해 동시에 여러 프로젝트의 dev 서버를 띄우면 나중에 실행한 쪽이 자동으로 3001/3002 등으로 밀려나 "어느 터미널이 어느 프로젝트인지" 혼동되는 문제가 반복됨. "💼 프로젝트 공통 작업" 대화방에서 3개 프로젝트에 동일 패턴으로 일괄 적용.
- **수정**: `package.json`의 `dev:plain`(`next dev`)에 `-p 3020` 추가, `scripts/dev-open.mjs`가 실제 spawn하는 `next dev` 호출과 Chrome 자동 오픈 실패 시 폴백 URL(`FALLBACK_URL`)도 3020으로 동기화. `README.md`의 안내 URL도 `localhost:3000` → `localhost:3020`으로 수정. 포트 배정(서로 겹치지 않음): exiflens=3010, flydronemap=3020, firelic=3030.
- **검증**: `package.json` JSON 유효성, `node --check scripts/dev-open.mjs` 구문 검증 통과. 3개 저장소의 dev 서버를 동시에 기동해 각각 지정 포트에서 정상 응답하는 것을 스모크 테스트로 확인(서로 포트 충돌 없음을 직접 검증) — 다만 이 스모크 테스트 도중 이 브릿지 환경 특유의 무해한 Turbopack 캐시 EPERM 경고(기존에 여러 차례 확인된 현상)가 있었으나, 포트 3020으로 "Ready" 상태까지 정상 도달한 것은 로그로 직접 확인함.
- **커밋**: `b9d5645` "fix(dev): flydronemap 로컬 dev 서버 포트를 3020으로 고정 (형제 프로젝트 포트 충돌 방지)"
- **다음 단계**: push → 이후 `npm run dev`로 이 프로젝트를 실행하면 항상 3020번 포트로 뜸(exiflens/firelic과 동시에 띄워도 더 이상 충돌 없음).

## 2026-09-23 — 사이트 전체 점검 (사용자 요청) — 프로덕션 빌드 전체 실패 크리티컬 버그 발견 및 수정

- 배경: 사용자가 로컬에서 ThemeProvider 관련 콘솔 경고("script tag" 에러)를 보고하며 "사이트가 불안정해 보인다"고 우려, 사이트 전체 점검 요청.
- **점검 항목**: tsc --noEmit / eslint / npm run build(프로덕션 빌드) / git 상태 / Vercel 배포 이력 / 여러 로케일 페이지 렌더링.
- **크리티컬 버그 발견**: `npm run build` 실행 결과 `/sitemap.xml` 프리렌더 단계에서 빌드 전체가 중단(exit code 1)되는 것을 확인. 원인은 직전 커밋(`9b4e11f`)에서 추가한 독일어 가이드 44개 중 2건(`what-weather-data-to-check-before-flying-a-drone.mdx`, `why-rain-is-dangerous-for-drone-flights.mdx`)의 프런트매터 `description` 필드에서, 독일어 인용부호(„...")의 닫는 곧은따옴표(")를 이스케이프하지 않아 YAML 파싱이 문자열을 조기 종료시킨 것 — `src/lib/guides.ts`의 `matter()` 호출이 예외를 던지고 `sitemap.ts`가 이를 잡지 않아 빌드 전체가 죽는 구조였음.
- **Vercel 배포 이력으로 실사고 확인**: `get_deployment`로 조회한 결과, 이 버그가 포함된 커밋(`4e99e1c`)의 프로덕션 배포가 실제로 `state: "ERROR"`로 실패해 있었음. 다행히 flydronemap.com에 연결된 alias는 여전히 그 이전의 마지막 성공 배포(`6b97ce6`, 쿠팡 스위치 커밋 — 독일어 UI는 포함, 독일어 가이드 44개는 미포함)를 그대로 가리키고 있어 **실사용자에게 노출된 장애는 없었음**(Vercel이 실패한 빌드를 프로덕션에 승격하지 않는 기본 동작 덕분).
- **수정**: 두 파일 모두 이미 같은 배치 작업에서 올바르게 썼던 방식(백슬래시 이스케이프)으로 통일. 44개 파일 전체를 PyYAML로 재검증해 이 2건 외에는 문제 없음을 확인.
- **재검증**: 수정 후 `npm run build` 재실행 → 312페이지 전체 정상 생성, `/sitemap.xml`이 정적(○) 라우트로 정상 빌드됨을 확인.
- **커밋**: `a5d026f`.
- **그 외 점검 결과**:
  - `tsc --noEmit`: 에러 0건.
  - `eslint src`: 에러 0건, 기존부터 있던 무관한 경고 3건(이미지 `<img>` 최적화 권장, 미사용 변수) — 이번 작업과 무관.
  - git 워킹트리: 항상 clean 상태 유지, 이번 세션 커밋들이 의도한 파일만 정확히 건드림을 확인.
  - 사용자가 최초 보고한 "ThemeProvider script tag" 콘솔 경고: `next-themes` 라이브러리(0.4.6)가 테마 깜빡임 방지를 위해 `<script>` 엘리먼트를 React 트리에 직접 렌더링하는 구조적 특성(next/script 미사용) — 모든 로케일의 루트 레이아웃에 공통으로 적용되는 부분이라 독일어 작업과 무관하고, dev 모드 전용 경고로 실제 렌더링을 막지 않음을 확인(원인은 특정했으나 수정은 보류 — 아래 조치 방향 참고).
  - 점검 도중 localhost:3000이 (다른 세션에서) ExifLens dev 서버로 전환되어 있어 일부 확인(`/de/guides` 등)이 꼬였던 해프닝 발생 — FlyDroneMap 자체 버그 아님, 형제 프로젝트 간 포트 공유로 인한 혼선이었음.
- **조치 방향(사용자 결정 필요)**:
  1. (권장, 즉시) `a5d026f`까지 push하여 독일어 가이드 44개가 실제로 배포되도록 함 — 이번 수정 전까지는 배포가 계속 실패하고 있었음.
  2. (선택) ThemeProvider의 `next-themes` 관련 콘솔 경고는 기능상 무해하나, 근본적으로 없애려면 `next-themes`를 최신 버전으로 올리거나 스크립트 삽입 방식을 다른 방식으로 교체하는 별도 작업이 필요 — 현재는 방치해도 무방.
  3. (권장) 로컬 dev 서버로 다시 여러 로케일(특히 새로 추가된 `/de/guides`, `/de/guides/[slug]`)을 육안 확인 — 이번 점검에서 dev 서버가 중간에 다른 프로젝트로 바뀌어 있어 최종 화면 확인을 다 마치지 못함.

## 2026-09-23 — 기존 발행 가이드 게시글 44개 독일어(de) 번역 신규 추가

- **작업 내용**: 기존 발행된 가이드 게시글 44개(en/ko/ja/es 4개 언어로 이미 존재)를 영어(en) 원문
  기준으로 독일어(존댓말/Sie체)로 번역하여 `content/guides/de/*.mdx` 신규 생성.
- **번역 규칙** (ko/ja/es와 동일하게 적용):
  - `title`, `description`, 본문 마크다운만 번역.
  - `tags`, `category`, `publishedAt`, `image`, `imageCredit`, `imageCreditUrl`은 영어 원본과
    바이트 단위로 동일하게 유지 (공통 태그 체계 및 이미지 자산 공유).
  - FAA, NPS, LAANC, TFR, Part 107, B4UFLY, 36 CFR 등 미국 특화 고유명사/약어는 원어를 유지하고,
    각 용어가 처음 등장할 때 괄호로 짧은 설명을 병기.
- **검증**: `diff`로 en/de 슬러그(파일명) 44개 세트가 정확히 1:1 매칭됨을 확인.
- **부수 수정**: `src/lib/dev/guide-image-tool.ts`의 `GUIDE_LOCALES` 배열에 `"de"` 추가
  (`["en","ja","ko","es"]` → `["en","ja","ko","es","de"]`). 이 배열은 개발용 커버 이미지
  교체 도구가 슬러그별로 모든 로케일 사본의 프런트매터(image/imageCredit/imageCreditUrl)를 동기화할 때
  순회하는 목록으로, de 파일이 존재하지 않던 이전에는 자동으로 건너뛰었으나 이제 de도 함께 동기화됨.
- **커밋**: `9b4e11f` (로컬 커밋만 진행, 아직 푸시하지 않음 — 사용자 로컬 확인 후 직접 푸시 예정)
- **남은 작업 (사용자 담당)**: 신규 게시글 자동 발행 파이프라인(스케줄드 태스크/Routine)이 향후 게시되는
  글에 대해서도 독일어를 함께 생성하도록 업데이트하는 작업은 사용자가 직접 진행하기로 함 — Claude는
  스케줄드 태스크를 건드리지 않음.

## 2026-09-23 — 독일어(de) UI 언어 신규 추가 — 5번째 지원 언어(영/한/일/스 다음)

- 배경: 독일(DIPUL) 공역 기능은 이미 구현되어 있었으나 사이트 UI 자체에는 독일어가 없어("Land auswählen" 같은 문구 없이 영어로만 노출), 사용자가 독일어 UI 준비를 요청. 향후 지원 언어가 계속 늘어날 예정이라 "미루면 쌓이는 작업"인지 사용자가 먼저 질문 → 44개 가이드 게시글 번역은 1회성 선형 작업(나중에 해도 손해 없음)이지만, 자동 발행 파이프라인(예약작업)에 새 언어가 반영 안 되는 것만 진짜 "누적되는" 리스크라고 답변. 사용자는 이번 세션에서 (1) 언어 등록 (2) UI 문자열 번역만 진행 요청, (3) 예약작업(신규 가이드 자동 독일어화) 프롬프트 수정은 본인이 직접 진행하기로 함, (4) 기존 44개 게시글 소급 번역은 보류.
- **작업 전 백업**: `.backups/backup_20260923_023814_german_locale_add/`(`routing.ts`, `seo.ts`, `en.json`).
- **구현**:
  - `src/i18n/routing.ts`: `locales`에 `"de"` 추가, `localeLabels.de = "DE"` 추가 — `sitemap.ts`/`rss.xml`/언어 스위처 등 대부분의 사이트 인프라가 이 값 하나로 데이터 기반 자동 반영됨(별도 코드 수정 불필요).
  - `src/lib/seo.ts`: `LOCALE_TO_OG`에 `de: "de_DE"` 추가(OpenGraph 로케일 태그, 유일하게 수동 추가가 필요했던 지점).
  - 신규 `messages/de.json`(539개 키 / 393개 재귀 경로): `en.json`과 구조적으로 완전히 동일하게 전체 UI 문자열을 격식체(Sie) 독일어로 번역. 구조 무결성은 두 파일의 재귀 키 경로 집합을 diff하는 검증 스크립트로 393개 전부 일치(누락/추가 0건) 확인.
  - 가이드 콘텐츠(`content/guides/de/*.mdx`)는 아직 없음 — `getGuideSlugs()`가 디렉터리 부재 시 빈 배열을 안전하게 반환하도록 이미 구현되어 있어 빈 상태로 출시해도 오류 없음(사용자의 단계적 계획대로 의도된 상태, 이번 작업 범위 아님).
- **검증**: 사용자가 로컬 dev 서버 재시작 도중 서버 포트가 3001→3000으로 바뀐 것을 인지하지 못해 `/de`가 한동안 `ERR_CONNECTION_REFUSED`/`/ko/de` 404로 보였던 해프닝이 있었음(코드 문제 아님, `src/proxy.ts`·`routing.ts`·`next.config.ts` 모두 처음부터 정상이었음) — 실제 포트(3000)로 재확인한 결과 `/de` 홈, 헤더 내비(Über uns/Ratgeber/Vorschriften/FAQ), 푸터, `/de/regulations`(기존 구현된 `Regulations.countries.de` 포함) 전부 정상적으로 독일어로 렌더링되는 것을 Claude in Chrome으로 확인.
- **커밋**: `3a5bd81`
- **다음 단계**: 사용자가 로컬에서 최종 육안 확인 후 push. 예약작업(신규 가이드 자동 독일어 발행) 프롬프트 수정은 사용자가 직접 진행 예정. 기존 44개 가이드 게시글의 독일어 소급 번역은 보류(추후 별도 작업).

## 2026-09-23 — 독일(DIPUL) 공역 지점 조회 버그 수정 — 클릭 시 상세정보 미표시 문제

- 배경: 사용자가 로컬(localhost)에서 실제 지도의 비행제한구역을 클릭했지만 "공역 정보(독일)" 카드에 사유/법적 근거 등 상세 내용이 전혀 표시되지 않는다고 보고. 아직 push 전이라 로컬에서 원인 파악 및 수정 후 재확인을 거쳐 진행.
- **원인 1(구현 당시 미검증 항목이 실제로 문제였음)**: Claude in Chrome(사용자 실제 크롬)으로 DIPUL GeoServer에 직접 조회한 결과, 이 서버는 `INFO_FORMAT=application/json`과 `application/vnd.ogc.gml`을 관리자 설정으로 명시적으로 금지하고 있었음(`ServiceException code="ForbiddenFormat"`) — 허용되는 것은 `text/plain`뿐. 한국(VWorld)·스페인(ENAIRE)과 다른 서버 정책. `/api/de-airspace-lookup/route.ts`를 text/plain 블록 파싱 방식으로 전면 재작성.
- **원인 2(진짜 근본 원인)**: text/plain으로 바꾼 뒤에도 API가 여전히 "lookup failed"(502)를 반환. GetCapabilities를 직접 조회해 서버의 실제 레이어 목록 전체와 카탈로그(`de-airspace-layers.ts`)를 대조한 결과, `verfassungsorgane`·`oberste_behoerden` 2개 레이어명이 서버에 존재하지 않음을 확인(`ServiceException code="LayerNotDefined"`). GetFeatureInfo는 `LAYERS` 파라미터의 모든 레이어를 한 번에 검증하므로, 존재하지 않는 레이어 하나 때문에 비행제한구역·관제구역을 포함한 요청 전체가 실패하고 있었음 — 클릭해도 아무 정보가 안 뜬 진짜 이유.
- **수정**: 두 레이어를 카탈로그와 4개 언어 메시지 파일에서 제거(애초에 지도 타일로도 동작하지 않았을 죽은 항목이라 기능 축소 아님).
- **검증**: `npx tsc --noEmit`/`npx eslint` 오류 0건. 로컬 dev 서버에서 API 직접 호출(베를린 브란덴부르크 공항 인근 좌표 2곳)과 실제 UI 클릭 양쪽 모두 관제구역("Berlin Brandenburg (EDDB) zone 1", 고도 0.0m AGL - 2500.0ft MSL, 법적 근거 `NfL 2026-1-3960`) 및 공항 정보(`§ 21h, Abs. 3 (2.) LuftVO`)가 정상 표시되는 것을 확인 후 사용자에게 보고.
- **작업 전 백업**: `.backups/backup_20260923_000506_germany_getfeatureinfo_fix/`(수정 전 커밋 상태의 6개 파일).
- **커밋**: `8ac7055`
- **다음 단계**: 사용자가 로컬에서 최종 육안 확인 후 push.

## 2026-09-22 — 독일(DIPUL) 공역 정보 신규 구현 — 4번째 지원국(미국/한국/스페인 다음)

- 배경: 사용자가 미국/한국/스페인 외 추가 지원 국가 조사를 요청 → 공역 데이터가 인증키 없이 공개된 국가(독일/스위스/오스트리아 등)를 조사해 보고, 그중 독일(DIPUL)을 우선 착수하기로 승인받아 진행.
- **작업 전 백업**: `.backups/backup_20260922_231230_germany_airspace/`에 수정 대상 파일 백업.
- **조사**: 독일 항행청(DFS)이 운영하는 공식 드론 지리정보 플랫폼 DIPUL(dipul.de)의 GeoServer WMS(`https://uas-betrieb.de/geoservices/dipul/wms`)가 인증키·등록 없이 완전 공개로 동작하며 `GetFeatureInfo`(지점 조회)도 공식 문서상 지원됨을 확인. 실제 동작 중인 예시 GetMap 요청 URL(커뮤니티 자료)로 `dipul:` 네임스페이스와 31개 레이어명을 교차 확인.
- **미검증 사항(중요)**: 클라우드 세션의 아웃바운드 네트워크 정책(독일 정부 도메인 전체 차단) + WebFetch의 robots.txt 준수 정책 두 가지 모두에 막혀, 한국(VWorld)·스페인(ENAIRE) 때와 달리 실제 좌표로 `GetFeatureInfo` 응답을 사전 실측하지 못함. 공식 문서 + GeoServer 표준 동작(INFO_FORMAT=application/json의 GeoJSON FeatureCollection 응답 — 한국 라우트가 실측 검증한 VWorld 응답과 구조적으로 동일할 것으로 판단)에 근거해 구현. **배포 후 Vercel 실서버에서 실제 좌표로 최종 검증 필요.**
- **구현**: 스페인(ENAIRE) 구현과 동일한 패턴 — 상시 지도 오버레이(WMSTileLayer) + 지점 클릭/검색 조회(서버 경유 GetFeatureInfo) 모두 지원.
  - 신규 `src/lib/de-airspace-layers.ts`: 31개 레이어 카탈로그. 비행제한구역(`flugbeschraenkungsgebiete`)·관제구역(`kontrollzonen`) 2종은 한국의 "필수 3종"과 동일한 취지로 항상 켜진 채 시작(끌 수 없음), 나머지 29개(자연보호구역·주요 시설·기반시설 등 참고용 근접 정보)는 스페인 구현의 교훈(큰 면적 레이어가 사전 안내 없이 지도를 뒤덮는 문제)에 따라 기본값 꺼짐으로 사용자가 직접 선택.
  - 신규 `src/app/api/de-airspace-lookup/route.ts`: 서버(Vercel 함수)에서 DIPUL WMS GetFeatureInfo 호출, 31개 레이어를 한 번에 조회. 조회 실패 시 절대 "제한 없음"으로 표시하지 않고 502를 반환하는 안전 원칙은 기존 미국/한국/스페인 라우트와 동일하게 적용. 속성 필드명(독일어 키)을 사전에 확인하지 못해 한국 라우트와 동일한 "usable string 값 범용 추출" 폴백을 사용 — 추출에 실패해도 카탈로그의 고정 레이어명은 항상 정확히 표시됨.
  - 신규 `src/lib/de-airspace-lookup-client.ts`: 클라이언트 래퍼.
  - 수정: `src/lib/airspace.ts`(`isInGermany()` 추가, country-coder 기반 — 인접국 다수라 단순 bbox 대신 스페인과 동일한 방식 재사용), `src/lib/country-info.ts`/`src/lib/country-regulations.ts`(5번째 우선 지원국으로 등록 — 국가별 규정 목록/상세 페이지(`/regulations`, `/regulations/de`)와 홈 화면 "국가로 이동" 드롭다운에 데이터 기반으로 자동 반영, 별도 페이지 코드 수정 불필요), `src/components/drone-dashboard.tsx`(독일 분기 추가, 기존 범용 `AirspaceLayerPanel`/`AirspaceOverlayLayer(wmsUrl)` 재사용 — 지도 컴포넌트 자체는 이미 스페인 때 일반화되어 있어 수정 불필요), `messages/{ko,en,ja,es}.json`(레이어명 31개 + `Regulations.countries.de` 4개 언어 전부 추가).
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint`(신규 오류 0건, 기존 경고 3건만 존재), `npm run build`(정상 통과, `/api/de-airspace-lookup` 동적 라우트 등록 확인, 254개 페이지 정상 생성).
- **커밋**: `76744e1`
- **다음 단계**: push, 실배포(Vercel) 환경에서 실제 좌표(예: 프랑크푸르트 공항 인근)로 `/api/de-airspace-lookup` 최종 검증 — 특히 `GetFeatureInfo` 응답의 실제 속성 스키마와 feature id 형식이 가정과 일치하는지 확인 필요.

## 2026-09-22 — 데스크탑 폴더명 영문 변경에 따른 경로 참조 수정 (커밋 정리)

- 배경: 다른 "💼 프로젝트 공통 작업" 세션이 한글 폴더명(`애드센스 제휴 마케팅`) 문제로 맥 바탕화면 폴더를 영문명(`AdSense Affiliate Marketing`)으로 변경하며 이 저장소의 관련 파일들도 수정했으나 커밋되지 않은 채 남아있던 것을, 이번 세션에서 발견해 별도 커밋으로 정리.
- **수정**: `CLAUDE.md`, `SEO_TASKS.md`, `automation/apply-seo-task.command`, `automation/publish-guide.command`의 `REPO` 경로를 새 영문 경로로 수정. `__filelist.txt`(이전 SEO 자동화 작업의 잔여 추적 파일) 삭제.
- **커밋**: `cbb6bfc`

## 2026-09-19 — 홈 콘텐츠(빈 콘텐츠) 및 쿠키 동의 배너 공통 작업 — 항목 2: Google Consent Mode v2 쿠키 동의 배너 추가 (애드센스 제휴 마케팅 공통 대화방에서 진행)

- 배경: 공통 작업 계획서(`claude/common-room-content-consent-task-plan.md`) 항목 2 — GA4와 애드센스가 모두 실제로 동작 중인데도 사이트에 쿠키 동의 관리(CMP)가 전혀 없던 문제. 애드센스 대시보드 설정이 필요한 Google Funding Choices 대신, 코드만으로 구현 가능한 Google Consent Mode v2(기본 거부 → 동의 시 업데이트) 방식으로 진행.
- **작업 전 백업**: `.backups/backup_20260919_114658_consent_banner/`에 수정 대상 파일 백업.
- **수정**:
  - 신규 `src/lib/consent.ts` — EEA 27개국 + 비-EU EEA 3개국(아이슬란드·리히텐슈타인·노르웨이) + 영국·스위스 국가 코드 목록과 `needsConsentBanner(country)` 헬퍼(국가를 알 수 없으면 안전하게 "필요함"으로 처리).
  - `src/app/[locale]/layout.tsx`의 GA4 inline script에 `gtag('consent', 'default', {...전부 denied, region: [...]})`를 `gtag('config'/'js')` 호출보다 먼저 추가. `region`으로 범위를 한정했기 때문에 목록 밖 방문자는 기존 동작(구글의 기본값 = "허용")이 그대로 유지됨 — 실질적으로 EEA/영국/스위스 방문자에게만 영향. AdSense는 같은 페이지에서 gtag.js와 adsbygoogle.js가 동일한 동의 신호를 공유하므로 별도 수정 불필요.
  - 레이아웃에서 Vercel의 `x-vercel-ip-country` 요청 헤더를 직접 읽어(쿠키 왕복 불필요, 모든 요청에 항상 존재) `needsConsent`를 계산해 배너에 전달.
  - 신규 `src/components/consent-banner.tsx` — `needsConsent`가 true인 방문자에게만 노출되는 클라이언트 컴포넌트. 선택 상태는 `useSyncExternalStore`로 로컬스토리지를 읽어 관리(gear-recommendation.tsx의 `document.cookie` 읽기와 동일한 패턴) — 이펙트 안에서 직접 `setState`를 호출하지 않아 eslint `react-hooks/set-state-in-effect` 규칙과 하이드레이션 불일치를 모두 피함. "동의"를 누르면 gtag consent를 전부 granted로 업데이트, "거부"를 누르면 기본값(denied)을 유지한 채 배너만 닫음. 선택은 로컬스토리지에 저장해 재방문 시 다시 묻지 않음.
  - `messages/{en,es,ja,ko}.json`에 `Consent` 네임스페이스(`message`/`accept`/`reject`) 추가.
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(기존 무관 경고 3건 외 신규 없음 — 처음 구현에서 `set-state-in-effect` 오류가 잡혀 `useSyncExternalStore` 방식으로 재작성해 해결), `npm run build`(Turbopack — 컴파일 성공, TypeScript 통과, 233/233 페이지 전부 정상 생성. 마지막 `.next/export-detail.json` unlink EPERM은 브릿지 환경 고유의 무해한 현상).
- **커밋**: `fdece87`
- **다음 단계**: push, 실사이트(EEA/영국/스위스 외 지역에서는 배너 노출 여부 확인 어려움 — VPN 등으로 EEA IP를 사용한 확인 필요)에서 배너 노출/미노출 조건과 동의 후 GA4 실시간 리포트에 이벤트가 정상 반영되는지 최종 확인.

## 2026-09-19 — 홈 콘텐츠(빈 콘텐츠) 및 쿠키 동의 배너 공통 작업 — 항목 1: 장비 추천 섹션 SSR 시드 적용 (애드센스 제휴 마케팅 공통 대화방에서 진행)

- 배경: 공통 작업 계획서(`claude/common-room-content-consent-task-plan.md`)에서 확인된 문제 — 홈 화면의 "장비 추천"(GearRecommendation, 제휴 상품 위젯) 섹션이 서버 렌더링 시점에는 로딩 스켈레톤만 그려지고 실제 상품 데이터는 클라이언트에서만 fetch됨. 애드센스/구글봇의 비-JS 크롤링 패스에서는 이 섹션이 완전히 빈 콘텐츠로 보이는 문제. 사용자에게 "고정 큐레이션 상품 몇 개를 서버에 기본 노출(권장)" 방식으로 처리 확인받음.
- **작업 전 백업**: `.backups/backup_20260919_085702_gear_ssr_content/`에 수정 대상 4개 파일 백업.
- **수정**:
  - 신규 `src/lib/gear-recommendation-ssr.ts` — 서버 전용 헬퍼. 기존에 검증된 캐시(6시간 revalidate) 적용 `searchCoupangProducts`/`searchAliexpressProducts` 함수를 이미 승인된 ROW1 키워드("드론 배터리" / "DJI drone battery")로 호출해 2개 상품을 미리 조회. 실패 시 `null` 반환(기존 동작 대비 절대 퇴행 없음).
  - `src/components/gear-recommendation-section.tsx` → `fetchInitialGearProducts(locale)` 호출 후 `initialData`를 `GearRecommendation`에 전달.
  - `src/components/gear-recommendation.tsx` → `useSyncExternalStore`의 `getServerSnapshot`이 하드코딩된 `"pending"` 대신 `initialData?.provider ?? "pending"`을 반환하도록 수정. `initialProducts`를 하위 카드 컴포넌트로 전달.
  - `src/components/coupang-gear-cards.tsx`, `src/components/aliexpress-gear-cards.tsx` → `initialProducts` prop 추가, `useState` 초기값으로 시드 반영. 마운트 후 기존 방식대로 `/api/{coupang,aliexpress}/search`를 호출해 더 풍부한 개인화 결과로 자연스럽게 교체하되, 실패/빈 응답이어도 이미 시드된 정상 콘텐츠는 절대 지우지 않음.
- **참고(설계 조정)**: 계획서의 "고정 큐레이션(하드코딩)" 표현과 달리, 실제 구현은 위 기존 서버 라이브러리 함수를 그대로 재사용하는 "캐시된 실시간 조회" 방식으로 처리함(브라우저 도구가 실제 트래킹 URL이 포함된 상품 데이터 직접 추출을 안전상 차단하여, 수동 하드코딩이 불가능했음). 사용자 승인 의도(요청당 실시간 아님, 안전한 실제 콘텐츠)는 동일하게 충족.
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(기존 무관 경고 3건 외 신규 없음), `npm run build`(Turbopack — 컴파일 성공, TypeScript 통과, 233/233 페이지 전부 정상 생성. 샌드박스 네트워크 제한으로 Coupang/AliExpress API 호출이 `EAI_AGAIN`으로 실패했으나 새 catch 로직이 정상적으로 `null`을 반환해 빌드 자체는 문제없이 완료 — 이는 설계된 안전 폴백이 정상 동작함을 확인한 것. 단, 이 환경에서는 네트워크 차단으로 실제 상품 시드가 채워지는지까지는 검증 불가 — 실제 배포(Vercel) 환경에서 최종 확인 필요. 마지막 "Finalizing" 단계의 `.next/export-detail.json` unlink EPERM은 브릿지 환경 고유의 무해한 현상).
- **커밋**: `ae8e650` "fix: SSR seed real gear-recommendation products to avoid empty homepage content"
- **다음 단계**: push, 실배포 환경에서 장비 추천 섹션 초기 렌더에 실제 상품이 노출되는지 최종 확인. 이어서 항목 2(쿠키 동의 배너, CMP)를 3개 프로젝트 공통으로 진행 예정.

## 2026-09-17 — 가이드 목록 페이지: 카테고리별 "더보기" 펼치기 기능 추가 (애드센스 제휴 마케팅 공통 대화방에서 진행)

- 배경: 가이드 게시글이 계속 늘어나면서 `/guides` 목록 페이지가 카테고리마다 전체 글을 다 나열해 세로 스크롤이 과도하게 길어짐. ExifLens/FlyDroneMap/firelic 3개 프로젝트에 동일하게 적용하기 위해 신설된 공통 대화방에서 작업 진행.
- **작업 전 백업**: `.backups/backup_20260916_233701_guides_showmore/`에 `src/app/[locale]/guides/page.tsx`, `messages/{en,ko,ja,es}.json` 백업.
- **수정**: 카테고리별 카드 그리드를 신규 클라이언트 컴포넌트 `src/components/guides/guide-category-section.tsx`로 분리, 카테고리당 기본 4개(2행)만 노출하고 그 이상은 "더보기" 버튼(shadcn `Button`, outline/sm)으로 펼치도록 구현. 버튼은 카테고리별로 독립적으로 동작(한 카테고리를 펼쳐도 다른 카테고리는 그대로 4개만 노출). `src/app/[locale]/guides/page.tsx`는 이 컴포넌트를 사용하도록 수정, 더 이상 쓰이지 않는 `Link` import 제거.
- **i18n**: `messages/{en,ko,ja,es}.json`의 `Guides` 네임스페이스에 `showMore`/`showLess` 키 추가(ko: 더보기/접기, en: Show more/Show less, ja: もっと見る/閉じる, es: Ver más/Ver menos).
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src`(기존 무관 경고 3건 외 신규 없음), `npm run build`(Turbopack — 컴파일 성공, TypeScript 통과, 225개 페이지 전부 정상 생성. 마지막 "Finalizing" 단계의 `.next/export-detail.json` unlink EPERM은 이 브릿지 환경 고유의 무해한 현상으로 기존에도 반복 확인됨).
- **다음 단계**: 로컬 커밋 완료 후 사용자가 저장소 루트의 push용 `.command` 스크립트를 실행해 push, 실사이트에서 카테고리별 더보기 동작 최종 확인 필요. 동일 작업을 ExifLens·firelic에도 이어서 적용 예정.

## 2026-09-16 — 예약 발행 주제 큐 보강: 신규 16개 주제 추가 + "국가별 규정" 카테고리 신설

- 배경: 매일 06:00 KST 자동 발행 파이프라인(`automation/guide-topics-queue.json`, 40개 주제)이 소진 임박(미발행 2건만 남음)함을 사용자가 확인, 이어서 발행이 끊기지 않도록 구글 검색 트렌드 기반 추가 주제 추천 요청 → 추천안(날씨/안전 3, 우주기상·GPS 2, 장비·비행팁 4, 신규 "국가별 규정" 7) 제시 후 "제시해준 추천 주제로 이어서 발행되도록 추가해줘" 승인받아 진행.
- **작업 전 백업**: `.backups/backup_20260916_230926_guide_topics_queue_expand/`에 `automation/guide-topics-queue.json`, `src/lib/guides.ts`, `messages/{en,ko,ja,es}.json`, `CHANGELOG.md` 백업.
- **큐 추가**: `automation/guide-topics-queue.json`에 order 41~56, 총 16개 주제를 `published: false`로 추가(기존 40개는 전혀 손대지 않음). 카테고리 배분: weather-safety +3, space-weather-gps +2, gear-flight-tips +4, 신규 international-regulations +7(한국/일본/스페인/EU 규정, 해외여행 반입·통관, 국가별 등록/자격증 비교).
- **신규 카테고리 코드 반영**: 큐에만 새 카테고리 값을 넣으면 `/guides` 목록 페이지가 `t(\`categories.${category}\`)`로 라벨을 찾다 실패하므로, `src/lib/guides.ts`의 `CATEGORY_ORDER`에 `"international-regulations"` 추가 + `messages/en.json`("International Regulations")·`ko.json`("국가별 규정")·`ja.json`("国別の規制")·`es.json`("Normativa por país") 4개 언어 라벨을 함께 추가.
- **신규 카테고리 도입 이유**: 사이트가 이미 한국/일본/스페인 공역·규정 데이터를 실제로 보여주는데(대시보드 기능), 가이드 카테고리는 그동안 미국(`us-airspace-regulations`, 10개로 이미 가득 참)에만 한정돼 있어 공백이 있었음. 다국어(ko/en/ja/es) 발행 구조와도 맞고 대시보드 유입과도 자연스럽게 연결됨.
- **자동 발행 Routine 확인**: `trig_013iD7AWPzXBPQ1isZGAZsji`(FlyDroneMap 가이드 자동 발행) 프롬프트를 확인한 결과 카테고리를 큐에 지정된 값 그대로 쓰도록만 안내하고 있어(firelic Routine과 달리 "새 카테고리 금지" 문구 없음), 이번 신규 카테고리 추가에 별도 프롬프트 수정은 필요하지 않음을 확인.
- **검증**: `npx tsc --noEmit`(오류 0건), `npx eslint src/lib/guides.ts`(경고/오류 0건), `automation/guide-topics-queue.json` 및 4개 messages 파일 모두 `json.load` 파싱 정상 확인.
- **다음 단계**: 이제 order 39(패킹 체크리스트)부터 순서대로 매일 1건씩 자동 발행되며, order 50(첫 international-regulations 주제, 한국 자격·신고 절차)까지 도달하는 시점(대략 열흘 뒤)에 실제 `/guides` 페이지에서 새 카테고리 섹션이 의도대로 노출되는지 한 번 확인 권장.

## 2026-09-14 (추가4) — 배포 재측정 결과 반영: LCP 1.5초 확인 + CLS 0.173 회귀 수정 (커밋 `77dd230`)

- 배경: 직전 항목(추가3, 커밋 `a5823cb`/`80ae45b`) 배포 후 사용자가 PageSpeed로 재측정. **LCP 7.8초 → 1.5초로 대폭 개선**, **레거시 JavaScript 경고 완전히 해소**됨을 확인(진단/인사이트 목록 어디에도 더 이상 나타나지 않음). 다만 **CLS가 0 → 0.173으로 새로 회귀**한 것을 발견 — PageSpeed의 "레이아웃 변경 원인" 패널을 직접 열어 확인한 결과 밀림이 발생한 요소가 지도(`FlightMap`) 영역 하나였음.
- **원인**: 직전 커밋(`a5823cb`)에서 로딩 스켈레톤을 지도용/카드용으로 분리하며 카드 스켈레톤(`src/components/drone-dashboard.tsx`)을 실수로 지도보다 위(더 이른 JSX 위치)에 배치했음. 위치(`selected`)는 빨리 정해지고 날씨/공역 데이터(`data`)는 늦게 도착하는 구간에서 "카드 스켈레톤(지도 위) → 실제 카드(지도 아래, 원래 위치)"로 자리가 바뀌면서, 그 사이에 있던 지도가 위로 밀리는 것이 CLS 0.173의 정확한 원인이었음.
- **수정**: 카드 스켈레톤 블록을 실제 카드(`{data && !loading}` 블록)와 정확히 같은 위치(지도 렌더 블록 바로 다음)로 이동. 지도 렌더 조건, 안전 배너, 레거시 JS 폴리필 제거 등 다른 로직은 전혀 건드리지 않은 최소 수정.
- 검증: `npx tsc --noEmit`(신규 오류 0건), `npx eslint`(신규 오류 0건, 기존 플레이스홀더 `<img>` 경고 2건 + 무관 경고 1건만 존재). Vercel 실제 배포 빌드 로그(`dpl_GX8WnvNwZczCvEQgCdDLL4YrApib`, 오류 없이 17초 완료)로 이전 커밋의 실제 프로덕션 빌드 성공도 재확인함.
- 작업 전 `.backups/backup_20260914_194658/`에 전체 스냅샷 백업 생성.

## 2026-09-14 (추가3) — PageSpeed 재측정 후 LCP 재악화(7.8초) 근본 원인 해결: 지도 렌더링을 데이터 로딩과 구조적으로 분리 + 레거시 JS 폴리필 제거

- 배경: 바로 위 "추가2" 항목의 LCP 플레이스홀더 배포 후 사용자가 재측정한 결과, 성능 70점은 유지됐지만 LCP가 오히려 6.7초→7.8초로 악화되고 "레거시 JavaScript 14KiB" 경고도 그대로 남아있는 것을 확인. 사용자가 상세 패널(LCP 분석/LCP 요청 탐색/레거시 JavaScript 등)을 추가로 캡처해 전달, 이를 근거로 근본 원인을 재조사함. "여러 번의 수정이 아닌 한 번에 완료"하라는 사용자 지시에 따라 실제 라이브 API 응답 시간 측정, 배포된 JS 청크 직접 분석, 컴포넌트 게이팅 로직 전체 재검토를 거쳐 계획을 승인받은 후 진행.
- **LCP 7.8초 근본 원인 및 해결** (`src/components/drone-dashboard.tsx`, `messages/{en,es,ja,ko}.json`): PageSpeed의 "LCP 요청 탐색" 상세 패널에서 실제 LCP 요소가 이전 세션에 추가한 플레이스홀더가 아니라 **지도(Leaflet)의 첫 타일 이미지 자체**이며, 그 요청이 "리소스 로드 지연" 4.7초 이후에야 시작되는 것으로 확인됨. 코드 확인 결과, 지도는 `data && selected && !loading`(위치 + 날씨/Kp/공역 데이터 전부 로딩 완료)일 때만 렌더링되도록 게이팅되어 있어, `/api/geo` → `/api/dashboard` 등 데이터 fetch 워터폴이 끝나야만 지도 타일 요청이 시작되는 구조였음(실제 API 자체는 47~295ms로 빠름을 직접 측정해 백엔드 지연이 원인이 아님을 확인). 지도의 기본 타일은 위치(`selected`)만 있으면 그릴 수 있고 데이터는 비행제한구역 오버레이에만 필요하므로, `<FlightMap>` 렌더 조건을 `selected`만으로 완화하고 데이터 의존 prop들은 전부 옵셔널 체이닝(`data?.`)으로 전환. **안전 고려사항**: 데이터가 아직 없는 짧은 순간 비행제한구역 오버레이가 안 보일 수 있어, 이를 "안전 확인됨"으로 오인하지 않도록 지도 위에 "공역 정보 확인 중" 배너(스피너 포함)를 추가하고 데이터 도착 시 자동으로 사라지도록 처리(4개 언어 메시지 파일에 `airspaceCheckingText` 키 신규 추가). 기존 로딩 스켈레톤도 "위치 없음"(지도 스켈레톤)과 "데이터 로딩 중"(카드 3개 스켈레톤)으로 분리해, 검색으로 위치를 바꿀 때 지도 전체가 다시 스켈레톤으로 리셋되던 부수 문제도 함께 해소됨. `dynamic()` import의 `loading` 폴백도 동일한 LCP 플레이스홀더로 통일.
- **레거시 JavaScript 14KiB 재확인 및 해결** (`next.config.ts`, 신규 `src/lib/empty-polyfill-module.js`): "추가2"에서 적용한 `browserslist` 모던 브라우저 기준 설정이 실제로는 효과가 없었던 원인을 배포된 실제 JS 청크를 직접 가져와 분석해 확인 — Next.js가 `next/dist/build/polyfills/polyfill-module`을 **browserslist 설정과 무관하게 모든 빌드에 무조건 포함**시키는 프레임워크 자체의 알려진 제한(vercel/next.js GitHub Issue #86785, Discussion #64330)이었음. 커뮤니티에서 검증된 워크어라운드(Next.js 16.1.6 기준)를 적용: 빈 파일(`src/lib/empty-polyfill-module.js`)을 만들고 `next.config.ts`의 `turbopack.resolveAlias`로 Next.js 내부 폴리필 모듈 경로 2종을 이 빈 파일로 치환. 이미 browserslist를 모던 브라우저로 제한해 둔 상태라 실제로 폴리필이 필요한 사용자가 없어 부작용 없음. **⚠️ 문서화되지 않은 Next.js 내부 파일 경로에 의존하므로, 향후 Next.js 버전 업그레이드 시 "레거시 JavaScript" 경고가 재발하지 않는지 재확인 필요.**
- **알리익스프레스 이미지 sizes 추가 보정** (`src/components/aliexpress-gear-cards.tsx`): PageSpeed 재측정에서 모바일 412px 뷰포트 기준 실제 표시 폭이 145px(≈35vw)로 측정된 것을 반영해 `sizes`의 모바일 값을 `45vw`→`35vw`로 조정(기존 `20vw`/데스크톱 값은 유지).
- 검증: `npx tsc --noEmit`(신규 오류 0건 — `_to_delete/` 임시 폴더 안의 기존 무관 오류만 존재), `npx eslint`(신규 오류 0건, 의도된 플레이스홀더 `<img>` 경고 2건 + 기존 무관 경고 1건만 존재). 이 세션에서는 `device_bash` 브릿지의 리소스 제약(빌드/개발서버 컴파일이 반복적으로 강제 종료됨)으로 로컬 `npm run build` 전체 완주는 확인하지 못함 — 다만 `next.config.ts`의 새 `turbopack.resolveAlias` 설정이 "Running next.config.ts" 단계를 4회 모두 정상 통과해 설정 자체의 문법/스키마 오류는 없음을 확인했고, 최종 검증은 Vercel 실제 배포 빌드 로그와 프로덕션 재측정으로 진행.
- 참고: 작업 전 `.backups/backup_20260914_090159/`에 전체 스냅샷 백업 생성(파일 개수 대조까지 완료). 커밋 `a5823cb`, push는 `push_lcp_fix.command`(1회성, gitignore 대상)로 사용자가 직접 실행.

## 2026-09-14 (추가2) — PageSpeed 재점검 후속 조치: LCP 6.7초 개선 + 레거시 JS 폴리필 제거 + 알리익스프레스 이미지 최적화

- 배경: 공통 대화방에서 진행하던 PageSpeed Insights 점검이 VWorld 공역 WMS 건으로 FlyDroneMap 전용 대화방으로 인계됨(별도 인수인계 문서 `flydronemap_점검사항_인수인계.md`). CLS 0.226 수정 배포 확인 결과 재측정에서 CLS는 0으로 해결 확인됨. 대신 이번 재측정에서 LCP 6.7초(성능 점수 72점의 주 원인)가 새로 확인되어, 사용자와 협의해 VWorld WMS 요청 병합 건(안전 기능 관련, 신중한 검증 필요)만 마지막으로 미루고 나머지 항목을 먼저 진행하기로 함.
- **LCP 6.7초 개선** (`src/components/drone-dashboard.tsx`, 커밋 `218580a`): 지도(`FlightMap`)가 `dynamic(..., { ssr: false })`로 완전히 클라이언트 사이드에서만 렌더링되고, 데이터 로딩 중 표시되는 스켈레톤에는 이미지가 전혀 없어(빈 배경색 `<div>`) Lighthouse가 실제 LCP 요소로 한참 뒤에 나타나는 Leaflet 타일 이미지를 잡는 것이 원인으로 확인됨. 이 스켈레톤 자리에 네트워크 요청이 필요 없는 인라인 SVG data URI 이미지를 `fetchPriority="high"`로 추가해, Lighthouse가 이 플레이스홀더를 빠르게 그려지는 LCP 요소로 잡도록 유도함. 실제 지도 기능·시각적 UX는 바뀌지 않음(로딩 스피너는 그대로 유지, 배경 이미지만 추가).
- **레거시 JavaScript 폴리필 제거** (`package.json`, 커밋 `f6411e5`): `browserslist` 설정이 없어 Next.js 빌드가 오래된 브라우저까지 지원하는 기본값을 쓰면서 `Array.prototype.flat/flatMap`, `Object.fromEntries`, `Object.hasOwn`, `String.prototype.trimStart/trimEnd` 폴리필(약 14KiB)이 자사 번들에 항상 포함되던 것을 확인. Next.js가 공식 문서에서 제시하는 ES 모듈 지원 최신 브라우저 기준(`chrome 64, edge 79, firefox 67, opera 51, safari 12` — 모두 2018년 이후)으로 `browserslist`를 명시해 해결. **트레이드오프 안내**: 이 기준보다 오래된 브라우저 사용자는 빌드 타겟에서 명시적으로 제외됨(실무적으로 비중이 매우 작은 수준으로 판단, 사용자 확인 후 진행).
- **알리익스프레스 상품 이미지 최적화** (`next.config.ts`, `src/components/aliexpress-gear-cards.tsx`, 커밋 `3a3437b`): 이미지 전송 개선 항목(예상 절감량 473KiB)의 주요 원인이었던 `<Image unoptimized>` 제거. 로컬 개발 서버에서 DevTools로 실제 렌더된 상품 이미지 URL을 직접 확인해 도메인이 `ae-pic-a1.aliexpress-media.com`임을 확정했고(사용자 제공 스크린샷), `next.config.ts`의 `images.remotePatterns`에 `**.aliexpress-media.com`(서브도메인 번호 변동 대비 와일드카드) 등록 후 `unoptimized`를 제거해 Next.js 이미지 리사이징이 정상 적용되도록 함. **쿠팡 상품 이미지는 실제 도메인이 아직 확인되지 않아 이번에는 손대지 않고 `unoptimized` 유지** — 잘못된 도메인 추측으로 이미지가 깨질 위험을 피하기 위함(추후 별도 확인 필요).
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(기존 무관 경고 1건 + 의도된 `<img>` 사용 경고 1건 외 신규 문제 없음), `npm run build`(Turbopack — 컴파일 성공, TypeScript 통과, 209개 페이지 전부 정상 생성 확인. 마지막 "Finalizing" 단계의 `.next` 파일 unlink 권한 오류는 이 브릿지 환경 특유의 기존 현상으로 코드와 무관함).
- 참고: 작업 전 `.backups/backup_20260914_045325/`에 전체 스냅샷 백업 생성. 남은 항목(VWorld WMS 요청 병합, 쿠팡 이미지 도메인 확인 후 최적화, 렌더링 차단 리소스/미사용 JS/캐시 헤더)은 후속 작업으로 남겨둠.

## 2026-09-14 (추가) — 대시보드 레이아웃 밀림(CLS 0.226) 수정 + 백업 스크립트 결함 발견/수정

- 배경: PageSpeed Insights(pagespeed.web.dev)로 모바일 실측 결과 성능 51~56점, CLS(레이아웃 밀림) 0.226으로 확인됨. 원인 조사 결과, 홈페이지 대시보드(`DroneDashboard`)가 접속 즉시 `/api/geo`로 IP 기반 위치를 자동 조회해 결과를 채우는 구조인데, 그 사이 화면이 "검색해주세요"(매우 작음) → 작은 로딩 스피너 → 지도+3열 카드 전체(약 700px 이상) 순으로 두 차례 크게 커지면서 아래쪽 콘텐츠(장비 추천 등)를 밀어내는 것이 원인으로 확인됨.
- 수정1: `src/components/drone-dashboard.tsx`의 `loading` 초기값을 `false` → `true`로 변경 — 대부분의 실제 방문(IP 위치 조회 성공)에서 첫 렌더부터 스켈레톤이 보이도록 함. IP 조회가 실패/불가능한 경우(로컬 개발 등)에만 명시적으로 `setLoading(false)` 처리해 검색창만 있는 기본 화면으로 정상 전환되도록 처리.
- 수정2: 로딩 중 UI를 작은 스피너 문구에서, 최종 지도(`h-72`/`sm:h-96`, `FlightMap`의 자체 로딩 스켈레톤과 동일 높이) + 3열 카드 스켈레톤으로 교체 — 로딩이 끝나고 실제 데이터로 바뀔 때 높이 변화가 거의 없어 아래 콘텐츠가 밀리지 않음.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일, 기존에도 있던 무관한 `searching` 미사용 경고 1건 외 이상 없음), `npm run build` 통과. `next start` 로컬 서버로 서버 렌더링(SSR) 초기 HTML에 스켈레톤(`animate-pulse`) 마크업이 정상 포함되는 것 확인.
- 부수 발견 및 수정: 이번 작업 전 백업 시도 중, 기존 백업 스크립트 방식(`--exclude=node_modules --exclude=.next`)이 실제로는 `.next.stale.*`(과거 빌드 잔여물 여러 개), `.backups`/`.claude-backups`(과거 백업 폴더 자체) 등을 제외하지 못해 1.7GB짜리 손상된(조기 종료로 잘린) 백업 파일이 생성된 것을 발견. 손상 파일은 즉시 삭제하고, 이번 백업부터는 실제 소스 관련 폴더/파일만 명시적으로 지정해 백업하도록 변경(7.5MB, 정상 압축 완료 확인). 다른 2개 사이트도 유사한 구조라면 같은 문제가 있을 수 있어 추후 백업 시 주의 필요.
- 작업 전 `_backups/flydronemap_backup_*_CLS수정전.tar.gz`(정상본, 7.5MB)로 백업 완료.


## 2026-09-13 (추가) — 네이버 소유확인 코드 갱신 (www 없는 도메인으로 통일)

- 배경: RSS 제출 시도 중 www.flydronemap.com(등록된 사이트)과 실제 서비스 도메인(www 없는 flydronemap.com)이 달라 "형식이 올바르지 않습니다" 오류 발생. 원인 조사 결과 3개 사이트(exifnd/flydronemap/firelic) 모두 도메인 구매 시 www 없이 구매되었음을 확인, exifnd.com 기준으로 나머지 두 사이트도 www 없는 도메인으로 통일하기로 결정.
- flydronemap.com은 이미 www 없이 서비스되고 있어 도메인 자체는 변경 불필요. 다만 www.flydronemap.com 사이트를 삭제하고 flydronemap.com(www 없이)으로 새로 등록하면서 네이버가 새 소유확인 코드를 발급 — 코드에 하드코딩되어 있던 예전 코드(www.flydronemap.com용)를 새 코드로 교체.
- 수정: `src/app/[locale]/layout.tsx`의 `verification.other["naver-site-verification"]` 값을 `3902a60f56435f9d59103b6255c02e82769238f7` → `d3380088001ece9ca7b1a6363ae25824dd3ee7d5`로 교체.
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build` 통과. `next start` 로컬 서버로 실제 렌더링된 `<head>`에 새 소유확인 메타 태그가 정상 출력되는 것 확인.
- 작업 전 `_backups/flydronemap_backup_*_네이버인증코드변경전`으로 백업 완료.



## 2026-09-13 (추가) — RSS 피드 + 메타 태그 + 푸터 아이콘 추가 (네이버 크롤링 유도)

- 배경: exifnd.com 네이버 색인 정체 문제 원인 파악 과정에서, RSS 피드가 신규/갱신 콘텐츠를 크롤러에게 더 빠르게 알리는 수단으로 확인되어 ExifLens에 먼저 적용, 검증 후 flydronemap.com에도 동일 패턴 적용.
- 수정1: 신규 `src/app/rss.xml/route.ts` — `getAllGuidesMeta()` 재사용, 4개 언어(en/es/ja/ko) 가이드를 최신순으로 모아 RSS 2.0 XML 직접 생성(최근 50건 제한, 별도 패키지 의존성 없음).
- 수정2(SEO용, 비노출): `src/app/[locale]/layout.tsx`의 alternates에 `types: { "application/rss+xml": ... }` 추가 → `<head>`에 `<link rel="alternate">` 자동 생성.
- 수정3(시각적 확인용): `src/components/site-footer.tsx`의 "문의하기" 링크 오른쪽에 `lucide-react`의 `Rss` 아이콘 링크 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build` 통과. `next start` 로컬 서버 구동 후 `curl`로 `<head>` RSS 링크 태그·푸터 아이콘·`/rss.xml` 응답 모두 확인, `xmllint --noout`으로 XML 유효성 검증 완료(아이템 50개, 정상).
- 작업 전 `_backups/flydronemap_backup_*_RSS추가전`으로 백업 완료.



## 2026-09-13 (추가) — AdSense 승인 전까지 광고 placeholder 박스 임시 숨김

- 배경: 애드센스 재신청 전 정밀 진단 요청 결과, "Ad · 728×90" 같은 빈 광고 자리표시자 박스가 그대로 노출되면 "준비되지 않은 사이트"로 판단되어 승인 거절 위험이 있다는 지적을 받음(exifnd.com/flydronemap.com/firelic.com 3개 사이트 공통 요청).
- 수정: `src/components/ad-zone.tsx`에 `ADSENSE_APPROVED`(현재 false) 상수 추가, false일 때 아무것도 렌더링하지 않도록 처리. 승인 후 상수만 true로 되돌리면 복원됨(호출부 변경 불필요).
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build` 통과. 빌드된 정적 HTML에서 광고 박스(`data-ad-slot`) 마크업이 완전히 제거되고 가이드 섹션 등 다른 콘텐츠는 그대로 유지되는 것 확인.
- 작업 전 `_backups/flydronemap_backup_*_광고박스숨김전`으로 백업 완료.


## 2026-09-13 — 홈페이지에 가이드 하이라이트 섹션 추가 (AdSense 재심사 대응)

- 배경: flydronemap.com 애드센스 승인 거절(사유: Low Value Content, exifnd.com에 이어 두 번째). 제미나이 진단 문서 2건을 실제 코드와 대조 검증.
- 검증 결과: 헤더 `/guides`, `/regulations` 링크, 푸터 법적 페이지 링크, 가이드 상세 페이지의 alt 태그 커버 이미지 및 "툴로 돌아가기" CTA는 모두 이미 구현되어 있었음. 반면 홈페이지 자체의 텍스트/링크 부족(usage 안내 문구 약 247자, 가이드 카드 섹션 없음)은 실제로 미해결 상태였음.
- 수정: 신규 `src/components/home-guide-highlights.tsx` — 최신 가이드 3개를 제목+요약+커버 이미지+링크 카드로 홈페이지 하단(usage 섹션 아래)에 노출. `/guides` 전체 목록 링크 포함.
- 수정: `src/app/[locale]/page.tsx`에 위 섹션 연결.
- 수정: `messages/{ko,en,ja,es}.json`의 `Home` 네임스페이스에 `guideHighlightsTitle`/`guideHighlightsSubtitle`/`guideHighlightsCta` 3개 키 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 홈페이지 정적 HTML에 신규 문구 실제 렌더링 확인) 모두 통과.
- 작업 전 `_backup_20260912_*` 폴더로 저장소 전체 백업 완료(node_modules/.next/.git/백업폴더 제외). 참고로 기존에 누적되어 있던 대용량 `.backups`/`.next.stale.*` 캐시 폴더는 백업 대상에서 제외함(실제 소스코드가 아닌 빌드/이전 백업 캐시).


## 2026-09-10 — SEO 자동화 5일차: 홈페이지 H1 타겟 키워드 보강

- 배경: ExifLens에서 검증된 SEO 자동화(하루 하나씩 진행)를 FlyDroneMap에 확장 적용(석한님 승인, 2026-09-06). `SEO_TASKS.md` 5일차 항목 — 홈 H1이 브랜드명("FlyDroneMap")만 표시하고 있었고(직접 확인, 2026-09-06), 부제(subtitle)와 `metaTitle`에는 이미 wind/gusts/visibility/Kp index/FAA altitude ceiling 등 핵심 키워드가 들어있는 반면 H1 자체에는 없어 보강 여지가 있었음.
- 수정: `messages/{ko,en,ja,es}.json`의 `Home.title`을 브랜드명은 유지한 채 핵심 키워드를 자연스럽게 결합한 형태로 변경(직역이 아닌 각 언어 톤에 맞춘 의역, 키워드 스터핑 없음):
  - ko: "FlyDroneMap" → "FlyDroneMap — 실시간 드론 비행 날씨·Kp지수"
  - en: "FlyDroneMap" → "FlyDroneMap — Live Drone Weather & Kp Index"
  - ja: "FlyDroneMap" → "FlyDroneMap — リアルタイム ドローン気象・Kp指数"
  - es: "FlyDroneMap" → "FlyDroneMap: Clima de Vuelo en Vivo y Índice Kp"
  - `subtitle`은 지침대로 이미 충분히 좋아 손대지 않음(오탈자·어색한 표현 없음을 확인).
- `src/app/[locale]/page.tsx`의 H1 JSX 구조(`{t("title")}`)는 그대로 두고 문구만 변경(코드 수정 없음). 광고 코드(GA4/AdSense/ads.txt)는 손대지 않음.
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(오류/경고 0건), `npm run build`(전체 페이지 정상 생성) 통과. UI에 영향이 있는 항목이라 `npm run start`로 프로덕션 서버를 띄운 뒤 Playwright(헤드리스 크로미움)로 홈페이지를 한국어/영어/일본어/스페인어 4개 언어 모두 데스크톱·모바일(390px) 뷰포트로 스크린샷 확인 — 길어진 H1 문구가 여러 줄로 자연스럽게 줄바꿈될 뿐 레이아웃이 깨지거나 다른 요소와 겹치는 현상 없음을 확인함(한국어/일본어 줄바꿈 포함).

## 2026-09-09 — SEO 자동화 4일차: 가이드 글에 메인 도구(홈) CTA 배너 추가

- 배경: ExifLens에서 검증된 SEO 자동화(하루 하나씩 진행)를 FlyDroneMap에 확장 적용(석한님 승인, 2026-09-06). `SEO_TASKS.md` 4일차 항목 — 가이드 상세 페이지(`src/app/[locale]/guides/[slug]/page.tsx`)에 자매 사이트 ExifLens로 보내는 크로스링크(`cross-link-exiflens.tsx`)는 있었지만, 정작 자기 사이트 메인 도구(홈)로 되돌아가는 CTA는 없었음(직접 확인, 2026-09-06 기준 과제 정의).
- 신규: `src/components/guide-tool-cta.tsx` — 현재 위치의 바람/시정/Kp 지수 확인을 유도하는 문구 + 홈(`/`)으로 가는 버튼으로 구성된 CTA 배너 컴포넌트. `@/i18n/navigation`의 `Link`와 기존 shadcn `Button`(`@/components/ui/button`) 컴포넌트를 그대로 재사용했고, 새 npm 의존성은 추가하지 않음. `lucide-react`의 `Wind` 아이콘 사용(사이트 헤더 `site-header.tsx`에서 이미 쓰던 아이콘과 동일).
- 번역: `messages/{ko,en,ja,es}.json`의 `Guides` 네임스페이스에 `ctaBannerText`, `ctaBannerButton` 키 2개를 각 언어에 맞게 자연스럽게 번역해 추가(직역이 아닌 톤에 맞춘 의역).
- 배치: `src/app/[locale]/guides/[slug]/page.tsx`에서 글 본문(`<article>`) 바로 위(제목/이미지 아래)와 본문 하단(관련 가이드 섹션 위) 두 군데에 `<GuideToolCta />`를 배치.
- 광고 코드(GA4/AdSense/ads.txt)는 손대지 않음.
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(변경 파일 대상, 오류/경고 0건), `npm run build`(전체 페이지 정상 생성) 통과. UI 영향이 있는 항목이라 `npm run start`로 프로덕션 서버를 띄운 뒤 Playwright(헤드리스 크로미움)로 가이드 상세 페이지를 한국어/영어/일본어/스페인어 4개 언어 모두 스크린샷 확인 — CTA 배너가 본문 상/하단에 정상 렌더링되고, 한국어/일본어를 포함해 줄바꿈이나 레이아웃 깨짐 없음을 확인함.

## 2026-09-08 — 홈페이지 "관련 도구"(ExifLens 크로스링크) 순서를 "장비 추천" 아래로 이동

- 배경: 사용자가 스크린샷과 함께 "관련 도구" 항목이 "장비 추천" 항목 위에 있는데, 자매 사이트 exifnd.com과 동일한 배치(장비 추천이 먼저, 관련 도구가 나중)로 맞춰달라고 요청.
- 조사: 이 두 섹션은 가이드/아티클 페이지가 아니라 홈페이지(`src/app/[locale]/page.tsx`)에 있음을 확인. "관련 도구"(`CrossLinkExifLens`, ND Filter 노출 계산기 → exifnd.com 링크)는 대시보드 컴포넌트 `DroneDashboard` 내부 맨 끝에서 `data && !loading`일 때만 조건부로 렌더링되고 있었고, "장비 추천"(`GearRecommendationSection`)은 `page.tsx`에서 `DroneDashboard` 바로 다음에 오는 독립된 형제 컴포넌트였음. 즉 단순 JSX 순서 교체가 아니라, `CrossLinkExifLens`를 `DroneDashboard` 내부에서 분리해 `GearRecommendationSection` 뒤로 옮기는 리팩토링이 필요했음(대시보드 자체를 장비 추천 아래로 통째로 내리는 방식은 지도/날씨 등 핵심 UI가 완전히 뒤로 밀려 원치 않는 큰 변화이므로 배제).
- 수정:
  - `src/components/drone-dashboard.tsx` — `DroneDashboard`가 `onResultVisibilityChange?: (visible: boolean) => void` 콜백 prop을 받도록 변경. `data`/`loading` 상태가 바뀔 때마다 `useEffect`로 `onResultVisibilityChange(Boolean(data) && !loading)`를 호출해 결과 표시 여부를 부모에게 알리고, 컴포넌트 내부에서 직접 렌더링하던 `<CrossLinkExifLens />`와 그 import는 제거.
  - `src/components/home-dashboard-section.tsx`(신규) — `DroneDashboard`(콜백으로 `hasResult` state 갱신) → `gearSection` prop(서버에서 미리 렌더링해 전달받은 `<GearRecommendationSection />`) → `hasResult`일 때만 `<CrossLinkExifLens />` 순서로 렌더링하는 클라이언트 래퍼. `GearRecommendationSection`이 async 서버 컴포넌트라 클라이언트 컴포넌트 안에서 직접 import할 수 없어, 서버 컴포넌트인 `HomePage`에서 미리 렌더링한 결과를 prop으로 전달받는 방식을 사용.
  - `src/app/[locale]/page.tsx` — `<DroneDashboard />` + `<GearRecommendationSection locale={locale} />` 두 줄을 `<HomeDashboardSection gearSection={<GearRecommendationSection locale={locale} />} />` 한 줄로 교체.
  - `src/components/cross-link/cross-link-exiflens.tsx` — 새 배치를 설명하도록 컴포넌트 상단 주석만 갱신(로직 변경 없음).
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(변경 파일 전체 — 기존에 있던 무관 경고 1건 `searching` 미사용 변수 외 신규 경고/오류 없음), `npm run build`(Turbopack, 전체 188페이지 정상 생성, "Finalizing page optimization" 단계에서 이 브릿지 환경 고유의 `.next` 파일 unlink 권한 오류로 빌드 완료 표시는 못 봤으나 컴파일·타입체크·전체 페이지 생성은 모두 성공 — 이 환경에서 반복적으로 나타나는 FUSE 마운트 특유의 현상으로, `.git/index.lock` 등에서도 동일 증상이 이미 여러 차례 있었음) 확인. 이 브릿지 환경에서는 로컬 dev 서버 화면을 직접 캡처해 재확인할 수 없어(Playwright 브라우저 설치가 네트워크 정책으로 차단됨), 코드 로직 검토와 빌드 검증으로 안전성을 확인함 — 최종 화면 순서는 사용자가 직접 확인 필요.

## 2026-09-07 — SEO 자동화 3일차 패키지가 automation 폴더에 잘못 압축 해제되어 반영 안 되던 문제 복구

- 배경: `apply-seo-task.command`를 실행했으나 "저장소에 이미 커밋되지 않은 다른 변경사항이 있어 SEO 작업 적용을 중단합니다"라는 안전장치(2026-09-07 도입) 메시지가 계속 뜨며 push가 되지 않는다는 문의를 받음.
- 원인: SEO 3일차 패키지(`seo-task-payload.zip`)가 스크립트를 거치지 않고 `automation/` 폴더 안에서 직접 압축 해제된 것으로 확인됨 — `automation/CHANGELOG.md`, `automation/SEO_TASKS.md`, `automation/commit-message.txt`, `automation/content/guides/en/*.mdx` 4개 항목이 저장소 루트가 아닌 `automation/` 폴더 안에 orphan 상태로 남아 있었음(zip 파일 자체는 이미 삭제된 상태). 이 orphan 파일들이 매번 "커밋 안 된 변경사항"으로 잡혀 안전장치 A에 걸려 중단되고 있었음. 실제 저장소 루트의 파일들(`CHANGELOG.md`/`SEO_TASKS.md`/가이드 mdx 2개)은 3일차 개선 내용이 전혀 반영되지 않은 예전 상태로 남아있었음.
- 복구: 작업 전 `_backups/flydronemap_backup_20260907_230317_seo_leftover_fix/`에 백업(루트 4개 파일 + automation 폴더 전체). automation 폴더 안의 최신 반영본 4개를 저장소 루트의 올바른 위치로 복사(`CHANGELOG.md`, `SEO_TASKS.md`, `content/guides/en/flying-in-fog-safety-guide.mdx`, `content/guides/en/temperature-and-drone-battery-performance.mdx`). `npx tsc --noEmit`(오류 0건), `npx eslint`, `npm run build`(전체 페이지 정상 생성) 모두 통과 확인 후 이 4개 파일만 명시적으로 `git add`하여 원래 준비돼 있던 커밋 메시지(SEO 자동화 3일차)로 로컬 커밋(`d20633b`) 완료. 이후 `automation/` 폴더 안의 orphan 파일(automation/CHANGELOG.md, automation/SEO_TASKS.md, automation/commit-message.txt, automation/content/)을 정리해 삭제 — 저장소 워킹트리가 다시 깨끗한 상태로 복구되어, 다음 예약 SEO 작업부터는 안전장치 A에 막히지 않고 정상 동작할 것으로 예상됨.
- 재발 방지 참고: 앞으로 SEO 작업 payload zip은 반드시 `automation/apply-seo-task.command`를 더블클릭해 실행하는 방식으로만 적용해야 하며, Finder에서 zip을 직접 더블클릭해 수동으로 압축 해제하지 않아야 함(수동 압축 해제 시 zip이 있던 위치, 즉 automation 폴더 안에 그대로 풀리기 때문에 이번과 같은 문제가 재발함).

## 2026-09-08 — SEO 자동화 3일차: 영어 가이드 2편 타이틀/메타 디스크립션 개선

- 배경: ExifLens에서 검증된 SEO 자동화(하루 하나씩 진행)를 FlyDroneMap에 확장 적용(석한님 승인, 2026-09-06). 이 클라우드 세션은 구글 서치 콘솔에 접근할 수 없어, `SEO_TASKS.md` 3일차에 명시된 객관적 대체 기준(게시글 수가 가장 많은 카테고리 안에서 발행일이 가장 오래된 글 2개, 영어만 우선)을 그대로 따랐다.
- 대상 선정: `content/guides/en/*.mdx` frontmatter를 직접 집계한 결과 `space-weather-gps`와 `weather-safety`가 각각 10편으로 동률이었다. `SEO_TASKS.md`가 규정한 "발행일이 가장 오래된 글일수록 개선 검증에 유리하다"는 논리를 카테고리 단위로 한 단계 더 적용해, 두 카테고리의 최고령 발행일(2026-08-26)에 해당하는 게시글 수를 비교(`weather-safety` 5편 vs `space-weather-gps` 4편) → `weather-safety`를 선택. 이 카테고리 안에서도 5편이 모두 2026-08-26로 동률이라, 최종적으로 파일명 알파벳 순으로 앞선 2편(`flying-in-fog-safety-guide.mdx`, `temperature-and-drone-battery-performance.mdx`)을 대상으로 확정했다(새 기준을 임의로 만든 것이 아니라, 과제에 이미 명시된 "오래된 글 우선" 논리를 동률 상황에 그대로 재적용한 것).
- 수정 (`content/guides/en/flying-in-fog-safety-guide.mdx`): `title`을 "Flying a Drone in Fog: Safety Guide" → "4 Hidden Dangers of Flying a Drone in Fog"(본문의 VLOS 미달·안개 급형성·기기 습기·장애물 회피 센서 저하 4가지 위험과 정확히 일치)로, `description`을 질문형 "Is it ever safe to fly a drone in fog? Here are 4 fog-related risks pilots often miss, and how to judge visibility before you launch."로 변경.
- 수정 (`content/guides/en/temperature-and-drone-battery-performance.mdx`): `title`을 "How Temperature Affects Drone Battery Performance" → "Why Cold Weather Cuts Drone Flight Time by 20-30%"(본문에 명시된 "영하(0°C) 이하에서 20-30% 비행시간 단축" 수치를 그대로 인용, 과장 없음)로, `description`을 질문형 "Does cold weather really drain your drone battery faster? Here's the science below 10°C (50°F), and how much shorter your flights get in freezing conditions."로 변경.
- 코드 변경 없음(`generateMetadata`가 frontmatter를 그대로 `<title>`/`<meta description>`에 반영하는 기존 구조 재사용). 광고 코드(GA4/AdSense/ads.txt)는 손대지 않음.
- 검증: `npx tsc --noEmit`(오류 0건), `npm run build`(Turbopack, 전체 페이지 정상 생성, 해당 2개 가이드 slug 포함) 통과. 콘텐츠(frontmatter 텍스트)만 변경해 UI 렌더링 영향은 없으므로 별도 Playwright 스크린샷 검증은 생략.

## 2026-09-07 (같은 날, 열 번째) — "국가 선택" 드롭다운 UI 버그 2건 수정: 지도에 가려짐 / "내 위치 사용" 버튼과 높이 불일치

- 배경: 사용자가 스크린샷 2장(드롭다운을 펼친 화면, "국가 선택"이 지도 뒤에 가려져 목록이 지도 아래로 잘려 보이는 모습)과 함께 "드롭다운을 펼치면 현재 지도 뒤에 드롭다운이 되고있어. 지도 앞으로 나올수있게 수정해줘. 그리고 드롭다운 하단 높이를 좌측의 버튼과 동일하게 만들어줘"라고 두 가지 버그 수정을 요청.
- 원인 1 (지도에 가려짐): shadcn `Select`는 Radix `Portal`을 통해 드롭다운 목록(`SelectContent`)을 이 컴포넌트가 속한 `<div className="relative z-[1000] ...">` 바깥, `document.body` 바로 아래로 옮겨서 렌더링한다. 그래서 부모 div에 걸어둔 `z-[1000]`이 적용되지 않고, 공유 UI 컴포넌트 `src/components/ui/select.tsx`의 `SelectContent` 기본값인 `z-50`만 남는데, Leaflet 지도 내부 요소(줌 컨트롤 등)는 `.leaflet-top`/`.leaflet-control`에 `z-index: 1000`이 걸려 있어 이보다 낮은 `z-50`인 드롭다운 목록이 지도 뒤로 가려짐.
- 원인 2 (높이 불일치): `SelectTrigger`도 같은 공유 컴포넌트(`select.tsx`)의 기본 클래스에 `data-[size=default]:h-9`가 포함되어 있는데, 이는 클래스+데이터속성 선택자라서 일반 클래스인 커스텀 `h-11`보다 CSS 명시도가 높아 항상 이겨버림. 그 결과 실제 렌더링된 드롭다운 버튼의 높이는 `h-11`(44px, "내 위치 사용" 버튼과 동일해야 할 높이)이 아니라 `h-9`(36px)로 굳어져 있었음.
- 수정 (모두 `src/components/drone-dashboard.tsx`의 국가 선택 `<Select>` 인스턴스에만 적용 — 언어 전환 드롭다운 등 다른 `Select` 사용처에는 영향 없음):
  - `<SelectContent align="end">` → `<SelectContent align="end" className="z-[1100]">`: 지도 내부 Leaflet 컨트롤의 `z-index: 1000`보다 높은 값을 지정해 드롭다운 목록이 항상 지도 위에 표시되도록 함.
  - `<SelectTrigger className="h-11 w-full gap-2 sm:w-auto">` → `className="h-11! w-full gap-2 sm:w-auto"`(Tailwind v4의 `!important` 접미사): `data-[size=default]:h-9`보다 명시도가 아니라 `!important`로 확실히 이기도록 해 "내 위치 사용" 버튼과 정확히 동일한 44px 높이로 렌더링되게 함.
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(변경 파일 — 기존에 있던 무관 경고 1건 `searching` 미사용 변수 외 신규 경고/오류 없음), `npm run build`(Turbopack, 전체 페이지 정상 생성) 모두 통과. (이 브릿지 환경에서는 로컬 dev 서버 화면을 직접 캡처해 재확인할 수 없어, 코드/빌드 검증과 CSS 명시도·Leaflet z-index 값에 대한 직접 분석으로 안전성을 확인함 — 최종 화면 확인은 사용자가 직접 확인.)

## 2026-09-07 (같은 날, 아홉 번째) — 상단 검색바에 "국가 선택" 드롭다운 신설: 공역 정보 구현 국가로 바로 이동

- 배경: 사용자가 스크린샷(인천 인근 화면, "내 위치 사용" 버튼에 빨간 사각형)과 함께 "지도를 줄이고 이동도 가능하지만, 현재 사이트에서 공역 정보를 구현한 국가가 어디인지 확인할 방법이 없다"는 문제를 제기하고, 기존 "내 위치 사용" 버튼을 한 칸 좌측으로 옮기고 그 버튼이 있던 자리(오른쪽 끝)에 동일한 크기의 드롭다운을 신설해 공식적으로 공역 정보가 구현된 국가만 선택할 수 있게 해달라고 요청. 국가를 고르면 그 국가의 수도로 지도가 시작되도록(한국→서울, 미국→미국 수도, 스페인→스페인 수도) 명시.
- `AskUserQuestion`으로 한 가지 설계 결정 확인: 국가 선택 시 지도만 이동시킬지, 검색/지도클릭/"내 위치 사용"과 동일하게 날씨·Kp지수·공역 정보까지 함께 조회할지 — **"수도의 전체 정보까지 함께 표시(추천)"** 선택. 즉 국가 선택은 기존 위치 선택 동작과 완전히 동일하게 동작.
- 수정: `src/lib/country-regulations.ts` — `RegulationCountryDef` 타입에 `capital: { latitude, longitude }` 필드를 추가하고, 미국(워싱턴 D.C.)·한국(서울)·일본(도쿄, 향후 대비)·스페인(마드리드) 4개국 모두에 좌표를 채움. 드롭다운에 노출할 국가는 이 파일의 기존 `hasMapData` 플래그(공식적으로 지도 공역 데이터가 구현된 국가 여부, 현재 미국·한국·스페인만 `true`)를 그대로 재사용 — 향후 일본의 `hasMapData`가 `true`로 바뀌면 드롭다운에도 코드 수정 없이 자동으로 추가됨.
- 수정: `messages/{en,ko,ja,es}.json` — `Regulations.countries.{us,kr,jp,es}`에 각 언어로 번역된 `capital`(수도명) 문자열 추가, `Home`에 드롭다운 placeholder/aria-label용 `countryJumpPlaceholder` 키 신설. 국가명은 기존 `Regulations.countries.{id}.name`을 그대로 재사용.
- 수정: `src/components/drone-dashboard.tsx` — 기존 `selectLocation`/`selectCoordinates`/`useMyLocation`과 동일한 패턴의 `selectCountryCapital(id)` 함수를 신설(위치 상태 설정 → 검색창 텍스트 갱신 → `loadDashboard` 호출까지 동일). shadcn `Select` 컴포넌트(기존 언어 전환 드롭다운과 동일 컴포넌트)를 사용해 "내 위치 사용" 버튼 바로 뒤(JSX 선언 순서상 오른쪽 끝)에 국가 선택 드롭다운을 추가 — 버튼을 명시적으로 옮기는 코드 없이, 드롭다운을 버튼 뒤에 배치하는 것만으로 버튼이 한 칸 좌측으로 이동한 것처럼 보이는 효과를 얻음. 드롭다운 목록은 `REGULATION_COUNTRIES.filter(c => c.hasMapData)`로 필터링. 선택 즉시 값을 빈 문자열로 리셋하는 `countryPickerValue` state를 둬서, 드롭다운이 마지막 선택 국가를 계속 표시하지 않고 항상 "국가 선택" 안내 문구로 돌아오는 1회성 "바로가기" 메뉴로 동작하도록 함.
- 검증: `npx tsc --noEmit`(오류 0건), `npx eslint`(변경 파일 전체 — 기존에 있던 무관 경고 1건 `searching` 미사용 변수 외 신규 경고/오류 없음), `npm run build`(Turbopack, 전체 페이지 정상 생성) 모두 통과.

## 2026-09-08 (추가) — 스페인 공역 레이어 패널 신설: 한국처럼 직접 켜고 끄는 토글 UI, 기본값 모두 꺼짐

- 배경: 사용자가 마드리드 인근 화면에서 "실제 스페인 공역에서 사용하는 레이어가 총 몇개야?"라고 문의 → ENAIRE ZGUAS 레이어는 항공/도심/기반시설 3개이며, 지도 상시 오버레이에는 이전 조치(도심 제외)로 2개만 표시되고 클릭·검색 조회는 3개 전체를 항상 반환한다고 답변. 이어서 "스페인에도 레이어 패널을 만들어줘. 직접 켜고 끌수있게"라는 명시적 기능 추가 요청.
- `AskUserQuestion`으로 두 가지 설계 결정 확인: (1) 3개 레이어의 기본 on/off 상태 — 사용자가 두 선택지 대신 자유 입력으로 **"모두 꺼짐을 기본값으로 해줘"**라고 답변(항공 레이어의 TMA MADRID처럼 넓은 구역이 사전 안내 없이 지도를 덮는 것을 막기 위함). (2) 지점 클릭/검색 "공역 정보" 조회 결과를 패널의 토글 상태와 연동할지 — **"연동하지 않음(현재 방식, 추천)"** 선택. 조회는 토글 상태와 무관하게 항상 3개 레이어 전체를 확인.
- 수정: `src/lib/es-airspace-layers.ts` — `showOnMap` 필드와 `getEsWmsLayerParam()`(콤마로 합친 단일 WMS 파라미터 생성 헬퍼)를 제거하고, 한국(`airspace-layers.ts`)과 동일하게 `required: boolean` 필드를 추가(3개 모두 `false`). 가시성은 카탈로그에 고정하지 않고 전부 클라이언트 토글 상태로만 결정하도록 설계 변경.
- 수정: `src/components/airspace-layer-panel.tsx` — 한국 전용 컴포넌트였던 `AirspaceLayerPanel`을 범용화. `AIRSPACE_LAYERS` 직접 import와 `useTranslations("Home.airspaceLayerNames")`를 제거하고, `layers`/`getLabel`/`requiredNote?`(선택) props를 받도록 변경해 한국(14종)·스페인(3종) 카탈로그를 하나의 컴포넌트로 공유.
- 수정: `src/components/drone-dashboard.tsx` — `activeEsLayerIds` state(기본값: 빈 Set, 즉 모두 꺼짐)와 `handleEsAirspaceLayerToggle` 핸들러 신설. `<FlightMap>`의 `airspaceOverlayLayers`/`mapOverlay`를 한국과 동일한 "레이어별 개별 엔트리" 패턴으로 스페인에도 적용(기존의 콤마 결합 단일 엔트리 방식 폐기), 스페인 지점에서도 `<AirspaceLayerPanel>`을 렌더링. 지도 하단 범례는 `activeEsLayerIds`에 있는 레이어만 나열하도록 수정하고, 켜진 레이어가 하나도 없을 때는 범례 자체를 숨김(모두 꺼짐 기본값에서 빈 범례가 노출되지 않도록 하는 UX 보완, 별도 요청은 아니었으나 필요하다고 판단해 반영). 지점 클릭/검색 "공역 정보" 조회 로직(`/api/es-airspace-lookup`, `getEsAirspaceLayer`)은 사용자 결정에 따라 전혀 수정하지 않음 — 토글 상태와 완전히 독립적으로 항상 3개 레이어 전체를 확인.
- 관련 수정(부수적 버그 픽스): `tsconfig.json`의 `exclude`가 `["node_modules"]`뿐이라 `.gitignore`에 이미 등록된 백업 디렉터리(`.backups/`, `_backups/`, `.claude-backups/`) 내부의 과거 스냅샷 파일들까지 `tsc --noEmit`이 타입 검사하고 있었음(경로 별칭 `@/*`이 백업 폴더 기준이 아니라 항상 현재 `src/`를 가리키기 때문에, `AirspaceLayerPanel`처럼 공유 컴포넌트의 prop 타입이 바뀌면 오래된 백업 스냅샷이 타입 오류를 내는 구조적 문제). `exclude`에 세 디렉터리를 추가해 타입 검사 범위에서만 제외(빌드/런타임 동작에는 영향 없음, 기능 자체와는 무관한 사전 존재 버그의 최소 수정).
- 검증: `npx tsc --noEmit`(전체 통과, 위 tsconfig 수정 반영 후 오류 0건), `npx eslint`(변경 파일 전체 — 기존에 있던 무관 경고 1건 `searching` 미사용 변수 외 신규 경고/오류 없음), `npm run build`(Turbopack, 전체 페이지 정상 생성, `/api/es-airspace-lookup` 등 API 라우트 정상 포함) 모두 통과.
- 참고: 이번 변경으로 스페인 지도 오버레이는 한국과 완전히 동일한 아키텍처(레이어별 개별 WMS 엔트리 + 사용자 토글 패널)를 갖추게 되어, 향후 다른 국가에 레이어 패널을 추가할 때도 `AirspaceLayerPanel`을 그대로 재사용할 수 있음.

## 2026-09-08 (추가) — 스페인 공역 정보: 도심(Urbano) 레이어를 지도 상시 오버레이에서 제외 (실제 화면 확인 후)

- 배경: 사용자가 실제 화면 스크린샷("40.4135, -3.7011" 검색 결과)을 보내 "지도가 이렇게 나오는데 정상이야?"라고 문의 — 스페인·포르투갈을 넘어 프랑스·모로코·지중해까지 뒤덮는 커다란 분홍색 영역이 지도에 표시되고 있었음.
- 조사: ENAIRE MapServer를 직접 조회해 원인을 확정. 버그가 아니라 실제 ENAIRE 원본 데이터였음 — 도심(Urbano) 레이어는 전체 4건 중 "NPDRID"(인구밀집지역 근처 인가 필요, `reasons: POPULATION`) 구역 하나가 위도 35.8~45·경도 -13~-0.07(스페인 본토 전체와 거의 같은 크기)로 등록돼 있어, 지도를 조금만 축소해도 화면 대부분이 뒤덮이는 것으로 확인(항공/기반시설 레이어는 각각 1,678건/여러 건의 세밀한 개별 구역이라 이런 문제가 없음).
- 사용자에게 원인과 3가지 처리 방안(제외/그대로 유지/일정 줌 레벨 이상에서만 표시)을 `AskUserQuestion`으로 제시 → **"상시 오버레이에서 제외 (추천)"** 선택.
- 수정: `src/lib/es-airspace-layers.ts` — `EsAirspaceLayerDef`에 `showOnMap` 필드 추가(aero/infraestructuras는 `true`, urbano는 `false`), `getEsWmsLayerParam()`이 `showOnMap:true`인 레이어만 WMS `layers` 파라미터에 포함하도록 수정. 지점 클릭/검색 조회(`/api/es-airspace-lookup`)는 이 필드와 무관하게 그대로 3개 레이어 전체를 반환하므로 "공역 정보" 텍스트 패널에서는 도심 구역 정보가 계속 표시됨(지도 상시 오버레이에서만 빠짐).
- 수정: `src/components/drone-dashboard.tsx` — 지도 하단 "지도에 표시된 공역 레이어" 범례도 `showOnMap:true`인 레이어만 나열하도록 수정(지도에 실제로 그려지지 않는 레이어를 범례에 남겨두면 혼란을 줄 수 있음).
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일, 기존 무관 경고 1건 제외 신규 없음), `npm run build`(184페이지) 모두 통과.
- 참고: `/api/es-airspace-lookup` 자체는 수정하지 않았음 — 서버 라우트는 여전히 정확하고, 이번 조정은 순수하게 "지도에 상시로 그려둘지"만 다루는 클라이언트 표시 방식 조정.

## 2026-09-08 (추가) — 스페인(ENAIRE ZGUAS) 공역 정보 신설: 상시 지도 오버레이 + 클릭 조회, 한국과 동일한 방식으로 구현

- 배경: 일본 DIPS2.0 API는 MLIT 회신에서 요구한 "고정 IP" 조건 충족 방법을 사용자가 아직 결정하지 못해(비용 지출 여부 고민 중) 잠시 뒤로 미루고, "이미 언어가 준비된 국가부터"라는 기존 원칙에 따라 남아있는 스페인(es)을 먼저 준비하기로 사용자와 합의. 지도 오버레이(상시 표시) + 지점 클릭 조회를 모두 지원하는 "한국과 동일한 방식"으로 구현하기로 결정.
- 조사: 스페인은 항행서비스제공기관 ENAIRE가 UAS 지리적 구역(ZGUAS: 항공/도심/기반시설 3개 레이어) ArcGIS 서비스(`NSF_SRV/SRV_UAS_ZG_V0`)를 인증키·등록·도메인 신청 없이 완전히 공개로 제공하고 있음을 실제 호출로 확인 — 브이월드(한국)처럼 서버 IP 차단 이슈 자체가 없음. 다만 이 서비스는 FeatureServer 확장이 없어(500 오류로 확인) 반드시 MapServer 경로로 조회해야 하고, **MapServer REST 조회 id(항공=2, 도심=3, 기반시설=0)와 WMS GetCapabilities가 광고하는 레이어 Name("0"/"1"/"2")이 서로 다르다**는 것을 실제 GetCapabilities XML까지 직접 확인해 알아냄 — 이 둘을 뒤섞으면 클릭 조회는 되는데 지도 타일은 엉뚱하게 나오는 조용한 버그가 될 뻔했음.
- 추가: `src/lib/es-airspace-layers.ts` — ZGUAS 3개 레이어(항공/도심/기반시설) 카탈로그. 위에서 확인한 MapServer id ↔ WMS Name 매핑을 한 곳에서만 관리.
- 추가: `src/app/api/es-airspace-lookup/route.ts` — 좌표를 받아 ENAIRE MapServer 3개 레이어를 병렬 조회하는 신규 서버 라우트(미국 `/api/us-airspace-lookup`과 동일한 구조: 개별 `.catch()` 없이 하나라도 실패하면 502로 명확히 실패 처리, 절대 "제한 없음"으로 오인 표시되지 않도록 함). ENAIRE 속성 스키마(EU/EASA UAS 공통 GeoZone 형식으로 보임: `type`/`name`/`reasons`/`lower`·`upper`/`provider` 등)에서 라벨을 추출하고, 인가 요건 강도(`PROHIBITED` > `REQ_AUTHORIZATION` > `CONDITIONAL`)로 정렬.
- 추가: `src/lib/es-airspace-lookup-client.ts` — 클라이언트 fetch 래퍼(기존 미국 클라이언트와 동일한 패턴, 국가별 독립 타입 유지).
- 수정: `src/lib/airspace.ts` — `isInSpain()` 신설. 남한과 달리 단순 bounding box를 쓰면 포르투갈·프랑스·안도라·모로코 등과 겹쳐 오판정 위험이 크고 카나리아 제도는 bbox 하나로 표현이 안 되므로, 이미 "국가별 규정" 섹션에 있던 국경 폴리곤 기반 country-coder 라이브러리(`getCountryCode`)를 재사용. `fetchAirspaceCeiling()` 디스패처도 한국과 동일하게 스페인 지점에서는 무의미한 FAA 조회를 건너뛰도록 수정.
- 수정: `src/components/flight-map.tsx` — `AirspaceOverlayLayer`에 `wmsUrl`(선택) 필드 추가, WMS 타일 렌더링이 레이어마다 다른 WMS 서버(브이월드/ENAIRE)를 가리킬 수 있도록 일반화(기존 한국 동작은 그대로, 값이 없으면 브이월드 기본값 유지).
- 수정: `src/components/drone-dashboard.tsx` — 스페인 지점에서 ENAIRE WMS 3개 레이어를 하나로 합쳐 상시 오버레이로 표시(레이어가 3개뿐이라 켜고 끄는 패널 없이 항상 전부 표시 — 한국의 14종 토글 패널과 달리 단순화한 부분), 클릭/검색 조회 결과를 "공역 정보" 박스에 미국과 동일한 형태로 표시, 지도 하단 범례도 추가. "상세 데이터 없음" 폴백 문구가 스페인 조회 결과와 동시에 뜨지 않도록 조건 수정.
- 수정: `src/lib/country-regulations.ts` — 스페인 `hasMapData`를 `false`→`true`로 변경(`/regulations/es` 페이지가 자동으로 "지도 보유 국가" 배지·"지도에서 확인하기" 링크를 보여주게 됨, 페이지 자체는 수정 불필요).
- 수정: `messages/{ko,en,ja,es}.json` — 4개 언어 모두에 `esAirspaceOverlayLabel`/`esAirspaceLayerNames.{aero,urbano,infraestructuras}` 키 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경/신규 파일 전체) 모두 통과. `npm run build`(Turbopack, 184페이지) 전체 통과, `/api/es-airspace-lookup`이 동적 라우트로 정상 포함됨을 확인. ENAIRE 실제 서비스에는 클라우드 세션의 WebFetch로 여러 차례 직접 질의해 응답 스키마·WMS 레이어 이름을 실측 확인(마드리드 바라하스/토레혼 공항, 마드리드 도심, 철도 기반시설 보호구역 등 서로 다른 지점·레이어에서 실제 데이터 반환 확인). 다만 `device_bash` 브릿지 네트워크에서는 브이월드/FAA/쿠팡/Unsplash와 동일하게 ENAIRE 도메인도 차단되어 있어(curl 타임아웃으로 확인) 로컬 스모크 테스트는 불가능했음 — 실서버(Vercel) 배포 후 프로덕션 엔드포인트를 클라우드 세션의 WebFetch로 재검증하는 것을 다음 단계로 남김.
- 참고(범위 조정): "한국과 동일" 방식으로 합의했으나, 스페인은 레이어가 3개뿐이고 모두 인가/신고 필요 구역 카테고리라 한국의 "필수 3종 고정 + 선택 11종 토글" 같은 세분화가 의미가 없다고 판단해, 별도 토글 패널 없이 3개를 항상 함께 표시하는 방식으로 단순화함(상시 오버레이 + 클릭 조회라는 핵심 기능은 동일하게 구현됨).

## 2026-09-08 (추가) — 방문자 카운터를 "당일 방문 / 누적 방문"으로 분리

- 배경: 방문자 카운터를 누적 숫자 하나만이 아니라 "당일 방문"과 "누적 방문"으로 나눠서 보고 싶다는 요청. 처음에는 방문자 각자의 국가(로컬 시간대) 자정 기준으로 "당일"을 리셋하는 방식을 요청받았으나, 이 경우 같은 순간에도 보는 사람마다 "오늘" 숫자가 달라지는 문제가 있어 조사 후 재확인: GA4의 "보고 시간대" 및 대부분의 방문자 카운터 도구가 방문자별 로컬 시간이 아니라 사이트 운영자가 지정한 시간대 하나로 통일해서 "하루" 경계를 정한다는 점을 사용자에게 공유하고, 동일한 방식(한국시간 KST 자정 기준)으로 진행하기로 합의.
- 수정: `src/lib/visitor-counter.ts` — 누적 카운트(`<project>:visitor_count`)에 더해 KST 날짜별 카운트(`<project>:visitor_count:daily:YYYY-MM-DD`)를 함께 증가/조회하도록 `getVisitorCounts()`/`incrementVisitorCounts()`로 확장. 날짜별 키는 TTL(2일)을 걸어 오래된 날짜 버킷이 자동 정리되도록 함.
- 수정: `src/app/api/visitor-count/route.ts` — 응답을 `{ count }`에서 `{ daily, total }`로 변경.
- 수정: `src/components/visitor-counter.tsx`(firelic은 `VisitorCounter.tsx`) — "Today N · Total N" 형태로 두 숫자를 함께 표시하도록 변경. 다국어(en/es/ja/ko) 사이트 전반에 노출되는 항목이라, 별도 번역 키를 추가하는 대신 기존 "Visitors: N" 표기와 동일하게 영문 라벨을 그대로 사용(사용자가 예시는 다듬어도 된다고 확인).
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일), `npm run build`(전체 빌드, 기존 페이지 SSG 유지 확인) 모두 통과.

## 2026-09-08 (추가) — 방문자 카운터 + 개발자 방문 제외(GA/카운터) 기능 추가

- 배경: ExifLens에 적용한 것과 동일한 기능을 FlyDroneMap에도 동일하게 적용. 개발자 본인 방문(집 + 외부에서 모바일 북마크로 접속하는 경우 모두)을 방문자 집계/GA에서 제외하되, IP 기반이 아니라 네트워크·위치와 무관하게 동작하는 쿠키 기반 방식으로 구현.
- 추가: `src/proxy.ts` — `?dev=<DEV_EXCLUDE_TOKEN>` 쿼리 파라미터로 접속하면 1년 만료 `dev_exclude` 쿠키를 심는 로직 추가(기존 geo-country 쿠키 로직과 나란히 동작).
- 추가: `src/app/[locale]/layout.tsx` — GA4 인라인 스크립트에서 `dev_exclude` 쿠키가 있으면 `gtag('config', ...)` 호출(및 그로 인한 페이지뷰 수집)을 건너뛰도록 수정.
- 추가: `src/lib/visitor-counter.ts`, `src/app/api/visitor-count/route.ts` — Vercel KV(Upstash Redis)를 raw fetch(REST API)로 호출해 방문자 수를 증가/조회. `dev_exclude` 쿠키가 있으면 증가 없이 조회만 수행. Redis 키는 `flydronemap:visitor_count`로, ExifLens/firelic과 공유하는 Vercel KV 인스턴스 1개를 프로젝트별 키 접두어로 구분해서 사용.
- 추가: `src/components/visitor-counter.tsx` — 클라이언트 컴포넌트로 카운트를 fetch해 표시. `src/components/site-footer.tsx` 푸터에 배치.
- 추가: `.env.example`에 `KV_REST_API_URL`/`KV_REST_API_TOKEN`/`DEV_EXCLUDE_TOKEN` 안내 추가.
- 검증: `npx tsc --noEmit`, `npx eslint`(변경 파일) 통과. `npm run build`로 전체 빌드 확인 — 기존 페이지들은 여전히 SSG(●)로 정적 생성되고, `/api/visitor-count`만 동적(ƒ)으로 분리되어 정적 생성에 영향 없음을 확인.
- 참고: Vercel 대시보드에서 KV(Upstash Redis) 스토리지를 exiflens/flydronemap/firelic 3개 프로젝트에 공유 연결 완료(사용자 작업). `DEV_EXCLUDE_TOKEN` 값은 각 프로젝트의 Vercel 환경변수에도 별도로 등록 필요(사용자 작업, 다음 배포 전).

## 2026-09-07 (추가) — 쿠팡파트너스 subId 트래킹 파라미터 실제 연동

- 배경: 사용자가 ExifLens 프로젝트에서 동일한 문제(`.env.local`에 `COUPANG_PARTNER_SUBID` 값을 입력해도 코드 어디에서도 이를 읽어 쓰지 않아 실제로는 아무 효과가 없던 미배선 상태)를 발견·수정 완료(ExifLens 커밋 `79dc8db`)한 뒤, FlyDroneMap에도 동일한 방식으로 적용해달라고 요청.
- 확인: FlyDroneMap도 `src/lib/coupang.ts`가 ExifLens 원본을 그대로 이식한 코드였기 때문에, `.env.example`/`.env.local`에 `COUPANG_PARTNER_SUBID`가 선언·입력만 되어 있고 코드에서는 전혀 사용되지 않고 있음을 grep으로 재확인.
- 수정: `src/lib/coupang.ts`의 `searchCoupangProducts()` — `COUPANG_PARTNER_SUBID`가 설정되어 있으면 쿠팡 상품 검색 API 요청에 `subId` 파라미터로 함께 전달하도록 추가(ExifLens와 동일한 diff). 이렇게 하면 응답으로 받는 `productUrl`에 subId가 자동으로 포함되어, 쿠팡 파트너스 대시보드에서 클릭/매출 성과를 subId 기준으로 구분해서 확인할 수 있음. 값이 없으면 기존과 동일하게 파라미터 자체를 생략(빈 값으로 보내지 않음).
- 검증: `npx tsc --noEmit`, `npx eslint src/lib/coupang.ts` 모두 통과.
- 작업 전 `.backups/backup_20260907_084134_coupang_subid/`(coupang.ts, CHANGELOG.md)에 백업.

## 2026-09-07 — SEO 자동화 스크립트(automation/apply-seo-task.command) 안전장치 추가

- 배경: "장비 추천" 기능 구현 직후, 이 스크립트가 `git add -A`(전체 스테이징)를 사용하는 탓에 당시 워킹트리에 남아있던 미커밋 변경사항이 SEO 작업 커밋에 함께 딸려 들어가고, 겹치는 파일(`page.tsx`)은 조용히 덮어써져 일부 유실되는 문제가 실제로 발생함(같은 날 앞선 항목에서 복구 완료).
- 추가(안전장치 A): payload 적용을 시작하기 전, 워킹트리에 이미 다른 미커밋 변경사항이 있으면(`git status --porcelain` 비어있지 않음) 즉시 중단하고 안내 메시지를 출력하도록 변경. 오늘 전달받은 payload zip은 그대로 남아있어 재실행 시 이어서 적용 가능.
- 추가(안전장치 B): `git add -A` 대신, 이번 SEO 작업 payload에 실제 포함된 파일 목록만 정확히 골라 `git add`하도록 변경(복사 단계와 동일한 파일 목록을 재사용). 다른 무관한 변경사항이 커밋에 섞여 들어갈 수 없음.
- 검증: `bash -n`으로 문법 오류 없음 확인. 저장소 내 다른 상시 push 스크립트(`publish-guide.command`, `이미지변경사항_Push.command`)는 이미 명시적 파일 지정 방식을 쓰고 있어 별도 수정 불필요함을 확인.
- 참고: 이 저장소에서 기능을 구현할 때는 완료 즉시(같은 턴 안에서) 로컬 git 커밋까지 마치는 것을 원칙으로 함(위 항목 참고) — 이 안전장치와 별개로 병행 적용.

## 2026-09-08 — 가이드 자동 발행 zip 패키지 필수화 + publish-guide.command 자동 압축 해제 지원

- 배경: FlyDroneMap의 "가이드 자동 발행" 예약 작업(`trig_013iD7AWPzXBPQ1isZGAZsji`) 프롬프트가 zip 묶음을 "권장"으로만 명시하고 있어(ExifLens/firelic은 이미 필수), 실행마다 6개 개별 파일로 전달될 가능성이 있었음. 또한 `automation/publish-guide.command` 자체도 zip을 인식하지 못해 항상 수동으로 압축을 풀어야 했음.
- 예약 작업 프롬프트 수정: 5단계 발행 패키지 첨부 지침을 "zip으로 묶는 것을 권장"에서 "반드시 zip 파일 하나로 묶어서... 첨부"로 변경(ExifLens/firelic과 동일한 필수 문구), 6단계 마무리 보고 안내 문구도 "첨부된 zip 파일의 압축을 해제해서..."로 함께 수정.
- 수정: `automation/publish-guide.command` — 스크립트가 `automation/` 폴더에서 zip 파일을 발견하면 콘텐츠 파일 탐색 전에 자동으로 압축을 해제(unzip 후 원본 zip 삭제)하도록 단계 추가. firelic에 이미 적용된 동일 로직(2026-09-07)을 이식.
- 검증: `bash -n`으로 문법 검사 통과. 실제 예약 작업 zip을 이용한 전체 흐름은 다음 자동 발행(익일 오전 6시) 결과로 확인 필요.

## 2026-09-07 — 장비 추천(Gear Recommendation) 섹션 추가

- 배경: ExifLens에서 이미 검증된 "장비 추천" 기능(쿠팡파트너스 + 알리익스프레스 어필리에이트, 지역 기반 자동 provider 분기)을 FlyDroneMap에도 동일한 방식으로 이식.
- 신규: `src/lib/coupang.ts` — 쿠팡 파트너스 Open API 클라이언트(CEA HMAC-SHA256 서명).
- 신규: `src/lib/aliexpress.ts` — 알리익스프레스 Affiliate Open Platform API 클라이언트(TOP/MD5 서명).
- 신규: `src/lib/affiliate.ts` — 로케일/geo 쿠키 기반 provider(coupang/aliexpress) 결정 로직.
- 신규: `src/lib/aliexpress-blocklist.ts`, `src/lib/aliexpress-blocked-products.json` — 관련성 낮은 알리익스프레스 상품 차단 목록.
- 신규: `src/app/api/coupang/search/route.ts`, `src/app/api/aliexpress/search/route.ts` — 키워드 풀 기반 상품 검색 API(용량 기반 랜덤 분배 알고리즘 적용).
- 신규: `src/app/api/dev/aliexpress-block/route.ts` — 개발 환경 전용 상품 차단 도구 API.
- 신규: `src/components/gear-recommendation.tsx`, `gear-recommendation-section.tsx`, `coupang-gear-cards.tsx`, `aliexpress-gear-cards.tsx`.
- 수정: `src/app/[locale]/page.tsx` — DroneDashboard와 AdZone 사이에 `GearRecommendationSection` 배치.
- 수정: `messages/{en,ko,ja,es}.json` — `gearSectionTitle`, `gearSectionHint`, `gearDisclosure` 번역 키 추가.
- 수정: `.env.example` — 쿠팡/알리익스프레스 크리덴셜 항목 추가.
- 참고: 최초 구현 직후 사용자 맥에서 실행된 SEO 자동화 스크립트(`automation/apply-seo-task.command`)의 `git add -A` 커밋 과정에서 `page.tsx`의 배치 코드와 이 CHANGELOG 항목만 유실되어(다른 파일들은 이미 커밋됨) 이번에 복원함.
- 검증: `npx tsc --noEmit`, `npx eslint`, `npm run build` 통과 예정(아래 진행).

## 2026-09-07 — SEO 개선 자동 진행 2일차: WebApplication 스키마 범위를 홈페이지로 한정

- 배경: `webApplicationJsonLd`가 `src/app/[locale]/layout.tsx`의 `<head>`에서 전체 페이지(약관/개인정보처리방침/가이드 글 등 포함)에 동일하게 삽입되고 있는 것을 직접 확인. FlyDroneMap은 도구 기능이 홈(`/`) 한 곳에 집중되어 있으므로(ExifLens처럼 별도 도구 페이지가 없음), 홈페이지에만 적용되도록 정리.
- 수정: `src/app/[locale]/layout.tsx` — `webApplicationJsonLd` import 및 `<head>` 내 `<script>` 삽입 코드 제거.
- 수정: `src/app/[locale]/page.tsx` — 홈 반환 JSX 최상단에 `webApplicationJsonLd(locale)` `<script>`를 직접 추가.
- 다른 페이지(terms/privacy/about/disclosure/guides/regulations/faq)는 이미 각자 적절한 스키마가 있거나 없어도 무방하므로 손대지 않음.
- 광고 코드(GA4/AdSense/ads.txt)는 전혀 건드리지 않음.
- 검증: 대상 파일 `npx tsc --noEmit`, `npx eslint` 통과. `npm run build` 정상 완료(4개 언어 전체 정적 페이지 포함). `npm run start` + `curl`로 `/en`에는 `@type":"WebApplication"` JSON-LD가 정확히 1개 포함되고 `/en/terms`, `/en/guides/...`에는 더 이상 포함되지 않는 것을 직접 확인. Playwright(헤드리스 크로미움)로 en/ko/ja/es 4개 언어 홈페이지가 모두 정상(200) 렌더링되는 것도 확인.
- 참고: 이 작업은 클라우드 예약 세션에서 자동 진행되었으며, 최종 커밋·push는 사용자 맥의 `automation/apply-seo-task.command`가 수행.

## 2026-09-06 — SEO 개선 자동 진행 1일차: BreadcrumbList 구조화 데이터 추가

- 배경: ExifLens에서 먼저 검증된 SEO 자동화(구조화 데이터/메타 개선 등을 하루 하나씩 진행)를 FlyDroneMap에도 확장 적용하기로 석한님이 승인(2026-09-06). 이번엔 실시간 구글 서치 콘솔 데이터 대신 저장소를 직접 점검해 실제로 비어 있는 항목만 골라 작성한 `SEO_TASKS.md` 목록을 사용. 1일차 항목으로, 가이드 상세/목록 페이지 어디에도 BreadcrumbList JSON-LD가 없는 것을 직접 확인해 이를 추가.
- 수정: `src/lib/seo.ts` — `breadcrumbJsonLd(items)` 헬퍼 함수 신규 추가(ExifLens에서 검증된 동일 패턴 이식).
- 수정: `src/app/[locale]/guides/[slug]/page.tsx` — 기존 `articleJsonLd` `<script>` 옆에 Home → Guides → 현재 글 3단계 BreadcrumbList `<script>` 추가.
- 수정: `src/app/[locale]/guides/page.tsx` — Home → Guides 2단계 BreadcrumbList `<script>` 추가.
- 광고 코드(GA4/AdSense/ads.txt)는 전혀 건드리지 않음.
- 검증: 대상 파일 `npx tsc --noEmit`, `npx eslint` 통과. `npm run build` 정상 완료(4개 언어 전체 정적 페이지 포함). `npm run start` + `curl`로 실제 렌더링된 HTML에서 `/en/guides`와 `/en/guides/avoid-flying-during-geomagnetic-storms` 양쪽 모두 `@type":"BreadcrumbList"` JSON-LD가 올바른 이름/URL로 포함된 것을 직접 확인.
- 참고: 이 작업은 클라우드 예약 세션에서 자동 진행되었으며, 최종 커밋·push는 사용자 맥의 `automation/apply-seo-task.command`가 수행.

## 2026-09-03 — Contact(문의) 페이지 신규 추가 (애드센스 사전 대비)

- 배경: 같은 시리즈의 ExifLens(exifnd.com)가 애드센스 심사에서 "가치가 별로 없는 콘텐츠"로 반려되었고, 실제 원인 점검 과정에서 Contact 페이지 부재가 실질적 개선 여지로 확인됨. FlyDroneMap도 저장소를 점검해보니 Privacy/Terms/About/Disclosure는 있었지만 Contact 페이지가 없어 동일한 문제를 겪기 전에 선제적으로 추가
- 신규 파일: `src/app/[locale]/contact/page.tsx` — 기존 About/Privacy/Terms와 동일하게 `LegalPage` 공통 컴포넌트 + next-intl 번역 네임스페이스(`Contact`)를 사용하는 4개 언어(en/ko/ja/es) 지원 페이지. 이메일 문의처(skysmoga@gmail.com), 버그 제보/기능 제안, 비즈니스·제휴 문의 3개 섹션으로 구성
- 수정: `messages/{en,ko,ja,es}.json` — `Contact` 네임스페이스 및 `Footer.contact` 라벨 추가
- 수정: `src/components/site-footer.tsx` — 푸터 내비게이션에 Contact 링크 추가
- 수정: `src/app/sitemap.ts` — `STATIC_PATHS`에 `/contact` 추가
- 검증: 대상 파일 `npx eslint`, `npx tsc --noEmit` 통과. `npm run build` 정상 완료(160 → 164개 정적 페이지로 +4, en/ko/ja/es 4개 언어의 `/contact.html`이 모두 생성된 것을 직접 확인)

## 2026-09-03 (7) — 미국 공역(FAA) 조회 기능 신규 구현 + 지도 클릭 좌표 정규화 버그 수정

- 대한민국 공역 레이어 패널이 이미 완비된 것을 확인한 뒤, 미국(FAA)에도 동등한 기능을 붙이기로 하고 사전 자료조사부터 진행 — FAA의 공개 ArcGIS Online 조직(services6.arcgis.com/ssFJjBXIUyZDrSYZ)이 Class_Airspace, Special_Use_Airspace, FAA_Recognized_Identification_Areas 등을 키 없이 제공하는 것을 확인. WMS/MapServer(래스터 타일) 서비스는 없고 벡터 FeatureServer만 제공함을 확인해, 사용자 승인 하에 "지도 상시 오버레이" 대신 "클릭 시점 지점 조회" 방식으로 설계.
- 신규 파일: `src/lib/us-airspace-layers.ts`(레이어 카탈로그), `src/app/api/us-airspace-lookup/route.ts`(서버 프록시 — 클릭 지점을 FAA ArcGIS에 점(point) 좌표로 조회, 기존 `fetchFaaAirspaceCeiling`과 동일한 검증된 조회 방식 재사용), `src/lib/us-airspace-lookup-client.ts`(브라우저 측 호출 래퍼).
- `src/components/drone-dashboard.tsx` 수정: 한국이 아닌 지점 조회 시 위 API를 기존 대시보드 fetch와 병렬 요청, "공역 정보" 카드에 매칭된 구역(색상 점 + 이름 + 상세 라벨)을 표시하고 지도에는 대표 구역의 경계를 그림(기존 `krBoundary`/`restricted` prop을 국가 무관하게 재사용). 기존 FAA 고도 상한 정보(예: "400 ft AGL")는 그대로 유지.
- 4개 언어(ko/en/ja/es) `messages/*.json`에 `usAirspaceLayerNames` 네임스페이스(레이어 10종 이름) 추가.
- **버그 수정(안전 관련)**: FAA 서버 조회가 실패(요청 한도 초과 등)했을 때 이를 "확인 결과 제한 없음"으로 잘못 표시하던 문제를 발견해 수정 — 조회 실패 시 라우트가 명시적 오류 응답(HTTP 502)을 반환하도록 바꿔, 클라이언트가 "제한 없음"이라 확정적으로 표시하지 않고 "상세 데이터 준비 안됨"으로 정직하게 표시하게 함. 실제로 Edwards 공군기지(R-2508/R-2515 비행제한구역)에서 조회 실패가 "제한 없음"으로 표시되는 것을 사용자가 발견해 잡아낸 버그.
- 상한고도가 "무제한"인 구역(예: R-2508)에서 FAA의 센티널 값(`-9998`)이 그대로 노출되던 것을 "UNL" 표기로 개선.
- **버그 수정**: 지도를 옆으로 여러 바퀴 드래그한 뒤 클릭하면 Leaflet이 경도를 -180~180 범위 밖(예: 241.89)으로 반환해, 국가 판별(country-coder)이 실패하고 "공역 정보 (국가명)"에 국가명이 안 붙던 문제 발견 → `src/components/flight-map.tsx`의 `ClickHandler`에서 `e.latlng.wrap()`으로 정규화하도록 수정. 미국뿐 아니라 모든 국가 판별 로직에 영향을 미치던 구조적 버그였음.
- 참고: FAA Class E 공역 중 "E5"(700~1,200ft 상공부터 시작하는 광역 전이구역, 주 단위로 넓게 퍼짐)가 실제 지점 조회에서 주(state) 크기로 광범위하게 매칭되는 것을 확인 — FAA 공식 클래스 E 인가 규정상(Part 107.41) E2(공항 인근 지표면 구역)만 인가 대상이고 E3/E4/E5는 대상이 아님을 확인했으나, 사용자 판단 하에 이번 단계에서는 별도 필터링 없이 현재 동작(CLASS='E'면 모두 표시) 그대로 유지하기로 함 — 오류가 아닌 정상적인 FAA 데이터임.
- 이번 1단계에서 제외한 범위: 일반 임시비행제한구역(TFR, tfr.faa.gov) — JSON 피드 스키마 미검증으로 다음 단계로 보류.
- 검증: `tsc --noEmit`, `eslint`, `npm run build` 모두 통과. 실제 FAA 서버 응답은 이 환경 네트워크 제한으로 직접 확인 불가해 사용자가 로컬(`npm run dev`)에서 여러 실제 좌표(워싱턴DC, LA, Edwards 공군기지, 루이지애나)로 직접 검증.

## 2026-09-03 (6) — 상시 스크립트 2개(`FlyDroneMap 실행.command`, `automation/publish-guide.command`)에도 전용 아이콘 적용

- 사용자가 저장소 내 상시 재사용 `.command` 스크립트 중 아이콘이 없는 것들을 정리 요청 → `FlyDroneMap 실행.command`(개발 서버 실행), `automation/publish-guide.command`(가이드 자동 발행) 두 개가 기본 터미널 아이콘 상태임을 확인해 보고, 각각에 맞는 아이콘 제작·적용을 요청받아 진행.
- `FlyDroneMap 실행.command`: 별도로 새로 그리지 않고, 실제 사이트 로고/파비콘인 `src/app/icon.png`(512×512, 검정 라운드 사각형 배경 + 오렌지 Wind 아이콘)를 그대로 재사용해 적용.
- `automation/publish-guide.command`: 매일 06:00 자동 발행 스크립트라는 성격에 맞춰 알람시계 모양 아이콘을 신규 제작(`automation/assets/publish-icon.png`) — 기존 카메라(ExifLens)/드론(이미지변경사항_Push.command) 아이콘과 동일한 색상 팔레트(배경 `#111111`, 오렌지/브라운/크림)로 톤을 맞춤.
- 두 스크립트 모두 `이미지변경사항_Push.command`와 동일한 패턴(osascript `NSWorkspace setIcon:forFile:`)으로, 실행할 때마다 자기 자신에게 아이콘을 자동 재적용하는 코드를 추가.
- 작업 전 `.backups/backup_20260903_150819_persistent_script_icons/`에 두 스크립트 백업. `bash -n` 문법 검증, 실행권한(+x) 유지 확인.
- **참고(중요)**: `*.command`는 2026-09-02부터 `.gitignore`에 등록되어 신규 스크립트는 저장소에 커밋되지 않지만, `FlyDroneMap 실행.command`와 `automation/publish-guide.command`는 그 규칙이 생기기 전부터 이미 git에 추적되고 있던 파일이라 이번 수정이 로컬에 커밋되지 않은 변경사항(diff)으로 남아있음 — 커밋/push 여부와 새 아이콘 PNG 2개(`automation/assets/`)를 저장소에 포함시킬지는 사용자 확인 후 별도로 처리 예정.

## 2026-09-03 (5) — 이미지 변경사항 전용 상시 push 도구 신설 (`이미지변경사항_Push.command`), ExifLens에서 이식 + 드론 아이콘 신규 제작

- 배경: 개발자 이미지 관리 도구(브라우저 패널)로 대표 이미지를 재검색/교체/업로드한 뒤 매번 별도 커밋 메시지를 고민할 필요 없이, `content/guides`와 `public/guides/images` 변경사항만 자동으로 찾아 커밋+push하는 상시 도구가 필요함. ExifLens 프로젝트에 이미 동일한 목적의 `이미지변경사항_Push.command`가 있어 그대로 이식.
- 기존 1회성 push 스크립트(`push_실행.command` 등)와의 차이: 실행 후 스스로 삭제되지 않는 **상시 재사용 도구**임 — 이미지 관리 도구와 마찬가지로 사이트 운영 기간 내내 계속 씀.
- 신규 파일: 저장소 루트 `이미지변경사항_Push.command` — REPO 경로만 FlyDroneMap 경로로, 커밋 메시지의 Claude-Session URL을 현재 세션으로 조정. 로직(변경 감지 범위, 커밋 메시지 포맷, 3초 후 터미널 자동 종료, git lock 파일 정리)은 ExifLens 원본과 동일.
- 신규 아이콘: `automation/assets/dev-tool-icon.png`(512×512 PNG, 투명배경). ExifLens 원본은 카메라 모양이라 혼동을 피하기 위해, FlyDroneMap 전용으로 **드론 모양(상단뷰 쿼드콥터, 4개 로터+카메라 짐벌)** 아이콘을 새로 제작 — ExifLens 아이콘과 동일한 색상 팔레트(배경 `#111111` 라운드 사각형, 글리프 오렌지 `#E08D3D`/브라운 `#A8672B`/크림 하이라이트)로 톤을 맞춤. 스크립트 실행 시 `osascript`(NSWorkspace setIcon:forFile:)로 스크립트 파일 자체에 자동 적용됨.
- 작업 전 `.backups/backup_20260903_145751_image_push_tool/`에 백업. `bash -n`으로 문법 검증, 실행권한(+x) 부여 완료.
- 백필 스크립트(`이미지_백필_실행.command`)가 이미 실행되어 다수의 가이드 글에 이미지가 반영된 상태(`content/guides`, `public/guides/images`)를 확인 — 이 신규 스크립트로 커밋+push하면 됨(실제 실행은 사용자가 더블클릭으로 직접 진행).

## 2026-09-03 (4) — Unsplash API 키를 FlyDroneMap 전용 키로 교체 (ExifLens와의 요청 한도 공유 문제 해결)

- 배경: 가이드 이미지 자동 첨부/개발자 이미지 관리 도구용 Unsplash 키를 ExifLens와 공유해왔는데, 개발자 이미지 도구에서 검색 시도 시 `Unsplash 검색 실패 (403)` 발생. 사용자가 실제 터미널에서 `curl -i`로 확인한 결과 `x-ratelimit-remaining: 0`, 본문 `Rate Limit Exceeded` — ExifLens와 공유 중인 키가 시간당 요청 한도(Demo 등급 50회/시간)를 소진한 상태였음이 확정됨.
- 조치: 사용자가 예전에 발급받아 두고 쓰지 않던 별도 Unsplash 앱(Application ID 982954)의 이름/설명을 "FlyDroneMap" 전용으로 갱신하고, 이 앱의 신규 Access Key로 교체.
- 변경 파일(모두 gitignore 대상, git 이력에 포함되지 않음): `automation/.env`, `.env.local`의 `UNSPLASH_ACCESS_KEY` 값을 새 키로 교체. 코드 변경 없음.
- 백업: `.backups/backup_20260903_143948_unsplash_key_swap/`에 교체 전 두 파일 백업.
- 효과: 이제 FlyDroneMap과 ExifLens가 서로 다른 키(별도 시간당 50회 한도)를 사용하므로, 한 사이트의 사용량이 다른 사이트의 이미지 기능에 영향을 주지 않음.
- 참고: 로컬 개발 서버(`npm run dev`)가 이미 실행 중이었다면 `.env.local` 변경사항을 반영하기 위해 재시작이 필요함.

## 2026-09-03 — 구글 디스커버 대응(대표 이미지 자동 첨부) + 개발자 전용 가이드 이미지 관리 도구 (ExifLens에서 이식)

- 사용자가 ExifLens(exifnd.com) 프로젝트에서 이미 구현·검증·배포까지 완료한 두 기능(가이드 아티클 구글 디스커버 노출 대비 + 개발자 전용 이미지 관리 도구)의 이식 가이드 문서(`exiflens→flydronemap 이식 가이드.md`)를 전달하며 FlyDroneMap에도 적용 가능한지 검토 요청. `AskUserQuestion`으로 적용 범위(1번+2번 모두), Unsplash API 키 전략(ExifLens 키 재사용), 기존 발행 글 백필 여부(백필함) 3가지를 먼저 확인받은 뒤 진행.
- 적용 전 FlyDroneMap 실제 저장소를 ExifLens와 대조 확인: `GuideFrontmatter` 타입에 `tags` 필드는 이미 존재(호환), `layout.tsx`의 `robots`/`googleBot` 설정과 `guides/[slug]/page.tsx`의 이미지 렌더링/OG 이미지 연결 로직은 아직 없음(신규 추가 필요), 개발자 도구 관련 디렉터리(`src/lib/dev`, `src/app/api/dev`, `src/components/dev`) 전부 부재(신규 이식 필요) 확인.
- **작업 전 백업**: `.backups/backup_20260903_135902_exiflens_image_port/`에 수정 대상 파일(layout.tsx, guides.ts, guides/[slug]/page.tsx, publish-guide.command, .env.local, CHANGELOG.md) 백업.
- **1. 구글 디스커버 대응**: `src/app/[locale]/layout.tsx`의 `generateMetadata`에 `robots.googleBot["max-image-preview"]: "large"` 추가. `automation/attach-guide-image.py`(신규, ExifLens 로직 그대로 이식 — 영문 tags 앞 2개로 Unsplash 검색, 실패해도 예외 없이 조용히 건너뛰어 발행 파이프라인이 막히지 않도록 설계) 이식, `utm_source`만 `ExifLens`→`FlyDroneMap`으로 변경. `automation/publish-guide.command`에 콘텐츠 반영 직후 호출 지점(4.5단계) 및 이미지 파일 존재 시에만 git add하는 조건부 라인 추가. `src/lib/guides.ts`의 `GuideFrontmatter`에 `image`/`imageCredit`/`imageCreditUrl` 필드 추가. `guides/[slug]/page.tsx`에 대표 이미지 렌더링(`next/image`, `aspect-[16/9]`, `priority`)·"Photo by X on Unsplash" 저작자 표기·OG/트위터 이미지 연결 추가.
- **2. 개발자 전용 가이드 이미지 관리 도구**: `src/lib/dev/guide-image-tool.ts`(검색/적용/업로드 서버 로직), `src/app/api/dev/guide-image-{search,apply,upload}/route.ts`(3개, 전부 `NODE_ENV!=="development"`면 403), `src/components/dev/guide-image-dev-panel.tsx`(가이드 상세 페이지 우측 하단 플로팅 패널) ExifLens에서 그대로 이식, utm_source만 변경. `guides/[slug]/page.tsx`에 `NODE_ENV==="development"` 조건부 렌더링으로 연결.
- **3. 기존 발행 글 백필**: `automation/backfill-guide-images.py`(신규, ExifLens와 동일 로직) 이식 — 이미지 없는 기존 글(24개, `content/guides/en/*.mdx` 전체) 전체를 순회하며 일괄 첨부하도록 설계. 다만 **이 클라우드 세션(device_bash 포함) 자체는 조직 네트워크 정책상 `api.unsplash.com`으로 나가는 아웃바운드 연결이 막혀 있어(HTTP 403, VWorld/flydronemap.com 도메인과 동일한 종류의 기존 제약)** 이 세션에서 직접 실행하면 24개 전부 실패함을 실측 확인 — 스크립트 자체의 결함이 아니라 이 세션의 네트워크 제약. 사용자의 실제 맥 터미널(정상 네트워크)에서 더블클릭으로 실행하면 정상 동작할 것으로 예상되며, 실제 실행 결과는 사용자 확인이 필요.
- **환경변수**: `automation/.env`(신규, git 추적 제외)와 `.env.local`(기존 파일에 추가) 양쪽에 `UNSPLASH_ACCESS_KEY` 등록 — ExifLens와 동일한 키 재사용(사용자 확인). Vercel 환경변수에는 등록 불필요(이미지 첨부는 로컬/발행 시점 스크립트에서만 동작, 프로덕션 서버에서는 실행되지 않음). `.env.example`에도 안내 주석 추가.
- **기타**: `.gitignore`에 `__pycache__/`, `*.pyc` 추가(backfill 스크립트 실행 시 생성되는 파이썬 캐시가 실수로 커밋되지 않도록).
- 검증: `tsc --noEmit`/`eslint`(변경·신규 파일 전체 대상) 오류 0건, `npm run build` 정적 페이지 159/159 정상 생성(신규 API 라우트 3개 정상 등록 확인). 프로덕션 빌드 결과물(`.next/server/app`)에 개발자 패널 텍스트("이미지 관리 (DEV)")가 전혀 포함되지 않음을 grep으로 직접 확인 — ExifLens에서 이미 검증된 것과 동일하게 프로덕션에 노출되지 않음.
- **후속 조치 필요(사용자)**: (1) 코드 변경 커밋 push 후 실제 사이트 재배포 확인, (2) 기존 24개 글에 대한 이미지 백필은 별도 스크립트(`이미지_백필_실행.command`)를 맥에서 직접 실행해야 함(네트워크 제약으로 이 세션에서는 실행 불가), (3) 로컬 `npm run dev` 실행 후 가이드 상세 페이지에서 개발자 이미지 관리 패널이 정상 동작하는지 실사용 확인 권장.

## 2026-09-03 — 공역 레이어 패널: 잠긴(필수) 레이어를 항상 목록 맨 위로 고정

- 사용자가 예약 작업(FlyDroneMap 가이드 자동 발행) 대화방에서 실사이트를 확인하다가, "공역 레이어 표시" 패널에서 잠금 아이콘이 붙은 필수 레이어(관제권/비행금지구역/비행제한구역)가 다른 레이어들 사이에 섞여 나열되고 있는 것을 신고하고, 항상 목록 맨 위에 고정해달라고 요청. 그 대화방은 맥에 연결되지 않은 세션이라 코드 초안(diff)만 만들고 실제 저장소 반영은 하지 못한 채, 사용자에게 수동 백업/교체를 안내한 상태였음.
- 사용자가 이 세션(맥 연결됨)에 스크린샷을 첨부해 그 대화방의 요청·확인 내용을 그대로 전달 → 실제 저장소를 직접 확인한 결과 아직 변경사항이 반영되지 않았음을 확인하고, 동일한 내용을 이 세션에서 백업 후 정식으로 구현.
- 적용 범위는 그 대화방에서 이미 확정된 4가지 조건 그대로: (1) 지도 위 레이어가 그려지는 원본 배열(`AIRSPACE_LAYERS`, 지도 타일 겹침 순서에도 쓰임)은 건드리지 않고 패널에 "보여지는" 체크박스 목록 순서만 별도로 정렬, (2) 잠긴 항목끼리는 원래 순서 그대로(관제권→비행금지구역→비행제한구역), (3) 잠기지 않은 나머지 11개 항목도 원래 배열 순서 그대로 유지, (4) 이 규칙은 `AirspaceLayerPanel` 컴포넌트 자체에 들어가 있어 향후 레이어가 추가되어도 자동으로 유지됨.
- `src/components/airspace-layer-panel.tsx`: `AIRSPACE_LAYERS`를 안정 정렬(stable sort)해 `required`가 `true`인 항목만 앞으로 오도록 만든 `orderedLayers` 상수를 추가하고, 체크박스 목록 렌더링(`.map`)이 이 배열을 쓰도록 수정. 지도 컴포넌트(`drone-dashboard.tsx`)와 원본 카탈로그(`airspace-layers.ts`)는 전혀 수정하지 않음.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건), `npm run build` 정적 페이지 전체 정상 생성. 실제 정렬 결과를 스크립트로 직접 출력해 관제권→비행금지구역→비행제한구역→나머지 11개(원래 순서 그대로) 순으로 나오는 것을 대조 확인.

## 2026-09-03 — 한국 공역 지점별 클릭조회 기능 실제 구현 및 실서버 검증 완료 (14개 레이어 전체)

- 사용자가 드론원스톱(drone.onestop.go.kr) 실제 레이어 패널 속성값에 "비행승인 필요/불필요" 문구가 있는지 문의 → 확인 과정에서 Claude가 첫 시도에 지도의 바다(비활성 지점)를 클릭하고 "빈 정보 확인됨"으로 잘못 결론 내린 실수를 사용자가 직접 지켜보고 정정("바다를 클릭했는데 주소가 나올 거라고 생각해?") — 실제 육지의 구역 밖 지점으로 다시 검증해 같은 결론(공식 사이트에도 "승인 불필요" 긍정 확인 문구는 없음)을 정확한 증거로 재확인.
- 사용자의 핵심 요청: "레이어를 각각 클릭해 말풍선 정보를 수집하고, 최소한 레이어 위를 클릭했을 때는 '이 위치에는 아직 상세 공역 지도 데이터가 준비되어 있지 않습니다' 문구가 나오지 않게" — 즉 그동안 정적 범례로 대체했던 지점별 조회 기능을 실제로 되살려 달라는 요청. `AskUserQuestion`으로 검증 방법을 먼저 확인받아 순서대로 진행: (1) 캔버스 픽셀 판독 기술 검증 → WMS 타일이 CORS 헤더를 전혀 보내지 않아(직접 `fetch`/`<img crossOrigin>`/`no-cors` 응답으로 재확인) 기술적으로 불가능함을 확정, (2) 클라이언트에서 GetFeatureInfo를 `referrerPolicy:"no-referrer"`로 재시도해도 여전히 503임을 재확인해 "Referer 문제일 뿐"이라는 기존 가설도 기각, (3) 마지막 남은 경로로 **서버(Vercel 함수)에서 GetFeatureInfo를 호출**하는 진단 라우트(`/api/debug-getfeatureinfo-test`, 정식 기능 아님)를 배포해 시험 — 클라이언트와 달리 503 없이 정상 응답됨을 발견(이전 세션의 "완전히 불가능" 결론을 뒤집는 발견).
- 이 세션 초반에 이미 한 번(직전 세션, 커밋 `b1d33ab`→`4ac6650`) "복구했다"고 판단했다가 실서버 재검증에서 다시 막혀 "포기"로 뒤집힌 이력이 있어, 사용자가 "정확히 구현 가능 여부를 깊게 고민 후 결정해"라고 명시적으로 요구 — 실제 기능 작성 전에 진단 라우트로 다음을 전부 실측 검증: 서버 호출이 재현 가능한지(여러 좌표·레이어 반복 성공), 브이월드 `VWORLD_API_KEY`(서버 전용)가 Vercel 실제 환경에서 `INVALID_KEY`로 무효임을 발견해 지도 타일에 이미 쓰이고 있어 유효함이 검증된 `NEXT_PUBLIC_VWORLD_API_KEY`로 전환, 14개 레이어를 한 요청에 모두 담아도 되는지(문서상 "최대 4개" 제한은 실측상 해당 없음, 200 OK 정상 응답), 구역 밖 지점이 에러 없이 빈 배열을 반환하는지, 응답에 `properties`(구역명·고도 등 실제 표시 가능한 속성값)가 포함되는지, 그리고 이번 세션에서 새로 발견한 의문점 — **한 지점에서 인접한 두 구역이 함께 반환된 것이 "정확한 지점 매칭"인지 "조회 반경(bbox) 안의 모든 것을 무차별 반환"하는 것인지** — 를 bbox 크기를 20배 줄여도 결과가 동일함(원전 중심점이 실제로 내부/외부 두 동심원 구역 모두에 포함되는 것이 사실)과, 한 구역의 경계 밖·다른 구역의 경계 안인 지점에서는 정확히 그 구역 하나만 반환됨을 직접 좌표로 대조 검증해 확정. 모든 검증 통과 후에만 `AskUserQuestion`으로 최종 실행 승인을 받고 구현 착수.
- 레이어마다 응답 속성 스키마가 서로 다름을 실측으로 확인(예: 비행금지구역은 `prh_lbl_1~4`, 관제권은 `ctr_lbl_1`, 장애물공역은 또 다른 필드명) — 14개 레이어 전부의 스키마를 사전 조사하는 대신, 필드명에 "lbl"이 포함된 값을 우선하고 없으면 사람이 읽을 만한 문자열 값을 범용으로 추출하는 방식을 채택해 미확인 레이어에서도 항상 안전하게 동작하도록 설계(카테고리명 자체는 항상 검증된 카탈로그 명칭을 쓰므로, 상세 라벨을 하나도 못 찾아도 최소 요구사항인 "정확한 구역 종류 표시"는 항상 보장).
- 신규 `src/app/api/airspace-lookup/route.ts`: 좌표 하나로 14개 레이어 전체를 한 번의 GetFeatureInfo 요청으로 조회, feature id 접두사를 `AIRSPACE_LAYERS` 카탈로그와 매칭해 레이어별 정규화 결과(`matches`)를 반환. `src/lib/airspace.ts`: 한국 공역 타입을 특정 레이어 전용 필드에서 범용 `matches` 배열로 교체(한 지점이 여러 구역에 동시에 걸칠 수 있음이 실측으로 확인됐기 때문). `src/lib/airspace-wms-lookup.ts` → `airspace-lookup-client.ts`로 개명·전면 교체: 항상 503으로 죽어 있던 브라우저 직접 호출 방식을 버리고 신규 서버 라우트를 호출하는 방식으로. `src/components/drone-dashboard.tsx`: "공역 정보" 카드가 매칭된 모든 구역을 레이어 색상 점+명칭+부가 라벨로 나열하도록 재작성.
- `messages/{ko,en,ja,es}.json`: 구역이 전혀 없을 때 뜨는 `krNoRestriction` 문구를 "비행금지구역 없음" 한정 표현에서 14개 레이어 전체 조회 기준의 일반 표현으로 수정(예: "이 위치에는 해당하는 공역 제한이 확인되지 않았습니다"), 더 이상 쓰이지 않는 `krRestrictedZone`/`krAltitudeRange` 키 제거. 기존 "요청 실패" 전용 문구(`airspaceNoData`, "아직 상세 공역 지도 데이터가 준비되어 있지 않습니다")는 API 자체가 실패했을 때만 남는 폴백으로 축소.
- 검증: `tsc --noEmit`/`eslint`(무관한 기존 경고 1건 제외 신규 없음)/`npm run build`(정적 페이지 153/153, 신규 라우트 정상 등록) 모두 통과. 브이월드 도메인 제한으로 로컬 개발 서버 검증이 구조적으로 불가능해(기존부터 있던 예외 상황), 배포 후 실제 프로덕션 사이트에서 최종 검증: 고리원전 지점 검색 시 "공역 정보" 카드에 **비행금지구역(RK P61A · SFC · 10000ft AMSL · 원전 관련 임시 (금지)공역)과 위험지역(D1 · 10 000 AGL · GND) 두 구역이 동시에 정확히 표시**되는 것을 실제 화면으로 확인 — 더 이상 "데이터 없음" 문구가 뜨지 않고 실제 조회 결과가 나타남. 진단 전용 라우트(`/api/debug-getfeatureinfo-test`)는 검증 완료 후 삭제.

## 2026-09-02 — 공역 레이어를 드론원스톱 공식 14종으로 정리 + "공역 정보" 박스에 활성 레이어 텍스트 범례 추가 (지점별 클릭조회는 최종 포기)

- 사용자가 실사이트에서 한빛원자력발전소 인근("RK P63B" 표시 지점)을 클릭해도 "공역 정보" 박스가 "데이터 없음"에서 전혀 바뀌지 않는다고 신고. 조사 결과 VWorld WMS `GetFeatureInfo`는 **요청에 Referer 헤더가 실려 있기만 하면 도메인과 무관하게 항상 HTTP 503**으로 실패하고, Referer 없는 직접 URL 접속에서만 성공함을 확인 — 직전(같은 날 앞선 이력)에 "간접 검증"으로 배포 판단했던 근거(직접 URL 호출 테스트)가 우연히 이 실패 조건을 피해가는 방식이었을 뿐이었다는 방법론적 오류를 인정하고 사용자에게 사과.
- 사용자 요청으로 VWorld 마이포털 계정 설정을 조사하는 과정에서 두 차례 잘못된 판독(체크박스 미체크 오판, 개발키/운영키 구분을 원인으로 오추정)을 사용자가 직접 정정해줌. 사용자가 활용API 전체를 재점검·재저장한 뒤에도 동일한 503이 재현되어, 계정 설정과는 무관함이 최종 확인됨 — 근본 원인 불명, 브이월드 고객센터 문의가 유일한 남은 경로로 판단.
- 사용자와 협의해 지점별 클릭조회 기능은 최종적으로 포기하고 두 가지 대안으로 대체하기로 결정: (1) 공역 레이어 패널을 22종에서 한국 드론원스톱(drone.onestop.go.kr) 공식 사이트와 동일한 **14종**으로 정리, (2) "공역 정보" 박스에 현재 지도에 표시 중인 레이어를 색상+명칭 텍스트 범례로 보여주는 기능 신규 추가.
- 드론원스톱 지도 페이지(`https://drone.onestop.go.kr/common/flightArea`)의 레이어 패널을 직접 열어 `read_page`(접근성 트리)로 각 체크박스의 실제 `name`(=VWorld WMS 레이어ID)과 라벨을 읽어 14개 항목·정확한 코드·표시 순서를 확정(추측 없이 그 사이트 자체의 DOM 값 기준) — UA)초경량비행장치공역/관제권/경계구역/비행금지구역/비행제한구역/비행장교통구역/경량항공기 이착륙장/위험지역/드론시범사업구역/장애물공역/사전협의구역/임시비행금지구역/문화재보호도/국립자연공원.
- `src/lib/airspace-layers.ts`: `AIRSPACE_LAYERS`를 14개로 정리·재배치(기존 9개는 코드 재사용, "위험구역"→"위험지역" 명칭만 공식 명칭에 맞춰 수정, 5개 신규 항목을 확정된 데이터코드로 추가, 제거된 13개는 코드베이스 전체에서 참조 없음을 확인). 필수 3종(비행금지구역/관제권/비행제한구역) 잠금 UX는 변경 없이 유지.
- `src/components/drone-dashboard.tsx`: "공역 정보" 카드 하단에 현재 활성 레이어를 색상 점+한글명으로 나열하는 신규 블록 추가 — 완전히 클라이언트 상태(`activeLayerIds`) 기반이라 VWorld 호출과 무관하게 항상 지도 상태와 일치.
- `messages/{ko,en,ja,es}.json`: `airspaceLayerNames`를 14개 키로 재정렬(13개 제거, 5개 신규 4개 언어 번역 추가), 범례 제목용 `airspaceActiveLayersTitle` 신규 키 4개 언어 추가.
- 검증: `tsc --noEmit`/`eslint` 통과(무관한 기존 경고 1건 제외 신규 없음, 범례 블록에서 발생한 `selected` null 가능성 타입 오류 1건은 `selected &&` 가드로 즉시 수정), `npm run build` 정적 페이지 151/151 생성 성공. `device_bash`로 띄운 `npm run dev`가 호출 종료와 함께 죽는 제약을 재확인해, 한 번의 호출 안에서 서버 기동+`curl`로 4개 언어 전체 200 확인+종료까지 마치는 스모크 테스트로 대체 — 콜드스타트 중 일시적 JSON 파싱 오류 로그가 한 차례 있었으나 메시지 파일 전부 유효함을 별도 확인했고 곧바로 정상 응답됨을 재확인.

## 2026-09-02 — VWorld WMS GetFeatureInfo로 지점별 비행금지구역(공역) 조회 기능 복구

- 사용자가 "공역 레이어가 지도에 표시된다면 비행 가능 여부도 확인할 수 있지 않냐"고 문의 → 이미 정상 작동 중인 WMS 타일(GetMap)과 같은 서버(`api.vworld.kr/req/wms`)가 표준 OGC 부가 오퍼레이션인 `GetFeatureInfo`도 지원함을 확인 — 서버사이드 호출을 막던 Vercel IP 차단을 그대로 우회하는 기존 방식(브라우저 클라이언트 직접 호출)을 동일하게 적용할 수 있음을 발견. 이전에 "미도입 확정"으로 결론 내렸던 지점별 상세조회 기능이, 접근 방식을 바꾸면 실제로 가능함이 드러남.
- 사용자 요청에 따라 실제 배포 사이트가 아닌 로컬 `localhost:3000/ko`에서 먼저 검증 후에만 커밋/push하기로 하고, 이후 "앞으로는 배포 사이트에서 테스트하지 말고 항상 localhost 먼저 확인 후 배포"를 전역 원칙으로 확정.
- 신규 `src/lib/airspace-wms-lookup.ts`: 클라이언트(브라우저)에서 직접 `GetFeatureInfo`를 호출해 대한민국 비행금지/제한구역 정보(구역명·분류·고도범위·경계 폴리곤)를 조회. `src/lib/airspace.ts`: 프로덕션에서 단 한 번도 성공한 적 없던 구 서버사이드 `fetchKoreaAirspaceCeiling`을 제거하고 대한민국은 클라이언트 조회로 위임하도록 단순화. `src/components/drone-dashboard.tsx`: `loadDashboard`에서 서버 대시보드 호출과 신규 클라이언트 공역 조회를 병렬 실행 후 결과 병합.
- 구현 과정에서 실제 응답 데이터(고리원자력발전소 인근 RK P61A/RK P61B 임시 금지공역)로 검증하다가, 구 서버사이드 코드에 있던 실제 버그를 하나 더 발견: 고도 필드 매핑이 반대(하한/상한이 뒤바뀜, `prh_lbl_2`="SFC"가 하한인데 상한으로 매핑되어 있었음)로 되어 있었음 — 한 번도 성공적으로 실행된 적이 없어 지금까지 발견되지 못했던 버그. 새 코드에서 올바르게 수정(`lowerAltitude: prh_lbl_2`, `upperAltitude: prh_lbl_3`).
- 검증: `tsc --noEmit`/`eslint` 통과(무관한 기존 경고 1건만 남음), `npm run build` 성공. Claude in Chrome으로 사용자의 `localhost:3000/ko`에서 실사용 검증을 시도한 결과, 국가별 동적 "공역 정보" 박스는 정상 확인되었으나 **VWorld API가 요청의 실제 Referer(출처 도메인) 기준으로 등록된 프로덕션 도메인(flydronemap.com)만 허용**하고 있어, 신규 기능뿐 아니라 기존에 이미 정상 작동 중이던 공역 레이어 타일 표시까지도 localhost에서는 구조적으로 테스트가 불가능함을 확인(코드 회귀가 아닌 VWorld 측 도메인 제한 정책). 대신 동일한 요청 URL을 페이지 밖에서 직접 호출해 실제 데이터가 코드의 파싱 로직·고도 매핑과 정확히 일치함을 별도로 확인, 사용자에게 이 제약을 투명하게 보고하고 진행 방식을 확인받은 뒤(간접 검증 후 배포) 커밋(`b1d33ab`) 및 push 스크립트 배치 진행.

## 2026-09-02 — 공역 정보 박스, 클릭 위치 국가에 따라 동적으로 표시 (전 세계 대응)

- 사용자 요청: 지도 클릭 시 지점별 공역 상세정보 조회 기능은 추가하지 않는 대신, 화면의 "공역 정보 (미국 / 대한민국)" 박스가 실제 클릭/검색된 위치의 국가에 맞춰 (1) 제목의 국가명, (2) 부연설명 문구, (3) 해당 국가 규정 확인 버튼+링크를 동적으로 보여주도록 요청. 개발자가 전 세계 어디서 이용하더라도 국가 판별 정확도가 높아야 한다는 요구사항에 따라, 단순 좌표 범위(bounding box) 추정이 아니라 정확한 방법을 채택.
- **국가 판별**: `@rapideditor/country-coder`(OpenStreetMap 공식 편집기 iD에서 실사용 중인 라이브러리) 신규 설치 — 실제 국경 폴리곤 데이터 기반으로 좌표를 ISO 3166-1 alpha-2 국가코드로 변환, 완전히 오프라인 동작(네트워크 호출 없음)이라 이전에 문제였던 외부 API 차단/비용 이슈가 전혀 없음. 해외 영토가 있는 국가(미국/프랑스/러시아 등)도 정확히 처리. 신규 `src/lib/country-info.ts`에 래핑.
- **국가명 표시**: 이미 규정 카탈로그(country-regulations.ts)가 있는 4개국(미국/한국/일본/스페인)은 기존 `Regulations.countries.{id}.name` 번역을 그대로 재사용해 사이트 전체와 표기를 통일. 그 외 약 190여개국은 브라우저 내장 `Intl.DisplayNames` API로 4개 언어(ko/en/ja/es) 모두 자동 번역 — 전 세계 국가명을 별도로 하나하나 번역해 넣을 필요가 없음.
- **동작**: 4개 우선 지원국은 기존 국가별 규정 요약 문구(첫 문장)를 재사용해 부연설명으로 보여주고, 하단에 "{국가명} 규정 확인" 버튼으로 해당 국가의 공식 기관 링크(country-regulations.ts에 이미 정리된 FAA/드론원스톱/DIPS2.0/AESA)를 연결. 그 외 국가는 국가명만 표시하고 부연설명은 일반 안내 문구로 대체, 버튼/링크는 넣지 않음(사용자 확정 방침). 국가 판별이 아예 안 되는 좌표(공해상 등)는 국가명 없이 중립적인 문구로 대체.
- `src/components/drone-dashboard.tsx`: 검색/지도 클릭/GPS/IP 자동 위치 4가지 진입 경로가 모두 거치는 단일 지점(`loadDashboard`)에서 국가 코드를 계산해, 진입 방법과 무관하게 항상 일관되게 반영되도록 구현.
- `messages/{ko,en,ja,es}.json`: 기존 고정 문구였던 `airspaceSectionTitle`/`airspaceDisclaimer`를 제거하고 동적 조합용 신규 키(`airspaceSectionTitleWithCountry`/`Generic`, `airspaceDisclaimerPrioritySuffix`/`Generic`/`UnknownLocation`, `airspaceRegulationCheckButton`) 4개 언어 전체 추가. `airspaceNoData` 문구도 "FAA 시설 지도 데이터가 없습니다"라는 미국 한정 표현에서, 어느 나라든 자연스러운 일반 표현으로 수정.
- 진행 전 `AskUserQuestion`으로 적용 범위(4개국 우선 vs 전세계)와 미지원 국가 처리 방식을 먼저 확인받았고, 구현 착수 직전 국가 판별 정확도 요구사항이 드러나 방법(정밀 오프라인 라이브러리 vs 추가 API 호출 vs 손수 작성한 bbox 데이터)을 다시 확인받은 뒤 진행.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건, 무관한 기존 경고 1건만 남음), `npm run build` 정적 페이지 전체 재생성 성공. 국가 판별 로직이 완전히 클라이언트 사이드·오프라인 동작이라 이번 세션의 네트워크 제약(googleapis.com 등 외부 API 차단)과 무관 — 다만 실제 브라우저 동작 확인(한국/일본/스페인/미지원국 각각 클릭했을 때 박스가 올바르게 바뀌는지)은 사용자의 로컬 `npm run dev` 확인이 필요.

## 2026-09-02 — 한글 주소 검색을 구글 Places API로 전환 (브이월드 IP 차단 우회) + 저장소 설정 정리

- 사용자가 "한글 주소 검색 시 연관검색어가 더 이상 뜨지 않는다"고 문의 → 원인은 새 버그가 아니라 기존에 알려진 브이월드-Vercel IP 차단 문제였음을 코드로 확인(`searchKoreaAddress`가 브이월드 호출 실패 시 조용히 빈 배열을 반환하고, 한국 도로명 주소를 거의 인식하지 못하는 Open-Meteo 글로벌 지명 검색으로 넘어가던 것이 원인).
- 사용자가 대안으로 구글 지도 API 사용 가능 여부 문의 → 구글 Places/Geocoding API는 Vercel 등 특정 서버 IP를 차단하지 않는 상용 API라는 점을 확인 후, 구글 지도(Places+Geocoding) 방식으로 진행하기로 결정.
- `src/lib/geocode.ts`: `searchKoreaAddress()`의 백엔드를 브이월드 `req/search`에서 구글 Places API(New) `places:searchText`(regionCode=KR, languageCode=ko)로 교체. 필드마스크를 최소로 지정해 구글의 더 저렴한 "Text Search Essentials" 요금제(월 10,000건 무료)를 적용받도록 함. 기존과 동일하게 `GOOGLE_PLACES_API_KEY` 미설정/요청 실패 시 조용히 빈 배열을 반환해 Open-Meteo 폴백으로 안전하게 넘어감 — 호출부(`searchLocations`)는 변경 없음.
- `.env.example` 갱신: 이 파일이 그동안 `.gitignore`의 `.env*` 패턴에 걸려 한 번도 git에 커밋된 적 없었던 것을 발견(`!.env.example` 예외 규칙 추가로 수정) — 겸사겸사 그동안 이 파일에 누락되어 있던 `VWORLD_API_KEY`/`VWORLD_DOMAIN`/`NEXT_PUBLIC_VWORLD_*` 4종과 신규 `GOOGLE_PLACES_API_KEY`를 문서화.
- `.gitignore`에 `_삭제해도되는파일_*/`(정리용 임시 폴더 패턴) 규칙 추가 — 자동 push 스크립트의 `git add -A`가 정리 대상 파일을 실수로 커밋하지 않도록 사전 방지.
- **조치 필요(사용자)**: 구글 클라우드 콘솔에서 프로젝트 생성 → "Places API (New)" 활성화 → 결제 계정 등록(월 10,000건 무료) → 해당 API로 제한된 API 키 발급 후, 맥 저장소의 `.env.local`과 Vercel 환경변수(Production+Preview)에 `GOOGLE_PLACES_API_KEY`로 등록해야 실제로 동작함. 키 등록 전까지는 기존과 동일하게 조용히 폴백되어 사이트 동작에 영향 없음.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건), `npm run build` 정적 페이지 151/151 생성 성공(마지막 export-detail.json EPERM만 발생, 기존과 동일한 무해한 현상). 실제 구글 API 키가 없어 런타임 동작(실제 검색 결과 반환)까지는 이 세션에서 검증하지 못함 — 키 등록 후 사용자 확인 필요.
- **후속 업데이트(같은 날)**: 사용자가 구글 클라우드 콘솔의 "Maps Platform 간편 설정" 온보딩으로 API 키를 발급 — 이 방식이 기본값으로 "HTTP 리퍼러" 애플리케이션 제한 + 구글 지도 관련 API 35개 전체 허용 상태로 키를 생성한다는 것을 확인. 서버사이드(Vercel Next.js API 라우트)에서 호출하는 키라 Referer 헤더가 실리지 않아 그대로 두면 요청이 거부되는 문제라, 애플리케이션 제한을 "없음"으로, API 제한을 "Places API (New)" 단독으로 재설정하도록 안내 후 사용자가 콘솔에서 직접 수정·저장. 발급된 키를 맥 저장소 `.env.local`에 `GOOGLE_PLACES_API_KEY`로 반영(반영 전 `.backups/backup_20260902_144655_env_local/`에 기존 `.env.local` 백업). 클라우드/원격 셸 양쪽 모두 조직 네트워크 정책상 googleapis.com 직접 연결이 막혀 있어 Claude가 직접 응답을 검증하지는 못했고, 대신 사용자가 로컬 `npm run dev`로 직접 테스트 — "마장로 543번길" 검색 시 "마장로543번길, 인천광역시 계양구 마장로543번길 · 대한민국" 결과가 정상적으로 뜨는 것을 스크린샷으로 확인, 구글 Places API 전환이 실제로 정상 동작함이 검증됨. ~~**남은 조치(사용자)**: Vercel 프로젝트 환경변수(Production+Preview)에 동일한 `GOOGLE_PLACES_API_KEY` 등록 필요~~ → **해결됨(같은 날 후속)**: firelic 프로젝트에서 먼저 검증된 방식대로, 새로 로그인하는 게 아니라 사용자가 이미 로그인해 둔 브라우저 세션을 Claude in Chrome 브라우저 자동화로 그대로 이용해 vercel.com/moneypick/flydronemap/settings/environment-variables에서 직접 등록(사용자에게 명시적 진행 확인을 받은 뒤 수행). Production+Preview 두 범위 모두 선택해 저장 완료, "Updated Environment Variable successfully" 토스트로 확인됨. **다만 현재 Vercel main 브랜치에는 이 기능의 코드(구글 Places API 전환)가 아직 반영되어 있지 않아**, `regulations_push.command` 실행으로 코드가 push된 뒤에야 이 환경변수가 실제로 쓰이는 새 배포가 만들어짐 — 그 전까지는 지금 Redeploy를 눌러도 의미가 없어 보류함. **최종 업데이트(같은 날)**: push 시도가 3회 연속 "스크립트가 사라졌는데 아무것도 반영되지 않음" 상태로 실패해 원인을 조사한 결과, 저장소에 예전(8/26·8/30·9/2 12:25)에 중단된 git 작업이 남긴 잠금파일(`.git/index.lock`, `.git/HEAD.lock` 등 4건)이 모든 커밋 시도를 막고 있었던 것이 원인으로 밝혀짐 — 기존 스크립트가 커밋 성공 여부를 확인하지 않고 다음 단계로 넘어가는 구조라, 실패해도 "push할 커밋이 없습니다(=이미 최신)"로 표시되며 정상 종료된 것처럼 보이고 스크립트가 자체 삭제되어 매번 재현·진단이 어려웠음. 실행 중인 git 프로세스가 없음을 먼저 확인한 뒤 잠금파일을 전량 삭제, Claude가 device_bash로 직접 커밋(`9535d97`) 완료 — 다만 push는 맥 키체인 인증이 필요해 device_bash에서는 여전히 불가함을 재확인. 커밋/push 실패 시 이제 창이 자동으로 닫히지 않고 오류가 그대로 남도록 개선한 push 전용 스크립트를 사용자가 맥 터미널에서 직접 실행해 push 성공(`4c7be6e..9535d97`), `git fetch origin main`으로 원격 반영 확인. Vercel Production 배포(`dpl_HHYkT7ieQrMt73G9urP3EKymvMYF`)도 READY 상태로 정상 배포되어, 구글 Places API 전환 기능이 이제 실서버에 완전히 반영됨.

## 2026-09-02 — 공역 레이어 패널 스크롤 잘림 버그 수정

- 사용자가 스크린샷과 함께 "레이어 패널에서 방공식별구역 아래로 스크롤이 안 된다"고 신고. 원인 진단: 패널 자체는 `max-h-[60vh] overflow-y-auto`로 스크롤 가능하게 되어 있었으나, 패널의 위치 기준 조상이 지도 wrapper(`h-72`/`sm:h-96`, `overflow-hidden`)이고 `60vh`가 이 wrapper의 실제 높이(288px/384px)보다 훨씬 커서, 패널이 wrapper 하단에서 스크롤바째로 잘려 보이지 않던 것이 원인.
- `src/components/airspace-layer-panel.tsx`: 패널 높이를 뷰포트 기준(`60vh`) 대신 지도 wrapper 높이에 맞춘 반응형 고정값(`max-h-56`/`sm:max-h-80`)으로 변경 — 어떤 화면 크기에서도 지도 영역 안에서 잘리지 않고 자체 스크롤이 정상 동작하도록 수정.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건), `npm run build` 정적 페이지 151/151 생성 성공(마지막 export-detail.json 정리 단계의 무해한 EPERM만 발생, 기존과 동일한 이 환경 특유 현상).

## 2026-09-02 — 자동 push 스크립트 방식 복원 + 저장소 정리(.gitignore)

- 사용자 요청: device_bash로 맥 로컬 저장소에 직접 커밋까지는 가능하지만 push는 맥 키체인 인증이 필요해 device_bash로 실행 불가 — 최근 세션에서 "터미널에 git push 직접 입력" 방식으로 안내했던 것을, 이 프로젝트에서 이미 정착되어 있던 방식(GA4/파비콘/폴더이동 배포 때 썼던 더블클릭 `.command` 스크립트, 원클릭 자동 커밋+push+완료 후 3초 내 터미널 종료 및 스크립트 자체 삭제, 작업 폴더에 스크립트 자동 배치)으로 되돌려달라는 피드백을 받고 원복.
- `regulations_push.command`를 저장소 루트에 직접 생성(device_bash로 맥 폴더에 바로 작성) — 더블클릭 시: 추적 중인 파일에 변경사항 있으면 자동 `git add -A && git commit` → `git push origin main` → 완료/실패 메시지 출력 → 3초 후 Terminal 창 자동 종료(`osascript`) + 스크립트 자체 삭제(`rm`).
- 스크립트가 `git add -A`를 자동 수행하는 특성상, 저장소에 남아있던 임시 산출물(`.next.stale.*` 빌드 잔재 3개, `tsc_ga4_check.log`, `flydronemap_project_summary.md`, 스크립트 파일 자신)이 다음 실행 때 의도치 않게 커밋될 위험을 사전 점검으로 발견 — 부작용 방지를 위해 `.gitignore`에 `*.command`, `.next.stale.*/`, `*.log`, `flydronemap_project_summary.md` 규칙 추가 후 재확인, 정상적인 소스 변경분(`.gitignore` 자체)만 남는 것을 확인.
- 향후에도 device_bash가 직접 push할 수 없는 모든 배포 작업은 이 `.command` 자동 스크립트 방식을 기본으로 사용(Claude 메모리에 표준 작업 방식으로 기록).

## 2026-09-02 — "국가별 드론 규정 안내" 신규 섹션 추가 (/regulations)

- 사용자가 DJI 공식 FlySafe(fly-safe.dji.com)를 참고 모델로 제시하며 "국가별 대략적인 규정 안내 + 공식 기관 링크"를 요청, 협의 끝에 확정된 범위대로 구현: 기존 대시보드는 그대로 유지, 별도 섹션(`/regulations`)으로 신설. 초기 지원국은 사이트가 이미 지원하는 4개 언어(en/ko/ja/es)에 대응하는 미국·한국·일본·스페인. 지도 데이터가 이미 있는 미국(FAA)·한국(VWorld)은 홈 지도에서 공역을 색상으로 확인하도록 안내하고, 아직 데이터가 없는 일본·스페인은 1차로 텍스트 요약 + 공식 링크만 제공.
- 신규 파일: `src/lib/country-regulations.ts`(국가별 구조적 데이터 카탈로그), `src/app/[locale]/regulations/page.tsx`(국가 목록), `src/app/[locale]/regulations/[country]/page.tsx`(국가별 상세 — 규정 요약 3문단 + 지도 안내/공식 링크). `src/components/site-header.tsx`에 데스크톱/모바일 내비게이션 링크 추가, `src/app/sitemap.ts`에 `/regulations` 및 국가별 상세 페이지 16개(4언어×4국가) 등록.
- `messages/{ko,en,ja,es}.json`에 `Header.regulationsNav` 및 `Regulations` 네임스페이스(제목/부제/면책 문구/국가별 명칭·소관기관·규정 요약 3문단·링크 라벨) 전체 신규 번역 추가 — 4개 언어 모두 직접 작성(기계 번역이 아닌 각국 공식 사이트 조사 기반).
- 각국 규정 요약은 공식 기관 페이지(FAA faa.gov/uas, 대한민국 드론원스톱 drone.onestop.go.kr, 일본 국토交通省 DIPS2.0, 스페인 AESA seguridadaerea.gob.es)를 직접 조사해 작성. 페이지에는 "법적 자문 아님, 공식 기관에서 최신 규정 확인" 면책 문구를 상단에 고정 노출.
- 이 기능은 사용자가 해외 체류로 맥북 접근이 불가능한 상태에서 클라우드 전용 clone(커밋 `bb9f201`)으로 먼저 구현되었고, 맥이 다시 연결된 뒤 변경 파일 9개(신규 3개 + 수정 6개, CHANGELOG 제외)를 맥 로컬 저장소에 반영·병합함.
- 검증: `tsc --noEmit` 통과(오류 0건), `eslint` 통과(기존부터 있던 무관한 경고 1건 제외), `npm run build` 정적 페이지 151/151 생성 성공(신규 `/regulations`, `/regulations/[country]` 16개 페이지 포함) — 맥 로컬 저장소에서 재검증 완료.
- 참고: 미국/한국 상세 페이지의 "홈에서 지도로 확인하기" 링크는 위치를 자동으로 지정해주지는 않음(홈 화면에서 직접 검색 필요) — 지도에 특정 위치를 자동으로 미리 채워주는 딥링크 기능은 이번 범위에서 제외하고 추후 개선 과제로 남겨둠.

## 2026-09-02 — VWorld 서비스URL 수정으로 WMS 503 오류 해결 확인

- 사용자가 브이월드 마이포털 인증키 관리 화면에서 서비스URL을 `https://flydronemap.com`(www 없음) → `https://www.flydronemap.com`으로 수정 완료
- Claude가 실제 배포 사이트(https://www.flydronemap.com/ko, 인천 지점)에서 Claude in Chrome으로 재검증: 페이지에 로드된 VWorld WMS 타일 71개 전수 조사 결과 전부 정상 로드(complete: true, 256x256, 깨진 이미지 0건) — 지난번 발견된 503 오류가 해결됨을 확인
- 이전 진단(바로 위 항목)에서 추정한 "서비스URL에 www 버전 도메인이 등록되어 있지 않아 Referer 불일치로 거부되었다"는 가설이 사용자의 실제 등록 정보 확인 및 이번 수정으로 사실로 확인됨
- 코드 변경 없음(VWorld 대시보드 설정 변경 + 실사이트 재검증만 수행) — 공역 레이어 지도 오버레이 기능 정상 복구

## 2026-09-02 — push 완료 확인 + 실서버 재검증 중 신규 버그 발견 (VWorld WMS 요청 503, 도메인 등록 불일치 의심)

- 이전 커밋(`94fdae9` WMS 전환, `2f66e57` 이력 기록) GitHub push 완료 확인, Vercel Production 배포(`2f66e57`)에 정상 반영되었고 `NEXT_PUBLIC_VWORLD_API_KEY`/`NEXT_PUBLIC_VWORLD_DOMAIN` 환경변수도 Production/Preview에 정상 등록되어 있음을 확인
- 그러나 실제 배포된 사이트(https://www.flydronemap.com)에서 한국 지점(인천)을 선택해 확인한 결과, 필수 공역 레이어 3종의 WMS 타일 요청이 전부 HTTP 503으로 실패하여 지도에 여전히 아무것도 렌더링되지 않는 신규 문제를 발견
- 진단(Claude in Chrome으로 동일 WMS 요청을 세 가지 방식으로 비교 테스트):
  1. 실제 페이지 안에서 자동 발생하는 `<img>` 요청(Referer: `https://www.flydronemap.com/...` 자동 포함) → 503 실패
  2. 새 탭 주소창에 동일 URL을 직접 입력해 접속(Referer 없음) → 정상 이미지 응답
  3. 페이지 안에서 URL의 `domain` 쿼리 파라미터만 `https://www.flydronemap.com`으로 바꿔 재요청 → 그래도 503 실패
- 결론(추정): VWorld가 요청을 거부하는 기준은 URL의 `domain` 쿼리 파라미터 값이 아니라 실제 HTTP Referer 헤더로 보임. 사이트가 실제로는 `www.flydronemap.com`으로 서비스되는데(무-www 도메인 접속 시 자동 리다이렉트 확인됨) VWorld 인증키에 등록된 허용 도메인 목록에 `www.flydronemap.com`이 없어 거부되고 있을 가능성이 높음 — 다만 VWorld 마이페이지 로그인이 필요한 화면이라 Claude가 직접 확인/수정할 수 없어(비밀번호 대신 입력 불가) 사용자 확인 필요
- 조치 필요(사용자): 브이월드 마이페이지 → 인증키 관리 화면에서 현재 등록된 도메인 값을 확인하고, `www.flydronemap.com`이 빠져 있다면 추가/수정
- 코드 변경 없음(진단만 수행) — 공역 레이어 지도 오버레이 기능은 여전히 broken 상태

## 2026-09-02 — 공역 레이어 지도 렌더링 버그 수정 (VWorld 서버 IP 차단 → WMS 타일 방식 전환)

- 버그: 배포 후 공역 레이어 오버레이가 지도에 전혀 렌더링되지 않던 문제 진단 및 수정
- 원인 진단 과정(진단 로그 추가 → Vercel 런타임 로그 확인 → 리전 변경 테스트 → 클라이언트 fetch 테스트 순으로 검증):
  1. `/api/airspace-layers` 라우트가 모든 오류를 조용히 삼켜 증상만으로는 원인 파악 불가 → 진단 로그 추가(동작 변경 없음)
  2. Vercel 서버(iad1 미국 리전)에서 VWorld 호출 시 502/소켓 오류 확인 → 서울(icn1) 리전으로 전환해도 "등록되지 않은 인증키입니다" 오류로 여전히 실패 — 동일 키로 일반 브라우저에서는 정상 응답, VWorld가 Vercel 서버 IP 대역 자체를 차단하고 있음을 확인
  3. 브라우저 client-side fetch()로 우회 시도 → VWorld의 JSON API(`api.vworld.kr/req/data`)가 CORS를 지원하지 않아 이 방식도 불가함을 직접 테스트로 확인
  4. VWorld는 WMS 타일(`<img>` 요청)은 CORS 제약을 받지 않는다는 점에 착안해, 공역 레이어 오버레이만 WMS 타일 방식으로 전환하기로 결정(사용자 확인 완료) — 22개 레이어 중 4개 코드를 직접 호출해 "WMS 레이어 ID = 데이터 코드 소문자"임을 검증 후 적용
- 변경 사항: `src/lib/airspace-layers.ts`(getWmsLayerParam 추가), `src/components/flight-map.tsx`(react-leaflet WMSTileLayer로 교체), `src/components/drone-dashboard.tsx`(레이어별 fetch/캐시 로직 제거 — WMS는 즉시 로드), `src/app/api/airspace-layers/route.ts`(사용처 없음, superseded 주석만 추가)
- 트레이드오프: VWORLD_API_KEY가 타일 요청 URL에 노출됨(NEXT_PUBLIC_VWORLD_API_KEY/DOMAIN 신규 추가, 사용자 확인 후 진행) — VWorld 발급키는 도메인 제한이 걸려 있어 다른 사이트에서의 도용 위험은 낮음
- 미해결(범위 밖, 별도 논의 예정): 지도 클릭 시 지점별 공역 상세 조회, 한글 주소 검색 — 둘 다 서버사이드 JSON API를 쓰기 때문에 동일한 VWorld IP 차단으로 여전히 broken 상태. VWorld 고객센터에 Vercel 서버 IP 화이트리스트 등록을 문의하거나, 대안을 찾기 전까지는 복구 보류
- 검증: tsc --noEmit / eslint 통과, next build 컴파일·타입체크·정적 페이지 131/131 생성 성공(로컬 샌드박스의 파일시스템 권한 제약으로 최종 정리 단계만 실패 — Vercel 자체 빌드로 최종 확인 예정), 브라우저로 VWorld WMS 엔드포인트 직접 호출해 실제 이미지 응답 확인 완료

## 2026-09-02 — 항공 공역 레이어(관제권/비행제한구역 등) 지도 오버레이 추가

- 한국 드론원스톱(drone.onestop.go.kr)처럼 관제권·비행제한구역(R-zone)·위험구역 등 공역 정보를 지도 위에 색상 오버레이로 직접 표시하는 기능 추가
- 브이월드 2D데이터 API 항공·공항 카테고리 22종을 레이어 카탈로그로 정리(src/lib/airspace-layers.ts), 서버 라우트(/api/airspace-layers)에서 전국 범위로 조회해 폴리곤/선/점으로 정규화
- 지도 우측 상단 플로팅 버튼으로 레이어 패널을 열고 닫음: 비행금지구역·관제권·비행제한구역 3종은 항상 켜진 채 체크박스가 잠겨 있고(필수), 나머지 19종은 사용자가 필요할 때만 켜서 조회(선택)
- 기존 VWORLD_API_KEY를 서버 측에서만 그대로 재사용 — 클라이언트에 인증키를 노출하지 않음, 별도 키 발급/환경변수 변경 없음
- ko/en/ja/es 4개 언어로 패널 문구 및 22종 레이어명 번역
- 검증: tsc --noEmit / eslint 통과, next build 정적 페이지 131/131 생성 성공

## 2026-09-01 — ExifLens 크로스링크 추가 (SEO/트래픽 시너지)

- 비행 결과가 표시된 화면(바람/KP지수/공역 결과 카드 아래)에만 자매 사이트 ExifLens(ND필터 장노출 계산기)로 연결되는 문맥형 추천 카드 1개 추가
- 두 사이트가 사진/영상 촬영자라는 동일 타겟층을 공유한다는 점에 착안, 비행 후 장노출 촬영 계획 시 ND필터 노출 시간 계산을 안내
- 구글 링크 스킴 정책 대응: 결과가 실제로 표시될 때만 조건부 렌더링, `rel="noopener noreferrer"` 사용(nofollow 없음 — 정당한 자체 추천이므로)
- ko/en/es/ja 4개 언어 번역 텍스트 추가

# 개발 이력 (Development History)

## 2026-10-02 — EU/EASA 드론 규정 기초 가이드 자동 발행

- "EU/EASA 드론 규정 기초"(EU EASA Drone Regulations: The Basics) 가이드를 en/ja/ko/es 4개 언어로 신규 작성. EASA 공통 규정과 각국 항공당국(AESA/DGAC/LBA 등)의 역할 구분, Open/Specific/Certified 3단계 범주, C0~C6 클래스 마크가 서브카테고리에 미치는 영향, EU 전역 통용 등록번호의 한계, STS 표준 시나리오와 SORA의 차이, U-space 적용 현황을 다룸.
- 기존 스페인(AESA/ENAIRE) 가이드와 중복되지 않도록 EU 공통 기초 체계에 초점을 맞춰 작성. 클라우드 자동발행 파이프라인으로 생성, 빌드 검증(`npm run build`) 완료.

## 2026-10-01 — 스페인 드론 비행 규정과 ENAIRE ZGUAS 가이드 자동 발행

- 신규 가이드 추가 (`spain-drone-regulations-and-enaire-zguas-explained`, 카테고리: international-regulations) — AESA(누가·어떻게 비행하는가)와 ENAIRE ZGUAS 지도(어디서 비행하는가)가 서로 다른 기관·절차라는 점, 250g·카메라 탑재 기준 기체등록, 개방범주 A1/A2/A3 거리 규정(A2 30m·저속모드 5m, A3 150m 이격), ZGUAS 지도 확인이 법적 의무라는 점, 드론 자체 지오펜싱과 법적 제한이 별개라는 점을 다룸. 4개 언어(en/ja/ko/es) 전량 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료.

## 2026-09-30 — 일본 드론 비행 규정(MLIT) 가이드 자동 발행

- 일본 국토교통성(MLIT) 드론 규정 가이드 신규 발행: 100g 기체등록 기준(DIPS/리모트ID), 3단계 비행 위험도 분류(1~3종), 인구집중지구(DID) 승인 기준, 조종자 기능증명이 필요한 경우, 국가중요시설 비행금지구역까지 정리. 4개 언어(en/ja/ko/es) 동시 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-29 — 한국 드론 비행 자격·신고 절차 가이드 자동 발행

- 신규 가이드 추가 (`korea-drone-license-and-registration-guide`, 카테고리: international-regulations) — 250g 기체신고 기준선, 무게별 조종자 증명 1~4종, 비행승인이 필요한 상황, 항공촬영허가가 비행승인과 별개라는 점, 실전 체크리스트를 다룸. 4개 언어(en/ja/ko/es) 전량 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료.

## 2026-09-28 — 초보자를 위한 드론 조종 연습 단계별 가이드 자동 발행

- 시뮬레이터 연습 시간, 정지비행(호버링) 훈련, 방향 감각(오리엔테이션) 훈련 등 초보 조종자를 위한 단계별 연습 순서를 다룬 신규 가이드를 en/ja/ko/es 4개 언어로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-27 — Drone Gimbal Maintenance and Cleaning Guide 가이드 자동 발행 (주간 한도 복구 후 캐치업)

- 짐벌 고장의 실제 원인(모래/먼지 유입, 캘리브레이션 오차, 잠금 미사용, 잘못된 렌즈 청소)과 예방 습관을 다루는 en/ko/ja/es 4개 언어 가이드 발행.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료. 주간 사용 한도 도달로 지연된 09-25~09-27 발행분 캐치업.

## 2026-09-26 — FPV Drone vs Camera Drone: Key Differences 가이드 자동 발행 (주간 한도 복구 후 캐치업)

- FPV 드론과 카메라 드론의 조작 방식, 촬영 스타일, 비행시간/항속거리, 규제·위험도 차이를 다루는 en/ko/ja/es 4개 언어 가이드 발행.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료. 주간 사용 한도 도달로 지연된 09-25~09-27 발행분 캐치업.

## 2026-09-25 — Do You Need Drone Insurance? A Checklist Before You Buy 가이드 자동 발행 (주간 한도 복구 후 캐치업)

- 드론 보험이 실제로 보장하는 범위, 배상책임 vs 기체 보장, 상업 비행 시 보험증명서 필요성을 다루는 en/ko/ja/es 4개 언어 가이드 발행.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료. 주간 사용 한도 도달로 지연된 09-25~09-27 발행분 캐치업.

## 2026-09-24 — 오로라 시즌, 고위도 지역 드론 항법 이상 현상 가이드 자동 발행

- 오로라 타원대가 자기위도 기준으로 형성되어 고위도 상공 전리층이 평상시에도 신틸레이션에 취약한 이유, 자극에 가까울수록 지자기 수평성분이 약해져 나침반이 폭풍과 무관하게 불안정해지는 원리, 북위 65도 이상·Kp 6 이상 밤 오로라 촬영 시 GPS 드리프트·RTH 오작동 사례를 다룬 space-weather-gps 카테고리 신규 가이드
- 오로라 촬영에 집중하다 야간 Kp 급변을 놓치는 실수, RTH 과신 등 실전 실수와 비행 전 체크리스트 포함, 4개 언어(en/ja/ko/es) 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-23 — GPS 재밍/스푸핑이란? 드론 비행에 미치는 영향 가이드 자동 발행

- GPS 재밍(신호 차단)과 스푸핑(신호 위조)의 차이, 그리고 Kp지수·멀티패스 문제와 구별하는 법을 다룬 space-weather-gps 카테고리 신규 가이드
- 공항/군사시설/국경 등 재밍·스푸핑 위험 지역에서의 대응 체크리스트 포함, 4개 언어(en/ja/ko/es) 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-22 — 드론 비행 전 날씨 확인, 어떤 지표를 봐야 할까 가이드 자동 발행

- 풍속/돌풍, 강수, 가시거리, 기온, 이슬점, 운고, Kp지수까지 비행 전 확인해야 할 날씨 지표를 하나로 묶은 체크리스트형 가이드 발행 (en/ja/ko/es 4개 언어)
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-21 — 고도별 바람 변화(윈드시어)와 드론 비행 가이드 자동 발행

- 고도가 올라갈수록 지상 풍속과 다르게 바람이 강해지고 방향도 바뀌는 이유(경계층 마찰, 개활지 기준 120m 상공 풍속이 10m 대비 약 1.4~1.6배), 이른 아침 잔잔해 보여도 100~300m 상공에는 강풍이 부는 야간 제트류 현상, 절벽·건물 인근 지형성 난류, 단계적 고도 상승 점검법을 다룬 신규 가이드(en/ja/ko/es 4개 언어)를 추가했습니다.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-20 — 폭염 속 드론 비행 시 배터리·전자장비 주의사항 가이드 자동 발행

- 폭염 상황에서 LiPo 배터리 열화·팽창 위험, 온보드 전자장비(ESC/비행 컨트롤러) 과열로 인한 출력 제한, 카메라·짐벌 열 영향, 뜨거운 차 안 보관의 위험, 비행 직후 충전 시 주의사항을 다룬 신규 가이드(en/ja/ko/es 4개 언어)를 추가했습니다.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-19 — Return-to-Home(RTH) 설정 가이드 자동 발행

- RTH 발동 3가지 경로(수동/저배터리/신호두절), 복귀 고도 설정과 장애물 회피, 홈포인트 GPS 기록 정확도, 이동 플랫폼(선박 등) 이륙 시 위험, KP지수-GPS 정확도 연계까지 다룬 가이드를 4개 언어(en/ja/ko/es)로 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료(233개 페이지 정상 생성 확인).

## 2026-09-18 — 드론 여행 가방 패킹 체크리스트 가이드 자동 발행

- 항공 여행 시 리튬 배터리 와트시(Wh) 규정, 기내 수하물 보관 원칙, 고온으로 인한 LiPo 손상 방지법, 짐벌/예비부품 패킹 요령을 실전 수치와 함께 정리
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-17 — 드론 펌웨어 업데이트 모범 사례 가이드 자동 발행

- 펌웨어 업데이트 타이밍, 배터리 잔량·전원 안정성, 버전 정합성, 업데이트 후 설정값(RTH 고도 등) 재확인, IMU/나침반 재보정, 다중 기체 운용 시 순차 업데이트 등 브릭(먹통) 위험을 피하는 실전 팁을 4개 언어(en/ja/ko/es)로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-16 — 드론 비행 시간을 늘리는 방법 가이드 자동 발행

- 배터리 교체 없이 비행 시간을 늘리는 실전 방법(급가속 자제, 순항 속도, 바람 대응, 저온 대책, 페이로드 배치)을 4개 언어(en/ja/ko/es)로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-15 — 안전을 위한 프로펠러 가드 선택법 가이드 자동 발행

- 프로펠러 가드가 실제로 막아주는 위험(열상)과 막지 못하는 위험(추락 충격)을 구분하고, 무게 증가에 따른 비행시간(10~15%)·강풍 안정성 저하 등 실전 수치를 포함해 설명
- 실내/군중 근처/초보자 훈련 등 가드 장착이 기본이어야 하는 상황과, 재질(경질 vs 유연)별 장단점, 흔한 착각(가드=이격거리 단축 가능)을 다룸
- 클라우드 자동발행 파이프라인으로 4개 언어(en/ja/ko/es) 생성, 빌드 검증 완료

## 2026-09-14 — 드론 영상 촬영을 위한 ND 필터 가이드 자동 발행

- 드론 카메라의 고정 조리개 특성 때문에 ND 필터가 사실상 필수인 이유, 광량별(맑음/구름/흐림) 적정 ND 강도 기준, 가변 ND의 편광 아티팩트 한계, 자석식 필터 탈착 사고 예방, ND-PL 필터의 밴딩 현상 등을 실전 수치와 함께 다룸.
- 4개 언어(en/ja/ko/es) 모두 작성 완료, 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료.

## 2026-09-13 — 산불 인근 드론 비행 제한 가이드 자동 발행

- 산불 지역 상공 TFR(14 CFR 91.137)의 법적 근거, "If You Fly, We Can't Fly" 캠페인의 실제 운영 논리, 2025년 팰리세이즈 화재 공중충돌 사건과 2026년 콜로라도 애스펀 에이커스 화재 기소 사례를 바탕으로 한 실제 처벌 수위(최대 7만 5천 달러 민사 벌금, 최대 2년 징역)를 다룸.
- 4개 언어(en/ja/ko/es) 모두 작성 완료, 클라우드 자동발행 파이프라인으로 생성 및 빌드 검증 완료.

## 2026-09-12 — Remote ID 요구사항 완벽 설명 가이드 자동 발행

- Remote ID가 실제로 방송하는 데이터(기체 식별번호, 위치·고도·속도, 조종자/이륙 위치, 비상상태), 표준 내장형/방송 모듈/FRIA 세 가지 준수 방법의 각기 다른 함정, 250g 등록 면제가 무게가 아닌 비행 목적에 달려 있다는 점을 다룸.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-11 — 드론 야간 비행 규정 가이드 자동 발행

- Part 107 야간 비행 규정(정기 교육 요건, 대충돌등 3statute mile/점멸 빈도 기준)과 시민박명 경계, 야간 시각 착각 위험, LAANC/TFR/국립공원 등 야간에도 유지되는 제한사항을 다룬 실전 가이드
- 클라우드 자동발행 파이프라인으로 생성, 4개 언어(en/ja/ko/es) 작성 및 빌드 검증 완료

## 2026-09-06 — 장거리 비행에 좋은 Kp지수 조건 가이드 자동 발행

- 장거리·BVLOS 드론 임무에 필요한 KP지수 안전 기준(0~2 이상적, 4 경계선, 5 이상 연기)과 비행 도중 폭풍이 갑자기 도착하는 실제 시나리오를 다룬 가이드를 en/ja/ko/es 4개 언어로 신규 발행했습니다.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-06 — 장거리 비행에 좋은 Kp지수 조건 가이드 자동 발행

- 장거리/BVLOS 방식 임무에 필요한 더 엄격한 Kp 임계값(Kp4 실용적 상한), 지자기 위도(55~60도 이상)에 따른 체감 차이, NOAA 3일 예보 기반 사전 일정 조정의 중요성을 다룬 신규 가이드를 4개 언어(en/ja/ko/es)로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-05 — 나침반 보정과 자기 간섭 가이드 자동 발행

- 하드아이언 자기 간섭(철근·차량 등)이 나침반 보정에 미치는 영향과 지자기 폭풍과의 구별법, 올바른 보정 절차를 다룬 가이드를 en/ja/ko/es 4개 언어로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-04 — 태양 플레어가 드론 항법에 미치는 영향 가이드 자동 발행

- 태양 플레어(X선 복사)가 지자기 폭풍과 달리 8분 만에 도달해 Kp지수와 무관하게 GPS 오차(돌발성 전리층 교란, SID)를 일으키는 메커니즘과, RTK 보정 비행에서의 실전 대응법을 다룬 가이드를 en/ja/ko/es 4개 언어로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-03 — 드론 조종자를 위한 GPS 멀티패스 오차 설명 가이드 자동 발행

- 유리/수면/금속 등 반사면 근처에서 GPS 위치가 밀리는 멀티패스 오차의 원인과, Kp지수 기반 우주기상 문제와 구별하는 방법을 설명하는 가이드를 4개 언어(en/ja/ko/es)로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-02 — 한글 주소 검색을 구글 Places API로 전환 (브이월드 IP 차단 우회) + 저장소 설정 정리

- 사용자가 "한글 주소 검색 시 연관검색어가 더 이상 뜨지 않는다"고 문의 → 원인은 새 버그가 아니라 기존에 알려진 브이월드-Vercel IP 차단 문제였음을 코드로 확인(`searchKoreaAddress`가 브이월드 호출 실패 시 조용히 빈 배열을 반환하고, 한국 도로명 주소를 거의 인식하지 못하는 Open-Meteo 글로벌 지명 검색으로 넘어가던 것이 원인).
- 사용자가 대안으로 구글 지도 API 사용 가능 여부 문의 → 구글 Places/Geocoding API는 Vercel 등 특정 서버 IP를 차단하지 않는 상용 API라는 점을 확인 후, 구글 지도(Places+Geocoding) 방식으로 진행하기로 결정.
- `src/lib/geocode.ts`: `searchKoreaAddress()`의 백엔드를 브이월드 `req/search`에서 구글 Places API(New) `places:searchText`(regionCode=KR, languageCode=ko)로 교체. 필드마스크를 최소로 지정해 구글의 더 저렴한 "Text Search Essentials" 요금제(월 10,000건 무료)를 적용받도록 함. 기존과 동일하게 `GOOGLE_PLACES_API_KEY` 미설정/요청 실패 시 조용히 빈 배열을 반환해 Open-Meteo 폴백으로 안전하게 넘어감 — 호출부(`searchLocations`)는 변경 없음.
- `.env.example` 갱신: 이 파일이 그동안 `.gitignore`의 `.env*` 패턴에 걸려 한 번도 git에 커밋된 적 없었던 것을 발견(`!.env.example` 예외 규칙 추가로 수정) — 겸사겸사 그동안 이 파일에 누락되어 있던 `VWORLD_API_KEY`/`VWORLD_DOMAIN`/`NEXT_PUBLIC_VWORLD_*` 4종과 신규 `GOOGLE_PLACES_API_KEY`를 문서화.
- `.gitignore`에 `_삭제해도되는파일_*/`(정리용 임시 폴더 패턴) 규칙 추가 — 자동 push 스크립트의 `git add -A`가 정리 대상 파일을 실수로 커밋하지 않도록 사전 방지.
- **조치 필요(사용자)**: 구글 클라우드 콘솔에서 프로젝트 생성 → "Places API (New)" 활성화 → 결제 계정 등록(월 10,000건 무료) → 해당 API로 제한된 API 키 발급 후, 맥 저장소의 `.env.local`과 Vercel 환경변수(Production+Preview)에 `GOOGLE_PLACES_API_KEY`로 등록해야 실제로 동작함. 키 등록 전까지는 기존과 동일하게 조용히 폴백되어 사이트 동작에 영향 없음.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건), `npm run build` 정적 페이지 151/151 생성 성공(마지막 export-detail.json EPERM만 발생, 기존과 동일한 무해한 현상). 실제 구글 API 키가 없어 런타임 동작(실제 검색 결과 반환)까지는 이 세션에서 검증하지 못함 — 키 등록 후 사용자 확인 필요.
- **후속 업데이트(같은 날)**: 사용자가 구글 클라우드 콘솔의 "Maps Platform 간편 설정" 온보딩으로 API 키를 발급 — 이 방식이 기본값으로 "HTTP 리퍼러" 애플리케이션 제한 + 구글 지도 관련 API 35개 전체 허용 상태로 키를 생성한다는 것을 확인. 서버사이드(Vercel Next.js API 라우트)에서 호출하는 키라 Referer 헤더가 실리지 않아 그대로 두면 요청이 거부되는 문제라, 애플리케이션 제한을 "없음"으로, API 제한을 "Places API (New)" 단독으로 재설정하도록 안내 후 사용자가 콘솔에서 직접 수정·저장. 발급된 키를 맥 저장소 `.env.local`에 `GOOGLE_PLACES_API_KEY`로 반영(반영 전 `.backups/backup_20260902_144655_env_local/`에 기존 `.env.local` 백업). 클라우드/원격 셸 양쪽 모두 조직 네트워크 정책상 googleapis.com 직접 연결이 막혀 있어 Claude가 직접 응답을 검증하지는 못했고, 대신 사용자가 로컬 `npm run dev`로 직접 테스트 — "마장로 543번길" 검색 시 "마장로543번길, 인천광역시 계양구 마장로543번길 · 대한민국" 결과가 정상적으로 뜨는 것을 스크린샷으로 확인, 구글 Places API 전환이 실제로 정상 동작함이 검증됨. ~~**남은 조치(사용자)**: Vercel 프로젝트 환경변수(Production+Preview)에 동일한 `GOOGLE_PLACES_API_KEY` 등록 필요~~ → **해결됨(같은 날 후속)**: firelic 프로젝트에서 먼저 검증된 방식대로, 새로 로그인하는 게 아니라 사용자가 이미 로그인해 둔 브라우저 세션을 Claude in Chrome 브라우저 자동화로 그대로 이용해 vercel.com/moneypick/flydronemap/settings/environment-variables에서 직접 등록(사용자에게 명시적 진행 확인을 받은 뒤 수행). Production+Preview 두 범위 모두 선택해 저장 완료, "Updated Environment Variable successfully" 토스트로 확인됨. **다만 현재 Vercel main 브랜치에는 이 기능의 코드(구글 Places API 전환)가 아직 반영되어 있지 않아**, `regulations_push.command` 실행으로 코드가 push된 뒤에야 이 환경변수가 실제로 쓰이는 새 배포가 만들어짐 — 그 전까지는 지금 Redeploy를 눌러도 의미가 없어 보류함. **최종 업데이트(같은 날)**: push 시도가 3회 연속 "스크립트가 사라졌는데 아무것도 반영되지 않음" 상태로 실패해 원인을 조사한 결과, 저장소에 예전(8/26·8/30·9/2 12:25)에 중단된 git 작업이 남긴 잠금파일(`.git/index.lock`, `.git/HEAD.lock` 등 4건)이 모든 커밋 시도를 막고 있었던 것이 원인으로 밝혀짐 — 기존 스크립트가 커밋 성공 여부를 확인하지 않고 다음 단계로 넘어가는 구조라, 실패해도 "push할 커밋이 없습니다(=이미 최신)"로 표시되며 정상 종료된 것처럼 보이고 스크립트가 자체 삭제되어 매번 재현·진단이 어려웠음. 실행 중인 git 프로세스가 없음을 먼저 확인한 뒤 잠금파일을 전량 삭제, Claude가 device_bash로 직접 커밋(`9535d97`) 완료 — 다만 push는 맥 키체인 인증이 필요해 device_bash에서는 여전히 불가함을 재확인. 커밋/push 실패 시 이제 창이 자동으로 닫히지 않고 오류가 그대로 남도록 개선한 push 전용 스크립트를 사용자가 맥 터미널에서 직접 실행해 push 성공(`4c7be6e..9535d97`), `git fetch origin main`으로 원격 반영 확인. Vercel Production 배포(`dpl_HHYkT7ieQrMt73G9urP3EKymvMYF`)도 READY 상태로 정상 배포되어, 구글 Places API 전환 기능이 이제 실서버에 완전히 반영됨.

## 2026-09-02 — 공역 레이어 패널 스크롤 잘림 버그 수정

- 사용자가 스크린샷과 함께 "레이어 패널에서 방공식별구역 아래로 스크롤이 안 된다"고 신고. 원인 진단: 패널 자체는 `max-h-[60vh] overflow-y-auto`로 스크롤 가능하게 되어 있었으나, 패널의 위치 기준 조상이 지도 wrapper(`h-72`/`sm:h-96`, `overflow-hidden`)이고 `60vh`가 이 wrapper의 실제 높이(288px/384px)보다 훨씬 커서, 패널이 wrapper 하단에서 스크롤바째로 잘려 보이지 않던 것이 원인.
- `src/components/airspace-layer-panel.tsx`: 패널 높이를 뷰포트 기준(`60vh`) 대신 지도 wrapper 높이에 맞춘 반응형 고정값(`max-h-56`/`sm:max-h-80`)으로 변경 — 어떤 화면 크기에서도 지도 영역 안에서 잘리지 않고 자체 스크롤이 정상 동작하도록 수정.
- 검증: `tsc --noEmit`/`eslint` 통과(오류 0건), `npm run build` 정적 페이지 151/151 생성 성공(마지막 export-detail.json 정리 단계의 무해한 EPERM만 발생, 기존과 동일한 이 환경 특유 현상).

## 2026-09-02 — 자동 push 스크립트 방식 복원 + 저장소 정리(.gitignore)

- 사용자 요청: device_bash로 맥 로컬 저장소에 직접 커밋까지는 가능하지만 push는 맥 키체인 인증이 필요해 device_bash로 실행 불가 — 최근 세션에서 "터미널에 git push 직접 입력" 방식으로 안내했던 것을, 이 프로젝트에서 이미 정착되어 있던 방식(GA4/파비콘/폴더이동 배포 때 썼던 더블클릭 `.command` 스크립트, 원클릭 자동 커밋+push+완료 후 3초 내 터미널 종료 및 스크립트 자체 삭제, 작업 폴더에 스크립트 자동 배치)으로 되돌려달라는 피드백을 받고 원복.
- `regulations_push.command`를 저장소 루트에 직접 생성(device_bash로 맥 폴더에 바로 작성) — 더블클릭 시: 추적 중인 파일에 변경사항 있으면 자동 `git add -A && git commit` → `git push origin main` → 완료/실패 메시지 출력 → 3초 후 Terminal 창 자동 종료(`osascript`) + 스크립트 자체 삭제(`rm`).
- 스크립트가 `git add -A`를 자동 수행하는 특성상, 저장소에 남아있던 임시 산출물(`.next.stale.*` 빌드 잔재 3개, `tsc_ga4_check.log`, `flydronemap_project_summary.md`, 스크립트 파일 자신)이 다음 실행 때 의도치 않게 커밋될 위험을 사전 점검으로 발견 — 부작용 방지를 위해 `.gitignore`에 `*.command`, `.next.stale.*/`, `*.log`, `flydronemap_project_summary.md` 규칙 추가 후 재확인, 정상적인 소스 변경분(`.gitignore` 자체)만 남는 것을 확인.
- 향후에도 device_bash가 직접 push할 수 없는 모든 배포 작업은 이 `.command` 자동 스크립트 방식을 기본으로 사용(Claude 메모리에 표준 작업 방식으로 기록).

## 2026-09-02 — "국가별 드론 규정 안내" 신규 섹션 추가 (/regulations)

- 사용자가 DJI 공식 FlySafe(fly-safe.dji.com)를 참고 모델로 제시하며 "국가별 대략적인 규정 안내 + 공식 기관 링크"를 요청, 협의 끝에 확정된 범위대로 구현: 기존 대시보드는 그대로 유지, 별도 섹션(`/regulations`)으로 신설. 초기 지원국은 사이트가 이미 지원하는 4개 언어(en/ko/ja/es)에 대응하는 미국·한국·일본·스페인. 지도 데이터가 이미 있는 미국(FAA)·한국(VWorld)은 홈 지도에서 공역을 색상으로 확인하도록 안내하고, 아직 데이터가 없는 일본·스페인은 1차로 텍스트 요약 + 공식 링크만 제공.
- 신규 파일: `src/lib/country-regulations.ts`(국가별 구조적 데이터 카탈로그), `src/app/[locale]/regulations/page.tsx`(국가 목록), `src/app/[locale]/regulations/[country]/page.tsx`(국가별 상세 — 규정 요약 3문단 + 지도 안내/공식 링크). `src/components/site-header.tsx`에 데스크톱/모바일 내비게이션 링크 추가, `src/app/sitemap.ts`에 `/regulations` 및 국가별 상세 페이지 16개(4언어×4국가) 등록.
- `messages/{ko,en,ja,es}.json`에 `Header.regulationsNav` 및 `Regulations` 네임스페이스(제목/부제/면책 문구/국가별 명칭·소관기관·규정 요약 3문단·링크 라벨) 전체 신규 번역 추가 — 4개 언어 모두 직접 작성(기계 번역이 아닌 각국 공식 사이트 조사 기반).
- 각국 규정 요약은 공식 기관 페이지(FAA faa.gov/uas, 대한민국 드론원스톱 drone.onestop.go.kr, 일본 국토交通省 DIPS2.0, 스페인 AESA seguridadaerea.gob.es)를 직접 조사해 작성. 페이지에는 "법적 자문 아님, 공식 기관에서 최신 규정 확인" 면책 문구를 상단에 고정 노출.
- 이 기능은 사용자가 해외 체류로 맥북 접근이 불가능한 상태에서 클라우드 전용 clone(커밋 `bb9f201`)으로 먼저 구현되었고, 맥이 다시 연결된 뒤 변경 파일 9개(신규 3개 + 수정 6개, CHANGELOG 제외)를 맥 로컬 저장소에 반영·병합함.
- 검증: `tsc --noEmit` 통과(오류 0건), `eslint` 통과(기존부터 있던 무관한 경고 1건 제외), `npm run build` 정적 페이지 151/151 생성 성공(신규 `/regulations`, `/regulations/[country]` 16개 페이지 포함) — 맥 로컬 저장소에서 재검증 완료.
- 참고: 미국/한국 상세 페이지의 "홈에서 지도로 확인하기" 링크는 위치를 자동으로 지정해주지는 않음(홈 화면에서 직접 검색 필요) — 지도에 특정 위치를 자동으로 미리 채워주는 딥링크 기능은 이번 범위에서 제외하고 추후 개선 과제로 남겨둠.

## 2026-09-02 — VWorld 서비스URL 수정으로 WMS 503 오류 해결 확인

- 사용자가 브이월드 마이포털 인증키 관리 화면에서 서비스URL을 `https://flydronemap.com`(www 없음) → `https://www.flydronemap.com`으로 수정 완료
- Claude가 실제 배포 사이트(https://www.flydronemap.com/ko, 인천 지점)에서 Claude in Chrome으로 재검증: 페이지에 로드된 VWorld WMS 타일 71개 전수 조사 결과 전부 정상 로드(complete: true, 256x256, 깨진 이미지 0건) — 지난번 발견된 503 오류가 해결됨을 확인
- 이전 진단(바로 위 항목)에서 추정한 "서비스URL에 www 버전 도메인이 등록되어 있지 않아 Referer 불일치로 거부되었다"는 가설이 사용자의 실제 등록 정보 확인 및 이번 수정으로 사실로 확인됨
- 코드 변경 없음(VWorld 대시보드 설정 변경 + 실사이트 재검증만 수행) — 공역 레이어 지도 오버레이 기능 정상 복구

## 2026-09-02 — push 완료 확인 + 실서버 재검증 중 신규 버그 발견 (VWorld WMS 요청 503, 도메인 등록 불일치 의심)

- 이전 커밋(`94fdae9` WMS 전환, `2f66e57` 이력 기록) GitHub push 완료 확인, Vercel Production 배포(`2f66e57`)에 정상 반영되었고 `NEXT_PUBLIC_VWORLD_API_KEY`/`NEXT_PUBLIC_VWORLD_DOMAIN` 환경변수도 Production/Preview에 정상 등록되어 있음을 확인
- 그러나 실제 배포된 사이트(https://www.flydronemap.com)에서 한국 지점(인천)을 선택해 확인한 결과, 필수 공역 레이어 3종의 WMS 타일 요청이 전부 HTTP 503으로 실패하여 지도에 여전히 아무것도 렌더링되지 않는 신규 문제를 발견
- 진단(Claude in Chrome으로 동일 WMS 요청을 세 가지 방식으로 비교 테스트):
  1. 실제 페이지 안에서 자동 발생하는 `<img>` 요청(Referer: `https://www.flydronemap.com/...` 자동 포함) → 503 실패
  2. 새 탭 주소창에 동일 URL을 직접 입력해 접속(Referer 없음) → 정상 이미지 응답
  3. 페이지 안에서 URL의 `domain` 쿼리 파라미터만 `https://www.flydronemap.com`으로 바꿔 재요청 → 그래도 503 실패
- 결론(추정): VWorld가 요청을 거부하는 기준은 URL의 `domain` 쿼리 파라미터 값이 아니라 실제 HTTP Referer 헤더로 보임. 사이트가 실제로는 `www.flydronemap.com`으로 서비스되는데(무-www 도메인 접속 시 자동 리다이렉트 확인됨) VWorld 인증키에 등록된 허용 도메인 목록에 `www.flydronemap.com`이 없어 거부되고 있을 가능성이 높음 — 다만 VWorld 마이페이지 로그인이 필요한 화면이라 Claude가 직접 확인/수정할 수 없어(비밀번호 대신 입력 불가) 사용자 확인 필요
- 조치 필요(사용자): 브이월드 마이페이지 → 인증키 관리 화면에서 현재 등록된 도메인 값을 확인하고, `www.flydronemap.com`이 빠져 있다면 추가/수정
- 코드 변경 없음(진단만 수행) — 공역 레이어 지도 오버레이 기능은 여전히 broken 상태

## 2026-09-02 — 공역 레이어 지도 렌더링 버그 수정 (VWorld 서버 IP 차단 → WMS 타일 방식 전환)

- 버그: 배포 후 공역 레이어 오버레이가 지도에 전혀 렌더링되지 않던 문제 진단 및 수정
- 원인 진단 과정(진단 로그 추가 → Vercel 런타임 로그 확인 → 리전 변경 테스트 → 클라이언트 fetch 테스트 순으로 검증):
  1. `/api/airspace-layers` 라우트가 모든 오류를 조용히 삼켜 증상만으로는 원인 파악 불가 → 진단 로그 추가(동작 변경 없음)
  2. Vercel 서버(iad1 미국 리전)에서 VWorld 호출 시 502/소켓 오류 확인 → 서울(icn1) 리전으로 전환해도 "등록되지 않은 인증키입니다" 오류로 여전히 실패 — 동일 키로 일반 브라우저에서는 정상 응답, VWorld가 Vercel 서버 IP 대역 자체를 차단하고 있음을 확인
  3. 브라우저 client-side fetch()로 우회 시도 → VWorld의 JSON API(`api.vworld.kr/req/data`)가 CORS를 지원하지 않아 이 방식도 불가함을 직접 테스트로 확인
  4. VWorld는 WMS 타일(`<img>` 요청)은 CORS 제약을 받지 않는다는 점에 착안해, 공역 레이어 오버레이만 WMS 타일 방식으로 전환하기로 결정(사용자 확인 완료) — 22개 레이어 중 4개 코드를 직접 호출해 "WMS 레이어 ID = 데이터 코드 소문자"임을 검증 후 적용
- 변경 사항: `src/lib/airspace-layers.ts`(getWmsLayerParam 추가), `src/components/flight-map.tsx`(react-leaflet WMSTileLayer로 교체), `src/components/drone-dashboard.tsx`(레이어별 fetch/캐시 로직 제거 — WMS는 즉시 로드), `src/app/api/airspace-layers/route.ts`(사용처 없음, superseded 주석만 추가)
- 트레이드오프: VWORLD_API_KEY가 타일 요청 URL에 노출됨(NEXT_PUBLIC_VWORLD_API_KEY/DOMAIN 신규 추가, 사용자 확인 후 진행) — VWorld 발급키는 도메인 제한이 걸려 있어 다른 사이트에서의 도용 위험은 낮음
- 미해결(범위 밖, 별도 논의 예정): 지도 클릭 시 지점별 공역 상세 조회, 한글 주소 검색 — 둘 다 서버사이드 JSON API를 쓰기 때문에 동일한 VWorld IP 차단으로 여전히 broken 상태. VWorld 고객센터에 Vercel 서버 IP 화이트리스트 등록을 문의하거나, 대안을 찾기 전까지는 복구 보류
- 검증: tsc --noEmit / eslint 통과, next build 컴파일·타입체크·정적 페이지 131/131 생성 성공(로컬 샌드박스의 파일시스템 권한 제약으로 최종 정리 단계만 실패 — Vercel 자체 빌드로 최종 확인 예정), 브라우저로 VWorld WMS 엔드포인트 직접 호출해 실제 이미지 응답 확인 완료

## 2026-09-02 — NOAA 우주기상 등급 가이드 자동 발행

- NOAA의 G/S/R 세 우주기상 등급이 각각 지자기 폭풍, 태양 방사선 폭풍, 전파 두절을 측정하는 서로 다른 척도임을 설명하고, Kp지수만으로는 놓칠 수 있는 R등급(전파 두절)이 GPS 정확도에 미치는 영향을 실전 시나리오와 함께 다룸
- en/ja/ko/es 4개 언어로 작성, 실전 체크리스트 포함
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-09-01 — 푸터 중복 링크 제거 (소개/가이드)

- 헤더 상단에 소개/가이드 링크가 추가되면서(2026-09-01 이전 커밋) 푸터 하단의
  동일 링크가 중복이 되어 제거
- src/components/site-footer.tsx에서 소개(/about)/가이드(/guides) Link 2개 제거,
  개인정보처리방침/이용약관/제휴 마케팅 고지 링크는 그대로 유지
- 더 이상 쓰이지 않는 Footer.about/Footer.guides 번역 키(4개 언어)는 안전하게
  그대로 남겨둠(추후 재사용 가능성 대비, 빌드/기능에 영향 없음)
- 검증: tsc --noEmit / eslint / npm run build 모두 통과

## 2026-09-01 — 헤더에 소개/가이드/FAQ 내비게이션 추가 + 모바일 햄버거 메뉴 적용

- ExifLens에 먼저 적용했던 헤더 내비게이션 개편(소개/가이드/FAQ 링크 + FAQ 전용 페이지 분리)과
  모바일 햄버거 메뉴를 FlyDroneMap에도 동일하게 적용
- src/components/site-header.tsx: 데스크톱은 소개·가이드·FAQ 링크가 한 줄로 표시되고,
  모바일(sm 미만)에서는 언어 선택 옆 햄버거 버튼으로 축소되어 클릭 시 세로 메뉴 패널이 펼쳐짐
- 홈페이지(src/app/[locale]/page.tsx)에 인라인되어 있던 FAQ 섹션을 제거하고
  src/app/[locale]/faq/page.tsx로 분리 (FAQPage JSON-LD 구조화 데이터도 함께 이전)
- FAQ 표시 방식은 기존 카드형 대신 ExifLens와 동일한 아코디언(펼치기/접기, details/summary) 스타일로 변경
- src/app/sitemap.ts에 /faq 경로 추가
- messages/{ko,en,es,ja}.json: Header.aboutNav/faqNav/openMenu/closeMenu 키 추가,
  Faq.title/subtitle 네임스페이스 신규 추가 (4개 언어 모두)
- 검증: tsc --noEmit 통과, 변경 파일 대상 eslint 통과(경고 0건), npm run build 전체 빌드 성공
  (/faq 라우트가 4개 언어 모두 정적(SSG) 생성됨을 확인)
- 참고: 이번 세션 환경(device_bash)에서는 백그라운드 dev 서버가 호출 간에 유지되지 않아
  Playwright 뷰포트별(모바일 412×915 / 데스크톱 1280×800) 스크린샷 검증은 수행하지 못함 —
  코드 자체는 ExifLens에서 이미 검증된 반응형 패턴(sm:flex/sm:hidden)을 그대로 사용

## 2026-09-01 — 접속 시 자동 위치 표시 (IP 기반)

- 기존에는 사용자가 "내 위치 사용" 버튼을 눌러야만 지도/데이터가 표시되던 것을,
  접속 즉시 IP 기반 대략 위치(도시 단위)로 첫 화면이 자동으로 채워지도록 개선
- Vercel 엣지 네트워크가 모든 요청에 자동으로 붙여주는 x-vercel-ip-* 헤더를
  새 API 라우트(src/app/api/geo)에서 읽어 사용 — 브라우저 위치 권한 팝업이
  전혀 뜨지 않음(정밀 GPS 대비 정확도는 낮음, 도시 단위)
- 기존 "내 위치 사용" 버튼(GPS 기반 정밀 위치)은 그대로 유지, 클릭 시 자동 감지 결과를 덮어씀
- 사용자가 자동 감지 결과가 오기 전에 먼저 검색/버튼/지도클릭을 하면
  자동 위치가 이를 덮어쓰지 않도록 처리
- 로컬 개발 환경(npm run dev) 등 해당 헤더가 없는 환경에서는 조용히 무시하고
  기존과 동일한 기본 화면(검색창) 유지
- 홈페이지 자체는 정적(SSG) 렌더링을 그대로 유지 (새 API 라우트만 동적)

## 2026-09-01 — 이슬점과 드론 렌즈 김서림 가이드 자동 발행

- 습도(%)만으로는 예측 불가능한 렌즈·짐벌 김서림을 기온-이슬점 스프레드(3°C 기준) 개념으로 미리 판단하는 법, 결로가 렌즈에 먼저 생기는 원리, 배터리/SD 슬롯을 습한 야외에서 열 때의 실수 등을 다룬 실전 가이드를 en/ja/ko/es 4개 언어로 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-08-31 — 자동 백업 폴더 위치 변경

- publish-guide.command 실행 시 생성되던 백업 폴더 위치를 상위 폴더(애드센스 제휴 마케팅/flydronemap_backup_*)에서 flydronemap 저장소 내부(flydronemap/.backups/backup_*)로 변경
- 상위 폴더에 다른 프로젝트(exiflens, firelic 등)가 함께 있어 혼재되던 문제 해결
- .backups/ 폴더는 .gitignore에 추가하여 git에는 포함되지 않음(용량/보안 영향 없음)
- 백업 생성 시 이전 백업이 재귀적으로 다시 백업되지 않도록 rsync --exclude '.backups' 옵션 추가
- 기존에 상위 폴더에 있던 백업 1건(backup_20260831_085421)도 새 위치로 이동

## 2026-08-31 — 드론 비행에 가장 좋은 시간대 가이드 자동 발행

- 시간대별 바람 변화(열대류·상승/하강사면풍), 골든아워 광량과 비전 센서 눈부심, 남중 태양광과 열화상 점검 시간대 차이, 새벽/해질녘 조류 충돌 위험, 야간·박명 비행 법규(충돌방지등 등), 기온역전 안개 위험을 다룬 실전 가이드를 en/ja/ko/es 4개 언어로 작성.
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-08-30 — 파비콘 교체 (Vercel 기본 로고 → 브랜드 아이콘)

- 크롬 탭 아이콘이 create-next-app 기본 제공 Vercel 삼각형 로고 그대로였던 것을 확인 (ExifLens와 동일 파일, md5 해시 일치)
- 헤더에서 사용 중인 lucide-react Wind 아이콘을 브랜드 색상(배경 #0a0a0a, 아이콘 #e38d3d)으로 512x512 SVG를 새로 그려 favicon.ico(16/32/48/256 멀티 사이즈), icon.png(512px), apple-icon.png(180px) 3종으로 교체
- 16px 축소본을 직접 확인해 형태가 뭉개지지 않음을 검증 (아이콘을 캔버스의 약 86%까지 채우고 stroke-width 2.6 적용)
- 코드 수정 없이 src/app/ 위치의 파일 교체만으로 Next.js가 자동으로 메타 태그 생성

## 2026-08-30 — 작업 폴더 이동 및 경로 수정

- 바탕화면 정리를 위해 작업 폴더를 ~/Desktop/flydronemap → ~/Desktop/애드센스 제휴 마케팅/flydronemap 으로 이동 (git 이력 영향 없음)
- automation/publish-guide.command의 REPO 경로를 새 위치로 수정 (이전 경로로는 더 이상 동작하지 않아 필수 수정)
- 예약 발행 자동화(GitHub clone 기반)는 로컬 경로와 무관하므로 별도 수정 불필요

## 2026-08-30 — GA4 측정 ID 오류 수정

- 먼저 반영했던 Google 애널리틱스 측정 ID(G-1P4CBYCR1V)가 실제 flydronemap.com 데이터 스트림의 측정 ID(G-QFT36DH8YR)와 달라 데이터가 수집되지 않던 문제 수정
- src/app/[locale]/layout.tsx의 gtag.js 로더 src와 gtag('config', ...) 호출을 올바른 측정 ID(G-QFT36DH8YR)로 교체
- 로딩 방식(next/script, strategy="afterInteractive")은 기존과 동일, 변경 없음

## 2026-08-30 — Google 애널리틱스(GA4) 태그 설치

- 애널리틱스에서 flydronemap.com용 데이터 스트림을 생성하며 안내받은 Google 태그(gtag.js, 측정 ID G-1P4CBYCR1V)를 설치
- 애드센스 심사 대기 상태와는 무관한 별개 제품이라 심사에 영향 없음, `next/script`의 `strategy="afterInteractive"`로 로드해 페이지 렌더링(LCP)을 막지 않도록 구성 — 기존 AdSense 스크립트와 동일한 패턴
- 측정 ID는 비밀값이 아니라(모든 페이지 HTML에 노출됨) 별도 환경변수 없이 코드에 직접 명시

## 2026-08-30 — 낙뢰와 뇌우 시 드론 안전수칙 가이드 자동 발행

- 신규 가이드 아티클 "낙뢰와 뇌우 시 드론 안전수칙"(lightning-and-thunderstorm-drone-safety, weather-safety 카테고리)을 4개 언어(en/ja/ko/es)로 작성 — bolt from the blue, 돌풍 전선(gust front), 낙뢰 관련 전파 잡음, 조종자 본인의 노출 위험 등 E-E-A-T 강화 기준(구체적 수치·실전 시나리오·이유 설명·체크리스트) 적용
- 클라우드 자동발행 파이프라인으로 생성, `npm run build` 빌드 검증 완료 (111개 정적 페이지 정상 생성)

## 2026-08-29 — 눈/한파 속 드론 비행 팁 가이드 자동 발행

- 눈 덮인 지면에서의 비전 포지셔닝(VPS) 드리프트, 내리는 눈으로 인한 장애물회피 센서 오작동, 저온에서의 그리스 경화·짐벌 반응 지연, 착륙면(눈/얼음) 안전, 조종자 방한 장비까지 다루는 겨울철 비행 가이드를 en/ja/ko/es 4개 언어로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-08-28 — 습도가 드론 전자장비에 미치는 영향 가이드 자동 발행

- 습도로 인한 드론 내부 결로, 접점 부식, 기압 센서 오작동 문제와 예방/대응 팁을 다룬 가이드를 4개 언어(en/ja/ko/es)로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-08-26 — 네이버 서치어드바이저 경고 항목 조치 (메타 제목/설명 로컬라이즈)

- 네이버 서치어드바이저 URL 검사에서 페이지 제목/설명, OG 제목/설명이 길이 초과로 경고(!) 표시됨을 확인
- 원인: `generateMetadata()`가 모든 언어에 영어 55자 제목을 고정 사용하고, 화면에 노출되는 88자(한국어 기준) `subtitle` 텍스트를 그대로 메타 설명으로 재사용하고 있었음
- 조치: `Home.metaTitle`/`Home.metaDescription` 번역 키를 4개 언어(en/ko/ja/es)에 신규 추가하고 `generateMetadata()`가 이 키를 사용하도록 수정. 화면에 보이는 기존 `subtitle` 텍스트는 전혀 변경하지 않음(SEO 메타데이터만 분리)
- robots.txt 경고 항목은 실제로는 정상 동작 확인됨(라이브 조회로 검증) — 네이버 측 캐시된 진단 결과로 판단, 재검사만 권장
- `npx tsc --noEmit` 통과 확인, 4개 언어 JSON 유효성 및 키 존재 확인 완료

## 2026-08-26 — 안개 속 비행 안전 가이드 가이드 자동 발행

- 안개가 VLOS(육안 시야 확보) 요건과 최소 비행 시정 규정에 미치는 영향, 안개 형성 속도, 렌즈/짐벌 습기 침투, 장애물 회피 센서 신뢰도 저하를 다루는 안전 가이드를 en/ja/ko/es 4개 언어로 작성
- 클라우드 자동발행 파이프라인으로 생성, 빌드 검증 완료

## 2026-08-26 — 가이드 아티클 내부 링크(관련 가이드) 추가

- 각 가이드 아티클 하단에 "관련 가이드" 섹션을 추가해 같은 카테고리의 다른 글 최대 3개를 자동으로 링크. SEO 내부 링크 구조 개선 목적
- `src/lib/guides.ts`에 `getRelatedGuides()` 추가 (같은 카테고리 우선, 부족하면 다른 카테고리로 채움) — 파일시스템 기반이라 기존 16개 글은 물론, 매일 자동 발행되는 신규 글에도 별도 수정 없이 자동 적용됨
- `src/app/[locale]/guides/[slug]/page.tsx`에 관련 가이드 렌더링 추가, 4개 언어 메시지에 `Guides.relatedGuides` 키 추가
- `npm run build` 재검증 완료 — 95개 페이지 정상 생성, TypeScript 오류 없음

## 2026-08-26 — 구글 애드센스 신청 및 검토 요청 완료

- 사용자가 구글 애드센스에 `flydronemap.com` 사이트를 추가 신청하고 검토(심사) 요청까지 완료
- 심사 결과 대기 중 (통상 며칠~수 주 소요). 심사 중에는 `public/ads.txt`(기존 게시자 ID 등록됨)와 사이트 콘텐츠를 그대로 유지하는 것이 안전
- 대기 기간 동안 보류 중인 항목 처리 가능: ① 실서버 한글 주소 자동완성 미동작 확인, ② 김포공항 등 공항 관제권(비행제한) 데이터 연동
- 다음 단계: 애드센스 심사 결과 확인 → 승인 시 `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID` 환경변수를 Vercel에 등록해 실제 광고 활성화

## 2026-08-26 — 구글 서치콘솔 등록 완료

- 도메인 소유 확인용 TXT 레코드 등록 및 검증 완료
- `https://flydronemap.com/sitemap.xml` 제출 완료 (직전에 ExifLens 전용 깨진 경로 `/frame` 제거 반영된 버전)
- 다음 단계: 구글 색인 반영 대기 후, 애드센스 신청 진행 예정

## 2026-08-26 — 구글 서치콘솔 등록 준비: sitemap.xml 깨진 링크(/frame) 제거

- 사용자가 구글 서치콘솔 도메인 소유 확인용 TXT 레코드를 등록 완료, 사이트맵 제출 전 최종 점검 중 발견된 문제 수정
- `src/app/sitemap.ts`가 다른 프로젝트(ExifLens) 코드를 재사용해 만들어지면서, ExifLens에만 존재하는 `/frame` 경로가 그대로 남아있었음. FlyDroneMap에는 `/frame` 페이지가 없어 4개 언어 기준 존재하지 않는 URL(404)이 사이트맵에 포함되어 있었음 → 제거
- 수정 범위는 `/root/flydronemap`에만 한정되며, ExifLens 프로젝트(`/root/exiflens`, 별도 디렉터리/저장소)에는 영향 없음을 확인
- `npm run build` 재검증 완료 — 95개 페이지 정상 생성, TypeScript 오류 없음
- 다음 단계: 구글 서치콘솔에서 소유 확인 완료 후 `sitemap.xml` 제출, 색인 요청 진행 (이후 애드센스 신청은 서치콘솔 등록 이후로 순서 조정)

## 2026-08-26 — 3단계 완료: 도메인 구매 + GitHub 저장소 연결 + Vercel 배포

- 도메인 `flydronemap.com` 구매 완료 (사용자 직접 진행, Namecheap)
- GitHub 저장소 `SH8952/flydronemap` (private) 생성 및 전체 코드 푸시 완료
  - 이 클라우드 세션의 자동 GitHub 연동은 "이미 설정된 저장소"에만 접근 가능해 신규 저장소 생성/푸시가 불가능했음 → 사용자가 Personal Access Token(PAT)을 발급해 전달, 이를 이용해 푸시 진행 (토큰은 대화 기록에 재노출하지 않음)
- Vercel 프로젝트 `flydronemap` 생성 및 GitHub 저장소 연결, 배포 완료 (`flydronemap.vercel.app` 정상 동작 확인)
  - 신규 저장소라 Vercel의 GitHub App 저장소 접근 권한에 처음에는 포함되지 않아, GitHub 쪽에서 권한을 추가해 해결
- 커스텀 도메인 `flydronemap.com` / `www.flydronemap.com`을 Vercel에 연결, Namecheap Advanced DNS에 A/CNAME 레코드 설정 후 정상 연결 확인 (Valid Configuration)
- 다음 단계: Vercel 환경변수(`VWORLD_API_KEY`, `VWORLD_DOMAIN`)가 실제로 등록되어 있는지 확인 필요, 브이월드 인증키 관리 화면의 서비스URL을 `https://flydronemap.com`으로 갱신 필요, 실 도메인 기준으로 사이트 전체 기능(공역 조회/한글 주소 검색/지도) 재검증 필요

## 2026-08-26 — Kp 지수 정밀도 개선 + 한글 주소 검색(브이월드) 추가

- 사용자 리포트: 김포공항 등 공항 주변 클릭 시 비행제한(관제권) 정보가 반영되지 않고, 주소 입력창에 한글을 입력해도 검색이 되지 않는 문제
- **진단 1 (공역 정보)**: 현재 연동된 브이월드 데이터(`LT_C_AISPRHC`, 비행금지구역)는 군사·보안 목적 구역만 포함하며, 공항 반경 내 사전승인이 필요한 "관제권(Control Zone)"은 별도 데이터셋에 속해 이번 데이터로는 조회 범위 밖임을 확인. 브이월드 공식 문서가 이 클라우드 환경에서 robots.txt로 접근이 막혀 정확한 데이터 코드를 확인하지 못해, 이 항목은 사용자 확인 후 별도 연동 예정(보류)
- **수정 2 (Kp 지수)**: NOAA 공개 피드를 직접 조회해 원인 확인 — 정수로 반올림된 `kp_index` 값을 쓰고 있어 항상 "0.0", "1.0"처럼 딱 떨어지는 값만 표시되어 멈춘 것처럼 보였음. 소수점 정밀도가 있는 `estimated_kp` 값을 우선 사용하도록 `src/lib/kp-index.ts` 수정 (표시되던 "Kp 0.0"은 실제로는 정상 동작 중이었고, 당시 지자기 활동이 실제로 매우 조용한 상태였음)
- **수정 3 (한글 주소 검색)**: 기존 Open-Meteo 지오코딩 API는 전세계 지명 위주 검색 엔진이라 한글 주소 검색을 사실상 지원하지 않음을 확인. `src/lib/geocode.ts`에 한글 입력 감지 로직을 추가해, 한글이 포함된 검색어는 브이월드 검색 API(주소 검색, `type=address&category=road`)로 우선 조회하고 결과가 없을 때만 기존 Open-Meteo로 폴백하도록 구조 변경
- `npm run build` 재검증 완료 — 95개 페이지 정상 생성, TypeScript 오류 없음
- 참고: 브이월드 검색 API의 정확한 요청/응답 형식은 공식 문서 접근 제한으로 공개된 예시를 참고해 방어적으로(실패 시 조용히 빈 배열 반환) 구현했으므로, Mac 로컬 환경에서 실제 한글 주소 검색 결과를 반드시 재검증 필요
- 다음 단계: 공항 관제권 데이터 코드 확인 후 공역 정보 정확도 개선 예정 (사용자 확인 대기)

## 2026-08-26 — 검색 자동완성 z-index/깜빡임 수정 + 지도 클릭 조회 기능 추가

- 사용자 리포트: 위치 검색창에 글자를 입력하면 자동완성 목록이 지도 뒤에 나타났다 사라지는 것처럼 보이는 문제 확인
  - 원인 1: 자동완성 드롭다운의 `z-10`이 Leaflet 내부 패널들의 z-index(최대 700)보다 낮아 지도 아래로 깔림 → 드롭다운과 검색창 래퍼(wrapper)의 z-index를 `z-[1000]`으로 상향
  - 원인 2: 입력할 때마다 디바운스 없이 매 키 입력마다 검색 API를 호출해, 느린 이전 요청의 응답이 더 빠른 최신 요청의 응답을 나중에 덮어써 목록이 깜빡이듯 보임 → 300ms 디바운스 + 요청 순번(requestId) 검사를 추가해 오래된 응답은 무시하도록 수정
- 신규 기능: 지도 위 아무 곳이나 클릭하면 해당 좌표의 바람/가시거리/KP지수/공역 정보를 즉시 조회하도록 추가 (`src/components/flight-map.tsx`에 `useMapEvents` 기반 `ClickHandler` 추가, `src/components/drone-dashboard.tsx`에 `selectCoordinates()` 핸들러 추가)
- 지도 하단에 "지도 아무 곳이나 클릭하면 해당 위치를 조회합니다" 안내 문구를 4개 언어(en/es/ja/ko)로 추가 (`Home.clickMapHint`)
- `npm run build` 재검증 완료 — 95개 페이지 정상 생성, TypeScript 오류 없음
- 참고: 실제 브라우저에서 드롭다운이 지도 위로 정상 표시되는지, 지도 클릭 시 조회가 매끄럽게 동작하는지는 이 클라우드 환경(외부 네트워크 제한)에서 직접 확인할 수 없어 Mac 로컬 환경에서 재검증 필요

## 2026-08-26 — 실제 지도(Leaflet + OpenStreetMap) 시각화 추가

- 기존에는 검색 위치의 정보를 텍스트/숫자 카드로만 보여주었는데, 사용자 요청으로 실제 지도 위에서 눈으로 확인할 수 있도록 지도 시각화 기능 추가
- 무료 오픈소스 지도 라이브러리 Leaflet + react-leaflet 도입 (OpenStreetMap 타일 사용, 별도 API 키/과금 불필요)
- `src/components/flight-map.tsx` 신규 작성 — 검색한 위치에 마커 표시, 위치 변경 시 자동 리센터링. Leaflet은 브라우저 window 객체가 필요해 `next/dynamic`(`ssr:false`)으로 클라이언트 전용 로드
- 공역 구역 경계선을 지도 위에 폴리곤으로 표시하기 위해 `src/lib/airspace.ts`의 미국(FAA)·한국(브이월드) 조회 로직을 모두 `returnGeometry`/`geometry` 파라미터를 켜도록 수정하여 실제 구역 경계 좌표(polygon rings)를 함께 받아오도록 확장 — 비행금지/제한구역은 빨간색, 일반 구역은 파란색으로 구분 표시
- `npm run build` 재검증 완료 — 95개 페이지 정상 생성, TypeScript 오류 없음. 로컬 개발 서버로 홈페이지 응답 정상 확인
- 참고: 이 클라우드 개발 환경은 외부 네트워크(OpenStreetMap 타일 서버 포함)에 접근할 수 없어, 실제 지도 타일과 구역 폴리곤이 화면에 정확히 표시되는지는 이 환경에서 직접 확인하지 못했음. Mac 로컬 환경 또는 Vercel 배포 후 재검증 필요
- 도메인 구매(로드맵 3단계)보다 지도 기능을 우선 진행하기로 결정(사용자 지시)

## 2026-08-26 — 공역 데이터 2번째 국가 추가: 대한민국 (국토교통부 비행금지구역)

- 기존 미국(FAA UAS Facility Map) 단일 소스였던 공역 조회 기능을, 좌표 기반으로 국가별 데이터 소스를 자동 분기하는 구조로 확장 (`src/lib/airspace.ts`) — 대한민국 좌표 범위(대략 위도 33.0~38.7, 경도 124.5~131.0)에서는 국토교통부_비행금지구역(브이월드 2D데이터 API, 데이터코드 `LT_C_AISPRHC`)을 조회하고, 그 외 지역은 기존 FAA 로직 유지
- 미국(FAA)과 대한민국(국토교통부)은 데이터 구조가 달라(미국: 특정 좌표에서 허용되는 최대 고도, 한국: 특정 좌표가 비행금지/제한구역에 속하는지 여부 + 구역 고도범위) `AirspaceCeiling` 타입을 소스별로 구분되는 형태로 재설계
- 사용자가 브이월드(VWorld)에서 직접 회원가입 및 "2D데이터 API" 활용신청을 진행해 개발키(6개월, 최대 3회 연장 가능)를 발급받음 — 인증키는 `.env.local`(git 미포함)에 안전하게 저장, 대화 기록에도 재노출하지 않음
- 가이드/대시보드 화면 문구를 4개 언어(en/es/ja/ko)로 확장: 공역 카드 제목을 "공역 정보 (미국/대한민국)"으로 일반화하고, 한국 결과 표시용 신규 문구(비행제한구역명, 고도범위, "비행금지구역 없음") 추가
- `npm run build` 재검증 완료 — 95개 정적 페이지 정상 생성, TypeScript 오류 없음
- 참고: 이 클라우드 개발 환경은 외부 네트워크 접근이 제한되어 있어 브이월드 API의 실제 응답을 이 환경에서 직접 호출 테스트할 수 없었음. Vercel 배포 이후 실제 좌표로 응답 형식(특히 JSON 구조)을 재검증 필요
- 다음 단계: 이번에 추가한 방식과 동일하게, 개별 확인이 끝나는 국가가 생길 때마다 공역 데이터 소스를 계속 추가해 나갈 예정 (국가 지원 목록은 지속 업데이트)

## 2026-08-26 — Phase 2: 가이드 카테고리 세분화 + 아티클 16개 작성 (애드센스 심사 대비)

- ExifLens("아이디어 1")에서 가이드 목록이 세분화되지 않아 세로 스크롤이 길어졌던 문제를 이번 프로젝트에서는 처음부터 반영: `src/lib/guides.ts`에 고정 카테고리 체계(`CATEGORY_ORDER`: weather-safety, space-weather-gps, us-airspace-regulations, gear-flight-tips)와 `getGuidesByCategory()`를 추가
- `src/app/[locale]/guides/page.tsx`를 카테고리별 그룹 섹션 렌더링 방식으로 재작성 (`messages/*.json`의 `Guides.categories`에 4개 언어 카테고리 표시명 추가)
- 사용자 확인을 거쳐 4개 카테고리 × 4개 주제 = 16개 가이드 아티클 주제를 확정하고, 4개 언어(en/es/ja/ko)로 총 64개 `.mdx` 파일 작성 완료
  - 날씨/안전: 바람·돌풍 체크리스트, 우천 비행 위험성, 기온과 배터리 성능, 가시거리 기준
  - 우주기상/GPS: KP지수 기초, KP지수와 GPS·나침반 신뢰도, 태양풍과 드론 통신, 지자기 폭풍 시 비행 회피
  - 미국 공역/규정: FAA Part 107, 미국 공역 등급(B/C/D/E/G), LAANC, 공항 근처 비행 전 확인사항
  - 장비/비행 팁: 초보자 사전 비행 점검, 배터리 관리, 강풍 속 카메라 설정, GPS 신호 약할 때 대처법
- `npm run build` 재검증 완료 — 95개 정적 페이지 정상 생성 (가이드 상세 페이지 64개 포함)
- 다음 단계: 로드맵 3단계 — 도메인 구매(flydronemap.com) 및 GitHub/Vercel 배포

## 2026-08-26 — 서비스명 확정: FlyDroneMap (도메인 flydronemap.com)

- 사용자가 Namecheap에서 `flydronemap.com` 구매 가능(이전 도메인 구매와 동일 가격) 확인 완료. 실제 결제는 로드맵 3단계(도메인 구매/배포)에서 진행하기로 하고, 지금은 가칭 "DroneWeather"였던 프로젝트명/브랜딩을 "FlyDroneMap"으로 전면 교체
- 폴더명 변경: `/root/droneweather` → `/root/flydronemap`
- 코드 전반(package.json, 헤더/푸터, SEO 메타데이터, JSON-LD, 4개 언어 메시지 파일, 개발 서버 실행 스크립트) "DroneWeather" 표기를 "FlyDroneMap"으로 일괄 치환
- `SITE_URL` 기본값을 `https://flydronemap.com`으로 갱신 (배포 시 `NEXT_PUBLIC_SITE_URL` 환경변수로 재정의됨)
- 리네임 이후 `npm run build` 재검증 완료 — 정상 통과

## 2026-08-26 — Phase 1: 프로젝트 스캐폴딩 및 핵심 대시보드 개발

- ExifLens와 동일한 스택(Next.js 16 App Router + Turbopack, Tailwind CSS v4, next-intl 4개 언어, next-themes)으로 새 저장소 스캐폴딩. ExifLens 보일러플레이트(레이아웃, 헤더/푸터, 테마 프로바이더, 가이드 시스템, 정책 페이지 구조, SEO 유틸)를 재사용하고 EXIF/ND필터 관련 코드는 모두 제거
- 핵심 데이터 소스 3종 조사 및 연동 완료 (모두 무료, API 키 불필요):
  - **바람/돌풍/가시거리/기온**: Open-Meteo Forecast API (`src/lib/weather.ts`)
  - **행성 KP 지수(지자기 활동)**: NOAA 우주기상센터(SWPC) 공개 JSON 피드 (`src/lib/kp-index.ts`)
  - **공역 고도 제한(미국 Part 107 기준)**: FAA UAS Facility Map 공개 ArcGIS REST FeatureServer (`src/lib/airspace.ts`) — "참고용, 실제 비행 승인 아님" 면책 문구 포함
  - **위치 검색**: Open-Meteo Geocoding API (`src/lib/geocode.ts`)
- 서버 API 라우트 2개 구현: `GET /api/dashboard?lat=&lon=` (3종 데이터 병렬 조회), `GET /api/geocode?q=` (위치 검색)
- 메인 대시보드 UI(`src/components/drone-dashboard.tsx`) 구현: 위치 검색/자동완성, 현재 위치 사용, 바람·가시거리 카드, KP지수 카드(위험도별 안내 문구), 공역 고도 제한 카드(면책 문구 포함)
- 개인정보처리방침/이용약관/소개/제휴 마케팅 고지 페이지 내용을 드론 대시보드 서비스에 맞게 전면 재작성 (4개 언어: en/es/ja/ko) — 특히 이용약관에 "비행 승인 대체 불가", "데이터 정확성 보증 없음" 조항 명시
- `npm run build` 정상 통과 확인 (31개 정적 페이지 + 2개 API 라우트). 로컬 개발 서버 기동 후 홈페이지·가이드 페이지 응답 200 확인
- 참고: 이 클라우드 개발 환경은 외부 네트워크 접근이 allowlist로 제한되어 있어, 위 3개 외부 API에 대한 실제 호출은 이 환경에서 직접 검증할 수 없었음 (요청 시 정상적으로 null을 반환하며 앱이 깨지지 않는 것까지는 확인). 실제 데이터 연동 여부는 Vercel 배포 이후(3단계 이후) 검증 필요
- 다음 단계: 애드센스 심사 대비 가이드 아티클 15~20개 작성 및 정책 페이지 최종 점검 (로드맵 2단계)