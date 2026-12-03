import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/visitor.dart';
import '../visitor.dart';
import 'safe_notifier.dart';

/// 화면의 세 기능. 기업 과제의 "막히는 곳" 세 가지(이름을 못 찾음 · 메뉴를 못 읽음 · 차 없이 못 감)와 짝지었습니다.
enum VisitorFeature { scenes, map, menu, route }

/// 여행 준비 탭 전체의 상태: 불러오기 · 고른 기능 · 메뉴 체크리스트 · 길찾기.
/// 촬영지 상세의 "여기로 길찾기"가 길찾기 기능을 바꾸므로 한곳에 모았습니다.
class VisitorController extends ChangeNotifier with SafeNotifier {
  VisitorController({required this.api, this.feature = VisitorFeature.scenes});
  final ApiClient api;

  bool loading = true;
  String? error;
  VisitorData? data;
  Map<String, List<Eatery>> _plan = const {};

  VisitorFeature feature; // 촬영지 지도 탭은 map 으로 시작합니다
  MenuPrefs prefs = const MenuPrefs();
  String? goalId; // 도착지 촬영지 id. null 이면 첫 곳
  int startIndex = 0; // startPoints 중 출발지

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final value = await api.getVisitorData();
      if (isDisposed) return;
      data = value;
      // 음식마다 보여 줄 식당은 데이터가 바뀔 때만 다시 나눕니다.
      _plan = assignEateries(value.dishes.map((d) => d.id).toList(), value.eateries);
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  void setFeature(VisitorFeature f) {
    feature = f;
    notifyListeners();
  }

  // ---- 메뉴 ----

  List<Dish> get visibleDishes => filterDishes(data?.dishes ?? const [], prefs);
  int get totalDishes => data?.dishes.length ?? 0;
  List<Eatery> eateriesOf(String dishId) => _plan[dishId] ?? const [];

  void toggleHalal() => _setPrefs(prefs.copyWith(halal: !prefs.halal));
  void toggleVegan() => _setPrefs(prefs.copyWith(vegan: !prefs.vegan));
  void toggleNoSpicy() => _setPrefs(prefs.copyWith(noSpicy: !prefs.noSpicy));
  void toggleAllergen(String a) => _setPrefs(prefs.copyWith(avoid: toggled(prefs.avoid, a)));
  void toggleTaste(String t) => _setPrefs(prefs.copyWith(tastes: toggled(prefs.tastes, t)));
  void resetPrefs() => _setPrefs(const MenuPrefs());

  void _setPrefs(MenuPrefs p) {
    prefs = p;
    notifyListeners();
  }

  // ---- 길찾기 ----

  List<ScenePlace> get places => data?.places ?? const [];

  ScenePlace? get goal {
    if (places.isEmpty) return null;
    return places.firstWhere((p) => p.id == goalId, orElse: () => places.first);
  }

  Point get start => startPoints[startIndex];

  TravelAdvice? get advice {
    final g = goal;
    return g == null ? null : travelAdvice(start, landTarget(g));
  }

  void setGoal(String id) {
    goalId = id;
    notifyListeners();
  }

  void setStart(int index) {
    startIndex = index;
    notifyListeners();
  }

  /// 촬영지 상세에서 바로 길찾기로
  void routeTo(String placeId) {
    goalId = placeId;
    feature = VisitorFeature.route;
    notifyListeners();
  }
}
