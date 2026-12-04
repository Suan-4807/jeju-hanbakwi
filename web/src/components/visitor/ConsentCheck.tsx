"use client";

// 개인정보 수집·이용 동의 체크 칸 + 요약 + 처리방침 링크. 리뷰 쓰기와 로그인 앞에 둡니다.
import { Bi } from "@/components/Bi";
import { CONSENT } from "@/lib/privacy";

type Props = { agreed: boolean; onChange: (value: boolean) => void };

export function ConsentCheck({ agreed, onChange }: Props) {
  return (
    <div className="space-y-1 rounded-md bg-night-raised p-3 text-xs ring-1 ring-night-line">
      <label className="flex cursor-pointer items-start gap-2 font-bold">
        <input type="checkbox" checked={agreed} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
        <Bi ko={CONSENT.label.ko} en={CONSENT.label.en} />
      </label>
      <p className="text-night-muted">
        <Bi ko={CONSENT.brief.ko} en={CONSENT.brief.en} />{" "}
        <a href="/privacy" target="_blank" rel="noreferrer" className="text-secondary underline">
          <Bi ko="처리방침 보기" en="Privacy policy" />
        </a>
      </p>
    </div>
  );
}
