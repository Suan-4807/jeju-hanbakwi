// 언어 선택(영어 · 중국어 · 일본어)의 표 · 상태 · 화면 테스트.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/controllers/lang_controller.dart';
import 'package:jeju_hanbakwi/i18n.dart';
import 'package:jeju_hanbakwi/visitor.dart';
import 'package:jeju_hanbakwi/visitor_plan.dart';

import 'visitor_support.dart';

void main() {
  test('영어 문장을 열쇠로 찾고, 표에 없으면 영어 그대로', () {
    expect(translate('AI Trip Planner', AppLang.en), 'AI Trip Planner');
    expect(translate('AI Trip Planner', AppLang.zh), 'AI 旅行规划');
    expect(translate('AI Trip Planner', AppLang.ja), 'AI 旅行プランナー');
    expect(translate('Jinju Sikdang', AppLang.ja), 'Jinju Sikdang'); // 식당 이름은 그대로
    expect(langFromName('ja'), AppLang.ja);
    expect(langFromName('ko'), isNull);
  });

  test('표의 모든 줄에 중국어 · 일본어가 있다', () {
    for (final e in langDict.entries) {
      expect(e.value.$1.trim(), isNotEmpty, reason: e.key);
      expect(e.value.$2.trim(), isNotEmpty, reason: e.key);
    }
  });

  test('카테고리 · 제목 · 짧은 화면 문구는 빠짐없이 번역되어 있다', () {
    final texts = <String>[
      for (final f in VisitorCopy.features) f.$2,
      VisitorCopy.scenesTitle.$2,
      VisitorCopy.menuTitle.$2,
      VisitorCopy.mapTitle.$2,
      VisitorCopy.navShortEn,
      PlannerCopy.navShortEn,
      PlannerCopy.title.$2,
      PlannerCopy.days.$2,
      PlannerCopy.wish.$2,
      PlannerCopy.empty.$2,
      for (final q in ChatCopy.quickQuestions) q.$2,
      for (final t in planTimeLabels.values) t.$2,
      for (final e in planExamples) e.$2,
      for (final r in showRows) r.en,
      for (final a in allergenLabels.values) a.en,
      for (final t in tasteLabels.values) t.en,
      for (final p in startPoints) p.en,
    ];
    expect(texts.where((en) => !langDict.containsKey(en)).toList(), isEmpty);
  });

  test('숫자 · 이름이 들어가는 문장', () {
    expect(walkText(12, AppLang.en), 'About 12 min on foot — walkable');
    expect(driverText('城山日出峰', AppLang.ja), '城山日出峰までお願いします。');
    expect(dayText(2, AppLang.zh), '2 天');
    expect(dayLabel(1, AppLang.ja), '1日目');
  });

  test('고른 언어를 저장소에 두고, 다시 켜면 꺼낸다', () async {
    final vault = MemoryKeyVault();
    final c = LangController(vault);
    await c.setLang(AppLang.zh);
    final again = LangController(vault);
    await again.load();
    expect(again.lang, AppLang.zh);
    expect(again.t('Close'), '关闭');
  });

  testWidgets('화면: 오른쪽 위 언어 단추로 일본어를 고르면 카테고리가 일본어로 바뀐다', (tester) async {
    await pumpVisitor(tester, VisitorFakeApi());
    expect(find.textContaining('Jeju on Screen'), findsWidgets);

    await tester.tap(find.byIcon(Icons.translate).first);
    await tester.pumpAndSettle();
    await tester.tap(find.text('日本語').last);
    await tester.pumpAndSettle();

    expect(find.textContaining('ドラマ・映画の中の済州'), findsWidgets);
    expect(find.textContaining('Jeju on Screen'), findsNothing);
  });

  test('한국어 함께 보기: 기본은 꺼짐, 켜면 저장되고 다시 켜도 유지된다', () async {
    final lang = MemoryKeyVault();
    final ko = MemoryKeyVault();
    final c = LangController(lang, ko);
    expect(c.showKo, false);
    await c.setShowKo(true);
    final again = LangController(lang, ko);
    await again.load();
    expect(again.showKo, true);
  });

  testWidgets('화면: 한국어 함께 보기를 켜면 한국어 줄이 나타난다', (tester) async {
    await pumpVisitor(tester, VisitorFakeApi());
    expect(find.textContaining('드라마·영화 속 제주'), findsWidgets); // pumpVisitor 는 켠 채로 띄움
    await tester.tap(find.byIcon(Icons.translate).first);
    await tester.pumpAndSettle();
    await tester.tap(find.textContaining('Show Korean'));
    await tester.pumpAndSettle();
    expect(find.textContaining('드라마·영화 속 제주'), findsNothing);
  });
}
