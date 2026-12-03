// 귤이: 챗봇 마스코트(주황 귤). 그림 파일 없이 SVG 로 그려 어떤 크기에서도 선명합니다.
// 색은 globals.css 의 토큰(tangerine 연한 주황 · secondary 틸 잎)을 씁니다. thinking 이면 살짝 통통 튑니다.
export function Tangerine({ size = 48, thinking = false }: { size?: number; thinking?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={thinking ? "animate-bounce" : undefined}
    >
      {/* 잎과 꼭지 */}
      <path d="M32 14 C30 8 34 5 36 4" stroke="var(--color-secondary)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M34 11 C40 4 50 6 52 10 C46 14 38 14 34 11 Z" fill="var(--color-secondary)" />
      {/* 귤 몸통 */}
      <circle cx="32" cy="37" r="23" fill="var(--color-tangerine)" />
      <ellipse cx="24" cy="27" rx="6" ry="3.5" fill="#fff" opacity="0.35" transform="rotate(-25 24 27)" />
      {/* 귤껍질 점 */}
      <circle cx="45" cy="30" r="1" fill="var(--color-tangerine-dark)" />
      <circle cx="47" cy="44" r="1" fill="var(--color-tangerine-dark)" />
      <circle cx="18" cy="46" r="1" fill="var(--color-tangerine-dark)" />
      {/* 얼굴 */}
      <circle cx="25" cy="37" r="2.6" fill="#3b2412" />
      <circle cx="39" cy="37" r="2.6" fill="#3b2412" />
      <circle cx="26" cy="36" r="0.9" fill="#fff" />
      <circle cx="40" cy="36" r="0.9" fill="#fff" />
      <circle cx="20" cy="43" r="3" fill="#ff9a9a" opacity="0.7" />
      <circle cx="44" cy="43" r="3" fill="#ff9a9a" opacity="0.7" />
      <path d="M28 43 Q32 47 36 43" stroke="#3b2412" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}
