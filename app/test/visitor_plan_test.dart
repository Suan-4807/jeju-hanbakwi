// 촬영지 여행 플래너(서버 POST /visitor/plan)의 순수 함수 · 컨트롤러 · 화면 테스트. 가짜 API 로 돌립니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/controllers/visitor_planner_controller.dart';
import 'package:jeju_hanbakwi/screens/visitor/visitor_planner_screen.dart';
import 'package:jeju_hanbakwi/visitor_plan.dart';

import 'visitor_support.dart';

const _plan = VisitorPlan(
  source: 'rule',
  summaryKo: '간단 일정',
  summaryEn: 'Simple plan',
  days: [
    PlanDay(day: 1, items: [
      PlanItem(time: 'morning', kind: 'place', id: 'gapado', noteKo: '배 타고', noteEn: 'By ferry'),
      PlanItem(time: 'lunch', kind: 'dish', id: 'momguk'),
      PlanItem(time: 'afternoon', kind: 'place', id: 'no-such-place'),
    ]),
  ],
);

/// 일정을 정해 두는 가짜 서버. [fail] 이면 서버가 꺼진 것처럼 굽니다.
class PlanFakeApi extends VisitorFakeApi {
  PlanFakeApi({this.fail = false});
  final bool fail;
  final sent = <(int, String)>[];

  @override
  Future<VisitorPlan> visitorPlan({required int days, String message = ''}) async {
    sent.add((days, message));
    if (fail) throw const ApiException('서버에 연결할 수 없어요.');
    return _plan;
  }
}

void main() {
  test('서버 응답을 읽는다', () {
    final plan = VisitorPlan.fromJson({
      'source': 'ai',
      'summary_ko': '요약',
      'days': [
        {
          'day': 1,
          'items': [
            {'time': 'morning', 'kind': 'place', 'id': 'gapado', 'note_ko': '가', 'note_en': 'a'},
          ],
        },
      ],
    });
    expect(plan.isRule, isFalse);
    expect(plan.summaryEn, '');
    expect(plan.days.single.items.single.noteEn, 'a');
  });

  test('일정 칸을 받은 데이터로 바꾸고, 없는 id 는 뺀다', () async {
    final data = await VisitorFakeApi().getVisitorData();
    final rows = planRows(_plan.days.first, data.places, data.dishes);
    expect(rows.map((r) => r.place?.id ?? r.dish?.id), ['gapado', 'momguk']);
  });

  test('예시는 쉼표로 이어 붙이고, 겹치면 그대로, 길면 자른다', () {
    expect(addPlanExample('', '비건이에요'), '비건이에요');
    expect(addPlanExample('부모님과', '비건이에요'), '부모님과, 비건이에요');
    expect(addPlanExample('비건이에요', '비건이에요'), '비건이에요');
    expect(addPlanExample('가' * 299, '비건이에요').length, planMessageLimit);
  });

  test('컨트롤러: 기간 · 바라는 것을 보내고, 실패하면 오류 문구', () async {
    final api = PlanFakeApi();
    final c = VisitorPlannerController(api: api)
      ..setDays(3)
      ..addExample('비건이에요');
    await c.submit();
    expect(api.sent.single, (3, '비건이에요'));
    expect(c.plan, isNotNull);
    expect(c.error, isNull);

    final failing = VisitorPlannerController(api: PlanFakeApi(fail: true));
    await failing.submit();
    expect(failing.plan, isNull);
    expect(failing.error, '서버에 연결할 수 없어요.');
  });

  testWidgets('화면: AI 여행 플래너 탭에서 일정을 짜면 날짜 카드와 촬영지 · 음식이 보인다', (tester) async {
    final api = PlanFakeApi();
    await pumpVisitor(tester, api);
    await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('AI Trip Planner\nAI 여행 플래너')));
    await tester.pumpAndSettle();

    await tester.tap(find.text('2 days · 2일'));
    await tester.ensureVisible(find.text('Plan my trip · 일정 짜기')); // 좁은 화면에서 아래에 있어 먼저 보이게
    await tester.pumpAndSettle();
    await tester.tap(find.text('Plan my trip · 일정 짜기'));
    await tester.pumpAndSettle();

    expect(api.sent.single.$1, 2);
    // 결과는 목록 아래쪽에 그려지므로 내려 가며 찾습니다.
    final list = find.descendant(of: find.byType(VisitorPlannerScreen), matching: find.byType(Scrollable)).first;
    await tester.scrollUntilVisible(find.text('Day 1 · 1일째'), 200, scrollable: list);
    expect(find.text('Day 1 · 1일째'), findsOneWidget);
    expect(find.text('Simple plan · 간단 추천'), findsOneWidget);
    expect(find.textContaining('가파도'), findsWidgets);
  });
}
