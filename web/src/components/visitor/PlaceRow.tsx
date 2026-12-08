"use client";

// 가로로 넘기는 사진 줄 하나 (예: "K-드라마 속 제주").
// 넘기는 법: 터치는 손가락으로, 마우스는 끌어서(드래그) · 트랙패드는 옆으로 밀어서 · 제목 줄 오른쪽 ◀ ▶ 버튼.
// 카드에 마우스를 올리면(넷플릭스처럼) 카드가 커지며 떠오르고, 아래에 버튼(상세 · 찜 · 길찾기)과 짧은 정보가 펼쳐지고,
// 잠깐 머물면 사진 위에서 예고편이 소리 없이 미리 재생됩니다. 터치 화면에서는 이 효과 없이 눌러서 상세 창을 엽니다.
// 썸네일은 그 장소 작품의 공식 예고편 장면입니다(lib/youtube.ts 의 trailerFrames). 예고편이 없으면 원래 사진.
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Heart, Navigation, Play } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { useSavedPlaces } from "@/hooks/useSaved";
import type { ScenePlace } from "@/lib/screen-places";
import { showOf } from "@/lib/screen-places";
import { trailerFrames, youtubePreviewUrl } from "@/lib/youtube";
import { MediaImage } from "./Media";

type Props = {
  title: string;
  titleEn: string;
  places: ScenePlace[];
  onOpen: (id: string) => void;
  onRoute: (id: string) => void;
};

const PREVIEW_DELAY_MS = 800;
const DRAG_THRESHOLD_PX = 6;

