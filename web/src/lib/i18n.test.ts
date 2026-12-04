import { describe, expect, it } from "vitest";
import { CHAT_COPY, NAV_ITEMS, PLANNER_COPY, VISITOR_COPY } from "./brand";
import { DICT, LANGS, driverText, ferryRideText, ferryText, isLang, translate, walkText } from "./i18n";
import { PLAN_EXAMPLES, TIME_LABEL } from "./plan";
import { FEATURES, START_POINTS } from "./visitor-sample";

describe("언어 선택", () => {
  it("영어 · 중국어 · 일본어 세 가지", () => {
    expect(LANGS.map((l) => l.id)).toEqual(["en", "zh", "ja"]);
    expect(isLang("ja")).toBe(true);
    expect(isLang("ko")).toBe(false);
    expect(isLang(null)).toBe(false);
  });

  it("영어 문장을 열쇠로 찾고, 표에 없으면 영어 그대로", () => {
    expect(translate("AI Trip Planner", "en")).toBe("AI Trip Planner");
    expect(translate("AI Trip Planner", "zh")).toBe("AI 旅行规划");
    expect(translate("AI Trip Planner", "ja")).toBe("AI 旅行プランナー");
    expect(translate("Jinju Sikdang", "ja")).toBe("Jinju Sikdang"); // 식당 이름은 그대로
  });

  it("표의 모든 줄에 중국어 · 일본어가 비어 있지 않다", () => {
    for (const [en, tr] of Object.entries(DICT)) {
      expect(tr.zh.trim(), en).not.toBe("");
      expect(tr.ja.trim(), en).not.toBe("");
    }
  });

  it("메뉴 · 카테고리 · 화면 문구는 빠짐없이 번역되어 있다", () => {
    const short = (s: string) => s.length <= 120; // 긴 안내문도 대부분 있지만, 짧은 문구는 꼭
    const texts = [
      ...NAV_ITEMS.map((n) => n.en),
      ...NAV_ITEMS.map((n) => n.short.en),
      ...FEATURES.map((f) => f.en),
      ...Object.values(TIME_LABEL).map((t) => t.en),
      ...PLAN_EXAMPLES.map((e) => e.en),
      ...START_POINTS.map((p) => p.en),
      ...[VISITOR_COPY, PLANNER_COPY, CHAT_COPY].flatMap((copy) =>
        Object.values(copy)
          .filter((v): v is { ko: string; en: string } => typeof v === "object" && v !== null && "en" in v)
          .map((v) => v.en),
      ),
    ].filter(short);
    const missing = texts.filter((en) => !DICT[en]);
    expect(missing).toEqual([]);
  });

  it("숫자 · 이름이 들어가는 길찾기 문장", () => {
    expect(walkText(12, "en")).toBe("About 12 min on foot — walkable");
    expect(walkText(12, "zh")).toContain("12");
    expect(ferryText("加波岛", "云津港", "zh")).toContain("加波岛");
    expect(ferryText("Gapado Island", "Unjin Port", "ja")).toContain("Unjin Port");
    expect(driverText("城山日出峰", "ja")).toBe("城山日出峰までお願いします。");
    expect(driverText("Gapado Island", "en")).toBe("Please take me to Gapado Island.");
    expect(ferryRideText("加波岛", "zh")).toContain("加波岛");
  });
});
