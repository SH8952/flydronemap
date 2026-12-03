"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Monitor, Smartphone } from "lucide-react";

/**
 * 개발자 전용 PC/모바일 화면 전환 버튼 (2026-12-01).
 *
 * 로컬(`npm run dev`)에서만 보인다. 운영 빌드에서는 NODE_ENV 가 "production" 으로 치환되어
 * 바깥 컴포넌트가 곧바로 null 을 돌려주므로 방문자에게는 버튼도 동작도 없다(개발자 전용 패널과 같은 NODE_ENV 방식).
 *
 * 모바일 모드: 현재 주소를 삼성 갤럭시 S24 울트라 화면 크기(CSS 폭 412px × 높이 915px)의 iframe 으로 다시 연다.
 * iframe 안의 화면은 실제로 폭 412px 이라 Tailwind 반응형 규칙(sm:·lg: 등)이 휴대폰과 똑같이 적용된다.
 * (이 사이트는 iframe 을 막는 X-Frame-Options 가 없어 같은 주소의 iframe 이 열린다.)
 * 방문자 카운터는 로컬 접속을 집계하지 않으므로 iframe 이 페이지를 한 번 더 불러와도 숫자는 늘지 않는다.
 */
const PHONE = { label: "Galaxy S24 Ultra", width: 412, height: 915 };

function DevViewportToggleInner({ className = "" }: { className?: string }) {
  // 서버·첫 렌더에서는 숨김(true) → 브라우저에서 iframe 안인지 판정(iframe 안이면 계속 숨김).
  const inFrame = useSyncExternalStore(
    () => () => {},
    () => window.self !== window.top,
    () => true,
  );
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState("");

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // 모바일 화면(iframe) 안에서는 버튼을 또 보여 주지 않는다.
  if (inFrame) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSrc(window.location.pathname + window.location.search + window.location.hash);
          setOpen(true);
        }}
        className={`flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${className}`}
        title="개발자 전용: 모바일 화면(Galaxy S24 Ultra) 미리보기"
        aria-label="개발자 전용: 모바일 화면 미리보기"
      >
        <Smartphone className="size-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[9999] flex flex-col items-center gap-3 bg-black/85 p-3">
          <div className="flex w-full max-w-[640px] items-center justify-between text-xs text-white/80">
            <span>
              {PHONE.label} · {PHONE.width} × {PHONE.height}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center rounded-md border border-white/30 p-1.5 text-white hover:bg-white/10"
              title="PC 화면으로 돌아가기 (Esc)"
              aria-label="PC 화면으로 돌아가기"
            >
              <Monitor className="size-4" aria-hidden="true" />
            </button>
          </div>
          <iframe
            title="Mobile preview"
            src={src}
            style={{
              width: PHONE.width,
              height: `min(${PHONE.height}px, calc(100vh - 64px))`,
            }}
            className="rounded-[28px] border-4 border-neutral-700 bg-background"
          />
        </div>
      ) : null}
    </>
  );
}

export function DevViewportToggle({ className }: { className?: string }) {
  if (process.env.NODE_ENV !== "development") return null;
  return <DevViewportToggleInner className={className} />;
}
