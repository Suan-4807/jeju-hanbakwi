import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../brand.dart';
import '../chat.dart';
import '../models/visitor.dart';
import 'safe_notifier.dart';

/// 귤이 챗봇의 상태: 말풍선 목록 · 보내는 중. 웹 useChat.ts 와 같은 일을 합니다.
/// 음식 · 촬영지는 여행 준비 탭이 이미 받은 데이터를 함수로 받아 카드로 바꿉니다(다시 받지 않음).
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, required this.dishes, required this.places});
  final ApiClient api;
  final List<Dish> Function() dishes;
  final List<ScenePlace> Function() places;

  final List<ChatMessage> messages = [const ChatMessage(id: 0, fromUser: false, text: ChatCopy.greeting)];
  bool sending = false;
  int _nextId = 1;

  Future<void> send(String text) async {
    if (!canSend(text) || sending) return;
    final history = toHistory(messages.sublist(1)); // 첫 인사는 보내지 않음
    final mine = text.trim();
    messages.add(ChatMessage(id: _nextId++, fromUser: true, text: mine));
    sending = true;
    notifyListeners();
    try {
      final answer = await api.sendChat(mine, history);
      if (isDisposed) return;
      final cards = pickCards(answer, dishes(), places());
      messages.add(ChatMessage(
        id: _nextId++,
        fromUser: false,
        text: answer.reply,
        dishes: cards.dishes,
        places: cards.places,
        phrase: answer.phrase,
      ));
    } on ApiException {
      if (isDisposed) return;
      // 서버가 꺼져 있어도 앱은 멈추지 않고 안내만 합니다.
      messages.add(ChatMessage(id: _nextId++, fromUser: false, text: ChatCopy.error, error: true));
    }
    sending = false;
    notifyListeners();
  }
}
