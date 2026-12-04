"use client";

// 첫 화면 맨 위 큰 배너(넷플릭스식): 대표 촬영지를 화면 가득 사진으로 보여 주고 몇 초마다 다음 장면으로 바꿉니다.
// 사진은 공식 예고편의 장면(유튜브가 주는 이미지). 마우스를 올리거나 키보드로 들어오면 멈추고, "움직임 줄이기" 설정이면 자동으로 넘기지 않습니다.
import { useEffect, useMemo, useState } from "react";
import { Info, Play } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { heroPicks, nextIndex } from "@/lib/hero";
import { showOf, type ScenePlace, type ShowKind } from "@/lib/screen-places";
import { youtubeFrameUrl, youtubeHeroUrl } from "@/lib/youtube";

const KIND_LABEL: Record<ShowKind, { ko: string; en: string }> = {
  netflix: { ko: "넷플릭스 시리즈", en: "Netflix Series" },
  drama: { ko: "K-드라마", en: "K-Drama" },
  film: { ko: "한국 영화", en: "Korean Film" },
};
const INTERVAL_MS = 7000;

type Props = { places: ScenePlace[]; onOpen: (id: string) => void; onRoute: (id: string) => void };

export function HeroBillboard({ places, onOpen, onRoute }: Props) {
  const picks = useMemo(() => heroPicks(places), [places]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (picks.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((i) => nextIndex(i, picks.length)), INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [picks.length, paused, index]);

  if (picks.length === 0) return null;
  const current = picks[Math.min(index, picks.length - 1)];
  const show = showOf(current);

  return (
    <section
      aria-label="추천 촬영지 Featured filming location"
      className="relative h-[600px] w-full overflow-hidden bg-night md:h-[62vh] md:min-h-[400px] md:max-h-[600px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* 장면들을 겹쳐 두고 지금 것만 보이게(서서히 바뀜) */}
      {picks.map((p, i) => {
        const id = showOf(p).video!.youtubeId;
        const active = p.id === current.id;
        return (
          <img
            key={p.id}
            src={youtubeHeroUrl(id)}
            alt=""
            aria-hidden="true"
            loading={i === 0 ? "eager" : "lazy"}
            // maxresdefault 가 없는 영상이면 대표 썸네일로
            onError={(e) => {
              const img = e.currentTarget;
              if (!img.dataset.fallback) {
                img.dataset.fallback = "1";
                img.src = youtubeFrameUrl(id, 0);
              }
            }}
            className={`absolute inset-x-0 top-0 aspect-video w-full object-cover md:inset-y-0 md:left-auto md:right-0 md:aspect-video md:h-full md:w-auto md:max-w-none transition-opacity duration-1000 ${active ? "hero-zoom opacity-100" : "opacity-0"}`}
          />
        );
      })}
      {/* 글이 잘 읽히게 왼쪽 · 아래를 어둡게, 맨 아래는 바탕색으로 이어지게 */}
      <div className="absolute inset-0 bg-gradient-to-r from-night/90 via-night/30 to-transparent md:hidden" />
      {/* 넓은 화면: 사진(오른쪽, 원래 비율)의 왼쪽 끝이 바탕색으로 서서히 이어지게 */}
      <div className="absolute inset-y-0 right-0 hidden aspect-video bg-gradient-to-r from-night from-0% via-night/60 via-30% to-transparent to-60% md:block" />
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-night via-night/70 to-transparent md:h-1/2 md:via-night/60" />

      <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-6xl px-4 pb-10 md:pb-14">
        <div key={current.id} className="max-w-xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider">
            <span className="rounded-sm bg-primary px-1.5 py-0.5 text-white">
              <Bi {...KIND_LABEL[show.kind]} />
            </span>
          </p>
          <h2 className="text-4xl font-extrabold leading-tight drop-shadow md:text-6xl">
            <Tr en={show.en} />
            <span className="mt-1 block text-lg font-semibold text-night-text/80 md:text-2xl">{show.ko}</span>
          </h2>
          <p className="text-sm font-semibold md:text-base">
            <Tr en={current.en} /> <span className="text-night-text/70">· {current.ko}</span>
          </p>
          <p className="line-clamp-2 text-sm text-night-text/85 md:text-base">
            <Tr en={current.sceneEn} />
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpen(current.id)}
              className="flex items-center gap-2 rounded-md bg-white px-5 py-2 text-sm font-bold text-black hover:bg-white/80 md:text-base"
            >
              <Play size={18} fill="currentColor" aria-hidden="true" />
              <Bi ko="자세히 · 예고편" en="Details & trailer" />
            </button>
            <button
              type="button"
              onClick={() => onRoute(current.id)}
              className="flex items-center gap-2 rounded-md bg-white/25 px-5 py-2 text-sm font-bold text-white backdrop-blur hover:bg-white/40 md:text-base"
            >
              <Info size={18} aria-hidden="true" />
              <Bi ko="길찾기" en="Get directions" />
            </button>
          </div>
        </div>
      </div>

      {picks.length > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-2 md:bottom-8 md:right-8">
          {picks.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1} / ${picks.length}: ${showOf(p).ko}`}
              aria-current={p.id === current.id}
              className={`h-1.5 rounded-full transition-all ${p.id === current.id ? "w-8 bg-white" : "w-4 bg-white/40 hover:bg-white/70"}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
