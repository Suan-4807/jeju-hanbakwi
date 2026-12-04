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
  // 동글동글한 만화 모양: 큰 벙거지 + 큰 얼굴 + 작은 몸통, 한 손에 귤을 들고 흔드는 모습
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={thinking ? "animate-bounce" : undefined}>
      {/* 발 */}
      <ellipse cx="25" cy="60" rx="6.5" ry="3.5" fill="var(--color-stone)" />
      <ellipse cx="39" cy="60" rx="6.5" ry="3.5" fill="var(--color-stone)" />
      {/* 양팔(한쪽은 번쩍) */}
      <path d="M22 46 L12 38" stroke="var(--color-stone)" strokeWidth="6" strokeLinecap="round" />
      <path d="M42 46 L53 34" stroke="var(--color-stone)" strokeWidth="6" strokeLinecap="round" />
      {/* 몸통 */}
      <rect x="20" y="40" width="24" height="19" rx="9" fill="var(--color-stone)" />
      {/* 귤 */}
      <circle cx="54" cy="30" r="4.5" fill="#ff8a1f" />
      <path d="M54 25.5 q2 -2 4 -1" stroke="#4caf50" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* 귀와 얼굴 */}
      <ellipse cx="12" cy="31" rx="3.5" ry="4.5" fill="var(--color-stone)" />
      <ellipse cx="52" cy="31" rx="3.5" ry="4.5" fill="var(--color-stone)" />
      <rect x="14" y="17" width="36" height="27" rx="13" fill="var(--color-stone)" />
      {/* 벙거지 */}
      <path d="M17 19 C17 4 47 4 47 19 Z" fill="var(--color-stone-dark)" />
      <rect x="8" y="15" width="48" height="7" rx="3.5" fill="var(--color-stone-dark)" />
      <ellipse cx="26" cy="10" rx="4" ry="2" fill="#fff" opacity="0.25" transform="rotate(-20 26 10)" />
      {/* 눈 · 코 · 볼 · 웃는 입 */}
      <circle cx="26" cy="30" r="1.9" fill="#2f2f33" />
      <circle cx="38" cy="30" r="1.9" fill="#2f2f33" />
      <ellipse cx="32" cy="35" rx="4.2" ry="3.2" fill="var(--color-stone-dark)" opacity="0.6" />
      <circle cx="21.5" cy="35.5" r="2.4" fill="#ff9a9a" opacity="0.7" />
      <circle cx="42.5" cy="35.5" r="2.4" fill="#ff9a9a" opacity="0.7" />
      <path d="M29 39.5 Q32 42 35 39.5" stroke="#2f2f33" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
