"use client";

// 가로로 넘기는 사진 줄 하나 (예: "K-드라마 속 제주"). 사진에 마우스를 올리면 살짝 커집니다.
// 썸네일은 그 장소 작품의 공식 예고편 장면입니다(lib/youtube.ts 의 trailerFrames). 예고편이 없으면 원래 사진.
// 스크롤 막대를 숨겨 마우스로는 옆으로 넘길 수 없어서, 양옆에 ◀ ▶ 버튼을 둡니다(넘길 것이 남았을 때만).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import type { ScenePlace } from "@/lib/screen-places";
import { showOf } from "@/lib/screen-places";
import { trailerFrames } from "@/lib/youtube";
import { MediaImage } from "./Media";

type Props = {
  title: string;
  titleEn: string;
  places: ScenePlace[];
  onOpen: (id: string) => void;
};

export function PlaceRow({ title, titleEn, places, onOpen }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const frames = useMemo(
    () => trailerFrames(places.map((p) => ({ id: p.id, youtubeId: showOf(p).video?.youtubeId }))),
    [places],
  );

  // 지금 위치에서 왼쪽 · 오른쪽으로 더 넘길 것이 있는지
  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    setEdge({
      left: el.scrollLeft > 4,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, places]);

  // 한 번에 보이는 폭의 80% 만큼 넘겨서, 앞 사진이 조금 겹쳐 보이게 합니다.
  function slide(direction: 1 | -1) {
    const el = list.current;
    if (el)
      el.scrollBy({
        left: direction * el.clientWidth * 0.8,
        behavior: "smooth",
      });
  }

  return (
    <section aria-label={`${title} ${titleEn}`} className="space-y-2">
      <h2 className="text-lg font-bold md:text-xl">
        <Bi ko={title} en={titleEn} />
      </h2>
      <div className="relative">
        <ul
          ref={list}
          onScroll={measure}
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3"
        >
          {places.map((place) => {
            const show = showOf(place);
            const frame = frames.get(place.id);
            return (
              <li key={place.id} className="w-60 shrink-0 md:w-72">
                <button
                  type="button"
                  onClick={() => onOpen(place.id)}
                  className="group relative block aspect-video w-full overflow-hidden rounded-md text-left transition-transform duration-200 hover:z-10 hover:scale-105 focus-visible:scale-105"
                >
                  <MediaImage
                    photo={frame ? { src: frame, author: "", license: "", page: "" } : place.photo}
                    alt={`${place.ko} ${place.en}`}
                    fallbackTitle={show.ko}
                    quiet
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  {show.video && (
                    <span className="absolute right-2 top-2 flex items-center gap-1 rounded-sm bg-black/70 px-1.5 py-0.5 text-[10px] font-bold">
                      <Play size={10} fill="currentColor" aria-hidden="true" />
                      <Bi ko="공식 예고편" en="Official trailer" />
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 p-3">
                    <span className="block text-base font-bold leading-tight">
                      {place.ko}
                    </span>
                    <span className="block text-xs text-night-text/80">
                      <Tr en={place.en} />
                    </span>
                    <span className="block text-[11px] text-night-muted">
                      {show.ko} · <Tr en={show.en} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {edge.left && <SlideButton side="left" onClick={() => slide(-1)} />}
        {edge.right && <SlideButton side="right" onClick={() => slide(1)} />}
      </div>
    </section>
  );
}

function SlideButton({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "이전 사진 Previous" : "다음 사진 Next"}
      className={`absolute top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/70 p-2 text-white shadow-lg ring-1 ring-white/30 hover:bg-primary ${side === "left" ? "left-0" : "right-0"}`}
    >
      <Icon size={24} aria-hidden="true" />
    </button>
  );
}
