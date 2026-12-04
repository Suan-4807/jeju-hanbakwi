// 떠 있는 단추(하루)가 내용을 가리지 않게: 아래로 스크롤하면 숨기고, 위로 올리거나 맨 위에 오면 다시 보입니다.
// 화면 없이 테스트하려고 계산만 따로 둡니다.
//
// 부드러운 스크롤은 한 번에 몇 픽셀씩 쪼개서 알려 주므로, "직전 값"이 아니라 "방향이 바뀐 자리(anchor)"에서
// 얼마나 움직였는지를 봅니다.

const TOP_ZONE = 40; // 이 높이 안에서는 늘 보임
const MIN_MOVE = 24; // 방향을 바꾼 자리에서 이만큼 움직여야 숨기거나 보임(손떨림 무시)

export type ScrollState = { hidden: boolean; anchor: number };

export const START_STATE: ScrollState = { hidden: false, anchor: 0 };

export function nextScroll(s: ScrollState, y: number): ScrollState {
  if (y < TOP_ZONE) return { hidden: false, anchor: y };
  if (s.hidden) {
    // 숨은 채 아래로 가는 동안 anchor 는 따라 내려가고, 위로 MIN_MOVE 올라오면 다시 보임
    return s.anchor - y > MIN_MOVE ? { hidden: false, anchor: y } : { hidden: true, anchor: Math.max(s.anchor, y) };
  }
  // 보이는 채 위로 가는 동안 anchor 는 따라 올라가고, 아래로 MIN_MOVE 내려가면 숨음
  return y - s.anchor > MIN_MOVE ? { hidden: true, anchor: y } : { hidden: false, anchor: Math.min(s.anchor, y) };
}
