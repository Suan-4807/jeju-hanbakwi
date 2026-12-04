"use client";

// 촬영지 지도 → 제주 탐험 지도: 촬영지 + 자연 · 명소 · 문화 · 음식을 한 지도에서 고르고(카테고리 필터),
// 마음대로 확대 · 이동 · 회전 · 기울이고, 2D / 3D 로 바꿔 봅니다. 지도 그림은 JejuMap.tsx, 장소 목록은 lib/map-places.ts.
// (옛 정적 타일 지도의 좌표 계산은 lib/scene-map.ts 에 그대로 남아 있습니다.)
import { useMemo } from "react";
import { LocateFixed } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { useNearby } from "@/hooks/useNearby";
import { formatKm, nearest } from "@/lib/nearby";
import { naverWebSearchUrl } from "@/lib/map-links";
import { JejuMap } from "@/components/visitor/JejuMap";
import type { Eatery } from "@/lib/jeju-restaurants";
import { buildMapPlaces, MAP_CATEGORIES } from "@/lib/map-places";
import type { ScenePlace } from "@/lib/screen-places";

type Props = { places: ScenePlace[]; eateries: Eatery[]; onOpen: (id: string) => void };

export function SceneMap({ places, eateries, onOpen }: Props) {
  const all = useMemo(() => buildMapPlaces(places, eateries), [places, eateries]);
  const films = all.filter((p) => p.category === "film");
  const { here, locate, clear } = useNearby();
  // 내 주변은 촬영지와 식당만(요청한 범위). 위치를 받은 뒤에만 계산합니다.
  const near = useMemo(
    () => (here.point ? nearest(all.filter((p) => p.category === "film" || p.category === "food"), here.point, 8) : []),
    [all, here.point],
  );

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

      {/* 내 주변: 위치를 허락하면 가까운 촬영지 · 식당 순으로 보여 줍니다 */}
      <div className="space-y-2 rounded-card bg-night-raised p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={here.status === "ok" ? clear : locate}
            className="inline-flex items-center gap-1.5 rounded-md bg-white/20 px-4 py-2 text-sm font-bold hover:bg-white/30"
          >
            <LocateFixed size={16} aria-hidden="true" />
            {here.status === "ok" ? <Bi ko="내 주변 닫기" en="Hide near me" /> : <Bi ko="내 주변 보기" en="Near me" />}
          </button>
          {here.status === "loading" && <span className="text-sm text-night-muted"><Bi ko="현재 위치를 받는 중이에요…" en="Getting your location…" /></span>}
          {here.status === "error" && here.message && <span className="text-sm text-primary"><Bi {...here.message} /></span>}
        </div>
        {here.status === "ok" && (
          <ol aria-label="가까운 곳 Closest places" className="space-y-1 text-sm">
            {near.map(({ item, km }) => (
              <li key={item.id} className="flex items-center gap-2">
                <span className="w-14 shrink-0 font-bold text-primary">{formatKm(km)}</span>
                <span aria-hidden="true">{MAP_CATEGORIES.find((c) => c.id === item.category)?.icon}</span>
                {item.category === "film" ? (
                  <button type="button" onClick={() => onOpen(item.id)} className="text-left hover:underline">
                    <Tr en={item.en} /> <span className="text-night-muted">{item.ko}</span>
                  </button>
                ) : (
                  <a href={naverWebSearchUrl(item.ko ?? item.en)} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    <Tr en={item.en} /> <span className="text-night-muted">{item.ko}</span>
                  </a>
                )}
              </li>
            ))}
          </ol>
        )}
        <p className="text-xs text-night-muted">
          <Bi ko="직선거리예요. 내 위치는 이 화면에서만 쓰고 저장하지 않아요." en="Straight-line distance. Your location is used only on this screen and never stored." />
        </p>
      </div>
    </section>
  );
}
