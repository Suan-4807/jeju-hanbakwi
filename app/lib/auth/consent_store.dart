import 'package:flutter/foundation.dart';

import '../privacy.dart';
import 'ai_key_store.dart';

/// 개인정보 수집·이용 동의를 기기에 기억합니다(방침 시행일이 바뀌면 다시 받음).
/// 저장소는 언어 · AI 키와 같은 [KeyVault] 를 씁니다. 테스트에서는 메모리 것을 넣습니다.
class ConsentStore extends ChangeNotifier {
  ConsentStore(this._vault);
  final KeyVault _vault;

  bool _agreed = false;
  bool get agreed => _agreed;

  /// 앱을 켤 때 한 번. 저장소를 못 읽으면 "동의 안 함"으로 봅니다(앱은 그대로 켜짐).
  Future<void> load() async {
    try {
      _agreed = await _vault.read() == policyVersion;
    } catch (_) {
      _agreed = false;
    }
    notifyListeners();
  }

  Future<void> set(bool value) async {
    _agreed = value; // 저장에 실패해도 이번 실행 동안은 체크 상태로 동작
    notifyListeners();
    try {
      if (value) {
        await _vault.write(policyVersion);
      } else {
        await _vault.delete();
      }
    } catch (_) {}
  }
}
