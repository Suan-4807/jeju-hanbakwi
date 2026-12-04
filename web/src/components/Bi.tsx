"use client";

// 한국어와 둘째 언어(오른쪽 위에서 고른 영어 · 중국어 · 일본어)를 함께 보여 주는 글자 조각.
// en 에는 영어를 넘기고, 중국어 · 일본어는 lib/i18n.ts 의 표에서 찾습니다(없으면 영어 그대로).
// 외국인 대상이라 고른 언어를 앞(크게), 한국어를 뒤(조금 작고 옅게)에 둡니다.
// 기본은 한 줄("English 한국어"), stacked 면 두 줄(둘째 언어 아래 한국어).
// "한국어 함께 보기"(오른쪽 위 언어 단추 안)가 꺼져 있으면 고른 언어만 보입니다(기본값: 화면이 덜 빽빽하게).
import { useT } from "@/hooks/useLang";

type Props = { ko: string; en: string; stacked?: boolean; className?: string };

export function Bi({ ko, en, stacked = false, className = "" }: Props) {
  const { t, htmlLang, showKo } = useT();
  const first = t(en);
  if (!showKo) return <span lang={htmlLang} className={className}>{first}</span>;
  if (stacked) {
    return (
      <span className={className}>
        <span lang={htmlLang} className="block">
          {first}
        </span>
        <span lang="ko" className="block text-[0.8em] font-normal opacity-75">
          {ko}
        </span>
      </span>
    );
  }
  return (
    <span className={className}>
      <span lang={htmlLang}>{first}</span>{" "}
      <span lang="ko" className="font-normal opacity-75">
        {ko}
      </span>
    </span>
  );
}

/** 둘째 언어 한 조각만 (예: 이름 아래 줄). 표에 없으면 영어 그대로. */
export function Tr({ en, className }: { en: string; className?: string }) {
  const { t, htmlLang } = useT();
  return (
    <span lang={htmlLang} className={className}>
      {t(en)}
    </span>
  );
}
