import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/screens/visitor/scene_map_view.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/models/spot.dart';

import 'support.dart';

/// 좁은 폰 화면(하단 탭 레이아웃)으로 앱을 띄웁니다.
Future<void> pumpApp(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled()));
  await tester.pumpAndSettle();
}

List<Spot> sampleSpots(int n) => [
  for (var i = 1; i <= n; i++) Spot.fromJson(spotJson(id: i, title: '관광지 $i', indoor: true)),
];

void main() {
  // 홈 · 탐색 · 기업 주제 탭은 내 주제에 맞춰 뺐습니다(2026-12-03). 탭은 여행 준비 · 촬영지 지도 · AI 플래너 · 내 여행 네 개.
  testWidgets('탭은 여행 준비 · 촬영지 지도 · AI 플래너 · 내 여행 네 개이고, 첫 화면은 여행 준비', (tester) async {
    await pumpApp(tester, FakeApi());

    final bar = find.byType(NavigationBar);
    expect(find.descendant(of: bar, matching: find.byType(NavigationDestination)), findsNWidgets(4));
    for (final label in ['여행 준비', '촬영지 지도', 'AI 플래너', '내 여행']) {
      expect(find.descendant(of: bar, matching: find.text(label)), findsOneWidget);
    }
    for (final gone in ['홈', '탐색', '기업 주제']) {
      expect(find.descendant(of: bar, matching: find.text(gone)), findsNothing);
    }
    expect(find.text('넷플릭스 시리즈 속 제주'), findsOneWidget);
  });

  testWidgets('촬영지 지도 탭: 지도 카테고리로 시작하고, 촬영지마다 이름 단추가 있다', (tester) async {
    await pumpApp(tester, FakeApi());

    await tester.tap(find.descendant(of: find.byType(NavigationBar), matching: find.text('촬영지 지도')));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('K-드라마 촬영지 지도'), findsWidgets); // 제목 + 카테고리 칩
    expect(find.byType(FlagMark), findsWidgets);
  });

  testWidgets('내 여행: Supabase 설정이 없으면 안내 문구(앱이 죽지 않음)', (tester) async {
    final api = FakeApi(spots: sampleSpots(1));
    await pumpApp(tester, api);

    await tester.tap(find.text('내 여행'));
    await tester.pumpAndSettle();
    expect(find.text('로그인 설정이 아직 없어요'), findsOneWidget);
  });

  testWidgets('넓은 화면(웹): 왼쪽 메뉴에 탭 세 개가 보이고 화면이 깨지지 않는다', (tester) async {
    tester.view.physicalSize = const Size(1280, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(JejuApp(api: FakeApi(), auth: AuthService.disabled()));
    await tester.pumpAndSettle();

    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    await tester.tap(find.text('내 여행'));
    await tester.pumpAndSettle();
    expect(find.text('로그인 설정이 아직 없어요'), findsOneWidget);
  });

  testWidgets('플래너: 글을 쓰고 "일정 짜기"를 누르면 결과가 보이고, 글이 비어 있으면 안내만', (tester) async {
    final api = PlanApi();
    await pumpApp(tester, api);
    await tester.tap(find.text('AI 플래너').last);
    await tester.pumpAndSettle();

    await tester.tap(find.text('일정 짜기'));
    await tester.pump();
    expect(find.text('하고 싶은 여행을 적어 주세요.'), findsOneWidget);
    expect(api.planCalls, isEmpty);

    await tester.enterText(find.byType(TextField), '바다 보고 싶어요');
    await tester.tap(find.text('3일'));
    await tester.tap(find.text('연인'));
    await tester.tap(find.text('일정 짜기'));
    await tester.pumpAndSettle();

    expect(api.planCalls.single, containsPair('message', '바다 보고 싶어요'));
    expect(api.planCalls.single, containsPair('days', 3));
    expect(api.planCalls.single, containsPair('companions', '연인'));
    expect(find.text('추천이에요'), findsOneWidget);
    expect(find.text('내 여행에 저장'), findsOneWidget);
  });
}
