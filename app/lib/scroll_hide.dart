// 떠 있는 하루 버튼이 내용을 가리지 않게: 아래로 스크롤하면 숨기고, 위로 올리거나 맨 위에 오면 다시 보입니다.
// 화면 없이 테스트하려고 계산만 따로 둡니다(웹 lib/scroll-hide.ts 와 같은 규칙).
//
// 부드러운 스크롤은 몇 픽셀씩 쪼개서 알려 주므로 "직전 값"이 아니라 "방향이 바뀐 자리(anchor)"에서
// 얼마나 움직였는지를 봅니다.
import 'dart:math' as math;

const double scrollTopZone = 40; // 이 높이 안에서는 늘 보임
const double scrollMinMove = 24; // 방향을 바꾼 자리에서 이만큼 움직여야 숨기거나 보임(손떨림 무시)

class ScrollHideState {
  const ScrollHideState({this.hidden = false, this.anchor = 0});
  final bool hidden;
  final double anchor;
}

ScrollHideState nextScroll(ScrollHideState s, double y) {
  if (y < scrollTopZone) return ScrollHideState(anchor: y);
  if (s.hidden) {
    return s.anchor - y > scrollMinMove
        ? ScrollHideState(anchor: y)
        : ScrollHideState(hidden: true, anchor: math.max(s.anchor, y));
  }
  return y - s.anchor > scrollMinMove
      ? ScrollHideState(hidden: true, anchor: y)
      : ScrollHideState(anchor: math.min(s.anchor, y));
}
