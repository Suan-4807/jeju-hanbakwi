import { describe, expect, it } from "vitest";
import { EATERIES } from "./jeju-restaurants";
import { buildMapPlaces, googleDirectionsUrl, MAP_CATEGORIES, meters, toFeatureCollection, type MapCategory } from "./map-places";
import { SCENE_PLACES } from "./screen-places";

const places = buildMapPlaces(SCENE_PLACES, EATERIES);
const JEJU = { south: 33.1, north: 33.6, west: 126.1, east: 127.0 };

describe("지도 장소", () => {
  it("다섯 카테고리가 모두 있고 촬영지 데이터는 그대로 들어간다", () => {
    for (const c of MAP_CATEGORIES) expect(places.some((p) => p.category === c.id)).toBe(true);
    expect(places.filter((p) => p.category === "film").length).toBe(SCENE_PLACES.length);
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
