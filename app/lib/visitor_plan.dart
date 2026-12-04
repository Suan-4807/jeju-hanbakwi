// 촬영지 여행 플래너(POST /visitor/plan)의 모양과 화면 없이 테스트할 계산. 웹 lib/plan.ts 와 같습니다.
import 'models/visitor.dart';

const planDays = [1, 2, 3];
const planMessageLimit = 300;

/// 시간대 이름 (서버 값 → 한국어, 영어)
const Map<String, (String, String)> planTimeLabels = {
  'morning': ('오전', 'Morning'),
  'lunch': ('점심', 'Lunch'),
  'afternoon': ('오후', 'Afternoon'),
  'dinner': ('저녁', 'Dinner'),
};

/// 눌러서 바로 넣는 바람 (한국어, 영어)
const planExamples = [
  ('넷플릭스 촬영지 위주로', 'Mostly Netflix spots'),
  ('부모님과, 많이 안 걷게', 'With my parents, not much walking'),
  ('할랄 음식으로', 'Halal food only'),
  ('비건이에요', "I'm vegan"),
];

class PlanItem {
  const PlanItem({required this.time, required this.kind, required this.id, this.noteKo = '', this.noteEn = ''});
  final String time; // morning · lunch · afternoon · dinner
  final String kind; // place · dish
  final String id;
  final String noteKo;
  final String noteEn;

  factory PlanItem.fromJson(Map<String, dynamic> j) => PlanItem(
        time: j['time'] as String,
        kind: j['kind'] as String,
        id: j['id'] as String,
        noteKo: (j['note_ko'] ?? '') as String,
        noteEn: (j['note_en'] ?? '') as String,
      );

  Map<String, dynamic> toJson() => {'time': time, 'kind': kind, 'id': id, 'note_ko': noteKo, 'note_en': noteEn};
}

class PlanDay {
  const PlanDay({required this.day, required this.items});
  final int day;
  final List<PlanItem> items;

  factory PlanDay.fromJson(Map<String, dynamic> j) => PlanDay(
        day: j['day'] as int,
        items: (j['items'] as List).map((e) => PlanItem.fromJson(e as Map<String, dynamic>)).toList(),
      );

  Map<String, dynamic> toJson() => {'day': day, 'items': items.map((e) => e.toJson()).toList()};
}

class VisitorPlan {
  const VisitorPlan({required this.source, this.summaryKo = '', this.summaryEn = '', required this.days});
  final String source; // ai · rule
  final String summaryKo;
  final String summaryEn;
  final List<PlanDay> days;

  bool get isRule => source != 'ai';

  factory VisitorPlan.fromJson(Map<String, dynamic> j) => VisitorPlan(
        source: j['source'] as String,
        summaryKo: (j['summary_ko'] ?? '') as String,
        summaryEn: (j['summary_en'] ?? '') as String,
        days: (j['days'] as List).map((e) => PlanDay.fromJson(e as Map<String, dynamic>)).toList(),
      );

  Map<String, dynamic> toJson() => {'source': source, 'summary_ko': summaryKo, 'summary_en': summaryEn, 'days': days.map((e) => e.toJson()).toList()};
}

/// 일정 칸 하나를 화면에 그릴 모양. place 와 dish 중 하나만 있습니다.
class PlanRow {
  const PlanRow({required this.item, this.place, this.dish});
  final PlanItem item;
  final ScenePlace? place;
  final Dish? dish;
}

/// 받은 데이터로 일정 칸을 바꿉니다. 데이터에 없는 id 는 빼고 그립니다.
List<PlanRow> planRows(PlanDay day, List<ScenePlace> places, List<Dish> dishes) {
  final rows = <PlanRow>[];
  for (final item in day.items) {
    if (item.kind == 'place') {
      final p = places.where((x) => x.id == item.id).firstOrNull;
      if (p != null) rows.add(PlanRow(item: item, place: p));
    } else {
      final d = dishes.where((x) => x.id == item.id).firstOrNull;
      if (d != null) rows.add(PlanRow(item: item, dish: d));
    }
  }
  return rows;
}

/// 바람 칸에 예시를 더합니다(이미 있으면 그대로). 서버 글자 수 제한을 넘지 않게 자릅니다.
String addPlanExample(String message, String example) {
  if (message.contains(example)) return message;
  final joined = message.trim().isEmpty ? example : '${message.trim()}, $example';
  return joined.length > planMessageLimit ? joined.substring(0, planMessageLimit) : joined;
}
