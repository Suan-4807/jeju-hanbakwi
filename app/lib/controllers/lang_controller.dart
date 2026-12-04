import 'package:flutter/material.dart';

import '../auth/ai_key_store.dart';
import '../i18n.dart';

/// 고른 둘째 언어(영어 · 중국어 · 일본어). 고른 값은 이 기기에만 기억합니다(웹은 브라우저 저장소).
class LangController extends ChangeNotifier {
  LangController([KeyVault? vault, KeyVault? koVault])
      : _vault = vault ?? MemoryKeyVault(),
        _koVault = koVault ?? MemoryKeyVault();
  final KeyVault _vault;
  final KeyVault _koVault;

  AppLang lang = AppLang.en;

  /// 한국어를 함께 보일지. 기본은 끔(고른 언어만 크게). 이 기기에 기억합니다.
  bool showKo = false;

  /// 앱을 켤 때 한 번. 저장소를 못 써도 영어로 켜집니다.
  Future<void> load() async {
    try {
      lang = langFromName(await _vault.read()) ?? AppLang.en;
    } catch (_) {
      lang = AppLang.en;
    }
    try {
      showKo = (await _koVault.read()) == '1';
    } catch (_) {
      showKo = false;
    }
    notifyListeners();
  }

  Future<void> setShowKo(bool next) async {
    showKo = next;
    notifyListeners();
    try {
      await _koVault.write(next ? '1' : '0');
    } catch (_) {
      // 저장하지 못해도 이번 실행에서는 바뀝니다.
    }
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

/// 한국어를 함께 보이는 설정인지(위젯 트리에 없으면 끔).
bool showKoOf(BuildContext context) => LangScope.controllerOf(context)?.showKo ?? false;

/// 한 줄로 "고른언어 한국어" (칩 · 단추 글자). 고른 언어를 앞에 두고, 한국어는 설정을 켰을 때만 덧붙입니다.
String bi(BuildContext context, String ko, String en) =>
    showKoOf(context) ? '${tr(context, en)} $ko' : tr(context, en);

/// brand.dart 의 "한국어 · English" 한 줄 문구를 "고른언어 · 한국어" 로 바꿉니다.
String trJoined(BuildContext context, String joined) {
  final i = joined.indexOf(' · ');
  if (i < 0) return joined;
  final shown = tr(context, joined.substring(i + 3));
  return showKoOf(context) ? '$shown · ${joined.substring(0, i)}' : shown;
}
