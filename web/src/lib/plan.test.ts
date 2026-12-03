import { describe, expect, it } from "vitest";
import { addExample, planPlaceIds, planRows, PLAN_MESSAGE_LIMIT, type PlanAnswer } from "./plan";
import type { JejuDish } from "./jeju-menu";
import type { ScenePlace } from "./screen-places";

const place = { id: "gapado", ko: "가파도" } as ScenePlace;
const dish = { id: "momguk", ko: "몸국" } as JejuDish;

const answer: PlanAnswer = {
  source: "ai",
  summary_ko: "",
  summary_en: "",
  days: [
    {
      day: 1,
      items: [
        { time: "morning", kind: "place", id: "gapado", note_ko: "배", note_en: "Ferry" },
        { time: "lunch", kind: "dish", id: "momguk", note_ko: "", note_en: "" },
        { time: "afternoon", kind: "place", id: "unknown", note_ko: "", note_en: "" },
      ],
    },
  ],
};

describe("촬영지 플래너", () => {
  it("일정 칸을 받은 데이터로 바꾸고, 없는 id 는 뺀다", () => {
    const rows = planRows(answer.days[0], [place], [dish]);
    expect(rows.map((r) => r.kind)).toEqual(["place", "dish"]);
    expect(rows[0]).toMatchObject({ time: "morning", place, note: { ko: "배", en: "Ferry" } });
    expect(rows[1]).toMatchObject({ time: "lunch", dish });
  });

  it("일정의 촬영지 id 만 모은다", () => {
    expect(planPlaceIds(answer)).toEqual(["gapado", "unknown"]);
  });

  it("예시는 쉼표로 이어 붙이고, 겹치면 그대로, 길면 자른다", () => {
    expect(addExample("", "비건이에요")).toBe("비건이에요");
    expect(addExample("부모님과", "비건이에요")).toBe("부모님과, 비건이에요");
    expect(addExample("비건이에요", "비건이에요")).toBe("비건이에요");
    expect(addExample("가".repeat(299), "비건이에요")).toHaveLength(PLAN_MESSAGE_LIMIT);
  });
});
