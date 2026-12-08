// 여행 준비(내 주제)의 순수 함수 · 모델 · 컨트롤러 · 화면 테스트.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/controllers/visitor_controller.dart';
import 'package:jeju_hanbakwi/models/visitor.dart';
import 'package:jeju_hanbakwi/visitor.dart';

import 'visitor_support.dart';

void main() {
  test('촬영지 줄: 넷플릭스 바로 아래에 디즈니+ 줄이 있다', () {
    expect(showRows.map((r) => r.kind).toList(), ['netflix', 'disney', 'drama', 'film']);
    final empress = ScenePlace(id: 'x', showKo: '재혼 황후', showEn: 'The Remarried Empress', showKind: 'disney', ko: '쌍용동굴', en: 'Ssangyong Cave');
    expect(placesOfKind('disney', [empress]), [empress]);
  });

  test('예고편 장면 썸네일: 같은 예고편이면 대표 → hq1 → hq2 → hq3 → 다시 대표, 예고편 없으면 빠짐', () {
    ScenePlace p(String id, String? yt) =>
        ScenePlace(id: id, showKo: 's', showEn: 's', showKind: 'drama', ko: id, en: id, youtubeId: yt);
    final f = trailerFrames([p('a', 'v'), p('b', 'v'), p('c', 'w'), p('d', 'v'), p('e', 'v'), p('f', 'v'), p('g', null)]);
    expect(f['a'], 'https://i.ytimg.com/vi/v/hqdefault.jpg');
    expect(f['b'], 'https://i.ytimg.com/vi/v/hq1.jpg');
    expect(f['c'], 'https://i.ytimg.com/vi/w/hqdefault.jpg');
    expect(f['d'], 'https://i.ytimg.com/vi/v/hq2.jpg');
    expect(f['e'], 'https://i.ytimg.com/vi/v/hq3.jpg');
    expect(f['f'], 'https://i.ytimg.com/vi/v/hqdefault.jpg');
    expect(f.containsKey('g'), isFalse);
  });

  group('모델', () {
    test('서버 응답을 촬영지로 바꾸고, 배 타는 곳이 있으면 섬으로 본다', () {
      final p = ScenePlace.fromJson(placeJson(id: 'gapado', ferry: true));
      expect(p.ko, '가파도');
      expect(p.hasFerry, isTrue);
      expect(landTarget(p).ko, '운진항');
    });

    test('맵기 값이 범위를 벗어나도 0~2 로 자른다', () {
      expect(Dish.fromJson(dishJson(id: 'x', spicy: 5)).spicy, 2);
    });

    test('사진 출처는 마지막 · 를 기준으로 저작자와 라이선스로 나눈다', () {
      final c = splitCredit('김 · 이 · CC BY-SA 4.0');
      expect(c.author, '김 · 이');
      expect(c.license, 'CC BY-SA 4.0');
      expect(splitCredit(null).author, '');
    });
  });

  group('메뉴 체크리스트', () {
    final dishes = [
      Dish.fromJson(dishJson(id: 'pork', pork: true, tastes: ['meat'])),
      Dish.fromJson(dishJson(id: 'veg', vegan: true, tastes: ['noodle'], allergens: ['buckwheat'])),
      Dish.fromJson(dishJson(id: 'hot', spicy: 2, tastes: ['soup'], allergens: ['fish'])),
    ];
    List<String> ids(MenuPrefs p) => filterDishes(dishes, p).map((d) => d.id).toList();

    test('조건이 없으면 전부', () => expect(ids(const MenuPrefs()), ['pork', 'veg', 'hot']));
    test('할랄 친화는 돼지고기를 뺀다', () => expect(ids(const MenuPrefs(halal: true)), ['veg', 'hot']));
    test('비건만', () => expect(ids(const MenuPrefs(vegan: true)), ['veg']));
    test('안 매운 것', () => expect(ids(const MenuPrefs(noSpicy: true)), ['pork', 'veg']));
    test('알레르기 재료를 뺀다', () => expect(ids(const MenuPrefs(avoid: {'fish', 'buckwheat'})), ['pork']));
    test('취향은 하나라도 맞으면', () => expect(ids(const MenuPrefs(tastes: {'soup', 'meat'})), ['pork', 'hot']));
    test('toggled 는 넣고 뺀다', () {
      expect(toggled({}, 'a'), {'a'});
      expect(toggled({'a'}, 'a'), <String>{});
    });
  });

  group('음식마다 식당 나누기', () {
    test('같은 식당이 두 음식에 겹치지 않고, 확인된 곳과 식당이 먼저', () {
      final eateries = [
        const Eatery(id: 'market', ko: '시장', en: 'Market', kind: 'market', dishIds: ['a', 'b']),
        const Eatery(id: 'r1', ko: '식당1', en: 'R1', kind: 'restaurant', dishIds: ['a']),
        const Eatery(id: 'r2', ko: '식당2', en: 'R2', kind: 'restaurant', checkMenu: ['b']),
      ];
      final plan = assignEateries(['a', 'b'], eateries, max: 1, min: 1);
      expect(plan['a']!.map((e) => e.id), ['r1']);
      expect(plan['b']!.map((e) => e.id), ['market']);
      expect(needsMenuCheck(eateries[2], 'b'), isTrue);
    });

    test('후보가 모자라면 이미 쓰인 곳을 빌려 min 곳을 채운다', () {
      final eateries = [const Eatery(id: 'only', ko: '한곳', en: 'Only', kind: 'shop', dishIds: ['a', 'b'])];
      final plan = assignEateries(['a', 'b'], eateries, min: 1);
      expect(plan['a']!.length, 1);
      expect(plan['b']!.length, 1);
    });
  });

  group('길찾기', () {
    test('공항에서 가까운 곳은 걷기, 먼 곳은 버스 · 택시', () {
      const airport = (ko: '공항', en: 'Airport', lat: 33.5066, lng: 126.4929);
      const near = (ko: '가까운 곳', en: 'Near', lat: 33.5100, lng: 126.4950);
      const far = (ko: '성산', en: 'Seongsan', lat: 33.4580, lng: 126.9420);
      expect(travelAdvice(airport, near).walkable, isTrue);
      final a = travelAdvice(airport, far);
      expect(a.walkable, isFalse);
      expect(a.km, greaterThan(40));
    });

    test('지도 주소: 구글은 영어 대중교통, 네이버 앱은 nmap', () {
      const goal = (ko: '성산일출봉', en: 'Seongsan', lat: 33.45, lng: 126.94);
      expect(googleTransitUrl(goal, null), contains('travelmode=transit'));
      expect(googleTransitUrl(goal, null), contains('hl=en'));
      expect(naverAppRouteUrl(goal, startPoints.first), startsWith('nmap://route/public?'));
      expect(naverSearchUrl('성산일출봉'), contains('map.naver.com'));
    });

    test('카카오맵 주소: 웹은 도착지/대중교통 링크, 앱은 kakaomap://route', () {
      const goal = (ko: '성산일출봉', en: 'Seongsan', lat: 33.45, lng: 126.94);
      expect(Uri.decodeComponent(kakaoWebRouteUrl(goal, null)), 'https://map.kakao.com/link/to/성산일출봉,33.45,126.94');
      expect(Uri.decodeComponent(kakaoWebRouteUrl(goal, startPoints.first)), contains('/link/by/traffic/${startPoints.first.ko},'));
      final app = Uri.parse(kakaoAppRouteUrl(goal, startPoints.first));
      expect(app.scheme, 'kakaomap');
      expect(app.queryParameters['ep'], '33.45,126.94');
      expect(app.queryParameters['by'], 'PUBLICTRANSIT');
      expect(Uri.parse(kakaoAppRouteUrl(goal, null)).queryParameters.containsKey('sp'), isFalse);
    });
  });

  group('VisitorController', () {
    test('불러오면 데이터와 음식별 식당이 채워진다', () async {
      final c = VisitorController(api: VisitorFakeApi());
      await c.load();
      expect(c.error, isNull);
      expect(c.places.length, 2);
      expect(c.eateriesOf('momguk').map((e) => e.id), ['e1']);
      c.toggleNoSpicy();
      expect(c.visibleDishes.map((d) => d.id), ['momguk']);
    });

    test('촬영지에서 길찾기를 누르면 도착지와 기능이 바뀐다', () async {
      final c = VisitorController(api: VisitorFakeApi());
      await c.load();
      c.routeTo('gapado');
      expect(c.feature, VisitorFeature.route);
      expect(c.goal!.id, 'gapado');
      expect(c.advice, isNotNull);
    });

    test('서버가 꺼져 있으면 오류 문구를 남긴다', () async {
      final c = VisitorController(api: VisitorFakeApi(fail: true));
      await c.load();
      expect(c.loading, isFalse);
      expect(c.error, isNotNull);
    });
  });

  group('화면', () {
    testWidgets('세 기능을 오가며 촬영지 · 메뉴 · 길찾기를 그린다', (tester) async {
      await pumpVisitor(tester, VisitorFakeApi());
      expect(find.text('넷플릭스 시리즈 속 제주'), findsOneWidget);
      expect(find.text('김녕해수욕장'), findsOneWidget);

      await tester.tap(find.text('Food Map 맛집 지도'));
      await tester.pumpAndSettle();
      expect(find.text('몸국'), findsOneWidget);

      await tester.tap(find.text('Directions 길찾기'));
      await tester.pumpAndSettle();
      expect(find.textContaining('기사님께'), findsOneWidget);
    });

    testWidgets('서버가 꺼져 있어도 죽지 않고 다시 시도 버튼을 보여 준다', (tester) async {
      await pumpVisitor(tester, VisitorFakeApi(fail: true));
      expect(find.byType(FilledButton), findsWidgets);
      expect(find.textContaining('연결할 수 없어요'), findsOneWidget);
    });
  });

  test('ApiException 은 메시지를 그대로 담는다', () {
    expect(const ApiException('x').toString(), 'x');
  });
}
