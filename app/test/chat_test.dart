// 하루 챗봇의 순수 함수 · 컨트롤러 · 화면 테스트. 서버 없이 가짜 API 로 돌립니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/chat.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/screens/visitor/tangerine.dart';
import 'package:jeju_hanbakwi/screens/visitor/chat_sheet.dart';
import 'package:jeju_hanbakwi/screens/visitor/menu_view.dart';

import 'visitor_support.dart';

/// 챗봇 답을 정해 두는 가짜 서버. [fail] 이면 서버가 꺼진 것처럼 굽니다.
class ChatFakeApi extends VisitorFakeApi {
  ChatFakeApi({this.chatFail = false});
  final bool chatFail;
  final sent = <(String, List<Map<String, String>>)>[];

  @override
  Future<ChatAnswer> sendChat(String message, List<Map<String, String>> history) async {
    sent.add((message, history));
    if (chatFail) throw const ApiException('서버에 연결할 수 없어요.');
    return const ChatAnswer(
      reply: '이 촬영지와 음식을 보세요.',
      dishIds: ['momguk', 'no-such-dish'],
      placeIds: ['gapado'],
      phrase: ChatPhrase(ko: '몸국 하나 주세요.', en: 'One momguk, please.'),
      source: 'ai',
    );
  }
}

void main() {
  final data = sampleVisitorData();

  group('순수 함수', () {
    test('서버 답을 읽고, 문장이 없으면 null', () {
      final a = ChatAnswer.fromJson({
        'reply': 'hi',
        'dish_ids': ['momguk'],
        'place_ids': [],
        'phrase': null,
        'source': 'ai',
      });
      expect(a.dishIds, ['momguk']);
      expect(a.phrase, isNull);
      expect(a.source, 'ai');
    });

    test('오류 안내는 빼고 최근 몇 개만 보낸다', () {
      final messages = [
        for (var i = 0; i < 10; i++) ChatMessage(id: i, fromUser: i.isEven, text: 'm$i'),
        const ChatMessage(id: 99, fromUser: false, text: '연결할 수 없어요', error: true),
      ];
      final h = toHistory(messages);
      expect(h, hasLength(chatHistoryLimit));
      expect(h.last, {'role': 'bot', 'text': 'm9'});
    });

    test('아는 id 만 카드로 바꾼다', () {
      final cards = pickCards(
        const ChatAnswer(reply: '', dishIds: ['x', 'gogi'], placeIds: ['gimnyeong', 'fake']),
        data.dishes,
        data.places,
      );
      expect(cards.dishes.map((d) => d.id), ['gogi']);
      expect(cards.places.map((p) => p.id), ['gimnyeong']);
    });

    test('빈 글과 너무 긴 글은 보내지 않는다', () {
      expect(canSend('  '), isFalse);
      expect(canSend('halal?'), isTrue);
      expect(canSend('a' * (chatMessageLimit + 1)), isFalse);
    });
  });

  group('컨트롤러', () {
    ChatController make(ChatFakeApi api) =>
        ChatController(api: api, dishes: () => data.dishes, places: () => data.places);

    test('답을 받으면 카드와 문장을 붙이고, 첫 인사는 기록으로 보내지 않는다', () async {
      final api = ChatFakeApi();
      final c = make(api);
      await c.send('  몸국 뭐야?  ');
      expect(api.sent.single.$1, '몸국 뭐야?');
      expect(api.sent.single.$2, isEmpty);
      final bot = c.messages.last;
      expect(bot.dishes.map((d) => d.id), ['momguk']);
      expect(bot.places.single.id, 'gapado');
      expect(bot.phrase?.ko, '몸국 하나 주세요.');
      expect(c.sending, isFalse);

      await c.send('고마워');
      expect(api.sent.last.$2.map((t) => t['role']), ['user', 'bot']);
    });

    test('서버가 꺼져 있으면 안내 말풍선을 붙이고 멈추지 않는다', () async {
      final c = make(ChatFakeApi(chatFail: true));
      await c.send('halal?');
      expect(c.messages.last.error, isTrue);
      expect(c.sending, isFalse);
    });
  });

  group('화면', () {
    testWidgets('하루 버튼 → 빠른 질문 → 답 · 카드 · 문장이 보인다', (tester) async {
      await pumpVisitor(tester, ChatFakeApi());
      expect(find.byType(AskGyuliButton), findsOneWidget);

      await tester.tap(find.byType(AskGyuliButton));
      await tester.pumpAndSettle();
      expect(find.textContaining('하루'), findsWidgets);
      expect(find.byType(Tangerine), findsWidgets);

      await tester.tap(find.text('Halal food 할랄 메뉴'));
      await tester.pumpAndSettle();
      expect(find.text('이 촬영지와 음식을 보세요.'), findsOneWidget);
      expect(find.text('몸국 하나 주세요.'), findsOneWidget);
      expect(find.text('가파도'), findsWidgets);
    });

    testWidgets('글을 써서 보내고, 서버가 꺼져 있으면 안내를 보여 준다', (tester) async {
      final api = ChatFakeApi(chatFail: true);
      await pumpVisitor(tester, api);
      await tester.tap(find.byType(AskGyuliButton));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'vegan food?');
      await tester.pump(); // 글을 넣은 뒤 보내기 버튼이 켜지도록 한 번 그림
      await tester.tap(find.text('보내기'));
      await tester.pumpAndSettle();
      expect(api.sent.single.$1, 'vegan food?');
      expect(find.text('vegan food?'), findsOneWidget);
      expect(find.textContaining('서버에 연결할 수 없어요'), findsOneWidget);
    });

    testWidgets('답에 나온 음식 카드를 누르면 챗봇이 닫히고 맛집 지도의 음식 상세가 열린다', (tester) async {
      await pumpVisitor(tester, ChatFakeApi());
      await tester.tap(find.byType(AskGyuliButton));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Halal food 할랄 메뉴'));
      await tester.pumpAndSettle();
      expect(find.byType(DishDetail), findsNothing);

      await tester.tap(find.text('몸국').first); // 답 속 음식 카드
      await tester.pumpAndSettle();
      expect(find.byType(ChatPanel), findsNothing); // 챗봇 창은 닫힘
      expect(find.byType(DishDetail), findsOneWidget); // 그 음식의 상세(먹을 수 있는 곳)
    });
  });
}
