// 촬영지 · 식당 데이터가 서로 맞는지 확인합니다. (손으로 적은 데이터라 오타로 연결이 끊기기 쉽습니다)
import { describe, expect, it } from "vitest";
import { JEJU_DISHES } from "./jeju-menu";
import { EATERIES, eateriesFor, needsMenuCheck } from "./jeju-restaurants";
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

  it("모든 촬영지에 사진이 있다", () => {
    expect(SCENE_PLACES.filter((p) => !p.photo).map((p) => p.ko)).toEqual([]);
  });

  it("모든 촬영지에 영어 장면 설명과 출처가 있다", () => {
    for (const p of SCENE_PLACES) {
      expect(p.sceneEn).toBeTruthy();
      expect(p.source.url.startsWith("https://")).toBe(true);
    }
  });

  it("id 가 겹치지 않는다", () => {
    expect(new Set(SCENE_PLACES.map((p) => p.id)).size).toBe(SCENE_PLACES.length);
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

  it("식당이 메뉴 확인용으로 가리키는 음식도 메뉴에 있다", () => {
    const ids = new Set(JEJU_DISHES.map((d) => d.id));
    for (const e of EATERIES) for (const id of e.checkMenu ?? []) expect(ids.has(id)).toBe(true);
  });

  it("모든 음식에 먹을 수 있는 곳 후보가 1곳 이상 (화면에 보이는 1~4곳은 assignEateries 가 고름)", () => {
    for (const d of JEJU_DISHES) expect(eateriesFor(d.id).length, d.ko).toBeGreaterThanOrEqual(1);
  });

  it("모든 식당에 출처 주소와 영어 소개가 있다", () => {
    for (const e of EATERIES) {
      expect(e.source.url.startsWith("https://")).toBe(true);
      expect(e.noteEn).toBeTruthy();
      expect(e.areaEn).toBeTruthy();
    }
  });

  it("고기국수를 먹을 수 있는 곳", () => {
    expect(eateriesFor("gogi-guksu").map((e) => e.ko)).toEqual(["자매국수", "올래국수", "제주 국수문화거리", "가시아방국수"]);
  });

  it("메뉴 확인이 필요한 곳은 확인된 곳 뒤에, 표시와 함께", () => {
    const list = eateriesFor("bomal-sukhoe");
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((e) => needsMenuCheck(e, "bomal-sukhoe"))).toBe(true);
    expect(needsMenuCheck(EATERIES.find((e) => e.id === "jamae-guksu")!, "gogi-guksu")).toBe(false);
  });
});
