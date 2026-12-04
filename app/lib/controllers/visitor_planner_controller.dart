import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../visitor_plan.dart';
import 'safe_notifier.dart';

/// 촬영지 여행 플래너 탭의 상태: 기간 · 바라는 것 · 짜는 중 · 결과 · 오류.
class VisitorPlannerController extends ChangeNotifier with SafeNotifier {
  VisitorPlannerController({required this.api});
  final ApiClient api;

  int days = 2;
  String message = '';
  bool loading = false;
  String? error;
  VisitorPlan? plan;

  void setDays(int value) {
    days = value;
    notifyListeners();
  }

  void setMessage(String value) {
    message = value;
    notifyListeners();
  }

  /// 저장해 둔 일정을 다시 펼쳐 봅니다.
  void show(VisitorPlan saved) {
    plan = saved;
    error = null;
    notifyListeners();
  }

  void addExample(String example) => setMessage(addPlanExample(message, example));

  Future<void> submit() async {
    if (loading) return; // 짜는 중에 또 눌러도 요청은 한 번
    loading = true;
    error = null;
    notifyListeners();
    try {
      final value = await api.visitorPlan(days: days, message: message.trim());
      if (isDisposed) return;
      plan = value;
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }
}
