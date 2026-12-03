import { describe, expect, it } from "vitest";
import { looksLikeKey, maskKey, normalizeKey } from "./aiKey";

const fake = "AIza" + "x".repeat(35); // 모양만 흉내 낸 가짜 키

describe("내 키", () => {
  it("AI Studio 키 모양만 받는다", () => {
    expect(looksLikeKey(`  ${fake}  `)).toBe(true);
    expect(looksLikeKey("hello")).toBe(false);
    expect(looksLikeKey("AIza short")).toBe(false);
    expect(normalizeKey(`  ${fake} `)).toBe(fake);
  });

  it("화면에는 앞뒤 네 글자만 보인다", () => {
    expect(maskKey(fake)).toBe("AIza…xxxx");
    expect(maskKey("abc")).toBe("••••");
  });
});
