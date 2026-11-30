import { describe, expect, it } from "vitest";
import { JEJU_DISHES } from "./jeju-menu";
import { EMPTY_PREFS, filterDishes, isHalalFriendly, toggle } from "./menu-filter";

const ids = (prefs: Partial<typeof EMPTY_PREFS>) =>
  filterDishes(JEJU_DISHES, { ...EMPTY_PREFS, ...prefs }).map((d) => d.id);
const dish = (id: string) => JEJU_DISHES.find((d) => d.id === id)!;

describe("filterDishes — 체크리스트로 고르기", () => {
  it("아무것도 고르지 않으면 전부", () => {
    expect(ids({})).toHaveLength(JEJU_DISHES.length);
  });

  it("할랄: 돼지고기 · 맛술이 든 음식은 빠진다", () => {
    const list = ids({ halal: true });
    expect(list).not.toContain("momguk");
    expect(list).not.toContain("heukdwaeji");
    expect(list).not.toContain("galchi-jorim"); // 맛술
    expect(list).toContain("jeonbok-juk");
  });

  it("비건: 빙떡 · 오메기떡 · 감귤만", () => {
    expect(ids({ vegan: true }).sort()).toEqual(["bingtteok", "gamgyul", "omegi-tteok"]);
  });

  it("안 매운 것만: 갈치조림 · 오분자기뚝배기는 빠진다", () => {
    const list = ids({ noSpicy: true });
    expect(list).not.toContain("galchi-jorim");
    expect(list).not.toContain("obunjagi-ttukbaegi");
  });

  it("메밀 알레르기: 몸국과 빙떡이 빠진다", () => {
    const list = ids({ avoid: ["buckwheat"] });
    expect(list).not.toContain("momguk");
    expect(list).not.toContain("bingtteok");
  });

  it("취향은 하나라도 맞으면 보여 준다", () => {
    expect(ids({ tastes: ["noodle"] })).toEqual(["gogi-guksu", "bomal-kalguksu"]);
    expect(ids({ tastes: ["noodle", "snack"] })).toEqual([
      "gogi-guksu",
      "bomal-kalguksu",
      "bomal-sukhoe",
      "bingtteok",
      "omegi-tteok",
      "gamgyul",
    ]);
  });

  it("조건이 겹쳐 하나도 안 남을 수 있다 (화면은 '없음' 안내)", () => {
    expect(ids({ vegan: true, tastes: ["meat"] })).toEqual([]);
  });
});

describe("isHalalFriendly", () => {
  it("오분자기뚝배기는 돼지고기·육류·맛술이 없다", () => {
    expect(isHalalFriendly(dish("obunjagi-ttukbaegi"))).toBe(true);
  });

  it("돼지고기가 없어도 다른 육류가 있으면 빠진다", () => {
    expect(isHalalFriendly({ ...dish("galchi-gui"), otherMeat: true })).toBe(false);
  });
});

describe("메뉴 데이터", () => {
  it("제주 7대 향토음식이 정확히 7개", () => {
    expect(JEJU_DISHES.filter((d) => d.official7).map((d) => d.ko).sort()).toEqual(
      ["갈치국", "고기국수", "빙떡", "성게국", "옥돔구이", "자리물회", "한치물회"].sort(),
    );
  });

  it("id 가 겹치지 않는다", () => {
    expect(new Set(JEJU_DISHES.map((d) => d.id)).size).toBe(JEJU_DISHES.length);
  });

  it("모든 메뉴에 사진이 있고, 저작자 · 라이선스 · 영어 설명이 함께 있다", () => {
    for (const d of JEJU_DISHES) {
      expect(d.photo.src.startsWith("https://upload.wikimedia.org/")).toBe(true);
      expect(d.photo.author).toBeTruthy();
      expect(d.photo.license).toBeTruthy();
      expect(d.aboutEn).toBeTruthy();
    }
  });
});

describe("toggle", () => {
  it("있으면 빼고 없으면 넣는다", () => {
    expect(toggle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  });
});
