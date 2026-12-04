import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/lang_controller.dart';
import '../privacy.dart';
import '../screens/privacy_screen.dart';
import '../theme.dart';

/// 개인정보 수집·이용 동의 체크 칸 + 요약 + 처리방침 링크. 리뷰 쓰기와 로그인 앞에 둡니다.
class ConsentCheck extends StatelessWidget {
  const ConsentCheck({super.key, this.dark = false});

  /// 어두운 상세 창(리뷰)에서는 true.
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context).consent;
    final muted = dark ? AppColors.nightMuted : AppColors.muted;
    return ListenableBuilder(
      listenable: store,
      // Container 의 배경색 위에 ListTile 을 올리면 눌림 효과가 가려져서 Material 로 배경을 그립니다.
      builder: (context, _) => Material(
        color: dark ? AppColors.night : AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(AppRadius.card),
          side: BorderSide(color: dark ? AppColors.nightLine : AppColors.line),
        ),
        child: Padding(
          padding: const EdgeInsets.all(10),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CheckboxListTile(
                value: store.agreed,
                onChanged: (v) => store.set(v ?? false),
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                dense: true,
                title: Text(
                  '${tr(context, consentLabelEn)}\n$consentLabelKo',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              Text(
                '${tr(context, consentBriefEn)}\n$consentBriefKo',
                style: TextStyle(fontSize: 12, color: muted, height: 1.5),
              ),
              TextButton(
                onPressed: () => PrivacyScreen.open(context),
                child: Text(bi(context, '처리방침 보기', 'Privacy policy')),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
