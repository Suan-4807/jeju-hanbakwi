// 귤이 챗봇의 자료 모양과 계산 — 화면 없이 테스트할 수 있게 순수 함수로 둡니다(test/chat_test.dart).
// 웹 web/src/lib/chat.ts 와 같은 규칙입니다.
import 'models/visitor.dart';

/// 직원 · 기사님께 보여 줄 한국어 문장
class ChatPhrase {
  const ChatPhrase({required this.ko, required this.en});
  final String ko;
  final String en;
}

/// 서버의 답 (docs/api.md 의 POST /visitor/chat)
class ChatAnswer {
  const ChatAnswer({required this.reply, this.dishIds = const [], this.placeIds = const [], this.phrase, this.source = 'rule'});
  final String reply;
  final List<String> dishIds;
  final List<String> placeIds;
  final ChatPhrase? phrase;
  final String source; // ai · rule

  factory ChatAnswer.fromJson(Map<String, dynamic> json) {
    List<String> ids(Object? v) => v is List ? v.whereType<String>().toList() : const [];
    final p = json['phrase'];
    return ChatAnswer(
      reply: json['reply'] as String? ?? '',
      dishIds: ids(json['dish_ids']),
      placeIds: ids(json['place_ids']),
      phrase: p is Map ? ChatPhrase(ko: '${p['ko'] ?? ''}', en: '${p['en'] ?? ''}') : null,
      source: json['source'] as String? ?? 'rule',
    );
  }
}

/// 화면의 말풍선 하나
class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.fromUser,
    required this.text,
    this.dishes = const [],
    this.places = const [],
    this.phrase,
    this.error = false,
  });
  final int id;
  final bool fromUser;
  final String text;
  final List<Dish> dishes;
  final List<ScenePlace> places;
  final ChatPhrase? phrase;
  final bool error; // 서버에 닿지 못한 안내(대화 기록으로 보내지 않음)
}

/// 서버 · AI 에 보내는 지난 대화 수. 많을수록 토큰이 듭니다.
const chatHistoryLimit = 6;
const chatMessageLimit = 500;

/// 오류 안내는 빼고, 최근 [chatHistoryLimit] 개만 서버 모양으로
List<Map<String, String>> toHistory(List<ChatMessage> messages) {
  final ok = messages.where((m) => !m.error).toList();
  final recent = ok.length > chatHistoryLimit ? ok.sublist(ok.length - chatHistoryLimit) : ok;
  return [
    for (final m in recent)
      {'role': m.fromUser ? 'user' : 'bot', 'text': m.text.length > 1000 ? m.text.substring(0, 1000) : m.text},
  ];
}

/// 서버가 준 id 를 이미 받은 데이터로 바꿉니다. 모르는 id 는 버립니다(서버 · 앱 데이터가 어긋나도 안전).
({List<Dish> dishes, List<ScenePlace> places}) pickCards(ChatAnswer answer, List<Dish> dishes, List<ScenePlace> places) {
  final dishById = {for (final d in dishes) d.id: d};
  final placeById = {for (final p in places) p.id: p};
  return (
    dishes: [for (final id in answer.dishIds) if (dishById[id] != null) dishById[id]!],
    places: [for (final id in answer.placeIds) if (placeById[id] != null) placeById[id]!],
  );
}

/// 보낼 수 있는 글인지(빈 글 · 너무 긴 글 막기)
bool canSend(String text) {
  final t = text.trim();
  return t.isNotEmpty && t.length <= chatMessageLimit;
}
