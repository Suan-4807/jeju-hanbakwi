import { describe, expect, it } from "vitest";
import { canSubmitReview, reviewDate, starText } from "./reviews";

describe("리뷰 계산", () => {
  it("별점과 코멘트가 있어야 보낼 수 있다", () => {
    expect(canSubmitReview(5, "Great!", true)).toBe(true);
    expect(canSubmitReview(5, "Great!", false)).toBe(false); // 동의 안 함
    expect(canSubmitReview(0, "Great!", true)).toBe(false); // 별점을 안 고름
    expect(canSubmitReview(4, "   ", true)).toBe(false); // 빈칸만
    expect(canSubmitReview(4, "x".repeat(501), true)).toBe(false); // 너무 김
  });

  it("별 글자와 날짜", () => {
    expect(starText(4)).toBe("★★★★☆");
    expect(starText(4.5)).toBe("★★★★★"); // 평균은 반올림
    expect(reviewDate("2026-12-04T00:55:44.452317+00:00")).toBe("2026-12-04");
  });
});
