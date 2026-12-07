import { describe, expect, it } from "vitest";
import { fromForm, missingFields, toForm } from "./admin";

describe("admin 폼 변환", () => {
  it("서버 줄 → 폼 → 서버 줄로 돌아와도 같다(식당)", () => {
    const row = { source_id: "e1", name_ko: "식당", name_en: "Eat", kind: "market", area: "", area_en: "", lat: 33.4, lng: 126.5, dish_ids: ["momguk", "gogi-guksu"], check_menu: [], note: "", note_en: "", source_label: "", source_url: "" };
    expect(fromForm("eateries", toForm("eateries", row))).toEqual(row);
  });

  it("비운 숫자는 null, 목록은 쉼표로 나눠 빈 것을 뺀다", () => {
    const values = toForm("eateries", { source_id: "e1", name_ko: "a", name_en: "b", kind: "stall" });
    values.dish_ids = " momguk , ,gogi-guksu ";
    const body = fromForm("eateries", values);
    expect(body.lat).toBeNull();
    expect(body.dish_ids).toEqual(["momguk", "gogi-guksu"]);
  });

  it("새로 만들 때 기본값: 선택은 첫 값, 맵기 0, 체크 꺼짐", () => {
    const v = toForm("dishes");
    expect(v.spicy).toBe("0");
    expect(v.pork).toBe(false);
    expect(fromForm("dishes", v).spicy).toBe(0);
    expect(toForm("places").show_kind).toBe("netflix");
  });

  it("선택 사진 · 영상 칸은 비우면 null, 다른 글 칸은 빈 글", () => {
    const body = fromForm("places", toForm("places"));
    expect(body.video_youtube_id).toBeNull();
    expect(body.scene).toBe("");
  });

  it("빠진 필수 칸 · 숫자 아닌 글을 알려 준다", () => {
    const v = toForm("places");
    v.lat = "abc";
    const bad = missingFields("places", v);
    expect(bad.some((b) => b.includes("id"))).toBe(true);
    expect(bad.some((b) => b.includes("Latitude"))).toBe(true);
    expect(missingFields("places", { ...v, source_id: "x-1", show_ko: "a", show_en: "b", title_ko: "c", title_en: "d", lat: "33.4" })).toEqual([]);
  });
});
