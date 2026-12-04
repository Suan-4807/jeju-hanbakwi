// 여행 준비 탭의 작은 조각들: 한국어+영어 글, 사진, 바깥 링크 버튼, 사진 출처.
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../controllers/lang_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';

/// 한국어 위, 영어 아래(작고 흐리게). 외국인과 한국인이 함께 읽도록 모든 글을 두 줄로 씁니다.
class BiText extends StatelessWidget {
  const BiText(this.ko, this.en, {super.key, this.style, this.maxLines});
  final String ko;
  final String en;
  final TextStyle? style;
  final int? maxLines; // 카드처럼 높이가 정해진 곳: 줄마다 이만큼만, 넘치면 …

  @override
  Widget build(BuildContext context) {
    final s = style ?? DefaultTextStyle.of(context).style;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        // 외국인 대상이라 고른 언어를 위(크게), 한국어를 아래(작고 옅게)에 둡니다.
        Text(tr(context, en), style: s, maxLines: maxLines, overflow: maxLines == null ? null : TextOverflow.ellipsis),
        if (showKoOf(context))
          Text(ko, maxLines: maxLines, overflow: maxLines == null ? null : TextOverflow.ellipsis, style: s.copyWith(fontSize: (s.fontSize ?? 14) * 0.8, color: AppColors.nightMuted, fontWeight: FontWeight.w400)),
      ],
    );
  }
}

/// 제목 한 쌍. (한국어, 영어) 기록을 그대로 받습니다.
class BiTitle extends StatelessWidget {
  const BiTitle(this.text, {super.key, this.size = 24});
  final (String, String) text;
  final double size;

  @override
  Widget build(BuildContext context) =>
      BiText(text.$1, text.$2, style: TextStyle(fontSize: size, fontWeight: FontWeight.w800, color: AppColors.nightText));
}

/// 인터넷 사진. 못 불러오면 회색 판에 아이콘을 보여 줘서 화면이 깨지지 않게 합니다.
class NetPhoto extends StatelessWidget {
  const NetPhoto(this.url, {super.key, this.height, this.icon = Icons.image_outlined});
  final String? url;
  final double? height;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final fallback = Container(
      height: height,
      color: AppColors.nightLine,
      alignment: Alignment.center,
      child: Icon(icon, color: AppColors.nightMuted, size: 36),
    );
    if (url == null || url!.isEmpty) return fallback;
    return Image.network(
      url!,
      height: height,
      width: double.infinity,
      fit: BoxFit.cover,
      errorBuilder: (_, __, ___) => fallback,
      loadingBuilder: (_, child, progress) => progress == null ? child : fallback,
    );
  }
}

/// 사진 출처 한 줄 (저작자 · 라이선스). 자유 이용 사진도 저작자를 밝혀야 합니다.
class PhotoCredit extends StatelessWidget {
  const PhotoCredit(this.credit, {super.key});
  final String? credit;

  @override
  Widget build(BuildContext context) {
    final c = splitCredit(credit);
    if (c.author.isEmpty) return const SizedBox.shrink();
    return Text(
      '${bi(context, '사진', 'Photo')}: ${c.author}${c.license.isEmpty ? '' : ' · ${c.license}'} (Wikimedia Commons)',
      style: const TextStyle(fontSize: 11, color: AppColors.nightMuted),
    );
  }
}

/// 바깥 앱(브라우저 · 지도 · 유튜브)으로 여는 버튼. 열 수 없으면 아래에 안내를 띄웁니다.
class LinkButton extends StatelessWidget {
  const LinkButton({super.key, required this.url, required this.icon, required this.label, this.primary = false});
  final String url;
  final IconData icon;
  final String label;
  final bool primary;

  @override
  Widget build(BuildContext context) {
    Future<void> open() async {
      final ok = await launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication).catchError((_) => false);
      if (!ok && context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(bi(context, '열 수 없어요. 앱이 설치돼 있는지 확인해 주세요. ·', 'Could not open. Check that the app is installed.'))),
        );
      }
    }

    final child = Row(mainAxisSize: MainAxisSize.min, children: [
      Icon(icon, size: 18),
      const SizedBox(width: 6),
      Flexible(child: Text(label)),
    ]);
    return primary ? FilledButton(onPressed: open, child: child) : OutlinedButton(onPressed: open, child: child);
  }
}

/// 고르는 칩(어두운 바탕용). 고르면 오렌지.
class NightChip extends StatelessWidget {
  const NightChip({super.key, required this.label, required this.selected, required this.onTap, this.icon});
  final String label;
  final bool selected;
  final VoidCallback onTap;
  final IconData? icon;

  @override
  Widget build(BuildContext context) => FilterChip(
        avatar: icon == null ? null : Icon(icon, size: 16, color: selected ? Colors.white : AppColors.primary),
        label: Text(label),
        selected: selected,
        onSelected: (_) => onTap(),
      );
}
