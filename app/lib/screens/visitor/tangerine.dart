// 하루: 챗봇 마스코트(제주 돌하르방). 그림 파일 없이 직접 그려 어떤 크기에서도 선명합니다.
// 남의 그림을 따오지 않고 직접 그린 모양입니다. 웹 Tangerine.tsx 의 SVG 와 같은 모양(64×64 칸)이고, 색은 theme.dart 의 토큰을 씁니다.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../theme.dart';

class Tangerine extends StatelessWidget {
  const Tangerine({super.key, this.size = 48, this.full = false});
  final double size;

  /// true 면 돌하르방 전체 모습(모자 · 얼굴 · 몸통 · 두 손 · 받침). 떠 있는 하루 버튼에 씁니다.
  final bool full;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: full ? const _FullPainter() : const _TangerinePainter()),
      );
}

/// 전체 모습. 웹 Tangerine.tsx 의 TangerineFull 과 같은 모양(64×64 칸).
class _FullPainter extends CustomPainter {
  const _FullPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 64);
    final fill = Paint();
    const face = Color(0xFF2F2F33);
    final shade = AppColors.stoneDark.withValues(alpha: 0.5);

    fill.color = AppColors.stoneDark; // 받침
    canvas.drawRRect(RRect.fromLTRBR(16, 56, 48, 62, const Radius.circular(3)), fill);
    fill.color = AppColors.stone; // 몸통
    canvas.drawRRect(RRect.fromLTRBR(14, 31, 50, 58, const Radius.circular(12)), fill);
    fill.color = shade; // 두 손
    canvas.drawOval(Rect.fromCenter(center: const Offset(23, 42), width: 9, height: 6.4), fill);
    canvas.drawOval(Rect.fromCenter(center: const Offset(41, 48), width: 9, height: 6.4), fill);
    fill.color = AppColors.stone; // 귀와 얼굴
    canvas.drawOval(Rect.fromCenter(center: const Offset(18, 24), width: 5, height: 10), fill);
    canvas.drawOval(Rect.fromCenter(center: const Offset(46, 24), width: 5, height: 10), fill);
    canvas.drawRRect(RRect.fromLTRBR(19, 13, 45, 34, const Radius.circular(10)), fill);
    fill.color = AppColors.stoneDark; // 벙거지
    canvas.drawPath(
      Path()
        ..moveTo(21, 13)
        ..cubicTo(21, 2, 43, 2, 43, 13)
        ..close(),
      fill,
    );
    canvas.drawRRect(RRect.fromLTRBR(14, 10, 50, 15, const Radius.circular(2.5)), fill);
    canvas.drawCircle(const Offset(27.5, 22), 1.9, fill..color = face); // 눈
    canvas.drawCircle(const Offset(36.5, 22), 1.9, fill);
    canvas.drawOval(
      Rect.fromCenter(center: const Offset(32, 27), width: 5.6, height: 6.8),
      fill..color = AppColors.stoneDark.withValues(alpha: 0.45),
    );
    fill.color = const Color(0xB3FF9A9A); // 볼
    canvas.drawCircle(const Offset(23.5, 27.5), 2, fill);
    canvas.drawCircle(const Offset(40.5, 27.5), 2, fill);
    canvas.drawPath(
      Path()
        ..moveTo(29, 31)
        ..quadraticBezierTo(32, 33, 35, 31),
      Paint()
        ..color = face
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _TangerinePainter extends CustomPainter {
  const _TangerinePainter();

  // 얼굴 색은 그림 안에서만 쓰는 값이라 여기 둡니다(웹 SVG 와 같은 값).
  static const _face = Color(0xFF2F2F33);
  static const _cheek = Color(0xB3FF9A9A);
  static const _pore = Color(0x26000000);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 64);
    final fill = Paint();

    // 귀와 얼굴(돌)
    fill.color = AppColors.stone;
    canvas.drawOval(Rect.fromCenter(center: const Offset(13, 39), width: 7, height: 14), fill);
    canvas.drawOval(Rect.fromCenter(center: const Offset(51, 39), width: 7, height: 14), fill);
    canvas.drawRRect(RRect.fromLTRBR(14, 20, 50, 60, const Radius.circular(15)), fill);

    // 벙거지 모자: 둥근 윗부분 + 넓은 챙
    fill.color = AppColors.stoneDark;
    canvas.drawPath(
      Path()
        ..moveTo(18, 19)
        ..cubicTo(18, 5, 46, 5, 46, 19)
        ..close(),
      fill,
    );
    canvas.drawRRect(RRect.fromLTRBR(8, 16, 56, 24, const Radius.circular(4)), fill);
    canvas
      ..save()
      ..translate(26, 11)
      ..rotate(-20 * math.pi / 180)
      ..drawOval(Rect.fromCenter(center: Offset.zero, width: 8, height: 4), fill..color = const Color(0x4DFFFFFF))
      ..restore();

    // 돌 구멍(현무암 느낌)
    fill.color = _pore;
    for (final o in const [Offset(38, 11), Offset(16, 20), Offset(47, 21)]) {
      canvas.drawCircle(o, 0.9, fill);
    }

    // 눈 · 큰 코 · 볼 · 입
    canvas.drawCircle(const Offset(24, 35), 2.6, fill..color = _face);
    canvas.drawCircle(const Offset(40, 35), 2.6, fill);
    canvas.drawCircle(const Offset(25, 34), 0.9, fill..color = Colors.white);
    canvas.drawCircle(const Offset(41, 34), 0.9, fill);
    canvas.drawOval(
      Rect.fromCenter(center: const Offset(32, 42), width: 10, height: 12),
      fill..color = AppColors.stoneDark.withValues(alpha: 0.45),
    );
    canvas.drawCircle(const Offset(19, 44), 3, fill..color = _cheek);
    canvas.drawCircle(const Offset(45, 44), 3, fill);
    canvas.drawPath(
      Path()
        ..moveTo(28, 51)
        ..quadraticBezierTo(32, 54.5, 36, 51),
      Paint()
        ..color = _face
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
