// 테마 칩 가로 스크롤. selected 가 있으면 그 칩이 주황색으로 표시됩니다.
// 칩 글자는 한국어와 영어를 함께 보여 줍니다(영어 이름은 brand.ts 의 THEME_EN).
import { THEME_EN } from "@/lib/brand";
import { Bi } from "./Bi";
import { chip } from "./ui";

type Props = { themes: string[]; selected?: string; onSelect: (theme: string) => void };

export function ThemeChips({ themes, selected, onSelect }: Props) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="테마 Themes">
      {themes.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-pressed={selected === theme}
          // 이미 선택된 칩을 다시 누르면 선택이 풀립니다(빈 글자 전달)
          onClick={() => onSelect(selected === theme ? "" : theme)}
          className={chip(selected === theme)}
        >
          {THEME_EN[theme] ? <Bi ko={theme} en={THEME_EN[theme]} /> : theme}
        </button>
      ))}
    </div>
  );
}
