import { describe, expect, it } from "vitest";
import type { PlanAnswer } from "./plan";
import { addPlan, loadPlaceIds, loadPlans, MAX_SAVED_PLANS, removePlan, savePlaceIds, savePlans, toggleId } from "./saved";

function memory() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}
const answer: PlanAnswer = { source: "rule", summary_ko: "요약", summary_en: "sum", days: [{ day: 1, items: [] }], quota: { used: 1, limit: 3 } as never };

describe("찜", () => {
  it("켜면 맨 앞에 쌓이고, 다시 누르면 빠진다", () => {
    expect(toggleId([], "a")).toEqual(["a"]);
    expect(toggleId(["a"], "b")).toEqual(["b", "a"]);
    expect(toggleId(["b", "a"], "b")).toEqual(["a"]);
  });

  it("저장하고 다시 읽으면 같다. 저장소가 없거나 깨졌으면 빈 목록", () => {
    const s = memory();
    savePlaceIds(s, ["x", "y"]);
    expect(loadPlaceIds(s)).toEqual(["x", "y"]);
    expect(loadPlaceIds(null)).toEqual([]);
    s.setItem("jeju-saved-places", "{깨진");
    expect(loadPlaceIds(s)).toEqual([]);
  });
});

describe("나만의 일정", () => {
  it("더하면 맨 앞, 서버 쿼터 값은 저장하지 않는다", () => {
    const plans = addPlan([], answer, 2, 1000);
    expect(plans[0]).toMatchObject({ id: "p1000", days: 2, savedAt: 1000 });
    expect("quota" in plans[0].answer).toBe(false);
  });

  it(`최대 ${MAX_SAVED_PLANS}개, 넘으면 오래된 것부터 지운다`, () => {
    let plans = [] as ReturnType<typeof addPlan>;
    for (let i = 0; i < MAX_SAVED_PLANS + 3; i++) plans = addPlan(plans, answer, 1, i);
    expect(plans).toHaveLength(MAX_SAVED_PLANS);
    expect(plans[0].savedAt).toBe(MAX_SAVED_PLANS + 2);
  });

  it("지우기 · 저장 · 읽기", () => {
    const s = memory();
    const plans = addPlan(addPlan([], answer, 1, 1), answer, 3, 2);
    savePlans(s, removePlan(plans, "p1"));
    expect(loadPlans(s).map((p) => p.id)).toEqual(["p2"]);
  });

  it("모양이 틀린 항목은 걸러낸다", () => {
    const s = memory();
    s.setItem("jeju-saved-plans", JSON.stringify([{ id: 1 }, null, { id: "p1", savedAt: 1, days: 1, answer: { days: [] } }]));
    expect(loadPlans(s).map((p) => p.id)).toEqual(["p1"]);
  });
});
