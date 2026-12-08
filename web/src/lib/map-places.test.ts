import { describe, expect, it } from "vitest";
import { EATERIES } from "./jeju-restaurants";
import { buildMapPlaces, googleDirectionsUrl, MAP_CATEGORIES, meters, toFeatureCollection, type MapCategory } from "./map-places";
import { SCENE_PLACES } from "./screen-places";

const places = buildMapPlaces(SCENE_PLACES, EATERIES);
const JEJU = { south: 33.1, north: 33.6, west: 126.1, east: 127.0 };

describe("지도 장소", () => {
  it("다섯 카테고리가 모두 있고 촬영지 데이터는 그대로 들어간다", () => {
    for (const c of MAP_CATEGORIES) expect(places.some((p) => p.category === c.id)).toBe(true);
    // 같은 곳(400m 안)은 핀 하나로 합쳐집니다: 돌문화공원 · 물영아리오름은 재혼 황후 장면과 같은 곳이라 2개가 줄어듭니다
    expect(places.filter((p) => p.category === "film").length).toBe(SCENE_PLACES.length - 2);
  });

  it("모든 장소의 좌표가 제주도 안이고 id 가 겹치지 않는다", () => {
    for (const p of places) {
      expect(p.lat).toBeGreaterThan(JEJU.south);
      expect(p.lat).toBeLessThan(JEJU.north);
      expect(p.lng).toBeGreaterThan(JEJU.west);
      expect(p.lng).toBeLessThan(JEJU.east);
    }
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
  });

  it("같은 자리(400m 안)에 두 번 올라가지 않는다", () => {
    for (let i = 0; i < places.length; i++)
      for (let j = i + 1; j < places.length; j++) expect(meters(places[i], places[j])).toBeGreaterThanOrEqual(400);
  });

  it("없는 자료는 지어내지 않는다: 사진은 저작자와 라이선스가 함께 있을 때만", () => {
    for (const p of places) {
      if (p.photo) {
        expect(p.photo.author).not.toBe("");
        expect(p.photo.license).not.toBe("");
        expect(p.photo.page).toMatch(/^https:\/\//);
      }
      expect(p.source.url).toMatch(/^https:\/\//);
    }
  });

  it("좌표가 없는 촬영지(0,0)와 위치를 모르는 식당은 뺀다", () => {
    const bad = { ...SCENE_PLACES[0], id: "no-coords", lat: 0, lng: 0 };
    expect(buildMapPlaces([bad], []).some((p) => p.id === "no-coords")).toBe(false);
    expect(places.filter((p) => p.category === "food").length).toBeLessThan(EATERIES.length);
  });
});

describe("관리자가 넣은 식당 좌표", () => {
  const base = EATERIES[0];
  const find = (list: ReturnType<typeof buildMapPlaces>, id: string) => list.find((p) => p.id === `food-${id}`);

  it("DB 좌표가 있으면 그 자리에, 없으면 OSM 표 좌표를 쓴다", () => {
    const withOwn = buildMapPlaces([], [{ ...base, id: "admin-added", lat: 33.4996, lng: 126.5312 }]);
    const p = find(withOwn, "admin-added");
    expect(p).toMatchObject({ lat: 33.4996, lng: 126.5312 });
    expect(p?.coordSource?.label).toBe("Location added by admin");
    const fallback = find(buildMapPlaces([], [base]), base.id);
    expect(fallback?.coordSource?.label).toBe("OpenStreetMap");
  });

  it("좌표 표에 없는 새 식당도 좌표만 있으면 지도에 올라가고, 좌표가 없으면 안 올라간다", () => {
    expect(find(buildMapPlaces([], [{ ...base, id: "brand-new", lat: 33.3, lng: 126.4 }]), "brand-new")).toBeDefined();
    expect(find(buildMapPlaces([], [{ ...base, id: "brand-new" }]), "brand-new")).toBeUndefined();
  });
});

describe("지도 보조 함수", () => {
  it("고른 카테고리만 GeoJSON 으로 만든다", () => {
    const only = new Set<MapCategory>(["nature"]);
    const fc = toFeatureCollection(places, only);
    expect(fc.features.length).toBe(places.filter((p) => p.category === "nature").length);
    expect(fc.features.every((f) => f.properties.category === "nature")).toBe(true);
    expect(toFeatureCollection(places, new Set()).features).toHaveLength(0);
  });

  it("구글 길찾기 주소는 좌표로 목적지를 정한다", () => {
    expect(googleDirectionsUrl({ lat: 33.1, lng: 126.2 })).toContain("destination=33.1,126.2");
  });
});
