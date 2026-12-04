import 'package:flutter/material.dart';

import '../controllers/lang_controller.dart';
import '../i18n.dart';

/// 오른쪽 위 언어 단추: 누르면 English · 中文 · 日本語 목록이 열립니다. 맨 아래 항목으로 한국어를 함께 볼 수 있습니다.
class LangButton extends StatelessWidget {
  const LangButton({super.key, this.color});
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final controller = LangScope.controllerOf(context);
    if (controller == null) return const SizedBox.shrink();
    final lang = controller.lang;
    // 값이 AppLang 이면 언어 고르기, 'ko' 이면 "한국어 함께 보기" 켜고 끄기(PopupMenu 는 null 값을 선택으로 치지 않음)
    return PopupMenuButton<Object>(
      tooltip: '언어 ${tr(context, 'Language')}',
      initialValue: lang,
      onSelected: (v) => v is AppLang ? controller.setLang(v) : controller.setShowKo(!controller.showKo),
      itemBuilder: (_) => [
        for (final l in AppLang.values)
          CheckedPopupMenuItem<Object>(value: l, checked: l == lang, child: Text(langLabels[l]!.$1)),
        const PopupMenuDivider(),
        CheckedPopupMenuItem<Object>(value: 'ko', checked: controller.showKo, child: const Text('한국어 함께 보기 Show Korean')),
      ],
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.translate, size: 20, color: color),
          const SizedBox(width: 4),
          Text(langLabels[lang]!.$2, style: TextStyle(fontWeight: FontWeight.w700, color: color)),
        ]),
      ),
    );
  }
}