export function PlaceRow({ title, titleEn, places, onOpen, onRoute }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const drag = useRef({ down: false, moved: false, startX: 0, startLeft: 0 });
  const [dragging, setDragging] = useState(false);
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
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  }

  // 마우스로 끌어서 넘기기(터치는 브라우저가 알아서 넘깁니다). 끌었다면 그 뒤의 클릭은 카드 열기로 치지 않습니다.
  function onPointerDown(e: ReactPointerEvent<HTMLUListElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0 || !list.current) return;
    drag.current = { down: true, moved: false, startX: e.clientX, startLeft: list.current.scrollLeft };
  }
  function onPointerMove(e: ReactPointerEvent<HTMLUListElement>) {
    const d = drag.current;
    const el = list.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > DRAG_THRESHOLD_PX) {
      d.moved = true;
      setDragging(true);
      el.setPointerCapture(e.pointerId);
    }
    if (d.moved) el.scrollLeft = d.startLeft - dx;
  }
  function endDrag() {
    drag.current.down = false;
    setDragging(false);
  }

  return (
    <section aria-label={`${title} ${titleEn}`} className="space-y-2">
      {/* relative z-20: 위 줄의 사진 목록(아래 여백 -mb-52)이 이 제목 줄 위로 겹쳐 ◀ ▶ 를 가려서 눌리지 않던 문제를 막습니다 */}
      <div className="relative z-20 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold md:text-xl">
          <Bi ko={title} en={titleEn} />
        </h2>
        {/* 카드 위에 겹치지 않게 제목 줄 오른쪽 끝에 둡니다(넘길 곳이 없으면 흐리게) */}
        {(edge.left || edge.right) && (
          <div className="flex gap-2">
            <SlideButton side="left" disabled={!edge.left} onClick={() => slide(-1)} />
            <SlideButton side="right" disabled={!edge.right} onClick={() => slide(1)} />
          </div>
        )}
      </div>
      <div className="relative">
        {/* 아래 여백(pb-56)은 카드 밑에 펼쳐지는 버튼 칸이 잘리지 않게 한 것이고, -mb-52 로 다음 줄과의 간격은 그대로 둡니다 */}
        <ul
          ref={list}
          onScroll={measure}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={(e) => {
            if (drag.current.moved) {
              e.preventDefault();
              e.stopPropagation();
              drag.current.moved = false;
            }
          }}
          className={`no-scrollbar -mx-4 -mb-52 flex gap-2 overflow-x-auto px-4 pb-56 pt-12 ${dragging ? "cursor-grabbing select-none" : "cursor-grab"}`}
        >
          {places.map((place) => (
            <PlaceCard key={place.id} place={place} frame={frames.get(place.id)} onOpen={onOpen} onRoute={onRoute} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function PlaceCard({
  place,
  frame,
  onOpen,
  onRoute,
}: {
  place: ScenePlace;
  frame: string | undefined;
  onOpen: (id: string) => void;
  onRoute: (id: string) => void;
}) {
  const show = showOf(place);
  const saved = useSavedPlaces();
  const isSaved = saved.isSaved(place.id);
  const [preview, setPreview] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // 마우스가 올라와 있을 때만(터치 화면 제외) 잠깐 뒤에 예고편 미리보기를 시작합니다
  function startPreview() {
    if (!show.video || !window.matchMedia("(hover: hover)").matches) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPreview(true), PREVIEW_DELAY_MS);
  }
  function stopPreview() {
    window.clearTimeout(timer.current);
    setPreview(false);
  }
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <li className="w-60 shrink-0 first:[&>div]:origin-left last:[&>div]:origin-right md:w-72">
      <div
        onMouseEnter={startPreview}
        onMouseLeave={stopPreview}
        onBlur={stopPreview}
        className="group relative transition-transform duration-200 hover:z-30 hover:-translate-y-2 hover:scale-130 focus-within:z-30 focus-within:-translate-y-2 focus-within:scale-130"
      >
        <button
          type="button"
          onClick={() => onOpen(place.id)}
          className="relative block aspect-video w-full overflow-hidden rounded-md text-left group-hover:rounded-b-none group-focus-within:rounded-b-none"
        >
          <MediaImage
            photo={frame ? { src: frame, author: "", license: "", page: "" } : place.photo}
            alt={`${place.ko} ${place.en}`}
            fallbackTitle={show.ko}
            quiet
          />
          {preview && show.video && (
            <iframe
              src={youtubePreviewUrl(show.video.youtubeId)}
              title={`${place.en} preview`}
              allow="autoplay; encrypted-media"
              tabIndex={-1}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2 border-0"
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          {show.video && (
            <span className="absolute right-2 top-2 flex items-center gap-1 rounded-sm bg-black/70 px-1.5 py-0.5 text-[10px] font-bold">
              <Play size={10} fill="currentColor" aria-hidden="true" />
              <Bi ko="공식 예고편" en="Official trailer" />
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 p-3">
            <Tr en={place.en} className="block text-base font-bold leading-tight" />
            <span className="block text-xs text-night-text/80">{place.ko}</span>
            <span className="block text-[11px] text-night-muted">
              <Tr en={show.en} /> · {show.ko}
            </span>
          </span>
        </button>

        {/* 항상 보이는 찜 하트(터치 화면에서도 누를 수 있게). 카드 단추 안에 단추를 넣을 수 없어서 옆에 둡니다 */}
        <button
          type="button"
          onClick={() => saved.toggle(place.id)}
          aria-pressed={isSaved}
          aria-label={isSaved ? "찜 취소 Remove from saved" : "찜하기 Save"}
          title={isSaved ? "찜 취소 Remove from saved" : "찜하기 Save"}
          className={`absolute left-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow ${isSaved ? "bg-primary text-white" : "bg-black/60 text-white hover:bg-black/80"}`}
        >
          <Heart size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
        </button>

        {/* 마우스를 올리면 아래로 펼쳐지는 칸: 버튼 + 짧은 정보 (터치 화면에서는 나오지 않음) */}
        <div className="pointer-events-none absolute left-0 right-0 top-full z-10 space-y-2 rounded-b-md bg-night-raised p-3 opacity-0 shadow-2xl transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
          <div className="flex items-center gap-2">
            <RoundButton label="자세히 · 예고편 Details & trailer" onClick={() => onOpen(place.id)} primary>
              <Play size={16} fill="currentColor" aria-hidden="true" />
            </RoundButton>
            <RoundButton
              label={isSaved ? "찜 취소 Remove from saved" : "찜하기 Save"}
              onClick={() => saved.toggle(place.id)}
              pressed={isSaved}
            >
              <Heart size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
            </RoundButton>
            <RoundButton label="길찾기 Get directions" onClick={() => onRoute(place.id)}>
              <Navigation size={16} aria-hidden="true" />
            </RoundButton>
          </div>
          <p className="line-clamp-2 text-xs text-night-text/85">
            <Tr en={place.sceneEn} />
          </p>
          <p className="text-[11px] font-semibold text-primary">
            <Tr en={place.areaEn} /> · {place.area}
          </p>
        </div>
      </div>
    </li>
  );
}

function RoundButton({
  label,
  onClick,
  primary = false,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
  pressed?: boolean;
  children: ReactNode;
}) {
  const tone = primary
    ? "bg-white text-black hover:bg-white/80"
    : pressed
      ? "bg-primary text-white"
      : "bg-white/15 text-white ring-1 ring-white/40 hover:bg-white/30";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={`flex h-8 w-8 items-center justify-center rounded-full ${tone}`}
    >
      {children}
    </button>
  );
}

function SlideButton({ side, disabled, onClick }: { side: "left" | "right"; disabled: boolean; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === "left" ? "이전 사진 Previous" : "다음 사진 Next"}
      className="rounded-full bg-white/15 p-1.5 text-white ring-1 ring-white/30 hover:bg-primary disabled:cursor-default disabled:opacity-30 disabled:hover:bg-white/15"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
