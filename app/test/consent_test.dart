// 개인정보 동의: 저장소 · 처리방침 화면 · 설정에서 여는 길. 서버 없이 돌립니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/consent_store.dart';
import 'package:jeju_hanbakwi/privacy.dart';
import 'package:jeju_hanbakwi/screens/privacy_screen.dart';

class _BrokenVault implements KeyVault {
  @override
  Future<String?> read() async => throw Exception('x');
  @override
  Future<void> write(String key) async => throw Exception('x');
  @override
  Future<void> delete() async => throw Exception('x');
}

void main() {
  test('동의하면 기억하고, 해제하면 지운다 · 옛 시행일은 다시 받는다', () async {
    final vault = MemoryKeyVault();
    final a = ConsentStore(vault);
    await a.load();
    expect(a.agreed, isFalse);
    await a.set(true);
    final b = ConsentStore(vault);
    await b.load();
    expect(b.agreed, isTrue);
    await vault.write('2000-01-01');
    await b.load();
    expect(b.agreed, isFalse);
    await a.set(false);
    expect(await vault.read(), isNull);
  });

  test('저장소가 고장 나도 죽지 않고, 이번 실행 동안은 체크가 유지된다', () async {
    final s = ConsentStore(_BrokenVault());
    await s.load();
    expect(s.agreed, isFalse);
    await s.set(true);
    expect(s.agreed, isTrue);
  });

  test('방침에 수집 · 위탁 · 거부 · 권리 · 문의가 모두 있고 한국어와 영어가 짝이 맞는다', () {
    expect(policy.length, greaterThanOrEqualTo(7));
    for (final s in policy) {
      expect(s.ko, isNotEmpty);
      expect(s.en.length, s.ko.length);
    }
  });

  testWidgets('처리방침 화면에 제목과 첫 항목이 보인다', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: PrivacyScreen()));
    expect(find.textContaining('Effective $policyVersion'), findsOneWidget);
    expect(find.textContaining('1. What we collect'), findsOneWidget);
  });
}
