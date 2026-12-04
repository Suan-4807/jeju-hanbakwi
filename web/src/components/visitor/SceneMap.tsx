"use client";

// 촬영지 지도 → 제주 탐험 지도: 촬영지 + 자연 · 명소 · 문화 · 음식을 한 지도에서 고르고(카테고리 필터),
// 마음대로 확대 · 이동 · 회전 · 기울이고, 2D / 3D 로 바꿔 봅니다. 지도 그림은 JejuMap.tsx, 장소 목록은 lib/map-places.ts.
// (옛 정적 타일 지도의 좌표 계산은 lib/scene-map.ts 에 그대로 남아 있습니다.)
import { useMemo } from "react";
import { Tr } from "@/components/Bi";
import { JejuMap } from "@/components/visitor/JejuMap";
import type { Eatery } from "@/lib/jeju-restaurants";
import { buildMapPlaces, MAP_CATEGORIES } from "@/lib/map-places";
import type { ScenePlace } from "@/lib/screen-places";

type Props = { places: ScenePlace[]; eateries: Eatery[]; onOpen: (id: string) => void };

export function SceneMap({ places, eateries, onOpen }: Props) {
  const all = useMemo(() => buildMapPlaces(places, eateries), [places, eateries]);
  const films = all.filter((p) => p.category === "film");

  return (
    <section aria-label="촬영지 지도 Filming map" className="space-y-3">
      <JejuMap places={all} onOpenFilm={onOpen} />

      {/* 휴대폰에서는 점이 작아 누르기 어려울 수 있어, 촬영지를 이름 단추로도 둡니다. */}
      <ul className="flex flex-wrap gap-2" aria-label="촬영지 목록 Places">
        {films.map((place) => (
          <li key={place.id}>
            <button
              type="button"
              onClick={() => onOpen(place.id)}
              className="flex items-center gap-1 rounded-full border border-night-line px-3 py-1 text-sm hover:border-primary"
            >
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: MAP_CATEGORIES[0].color }} />
              <Tr en={place.en} /> <span className="text-night-muted">{place.ko}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
