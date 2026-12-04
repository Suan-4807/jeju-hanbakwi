"use client";

// 리뷰의 상태: 목록(받는 중 · 실패 · 빈 목록) · 쓰는 중인 별점 · 닉네임 · 코멘트 · 보내는 중 · 안내 글.
// 화면(ReviewSection)은 이 훅만 쓰고, 서버는 lib/api.ts 를 거쳐 부릅니다.
import { useCallback, useEffect, useState } from "react";
import { ApiError, fetchReviews, postReview } from "@/lib/api";
import type { Text } from "@/lib/brand";
import { canSubmitReview, type ReviewKind, type ReviewList } from "@/lib/reviews";

export type ReviewStatus = "loading" | "ready" | "error";

/** agreed: 개인정보 수집·이용 동의 체크 여부(동의해야 보낼 수 있음). */
export function useReviews(kind: ReviewKind, target: string, agreed: boolean) {
  const [list, setList] = useState<ReviewList>({ count: 0, average: null, items: [] });
  const [status, setStatus] = useState<ReviewStatus>("loading");
  const [attempt, setAttempt] = useState(0); // 늘리면 다시 받습니다

  const [rating, setRating] = useState(0);
  const [nickname, setNickname] = useState("");
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<{ tone: "good" | "bad"; text: Text } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchReviews(kind, target, controller.signal)
      .then((fresh) => {
        setList(fresh);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [kind, target, attempt]);

  const reload = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  const canSend = canSubmitReview(rating, comment, agreed) && !sending;

  async function submit() {
    if (!canSend) return;
    setSending(true);
    setNotice(null);
    try {
      await postReview({ kind, target, nickname: nickname.trim(), rating, comment, agreed });
      setRating(0);
      setComment("");
      setNotice({ tone: "good", text: { ko: "리뷰를 남겼어요. 고마워요!", en: "Thanks for your review!" } });
      reload();
    } catch (e) {
      const status = e instanceof ApiError ? e.status : 0;
      setNotice({
        tone: "bad",
        text:
          status === 429
            ? { ko: "리뷰를 너무 많이 남겼어요. 10분 뒤에 다시 남겨 주세요.", en: "Too many reviews. Please try again in 10 minutes." }
            : status === 422
              ? { ko: "코멘트를 적어 주세요. (링크는 지워져요)", en: "Please write a comment. (Links are removed.)" }
              : { ko: "서버에 연결할 수 없어요. 잠시 후 다시 해 주세요.", en: "Can't reach the server. Please try again soon." },
      });
    } finally {
      setSending(false);
    }
  }

  return { list, status, reload, rating, setRating, nickname, setNickname, comment, setComment, sending, canSend, submit, notice };
}
