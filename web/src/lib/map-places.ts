// 지도에 올리는 장소: 촬영지(기존 데이터) + 자연 · 명소 · 문화(위키백과에서 받은 확인된 자료) + 음식점(기존 식당 + OSM 좌표).
//
// 데이터는 출처별로 따로 둡니다.
//   촬영지   lib/screen-places.ts (서버 DB 에서 받은 것이 우선)           — 그대로 둠
//   자연 · 명소 · 문화  lib/map-places.generated.json                   — scripts/build-map-places.mjs 가 만듦
//   음식점   lib/jeju-restaurants.ts + lib/eatery-coords.generated.json — scripts/build-eatery-coords.mjs 가 만듦
// 좌표 · 소개 · 사진이 확인되지 않은 곳은 아예 만들지 않고, 없는 항목은 비워 둡니다(화면이 그 줄을 생략).
import extra from "./map-places.generated.json";
import coords from "./eatery-coords.generated.json";
import type { Eatery } from "./jeju-restaurants";
import { showOf, type ScenePlace } from "./screen-places";

export type MapCategory = "film" | "nature" | "attractions" | "culture" | "food";

// 색은 지도 그림(MapLibre)이 CSS 변수를 못 읽어서 여기에 값으로 둡니다. film · nature 는 globals.css 의 primary · secondary 와 같은 값입니다.
export const MAP_CATEGORIES: { id: MapCategory; en: string; ko: string; color: string; icon: string }[] = [
  { id: "film", en: "Filming Locations", ko: "촬영지", color: "#f26b1d", icon: "🎬" },
  { id: "nature", en: "Nature", ko: "자연", color: "#0f766e", icon: "🌿" },
  { id: "attractions", en: "Attractions", ko: "명소", color: "#2563eb", icon: "📍" },
  { id: "culture", en: "Culture", ko: "문화", color: "#7c3aed", icon: "🏛" },
  { id: "food", en: "Food", ko: "음식", color: "#dc2626", icon: "🍜" },
];

export type MapPhoto = { src: string; author: string; license: string; page: string };

export type MapPlace = {
  id: string;
  category: MapCategory;
  en: string;
  ko?: string;
  lat: number;
  lng: number;
  area?: string;
  desc?: string;
  photo?: MapPhoto;
  work?: { ko: string; en: string }; // 관련 촬영 작품
  source: { label: string; url: string };
  coordSource?: { label: string; url: string };
};

type Extra = Omit<MapPlace, "work" | "coordSource">;

const CATEGORY_PRIORITY: Record<MapCategory, number> = { film: 0, food: 1, nature: 2, attractions: 3, culture: 4 };

/** 두 지점 사이 거리(m). 제주 위도에서 충분히 맞는 어림식 */
export function meters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  return Math.hypot((a.lat - b.lat) * 111000, (a.lng - b.lng) * 92500);
}

export function buildMapPlaces(films: ScenePlace[], eateries: Eatery[]): MapPlace[] {
  const all: MapPlace[] = [];

  for (const p of films) {
    if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng) || (p.lat === 0 && p.lng === 0)) continue;
    const show = showOf(p);
    all.push({
      id: p.id,
      category: "film",
      en: p.en,
      ko: p.ko,
      lat: p.lat,
      lng: p.lng,
      area: p.areaEn,
      desc: p.sceneEn || undefined,
      photo: p.photo ? { src: p.photo.src, author: p.photo.author, license: p.photo.license, page: p.photo.page } : undefined,
      work: show ? { ko: show.ko, en: show.en } : undefined,
      source: p.source,
    });
  }

  for (const e of eateries) {
    // 관리자가 DB 에 넣은 좌표가 먼저, 없으면 OSM 좌표 표. 둘 다 없으면 지도에 올리지 않습니다.
    const own = typeof e.lat === "number" && typeof e.lng === "number" ? { lat: e.lat, lng: e.lng } : null;
    const table = own ? undefined : coords.find((x) => x.id === e.id);
    const c = own ?? table;
    if (!c) continue; // 위치를 확인하지 못한 식당은 지도에 올리지 않습니다
    all.push({
      id: `food-${e.id}`,
      category: "food",
      en: e.en,
      ko: e.ko,
      lat: c.lat,
      lng: c.lng,
      area: e.areaEn,
      desc: e.noteEn,
      source: e.source,
      coordSource: table
        ? { label: "OpenStreetMap", url: table.osm }
        : { label: "Location added by admin", url: `https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lng}` },
    });
  }

  for (const x of extra as Extra[]) all.push(x);

  // 같은 장소가 여러 묶음에 있으면(예: 가파도 촬영지 · 자연, 시장 명소 · 음식) 우선순위가 높은 것 하나만 남깁니다.
  all.sort((a, b) => CATEGORY_PRIORITY[a.category] - CATEGORY_PRIORITY[b.category]);
  const kept: MapPlace[] = [];
  for (const p of all) {
    if (!kept.some((k) => k.id === p.id || meters(k, p) < 400)) kept.push(p);
  }
  return kept;
}

/** Google 지도 길찾기 주소(좌표로 목적지를 정하므로 이름 철자와 상관없이 그 자리로 갑니다) */
export function googleDirectionsUrl(p: { lat: number; lng: number }) {
  return `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&hl=en`;
}

/** 지도에 그릴 점들(GeoJSON). 고른 카테고리만 */
export function toFeatureCollection(places: MapPlace[], active: ReadonlySet<MapCategory>) {
  return {
    type: "FeatureCollection" as const,
    features: places
      .filter((p) => active.has(p.category))
      .map((p) => ({
        type: "Feature" as const,
        geometry: { type: "Point" as const, coordinates: [p.lng, p.lat] },
        properties: { id: p.id, category: p.category, en: p.en },
      })),
  };
}
