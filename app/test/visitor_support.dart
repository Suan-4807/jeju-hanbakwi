// 여행 준비(내 주제) 테스트용 가짜 서버 응답. docs/api.md 의 /visitor/... 모양을 따릅니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/controllers/lang_controller.dart';
import 'package:jeju_hanbakwi/models/visitor.dart';

import 'support.dart';

Map<String, dynamic> placeJson({required String id, String kind = 'netflix', bool ferry = false}) => {
      'source_id': id,
      'show_ko': '폭싹 속았수다',
      'show_en': 'When Life Gives You Tangerines',
      'show_kind': kind,
      'title_ko': ferry ? '가파도' : '김녕해수욕장',
      'title_en': ferry ? 'Gapado Island' : 'Gimnyeong Beach',
      'title_zh': null,
      'area': '제주시 구좌읍',
      'area_en': 'Gujwa-eup, Jeju City',
      'lat': ferry ? 33.17 : 33.557,
      'lng': ferry ? 126.27 : 126.759,
      'scene': '바닷가 장면',
      'scene_en': 'A beach scene',
      'video_youtube_id': 'abc123',
      'image_url': null,
      'image_credit': '사진가 · CC BY-SA 4.0',
      'image_source_url': null,
      'image_caption': null,
      'ferry_ko': ferry ? '운진항' : null,
      'ferry_en': ferry ? 'Unjin Port' : null,
      'ferry_lat': ferry ? 33.2 : null,
      'ferry_lng': ferry ? 126.27 : null,
      'source_label': '대한민국 구석구석',
      'source_url': 'https://korean.visitkorea.or.kr',
    };

Map<String, dynamic> dishJson({
  required String id,
  String ko = '몸국',
  bool pork = false,
  bool vegan = false,
  int spicy = 0,
  List<String> allergens = const [],
  List<String> tastes = const [],
}) =>
    {
      'source_id': id,
      'name_ko': ko,
      'name_en': 'Momguk',
      'name_zh': '',
      'wrong_translation': null,
      'roman': 'momguk',
      'about': '설명',
      'about_en': 'About',
      'pork': pork,
      'other_meat': false,
      'cooking_wine': false,
      'vegan': vegan,
      'spicy': spicy,
      'allergens': allergens,
      'tastes': tastes,
      'official7': true,
      'image_url': null,
      'image_credit': null,
      'image_source_url': null,
      'image_note': null,
    };

VisitorData sampleVisitorData() => VisitorData(
      places: [ScenePlace.fromJson(placeJson(id: 'gimnyeong')), ScenePlace.fromJson(placeJson(id: 'gapado', ferry: true))],
      dishes: [
        Dish.fromJson(dishJson(id: 'momguk', pork: true, tastes: ['soup'])),
        Dish.fromJson(dishJson(id: 'gogi', ko: '고기국수', spicy: 1, tastes: ['noodle'])),
      ],
      eateries: const [
        Eatery(id: 'e1', ko: '몸국집', en: 'Momguk House', kind: 'restaurant', dishIds: ['momguk']),
        Eatery(id: 'e2', ko: '국수거리', en: 'Noodle Street', kind: 'street', dishIds: ['gogi']),
      ],
    );

class VisitorFakeApi extends FakeApi {
  VisitorFakeApi({this.fail = false});
  final bool fail;

  @override
  Future<VisitorData> getVisitorData() async {
    if (fail) throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    return sampleVisitorData();
  }
}

/// 앱을 띄우고 "여행 준비" 탭으로 갑니다.
Future<void> pumpVisitor(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  // 한국어 함께 보기를 켠 모양으로 띄웁니다(기본은 꺼짐: 아래 i18n_test 에서 따로 확인)
  await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled(), lang: LangController()..showKo = true));
  await tester.pumpAndSettle();
  await tester.tap(find.textContaining('Plan Trip'));
  await tester.pumpAndSettle();
}
