import 'package:flutter/material.dart';

import '../controllers/lang_controller.dart';
import '../i18n.dart';

/// 오른쪽 위 언어 단추: 누르면 English · 中文 · 日本語 목록이 열립니다. 한국어는 늘 함께 보입니다.
class LangButton extends StatelessWidget {
  const LangButton({super.key, this.color});
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final controller = LangScope.controllerOf(context);
    if (controller == null) return const SizedBox.shrink();
    final lang = controller.lang;
    return PopupMenuButton<AppLang>(
      tooltip: '언어 ${tr(context, 'Language')}',
      initialValue: lang,
      onSelected: controller.setLang,
      itemBuilder: (_) => [
        for (final l in AppLang.values)
          CheckedPopupMenuItem(value: l, checked: l == lang, child: Text(langLabels[l]!.$1)),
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
