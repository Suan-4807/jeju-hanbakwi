"use client";

// 처음 들어올 때 "두둥!" 하며 열리는 시작 화면 (영상 서비스의 시작 화면처럼).
// - 다른 서비스의 로고·소리는 쓰지 않고, 우리 서비스 이름과 Pixabay 의 시네마틱 효과음(없으면 직접 만든 북소리)을 씁니다.
// - 브라우저는 누르기 전에는 소리를 막으므로 "시작" 버튼을 누르면 소리와 함께 열립니다.
// - 같은 탭에서 한 번 본 뒤에는 다시 보이지 않습니다(sessionStorage). 저장소를 못 써도 화면은 열립니다.
// - 움직임을 줄이도록 설정한 사람에게는 애니메이션 없이 바로 엽니다.
import { Bi } from "@/components/Bi";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Play } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { playDudum, preloadDudum } from "@/lib/intro-sound";

const SEEN_KEY = "jeju-intro-seen";
const DURATION_MS = 2600;

type Phase = "ready" | "playing" | "done";

function readSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false; // 저장소를 못 쓰면 시작 화면을 보여 줍니다.
  }
}

// sessionStorage 는 이 탭 안에서만 바뀌므로 따로 구독할 것이 없습니다.
const subscribeNothing = () => () => {};

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)
  }
}

export function Intro() {
  const [phase, setPhase] = useState<Phase>("ready");
  // 서버에서 그릴 때는 저장소가 없으니 "안 봤음"으로 그리고, 브라우저에서 실제 값으로 맞춥니다.
  const seenBefore = useSyncExternalStore(subscribeNothing, readSeen, () => false);
  useEffect(() => {
    if (!readSeen()) preloadDudum();
  }, []);

  if (phase === "done" || (seenBefore && phase === "ready")) return null;

  function start() {
    markSeen();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      return;
    }
    playDudum();
    setPhase("playing");
    window.setTimeout(() => setPhase("done"), DURATION_MS);
  }

  function skip() {
    markSeen();
    setPhase("done");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${BRAND.name} ${BRAND.nameEn}`}
      className={`fixed inset-0 z-50 m-0 flex flex-col items-center justify-center gap-10 overflow-hidden bg-black ${
        phase === "playing" ? "intro-fade" : ""
      }`}
    >
      {/* 감귤빛 줄무늬가 퍼지는 배경 (두둥과 함께 번쩍) */}
      <div aria-hidden="true" className={`intro-rays absolute inset-0 ${phase === "playing" ? "intro-rays-on" : ""}`} />

      <h1 className={`relative text-center font-extrabold text-primary ${phase === "playing" ? "intro-zoom" : ""}`}>
        <span className="block text-6xl tracking-tight drop-shadow-[0_0_30px_rgba(242,107,29,0.6)] md:text-8xl">
          {BRAND.name}
        </span>
        <span className="mt-2 block text-xl tracking-[0.3em] text-night-text md:text-2xl">
          {BRAND.nameEn.toUpperCase()}
        </span>
      </h1>

      {phase === "ready" && (
        <div className="relative flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={start}
            className="flex items-center gap-2 rounded-md bg-night-text px-8 py-3 text-lg font-bold text-night hover:bg-night-muted"
          >
            <Play size={22} fill="currentColor" aria-hidden="true" />
            시작하기 <span className="font-normal">Start</span>
          </button>
          <p className="text-xs text-night-muted"><Bi ko="소리가 나요" en="Sound on" /></p>
          <button type="button" onClick={skip} className="text-sm text-night-muted underline hover:text-night-text">
            <Bi ko="건너뛰기" en="Skip" />
          </button>
        </div>
      )}
    </div>
  );
}
