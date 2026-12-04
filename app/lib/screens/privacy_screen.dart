import 'package:flutter/material.dart';

import '../controllers/lang_controller.dart';
import '../privacy.dart';
import '../theme.dart';

/// 개인정보 처리방침. 내용은 lib/privacy.dart(= docs/privacy.md). 고른 언어 먼저 · 한국어를 함께.
class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const PrivacyScreen()));

  @override
  Widget build(BuildContext context) {
    final title = Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800);
    return Scaffold(
      appBar: AppBar(title: Text(bi(context, '개인정보 처리방침', 'Privacy Policy'))),
      body: SafeArea(
        child: ListView(padding: const EdgeInsets.all(16), children: [
          Text('Effective $policyVersion · 시행일', style: const TextStyle(color: AppColors.muted)),
          for (final s in policy) ...[
            const SizedBox(height: 20),
            Text('${s.titleEn}\n${s.titleKo}', style: title),
            for (var i = 0; i < s.ko.length; i++) ...[
              const SizedBox(height: 8),
              Text('• ${s.en[i]}', style: const TextStyle(height: 1.5)),
              Text('   ${s.ko[i]}', style: const TextStyle(height: 1.5, color: AppColors.muted, fontSize: 13)),
            ],
          ],
        ]),
      ),
    );
  }
}
