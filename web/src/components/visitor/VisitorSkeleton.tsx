// 데이터를 받는 동안 보여 주는 회색 자리(스켈레톤): 큰 배너 하나 + 사진 줄 두 개. 실제 화면과 같은 자리라 들어올 때 덜 튑니다.
import { Bi } from "@/components/Bi";

const CARDS = [0, 1, 2, 3];

export function VisitorSkeleton() {
  return (
    <div role="status" aria-busy="true" className="animate-pulse">
      <span className="sr-only">
        <Bi ko="불러오는 중" en="Loading…" />
      </span>
      <div className="h-[420px] w-full bg-night-raised md:h-[56vh] md:max-h-[560px]" />
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 pt-8">
        {[0, 1].map((row) => (
          <div key={row} className="space-y-3">
            <div className="h-6 w-56 rounded bg-night-raised" />
            <div className="flex gap-2 overflow-hidden">
              {CARDS.map((c) => (
                <div key={c} className="aspect-video w-60 shrink-0 rounded-md bg-night-raised md:w-72" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
