// 음식 사진 타일. 누르면 메뉴 목록 아래에 풀이 · 먹을 수 있는 곳이 펼쳐집니다.
import { Flame } from "lucide-react";
import type { JejuDish } from "@/lib/jeju-menu";

/** 맵기 표시: 불꽃 아이콘 개수 (이모지는 글꼴에 따라 안 보일 수 있어 아이콘을 씁니다) */
export function Spicy({ level }: { level: number }) {
  return (
    <span className="inline-flex text-primary" aria-label={level === 2 ? "매움 Spicy" : "조금 매움 Mild"}>
      {Array.from({ length: level }, (_, i) => (
        <Flame key={i} size={14} aria-hidden="true" />
      ))}
    </span>
  );
}

export function DishTile({ dish, selected, onOpen }: { dish: JejuDish; selected: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-pressed={selected}
      className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-md text-left transition-transform duration-200 hover:z-10 hover:scale-105 focus-visible:scale-105 ${
        selected ? "ring-4 ring-primary" : ""
      }`}
    >
      <img src={dish.photo.src} alt={`${dish.ko} ${dish.en}`} loading="lazy" className="h-full w-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      {dish.official7 && (
        <span className="absolute left-2 top-2 rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white">
          제주 7대 향토음식
          <br />
          Jeju&apos;s 7 signature dishes
        </span>
      )}
      <span className="absolute inset-x-0 bottom-0 p-3">
        <span className="block text-lg font-bold leading-tight">{dish.ko}</span>
        <span className="block text-xs text-night-muted">{dish.en}</span>
        <span className="mt-1 flex flex-wrap gap-1 text-[11px]">
          {dish.spicy > 0 && <Spicy level={dish.spicy} />}
          {dish.pork && <span className="rounded-sm bg-white/20 px-1">돼지고기 Pork</span>}
          {dish.vegan && <span className="rounded-sm bg-secondary px-1">비건 Vegan</span>}
        </span>
      </span>
    </button>
  );
}
