// 하루: 챗봇 마스코트(제주 돌하르방). 그림 파일 없이 SVG 로 그려 어떤 크기에서도 선명합니다.
// 남의 그림을 따오지 않고 직접 그린 모양이라 저작권 걱정이 없습니다. 앱 tangerine.dart 와 같은 모양(64×64 칸).
// 색은 globals.css 의 토큰(stone 얼굴 · stone-dark 모자)을 씁니다. thinking 이면 살짝 통통 튑니다.
// full 이면 돌하르방 전체 모습(모자 · 얼굴 · 몸통 · 두 손 · 받침). 떠 있는 하루 버튼처럼 눈에 띄어야 할 곳에 씁니다.
export function Tangerine({ size = 48, thinking = false, full = false }: { size?: number; thinking?: boolean; full?: boolean }) {
  if (full) return <TangerineFull size={size} thinking={thinking} />;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={thinking ? "animate-bounce" : undefined}
    >
      {/* 귀와 얼굴(돌) */}
      <ellipse cx="13" cy="39" rx="3.5" ry="7" fill="var(--color-stone)" />
      <ellipse cx="51" cy="39" rx="3.5" ry="7" fill="var(--color-stone)" />
      <rect x="14" y="20" width="36" height="40" rx="15" fill="var(--color-stone)" />
      {/* 벙거지 모자: 둥근 윗부분 + 넓은 챙 */}
      <path d="M18 19 C18 5 46 5 46 19 Z" fill="var(--color-stone-dark)" />
      <rect x="8" y="16" width="48" height="8" rx="4" fill="var(--color-stone-dark)" />
      <ellipse cx="26" cy="11" rx="4" ry="2" fill="#fff" opacity="0.3" transform="rotate(-20 26 11)" />
      {/* 돌 구멍(현무암 느낌) */}
      <circle cx="38" cy="11" r="0.9" fill="#000" opacity="0.15" />
      <circle cx="16" cy="20" r="0.9" fill="#000" opacity="0.15" />
      <circle cx="47" cy="21" r="0.9" fill="#000" opacity="0.15" />
      {/* 얼굴: 눈 · 큰 코 · 볼 · 입 */}
      <circle cx="24" cy="35" r="2.6" fill="#2f2f33" />
      <circle cx="40" cy="35" r="2.6" fill="#2f2f33" />
      <circle cx="25" cy="34" r="0.9" fill="#fff" />
      <circle cx="41" cy="34" r="0.9" fill="#fff" />
      <ellipse cx="32" cy="42" rx="5" ry="6" fill="var(--color-stone-dark)" opacity="0.45" />
      <circle cx="19" cy="44" r="3" fill="#ff9a9a" opacity="0.7" />
      <circle cx="45" cy="44" r="3" fill="#ff9a9a" opacity="0.7" />
      <path d="M28 51 Q32 54.5 36 51" stroke="#2f2f33" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function TangerineFull({ size, thinking }: { size: number; thinking: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={thinking ? "animate-bounce" : undefined}>
      {/* 받침과 몸통 */}
      <rect x="16" y="56" width="32" height="6" rx="3" fill="var(--color-stone-dark)" />
      <rect x="14" y="31" width="36" height="27" rx="12" fill="var(--color-stone)" />
      {/* 두 손: 한 손은 가슴 위, 한 손은 배 아래(돌하르방 자세) */}
      <ellipse cx="23" cy="42" rx="4.5" ry="3.2" fill="var(--color-stone-dark)" opacity="0.5" />
      <ellipse cx="41" cy="48" rx="4.5" ry="3.2" fill="var(--color-stone-dark)" opacity="0.5" />
      {/* 귀와 얼굴 */}
      <ellipse cx="18" cy="24" rx="2.5" ry="5" fill="var(--color-stone)" />
      <ellipse cx="46" cy="24" rx="2.5" ry="5" fill="var(--color-stone)" />
      <rect x="19" y="13" width="26" height="21" rx="10" fill="var(--color-stone)" />
      {/* 벙거지 */}
      <path d="M21 13 C21 2 43 2 43 13 Z" fill="var(--color-stone-dark)" />
      <rect x="14" y="10" width="36" height="5" rx="2.5" fill="var(--color-stone-dark)" />
      {/* 눈 · 코 · 볼 · 입 */}
      <circle cx="27.5" cy="22" r="1.9" fill="#2f2f33" />
      <circle cx="36.5" cy="22" r="1.9" fill="#2f2f33" />
      <ellipse cx="32" cy="27" rx="2.8" ry="3.4" fill="var(--color-stone-dark)" opacity="0.45" />
      <circle cx="23.5" cy="27.5" r="2" fill="#ff9a9a" opacity="0.7" />
      <circle cx="40.5" cy="27.5" r="2" fill="#ff9a9a" opacity="0.7" />
      <path d="M29 31 Q32 33 35 31" stroke="#2f2f33" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
