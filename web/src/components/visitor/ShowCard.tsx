// "이 화면을 보여 주세요" 카드. 한글을 못 읽어도 기사님께 화면을 내밀면 통하게 큰 글씨로 보여 줍니다.
// self-start: 옆 칸(길찾기 안내)이 길어도 카드가 같이 늘어나 흰 빈칸이 커지지 않게 내용 높이만 차지합니다.
// 어두운 화면 안에서도 밝은 흰 카드로 둡니다 — 다른 사람이 화면을 읽기 쉽게.
import { Bi } from "@/components/Bi";
import type { Text } from "@/lib/brand";

type Props = {
  label: Text; // 예: 기사님께 이 화면을 보여 주세요
  koBig: string; // 크게 보여 줄 한글
  koLines: string[]; // 기사님이 읽을 한글 문장
  lines: string[]; // 여행자가 읽을 영어 줄
};

export function ShowCard({ label, koBig, koLines, lines }: Props) {
  return (
    <div className="space-y-2 self-start rounded-card bg-surface p-4 text-ink">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        <Bi {...label} />
      </p>
      <p className="text-3xl font-extrabold leading-tight">{koBig}</p>
      <div className="space-y-1">
        {koLines.map((line) => (
          <p key={line} className="text-base font-semibold">
            {line}
          </p>
        ))}
      </div>
      <ul className="space-y-0.5 text-sm text-muted">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}
