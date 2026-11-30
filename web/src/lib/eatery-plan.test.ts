// 음식별 식당 나누기: 음식마다 1~4곳, 같은 식당은 되도록 한 음식에만.
import { describe, expect, it } from "vitest";
import { JEJU_DISHES } from "./jeju-menu";
import { assignEateries, EATERIES, type Eatery } from "./jeju-restaurants";

const plan = assignEateries(JEJU_DISHES.map((d) => d.id));

describe("assignEateries — 실제 데이터", () => {
  it("모든 음식에 1~4곳", () => {
    for (const d of JEJU_DISHES) {
      const n = plan.get(d.id)!.length;
      expect(n, d.ko).toBeGreaterThanOrEqual(1);
      expect(n, d.ko).toBeLessThanOrEqual(4);
    }
  });

  it("고른 곳은 모두 그 음식을 판다고 소개된 곳(또는 메뉴 확인 대상)", () => {
    for (const [dishId, list] of plan) {
      for (const e of list) expect(e.dishIds.includes(dishId) || e.checkMenu?.includes(dishId)).toBe(true);
    }
  });

  it("한 식당이 세 음식 이상에 겹쳐 나오지 않는다", () => {
    const count = new Map<string, number>();
    for (const list of plan.values()) for (const e of list) count.set(e.ko, (count.get(e.ko) ?? 0) + 1);
    const over = [...count].filter(([, n]) => n > 2);
    expect(over).toEqual([]);
  });

  it("겹치는 식당이 전체의 4분의 1이 안 된다", () => {
    const all = [...plan.values()].flat();
    const distinct = new Set(all.map((e) => e.id)).size;
    expect(all.length - distinct).toBeLessThan(all.length / 4);
  });

  it("데이터의 모든 식당 id 가 겹치지 않는다", () => {
    expect(new Set(EATERIES.map((e) => e.id)).size).toBe(EATERIES.length);
  });
});

describe("assignEateries — 규칙", () => {
  const shop = (id: string, dishIds: string[], kind: Eatery["kind"] = "restaurant"): Eatery => ({
    id, ko: id, en: id, kind, area: "", areaEn: "", dishIds, note: "", noteEn: "",
    source: { label: "", url: "https://example.com" },
  });

  it("후보가 적은 음식이 먼저 차지한다", () => {
    const list = [shop("a", ["x", "y"]), shop("b", ["y"])];
    const p = assignEateries(["x", "y"], list, 4, 1);
    expect(p.get("x")!.map((e) => e.id)).toEqual(["a"]);
    expect(p.get("y")!.map((e) => e.id)).toEqual(["b"]);
  });

  it("모자라면 이미 쓴 곳을 빌려 최소 개수를 채운다", () => {
    const list = [shop("a", ["x", "y"])];
    const p = assignEateries(["x", "y"], list, 4, 1);
    expect(p.get("x")!.length).toBe(1);
    expect(p.get("y")!.length).toBe(1);
  });

  it("식당이 시장보다 먼저", () => {
    const list = [shop("m", ["x"], "market"), shop("r", ["x"])];
    expect(assignEateries(["x"], list).get("x")!.map((e) => e.id)).toEqual(["r", "m"]);
  });
});
