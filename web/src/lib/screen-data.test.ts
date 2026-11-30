// 촬영지 · 식당 데이터가 서로 맞는지 확인합니다. (손으로 적은 데이터라 오타로 연결이 끊기기 쉽습니다)
import { describe, expect, it } from "vitest";
import { JEJU_DISHES } from "./jeju-menu";
import { EATERIES, eateriesFor } from "./jeju-restaurants";
import { placesOfKind, SCENE_PLACES, SHOW_ROWS, SHOWS } from "./screen-places";

describe("촬영지 데이터", () => {
  it("모든 장소의 작품이 작품 목록에 있다", () => {
    const ids = new Set(SHOWS.map((s) => s.id));
    for (const p of SCENE_PLACES) expect(ids.has(p.showId)).toBe(true);
  });

  it("넷플릭스 · 드라마 · 영화 줄마다 장소가 하나 이상", () => {
    for (const row of SHOW_ROWS) expect(placesOfKind(row.kind).length).toBeGreaterThan(0);
  });

  it("줄을 모두 합치면 전체 장소와 같다 (빠지거나 겹치는 곳 없음)", () => {
    const total = SHOW_ROWS.reduce((n, row) => n + placesOfKind(row.kind).length, 0);
    expect(total).toBe(SCENE_PLACES.length);
  });

  it("사진은 위키미디어 주소이고 저작자·라이선스가 있다", () => {
    for (const p of SCENE_PLACES.filter((x) => x.photo)) {
      expect(p.photo!.src.startsWith("https://upload.wikimedia.org/")).toBe(true);
      expect(p.photo!.author).toBeTruthy();
      expect(p.photo!.license).toBeTruthy();
    }
  });
});

describe("식당 데이터", () => {
  it("식당이 가리키는 음식이 메뉴에 있다", () => {
    const ids = new Set(JEJU_DISHES.map((d) => d.id));
    for (const e of EATERIES) for (const id of e.dishIds) expect(ids.has(id)).toBe(true);
  });

  it("고기국수를 먹을 수 있는 곳", () => {
    expect(eateriesFor("gogi-guksu").map((e) => e.ko)).toEqual(["자매국수", "올래국수", "제주 국수문화거리"]);
  });

  it("소개된 곳이 없는 음식은 빈 목록 (화면은 네이버 지도 버튼만)", () => {
    expect(eateriesFor("bomal-sukhoe")).toEqual([]);
  });
});
