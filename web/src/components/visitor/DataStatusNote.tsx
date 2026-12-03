// 서버에서 데이터를 받는 중 · 실패(다시 시도) · 빈 데이터 안내. 앱의 LoadingView · ErrorView · EmptyView 와 같은 역할입니다.
// 다 받았으면(ready) 아무것도 그리지 않습니다.
import { Loader2, RotateCw, SearchX } from "lucide-react";
import { Bi } from "@/components/Bi";
import type { DataStatus } from "@/hooks/useVisitorData";

export function DataStatusNote({ status, onRetry }: { status: DataStatus; onRetry: () => void }) {
  if (status === "ready") return null;
  return (
    <div role="status" className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-16 text-center text-night-muted">
      {status === "loading" && (
        <p className="flex items-center gap-2">
          <Loader2 className="animate-spin" size={20} aria-hidden="true" />
          <Bi ko="불러오는 중" en="Loading…" />
        </p>
      )}
      {status === "empty" && (
        <>
          <SearchX size={32} aria-hidden="true" />
          <Bi ko="아직 준비된 여행 정보가 없어요." en="No travel info yet." stacked />
        </>
      )}
      {status === "error" && (
        <>
          <Bi ko="서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요." en="Can't reach the server. Please try again soon." stacked />
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 font-bold text-white hover:bg-primary-dark"
          >
            <RotateCw size={16} aria-hidden="true" />
            <Bi ko="다시 시도" en="Retry" />
          </button>
        </>
      )}
    </div>
  );
}
