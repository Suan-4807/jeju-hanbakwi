// 한국어와 영어를 함께 보여 주는 글자 조각. 외국인 여행자도 모든 문구를 읽을 수 있게 합니다.
// 기본은 한 줄("한국어 English"), stacked 면 두 줄(한국어 아래 영어). 영어는 조금 작고 옅게.
type Props = { ko: string; en: string; stacked?: boolean; className?: string };

export function Bi({ ko, en, stacked = false, className = "" }: Props) {
  if (stacked) {
    return (
      <span className={className}>
        <span className="block">{ko}</span>
        <span lang="en" className="block text-[0.8em] font-normal opacity-75">
          {en}
        </span>
      </span>
    );
  }
  return (
    <span className={className}>
      {ko}{" "}
      <span lang="en" className="font-normal opacity-75">
        {en}
      </span>
    </span>
  );
}
