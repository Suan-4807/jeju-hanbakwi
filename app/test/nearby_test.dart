import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/visitor.dart';
import 'package:jeju_hanbakwi/visitor.dart';

import 'visitor_support.dart';

void main() {
  test('가까운 순으로 정렬하고, 좌표 없는 식당은 뺀다', () async {
    final data = await VisitorFakeApi().getVisitorData();
    // 제주공항 근처: 올래국수(33.49,126.50)는 좌표가 있어 포함, 가짜 식당 e1 · e2 는 좌표가 없어 빠진다
    const eateries = [
      Eatery(id: 'ollae-guksu', ko: '올래국수', en: 'Ollae Guksu', kind: 'restaurant'),
      Eatery(id: 'e1', ko: '몸국집', en: 'Momguk House', kind: 'restaurant'),
    ];
    final r = nearestPlaces(data.places, eateries, 33.5066, 126.4929);
    expect(r.any((i) => i.id == 'e1'), isFalse);
    expect(r.any((i) => i.id == 'ollae-guksu' && !i.isFilm), isTrue);
    for (var i = 1; i < r.length; i++) {
      expect(r[i].km, greaterThanOrEqualTo(r[i - 1].km));
    }
  });

  test('limit 개만 돌려준다', () async {
    final data = await VisitorFakeApi().getVisitorData();
    expect(nearestPlaces(data.places, const [], 33.5, 126.5, limit: 1), hasLength(1));
  });

  test('거리 글자: 1km 미만은 m, 이상은 km', () {
    expect(formatKm(0.42), '420m');
    expect(formatKm(0.02), '20m');
    expect(formatKm(3.4), '3.4km');
  });
}
