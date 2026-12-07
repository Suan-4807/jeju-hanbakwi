import { describe, expect, it } from "vitest";
import { defaultSelected, detailLines, resultSummary, show, toActions, type AiProposal } from "./admin-ai";

const base = { resource: "eateries" as const, data: {}, ok: true, error: null, label: "식당", changes: [] };
const create: AiProposal = { ...base, op: "create", id: "a", data: { name_ko: "식당", name_en: "Eat", note: "", lat: null, dish_ids: ["momguk"] } };
const update: AiProposal = { ...base, op: "update", id: "b", data: { area: "제주시" }, changes: [{ field: "area", before: "", after: "제주시" }] };
const del: AiProposal = { ...base, op: "delete", id: "c" };
const bad: AiProposal = { ...base, op: "create", id: "d", ok: false, error: "이미 있는 id 예요" };

describe("AI 도우미 순수 함수", () => {
  it("처음에는 저장 가능한 추가·수정만 체크하고 삭제와 실패는 체크하지 않는다", () => {
    expect(defaultSelected([create, update, del, bad])).toEqual([true, true, false, false]);
  });

  it("체크한 것만, 검사 결과 칸 없이 보낸다(실패한 것은 체크해도 안 보냄)", () => {
    const actions = toActions([create, update, del, bad], [true, false, true, true]);
    expect(actions).toEqual([
      { op: "create", resource: "eateries", id: "a", data: create.data },
      { op: "delete", resource: "eateries", id: "c", data: {} },
    ]);
    expect(Object.keys(actions[0])).not.toContain("ok");
  });

  it("미리 보기 줄: 수정은 이전→이후, 추가는 값이 있는 칸만, 삭제는 없음", () => {
    expect(detailLines(update)).toEqual(["area: (비어 있음) → 제주시"]);
    expect(detailLines(create)).toEqual(["name_ko: 식당", "name_en: Eat", "dish_ids: momguk"]);
    expect(detailLines(del)).toEqual([]);
  });

  it("값 보여 주기: 빈 값 · 목록 · 긴 글", () => {
    expect(show(null)).toBe("(비어 있음)");
    expect(show([])).toBe("(비어 있음)");
    expect(show(["a", "b"])).toBe("a, b");
    expect(show("가".repeat(100)).length).toBe(78);
  });

  it("결과 요약", () => {
    expect(resultSummary([{ ok: true, error: null }, { ok: true, error: null }])).toBe("2개를 저장했어요.");
    expect(resultSummary([{ ok: true, error: null }, { ok: false, error: "x" }])).toBe("1개 저장, 1개 실패했어요.");
  });
});
