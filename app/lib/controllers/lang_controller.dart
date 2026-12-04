import 'package:flutter/material.dart';

import '../auth/ai_key_store.dart';
import '../i18n.dart';

/// 고른 둘째 언어(영어 · 중국어 · 일본어). 고른 값은 이 기기에만 기억합니다(웹은 브라우저 저장소).
class LangController extends ChangeNotifier {
  LangController([KeyVault? vault]) : _vault = vault ?? MemoryKeyVault();
  final KeyVault _vault;

  AppLang lang = AppLang.en;

  /// 앱을 켤 때 한 번. 저장소를 못 써도 영어로 켜집니다.
  Future<void> load() async {
    try {
      lang = langFromName(await _vault.read()) ?? AppLang.en;
    } catch (_) {
      lang = AppLang.en;
    }
    notifyListeners();
  }

  Future<void> setLang(AppLang next) async {
    lang = next;
    notifyListeners();
    try {
      await _vault.write(next.name);
    } catch (_) {
      // 저장하지 못해도 이번 실행에서는 바뀝니다.
    }
  }

  String t(String en) => translate(en, lang);
}

/// 화면 어디서든 고른 언어를 꺼내 쓰는 통로. 언어가 바뀌면 이것을 쓰는 위젯이 다시 그려집니다.
class LangScope extends InheritedNotifier<LangController> {
  const LangScope({super.key, required LangController controller, required super.child}) : super(notifier: controller);

  /// 위젯 트리에 없으면(화면 하나만 띄우는 테스트 등) 영어로 봅니다.
  static AppLang langOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<LangScope>()?.notifier?.lang ?? AppLang.en;

  static LangController? controllerOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<LangScope>()?.notifier;
}

/// 영어 문장을 고른 언어로. (화면 코드에서 `tr(context, 'Close')` 처럼 씁니다)
String tr(BuildContext context, String en) => translate(en, LangScope.langOf(context));

/// 한 줄로 "고른언어 한국어" (칩 · 단추 글자). 외국인 대상이라 고른 언어를 앞에 둡니다.
String bi(BuildContext context, String ko, String en) => '${tr(context, en)} $ko';

/// brand.dart 의 "한국어 · English" 한 줄 문구를 "고른언어 · 한국어" 로 바꿉니다.
String trJoined(BuildContext context, String joined) {
  final i = joined.indexOf(' · ');
  if (i < 0) return joined;
  return '${tr(context, joined.substring(i + 3))} · ${joined.substring(0, i)}';
}
