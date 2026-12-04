"use client";

// 여행자 리뷰: 촬영지 · 음식 상세 창 맨 아래. 평균 별점 · 최근 리뷰 · 쓰기(별점 1~5 + 닉네임 + 코멘트).
// 로그인 없이 씁니다. 도배 막기(링크 지움 · 10분 3개)는 서버가 합니다.
import { Star } from "lucide-react";
import { Bi } from "@/components/Bi";
import { useConsent } from "@/hooks/useConsent";
import { useT } from "@/hooks/useLang";
import { useReviews } from "@/hooks/useReviews";
import { ConsentCheck } from "./ConsentCheck";
import { MAX_COMMENT, MAX_NICKNAME, reviewDate, starText, type ReviewKind } from "@/lib/reviews";

export function ReviewSection({ kind, target }: { kind: ReviewKind; target: string }) {
  const consent = useConsent();
  const r = useReviews(kind, target, consent.agreed);
  const { t } = useT();

  return (
    <section aria-label="여행자 리뷰 Traveler reviews" className="space-y-4 border-t border-night-line p-6">
      <h3 className="flex flex-wrap items-baseline gap-x-3 font-bold">
        <Bi ko="여행자 리뷰" en="Traveler reviews" />
        {r.status === "ready" && r.list.average !== null && (
          <span className="text-sm font-normal text-night-muted">
            <span className="text-primary">{starText(r.list.average)}</span> {r.list.average.toFixed(1)} · {r.list.count}
          </span>
        )}
      </h3>

      {/* 쓰기 */}
      <form
        className="space-y-3 rounded-md bg-night p-4 ring-1 ring-night-line"
        onSubmit={(e) => {
          e.preventDefault();
          void r.submit();
        }}
      >
        <div role="radiogroup" aria-label="별점 Rating" className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={r.rating === n}
              aria-label={`${n} / 5`}
              onClick={() => r.setRating(n)}
              className="rounded p-1 hover:bg-night-line"
            >
              <Star
                size={28}
                aria-hidden="true"
                className={n <= r.rating ? "fill-primary text-primary" : "text-night-muted"}
              />
            </button>
          ))}
        </div>
        <input
          value={r.nickname}
          onChange={(e) => r.setNickname(e.target.value)}
          maxLength={MAX_NICKNAME}
          placeholder={`${t("Nickname (optional)")} · 닉네임(선택)`}
          aria-label="닉네임 Nickname"
          className="w-full rounded-md bg-night-raised px-3 py-2 text-sm text-night-text outline-none ring-1 ring-night-line focus:ring-primary"
        />
        <textarea
          value={r.comment}
          onChange={(e) => r.setComment(e.target.value)}
          maxLength={MAX_COMMENT}
          rows={3}
          placeholder={`${t("Share your real experience")} · 솔직한 후기를 남겨 주세요`}
          aria-label="코멘트 Comment"
          className="w-full rounded-md bg-night-raised px-3 py-2 text-sm text-night-text outline-none ring-1 ring-night-line focus:ring-primary"
        />
        <ConsentCheck agreed={consent.agreed} onChange={consent.setAgreed} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-night-muted">
            {r.comment.length}/{MAX_COMMENT}
          </span>
          <button
            type="submit"
            disabled={!r.canSend}
            className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {r.sending ? <Bi ko="보내는 중…" en="Sending…" /> : <Bi ko="리뷰 남기기" en="Post review" />}
          </button>
        </div>
        {r.notice && (
          <p role="status" className={`text-sm ${r.notice.tone === "good" ? "text-secondary" : "text-primary"}`}>
            <Bi ko={r.notice.text.ko} en={r.notice.text.en} stacked />
          </p>
        )}
      </form>

      {/* 목록: 받는 중 · 실패 · 빈 목록 */}
      {r.status === "loading" && (
        <p className="text-sm text-night-muted">
          <Bi ko="리뷰를 불러오는 중…" en="Loading reviews…" />
        </p>
      )}
      {r.status === "error" && (
        <p className="text-sm text-night-muted">
          <Bi ko="리뷰를 불러올 수 없어요." en="Couldn't load reviews." />{" "}
          <button type="button" onClick={r.reload} className="underline">
            <Bi ko="다시 시도" en="Retry" />
          </button>
        </p>
      )}
      {r.status === "ready" && r.list.items.length === 0 && (
        <p className="text-sm text-night-muted">
          <Bi ko="아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요!" en="No reviews yet. Be the first!" />
        </p>
      )}
      {r.status === "ready" && r.list.items.length > 0 && (
        <ul className="space-y-3">
          {r.list.items.map((item) => (
            <li key={item.id} className="rounded-md bg-night p-3 ring-1 ring-night-line">
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span className="text-primary" aria-label={`${item.rating} / 5`}>
                  {starText(item.rating)}
                </span>
                <span className="font-bold">{item.nickname}</span>
                <span className="text-xs text-night-muted">{reviewDate(item.created_at)}</span>
              </p>
              {/* 쓴 사람의 글 그대로(번역하지 않음). 줄바꿈은 살립니다. */}
              <p className="mt-1 whitespace-pre-line break-words text-sm">{item.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
