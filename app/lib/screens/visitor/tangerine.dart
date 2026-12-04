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

/// 전체 모습(동글동글한 만화 모양). 웹 Tangerine.tsx 의 TangerineFull 과 같은 모양(64×64 칸).
class _FullPainter extends CustomPainter {
  const _FullPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 64);
    final fill = Paint()..color = AppColors.stone;
    const face = Color(0xFF2F2F33);
    Paint arm() => Paint()
      ..color = AppColors.stone
      ..style = PaintingStyle.stroke
      ..strokeWidth = 6
      ..strokeCap = StrokeCap.round;

    // 발 · 팔 · 몸통
    canvas.drawOval(Rect.fromCenter(center: const Offset(25, 60), width: 13, height: 7), fill);
    canvas.drawOval(Rect.fromCenter(center: const Offset(39, 60), width: 13, height: 7), fill);
    canvas.drawLine(const Offset(22, 46), const Offset(12, 38), arm());
    canvas.drawLine(const Offset(42, 46), const Offset(53, 34), arm());
    canvas.drawRRect(RRect.fromLTRBR(20, 40, 44, 59, const Radius.circular(9)), fill);
    // 귤
    canvas.drawCircle(const Offset(54, 30), 4.5, fill..color = const Color(0xFFFF8A1F));
    canvas.drawPath(
      Path()
        ..moveTo(54, 25.5)
        ..quadraticBezierTo(56, 23.5, 58, 24.5),
      Paint()
        ..color = const Color(0xFF4CAF50)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.6
        ..strokeCap = StrokeCap.round,
    );
    // 귀와 얼굴
    fill.color = AppColors.stone;
    canvas.drawOval(Rect.fromCenter(center: const Offset(12, 31), width: 7, height: 9), fill);
    canvas.drawOval(Rect.fromCenter(center: const Offset(52, 31), width: 7, height: 9), fill);
    canvas.drawRRect(RRect.fromLTRBR(14, 17, 50, 44, const Radius.circular(13)), fill);
    // 벙거지
    fill.color = AppColors.stoneDark;
    canvas.drawPath(
      Path()
        ..moveTo(17, 19)
        ..cubicTo(17, 4, 47, 4, 47, 19)
        ..close(),
      fill,
    );
    canvas.drawRRect(RRect.fromLTRBR(8, 15, 56, 22, const Radius.circular(3.5)), fill);
    // 눈 · 코 · 볼 · 입
    canvas.drawCircle(const Offset(26, 30), 1.9, fill..color = face);
    canvas.drawCircle(const Offset(38, 30), 1.9, fill);
    canvas.drawOval(
      Rect.fromCenter(center: const Offset(32, 35), width: 8.4, height: 6.4),
      fill..color = AppColors.stoneDark.withValues(alpha: 0.6),
    );
    fill.color = const Color(0xB3FF9A9A);
    canvas.drawCircle(const Offset(21.5, 35.5), 2.4, fill);
    canvas.drawCircle(const Offset(42.5, 35.5), 2.4, fill);
    canvas.drawPath(
      Path()
        ..moveTo(29, 39.5)
        ..quadraticBezierTo(32, 42, 35, 39.5),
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
