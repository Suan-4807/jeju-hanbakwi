// 리뷰의 자료 모양과 계산 — 화면 없이 테스트할 수 있게 순수 함수로 둡니다(reviews.test.ts).
// 서버 모양은 docs/api.md 의 /visitor/reviews 와 같습니다.

export type ReviewKind = "place" | "dish";
export type Review = { id: number; nickname: string; rating: number; comment: string; created_at: string };
export type ReviewList = { count: number; average: number | null; items: Review[] };

export const MAX_COMMENT = 500;
export const MAX_NICKNAME = 20;

/** 별점(1~5)을 고르고 코멘트를 적고 개인정보 동의를 했을 때만 보낼 수 있습니다. */
export function canSubmitReview(rating: number, comment: string, agreed: boolean): boolean {
  const text = comment.trim();
  return agreed && rating >= 1 && rating <= 5 && text.length > 0 && comment.length <= MAX_COMMENT;
}

/** 4 → "★★★★☆" */
export function starText(rating: number): string {
  const r = Math.max(0, Math.min(5, Math.round(rating)));
  return "★".repeat(r) + "☆".repeat(5 - r);
}

/** 서버 시각(ISO) → "2026-12-04" */
export function reviewDate(iso: string): string {
  return iso.slice(0, 10);
}
