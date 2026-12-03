"use client";

// 한국어와 둘째 언어(오른쪽 위에서 고른 영어 · 중국어 · 일본어)를 함께 보여 주는 글자 조각.
// en 에는 영어를 넘기고, 중국어 · 일본어는 lib/i18n.ts 의 표에서 찾습니다(없으면 영어 그대로).
// 기본은 한 줄("한국어 English"), stacked 면 두 줄(한국어 아래 둘째 언어). 둘째 언어는 조금 작고 옅게.
import { useT } from "@/hooks/useLang";

type Props = { ko: string; en: string; stacked?: boolean; className?: string };

export function Bi({ ko, en, stacked = false, className = "" }: Props) {
  const { t, htmlLang } = useT();
  const second = t(en);
  if (stacked) {
    return (
      <span className={className}>
        <span className="block">{ko}</span>
        <span lang={htmlLang} className="block text-[0.8em] font-normal opacity-75">
          {second}
        </span>
      </span>
    );
  }
  return (
    <span className={className}>
      {ko}{" "}
      <span lang={htmlLang} className="font-normal opacity-75">
        {second}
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
