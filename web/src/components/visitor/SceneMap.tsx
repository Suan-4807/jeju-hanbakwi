// 촬영지 지도: 제주 섬 지도(OpenStreetMap) 위에 촬영지를 깃발로 꽂아 한눈에 보여 줍니다.
// 깃발 색은 줄(넷플릭스 · K-드라마 · 영화)마다 다르고, 누르면 상세 창(예고편 바로 재생)이 열립니다.
// 위치 계산은 lib/scene-map.ts 의 순수 함수가 합니다.
import { Bi, Tr } from "@/components/Bi";
import { mapFrame, percent, pinPosition, TILE_SIZE } from "@/lib/scene-map";
import { SHOW_ROWS, showOf, type ScenePlace, type ShowKind } from "@/lib/screen-places";

const FRAME = mapFrame();

/** 줄마다 깃발 색 (globals.css 토큰). 클래스로 써야 Tailwind 가 색 변수를 만들어 줍니다. */
const FLAG_COLOR: Record<ShowKind, string> = {
  netflix: "text-primary",
  drama: "text-secondary",
  film: "text-film",
};

export function SceneMap({ places, onOpen }: { places: ScenePlace[]; onOpen: (id: string) => void }) {
  return (
    <section aria-label="촬영지 지도 Filming map" className="space-y-3">
      <ul className="flex flex-wrap gap-4 text-sm" aria-label="깃발 색 Flag colors">
        {SHOW_ROWS.map((row) => (
          <li key={row.kind} className="flex items-center gap-1.5">
            <FlagMark color={FLAG_COLOR[row.kind]} size={18} />
            <Bi ko={row.title.replace(" 속 제주", "")} en={row.titleEn.replace("Jeju in ", "")} />
          </li>
        ))}
      </ul>

      <div className="relative w-full overflow-hidden rounded-xl bg-night-raised ring-1 ring-night-line" style={{ aspectRatio: `${FRAME.width} / ${FRAME.height}` }}>
        {FRAME.tiles.map((t) => (
          <img
            key={t.url}
            src={t.url}
            alt=""
            draggable={false}
            className="absolute max-w-none select-none"
            style={{
              left: `${percent(t.left, FRAME.width)}%`,
              top: `${percent(t.top, FRAME.height)}%`,
              // 1px 겹쳐 깔아야 조각 사이에 가는 틈이 안 보입니다.
              width: `calc(${percent(TILE_SIZE, FRAME.width)}% + 1px)`,
              height: `calc(${percent(TILE_SIZE, FRAME.height)}% + 1px)`,
            }}
          />
        ))}

        {places.map((place) => {
          const show = showOf(place);
          const pos = pinPosition(place.lat, place.lng, FRAME);
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => onOpen(place.id)}
              aria-label={`${place.ko} ${place.en} · ${show.ko}`}
              // 깃대 아래 끝이 실제 위치에 오도록, 깃발을 왼쪽 위로 옮깁니다.
              className="group absolute z-10 -translate-x-[3px] -translate-y-full drop-shadow-md transition-transform hover:z-20 hover:scale-110 focus-visible:z-20"
              style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
            >
              <FlagMark color={FLAG_COLOR[show.kind]} size={30} />
              <span className="pointer-events-none absolute bottom-full left-0 mb-1 hidden whitespace-nowrap rounded bg-night/90 px-2 py-1 text-left text-xs text-night-text group-hover:block group-focus-visible:block">
                <Tr en={place.en} className="block font-bold" />
                <span className="block text-night-muted">
                  {place.ko} · <Tr en={show.en} />
                </span>
              </span>
            </button>
          );
        })}

        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-0 right-0 z-30 bg-white/80 px-1.5 text-[10px] text-ink"
        >
          © OpenStreetMap contributors
        </a>
      </div>

      {/* 휴대폰에서는 깃발이 작아 누르기 어려울 수 있어, 같은 장소를 이름 단추로도 둡니다. */}
      <ul className="flex flex-wrap gap-2" aria-label="촬영지 목록 Places">
        {places.map((place) => {
          const show = showOf(place);
          return (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => onOpen(place.id)}
                className="flex items-center gap-1 rounded-full border border-night-line px-3 py-1 text-sm hover:border-primary"
              >
                <FlagMark color={FLAG_COLOR[show.kind]} size={14} />
                <Tr en={place.en} /> <span className="text-night-muted">{place.ko}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** 깃발 모양. 깃대 아래 끝이 (3, 높이) 에 있습니다. */
function FlagMark({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size * 0.85} height={size} viewBox="0 0 24 28" aria-hidden="true" className={`block shrink-0 ${color}`}>
      <line x1="3" y1="1" x2="3" y2="28" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M4 2 H22 L17 8 L22 14 H4 Z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
