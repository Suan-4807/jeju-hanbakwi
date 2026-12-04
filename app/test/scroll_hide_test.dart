import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/scroll_hide.dart';

ScrollHideState run(List<double> ys, [ScrollHideState s = const ScrollHideState()]) {
  for (final y in ys) {
    s = nextScroll(s, y);
  }
  return s;
}

void main() {
  test('맨 위 근처에서는 늘 보인다', () {
    expect(run([0, 10, 30]).hidden, false);
  });

  test('아래로 충분히 내려가면 숨는다(조금씩 쪼개져 와도)', () {
    expect(run([50, 60, 70, 80, 90, 100]).hidden, true);
  });

  test('손떨림 정도로는 숨지 않는다', () {
    expect(run([110, 105, 115], const ScrollHideState(anchor: 100)).hidden, false);
  });

  test('숨은 뒤 위로 올리면 다시 보인다', () {
    final hidden = run([100, 150, 200]);
    expect(hidden.hidden, true);
    expect(run([190, 180, 170], hidden).hidden, false);
  });

  test('숨은 채 맨 위로 가면 보인다', () {
    expect(run([300, 20], run([100, 200, 300])).hidden, false);
  });
}
