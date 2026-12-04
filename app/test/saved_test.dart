import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/saved.dart';
import 'package:jeju_hanbakwi/visitor_plan.dart';

const plan = VisitorPlan(source: 'rule', summaryKo: '요약', summaryEn: 'sum', days: [
  PlanDay(day: 1, items: [PlanItem(time: 'morning', kind: 'place', id: 'a', noteKo: '가', noteEn: 'go')]),
]);

void main() {
  test('찜: 켜면 맨 앞에 쌓이고 다시 누르면 빠진다', () {
    expect(toggledId([], 'a'), ['a']);
    expect(toggledId(['a'], 'b'), ['b', 'a']);
    expect(toggledId(['b', 'a'], 'b'), ['a']);
  });

  test('저장하고 새로 켜도 찜과 일정이 남는다', () async {
    final pv = MemoryKeyVault();
    final lv = MemoryKeyVault();
    final s = SavedStore(pv, lv);
    await s.togglePlace('x');
    await s.addPlan(plan);
    final again = SavedStore(pv, lv);
    await again.load();
    expect(again.isSaved('x'), isTrue);
    expect(again.plans.single.plan.days.single.items.single.id, 'a');
    expect(again.hasPlan(plan), isTrue);
  });

  test('같은 일정은 또 저장하지 않고, 최대 개수를 넘기면 오래된 것부터 지운다', () async {
    final s = SavedStore();
    await s.addPlan(plan);
    await s.addPlan(plan);
    expect(s.plans, hasLength(1));
    var list = <SavedPlan>[];
    for (var i = 0; i < maxSavedPlans + 3; i++) {
      list = withPlan(list, plan, i);
    }
    expect(list, hasLength(maxSavedPlans));
    expect(list.first.savedAt, maxSavedPlans + 2);
  });

  test('지우기, 깨진 저장값은 빈 목록', () async {
    final s = SavedStore();
    await s.addPlan(plan);
    await s.removePlan(s.plans.single.id);
    expect(s.plans, isEmpty);
    final bad = MemoryKeyVault()..write('{깨진');
    final b = SavedStore(bad, bad);
    await b.load();
    expect(b.placeIds, isEmpty);
    expect(b.plans, isEmpty);
  });
}
