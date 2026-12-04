import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'auth/ai_key_store.dart';
import 'auth/auth_service.dart';
import 'auth/consent_store.dart';
import 'auth/favorites_store.dart';
import 'saved.dart';

/// 탭 이동과 탭 사이 전달을 맡는 작은 컨트롤러.
class ShellController extends ChangeNotifier {
  // 탭 순서: 여행 준비 · AI 여행 플래너 · 내 여행 (home_shell.dart 의 _tabs 와 같은 순서)
  // 촬영지 지도는 여행 준비 안의 카테고리로만 둡니다.
  static const visitorTab = 0;
  static const plannerTab = 1;
  static const tripsTab = 2;

  int tab = visitorTab;
  String? plannerPrefill;
  int tripsRevision = 0; // 일정을 저장하면 올라가서 "내 여행"이 다시 불러옵니다.

  void goTab(int index) {
    tab = index;
    notifyListeners();
  }

  void goPlanner({String? prefill}) {
    plannerPrefill = prefill;
    tab = plannerTab;
    notifyListeners();
  }

  void tripsChanged() {
    tripsRevision++;
    notifyListeners();
  }
}

/// 화면 어디서든 api · 로그인 · 찜 · 탭 컨트롤러를 꺼내 쓰게 해 주는 통로.
/// (provider 같은 패키지 없이 Flutter 기본 InheritedWidget 만 씁니다.)
class AppScope extends InheritedWidget {
  const AppScope({
    super.key,
    required this.api,
    required this.auth,
    required this.favorites,
    required this.shell,
    required this.aiKey,
    required this.consent,
    required this.saved,
    required super.child,
  });

  final ApiClient api;
  final AuthService auth;
  final FavoritesStore favorites;
  final ShellController shell;
  final AiKeyStore aiKey; // 설정 화면에 넣은 내 AI 키
  final ConsentStore consent; // 개인정보 수집·이용 동의
  final SavedStore saved; // 로그인 없이 이 기기에만 저장하는 찜 · 일정

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope 가 위젯 트리에 없어요.');
    return scope!;
  }

  // 안에 든 객체들은 바뀌지 않으므로 다시 그릴 필요가 없습니다.
  @override
  bool updateShouldNotify(AppScope oldWidget) => false;
}
