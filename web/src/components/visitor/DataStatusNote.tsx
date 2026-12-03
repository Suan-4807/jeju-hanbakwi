// 데이터를 서버에서 받는 중인지, 서버에 연결하지 못해 웹에 든 데이터를 보여 주는지 알려 주는 작은 줄.
// 서버에서 잘 받았으면 아무것도 보여 주지 않습니다.
import { Bi } from "@/components/Bi";
import type { DataStatus } from "@/hooks/useVisitorData";

export function DataStatusNote({ status }: { status: DataStatus }) {
  if (status === "server") return null;
  return (
    <p role="status" className="mx-auto w-full max-w-6xl px-4 pt-2 text-xs text-night-muted">
      {status === "loading" ? (
        <Bi ko="서버에서 데이터를 불러오는 중…" en="Loading data from the server…" />
      ) : (
        <Bi
          ko="서버에 연결하지 못해 저장된 샘플 데이터를 보여 줘요."
          en="Couldn't reach the server, so we're showing saved sample data."
        />
      )}
    </p>
  );
}
