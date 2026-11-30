// 여러 곳에서 반복해서 쓰는 Tailwind 클래스 묶음. 칩 모양을 바꾸려면 여기만 고치세요.

/** 어두운 화면용 칩. 고르면 흰 바탕에 검은 글자(영상 서비스의 장르 버튼처럼). */
export function chipDark(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-pill border px-3 py-1.5 text-sm font-medium transition-colors ${
    selected
      ? "border-night-text bg-night-text text-night"
      : "border-night-line bg-night-raised text-night-text hover:border-night-muted"
  }`;
}

/** 칩(테마 선택). selected 면 주황색으로 채워집니다. */
export function chip(selected: boolean) {
  return `inline-flex shrink-0 items-center rounded-pill border px-4 py-2 text-sm font-medium transition-colors ${
    selected
      ? "border-primary bg-primary text-white"
      : "border-line bg-surface text-ink hover:border-primary"
  }`;
}
