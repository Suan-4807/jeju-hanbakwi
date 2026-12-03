import { describe, expect, it } from "vitest";
import { canSend, HISTORY_LIMIT, MESSAGE_LIMIT, pickCards, toHistory, type ChatMessage } from "./chat";
import { JEJU_DISHES } from "./jeju-menu";
import { SCENE_PLACES } from "./screen-places";

describe("toHistory", () => {
  it("오류 안내는 빼고 최근 몇 개만 보낸다", () => {
    const messages: ChatMessage[] = Array.from({ length: 10 }, (_, i) => ({
      id: i,
      role: i % 2 ? "bot" : "user",
      text: `m${i}`,
    }));
    messages.push({ id: 99, role: "bot", text: "서버에 연결할 수 없어요", error: true });
    const h = toHistory(messages);
    expect(h).toHaveLength(HISTORY_LIMIT);
    expect(h.at(-1)).toEqual({ role: "bot", text: "m9" });
    expect(h.some((t) => t.text.includes("연결"))).toBe(false);
  });
});

describe("pickCards", () => {
  it("아는 id 만 순서대로 카드로 바꾼다", () => {
    const dish = JEJU_DISHES[1];
    const place = SCENE_PLACES[0];
    const cards = pickCards({ dish_ids: ["no-such", dish.id], place_ids: [place.id, "fake"] }, JEJU_DISHES, SCENE_PLACES);
    expect(cards.dishes.map((d) => d.id)).toEqual([dish.id]);
    expect(cards.places.map((p) => p.id)).toEqual([place.id]);
  });
});

describe("canSend", () => {
  it("빈 글과 너무 긴 글은 보내지 않는다", () => {
    expect(canSend("   ")).toBe(false);
    expect(canSend("halal?")).toBe(true);
    expect(canSend("a".repeat(MESSAGE_LIMIT + 1))).toBe(false);
  });
});
