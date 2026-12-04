// 찜과 나만의 일정: 로그인 없이 이 기기에만 저장합니다(웹 lib/saved.ts 와 같은 규칙). 서버로 보내지 않습니다.
import 'dart:convert';

import 'package:flutter/foundation.dart';

import 'auth/ai_key_store.dart';
import 'visitor_plan.dart';

const maxSavedPlans = 10;

/// 찜 켜고 끄기: 새로 찜한 것은 맨 앞에 둡니다.
List<String> toggledId(List<String> ids, String id) => ids.contains(id) ? ids.where((x) => x != id).toList() : [id, ...ids];

class SavedPlan {
  const SavedPlan({required this.id, required this.savedAt, required this.plan});
  final String id;
  final int savedAt; // epoch ms
  final VisitorPlan plan;

  int get days => plan.days.length;

  Map<String, dynamic> toJson() => {'id': id, 'savedAt': savedAt, 'plan': plan.toJson()};

  static SavedPlan? tryParse(Object? v) {
    try {
      final m = v as Map<String, dynamic>;
      return SavedPlan(id: m['id'] as String, savedAt: m['savedAt'] as int, plan: VisitorPlan.fromJson(m['plan'] as Map<String, dynamic>));
    } catch (_) {
      return null; // 모양이 틀린 항목은 걸러냅니다
    }
  }
}

/// 새 일정을 맨 앞에 더합니다. 최대 [maxSavedPlans] 개, 넘으면 오래된 것부터 지웁니다.
List<SavedPlan> withPlan(List<SavedPlan> plans, VisitorPlan plan, int nowMs) =>
    [SavedPlan(id: 'p$nowMs', savedAt: nowMs, plan: plan), ...plans].take(maxSavedPlans).toList();

/// 이 기기에 저장된 찜 · 일정. 저장소를 못 써도 이번 실행에서는 동작합니다.
class SavedStore extends ChangeNotifier {
  SavedStore([KeyVault? placesVault, KeyVault? plansVault])
      : _placesVault = placesVault ?? MemoryKeyVault(),
        _plansVault = plansVault ?? MemoryKeyVault();
  final KeyVault _placesVault;
  final KeyVault _plansVault;

  List<String> placeIds = const [];
  List<SavedPlan> plans = const [];

  bool isSaved(String id) => placeIds.contains(id);

  Future<void> load() async {
    try {
      final raw = await _placesVault.read();
      if (raw != null) placeIds = (jsonDecode(raw) as List).whereType<String>().toList();
    } catch (_) {
      placeIds = const [];
    }
    try {
      final raw = await _plansVault.read();
      if (raw != null) plans = (jsonDecode(raw) as List).map(SavedPlan.tryParse).whereType<SavedPlan>().toList();
    } catch (_) {
      plans = const [];
    }
    notifyListeners();
  }

  Future<void> togglePlace(String id) async {
    placeIds = toggledId(placeIds, id);
    notifyListeners();
    try {
      await _placesVault.write(jsonEncode(placeIds));
    } catch (_) {}
  }

  /// 같은 일정(날짜별 내용이 같은)이 이미 저장돼 있는지
  bool hasPlan(VisitorPlan plan) => plans.any((p) => jsonEncode(p.plan.days.map((d) => d.toJson()).toList()) == jsonEncode(plan.days.map((d) => d.toJson()).toList()));

  Future<void> addPlan(VisitorPlan plan) async {
    if (hasPlan(plan)) return;
    plans = withPlan(plans, plan, DateTime.now().millisecondsSinceEpoch);
    notifyListeners();
    await _savePlans();
  }

  Future<void> removePlan(String id) async {
    plans = plans.where((p) => p.id != id).toList();
    notifyListeners();
    await _savePlans();
  }

  Future<void> _savePlans() async {
    try {
      await _plansVault.write(jsonEncode(plans.map((p) => p.toJson()).toList()));
    } catch (_) {}
  }
}
