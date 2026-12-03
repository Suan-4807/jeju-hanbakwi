// 귤이: 챗봇 마스코트(연한 주황 귤). 그림 파일 없이 직접 그려 어떤 크기에서도 선명합니다.
// 웹 Tangerine.tsx 의 SVG 와 같은 모양(64×64 칸)이고, 색은 theme.dart 의 토큰을 씁니다.
import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../theme.dart';

class Tangerine extends StatelessWidget {
  const Tangerine({super.key, this.size = 48});
  final double size;

  @override
  Widget build(BuildContext context) =>
      SizedBox.square(dimension: size, child: const CustomPaint(painter: _TangerinePainter()));
}

class _TangerinePainter extends CustomPainter {
  const _TangerinePainter();

  // 얼굴 색은 그림 안에서만 쓰는 값이라 여기 둡니다(웹 SVG 와 같은 값).
  static const _face = Color(0xFF3B2412);
  static const _cheek = Color(0xB3FF9A9A);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 64);
    final fill = Paint();

    // 잎과 꼭지
    canvas.drawPath(
      Path()
        ..moveTo(32, 14)
        ..cubicTo(30, 8, 34, 5, 36, 4),
      Paint()
        ..color = AppColors.secondary
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round,
    );
    canvas.drawPath(
      Path()
        ..moveTo(34, 11)
        ..cubicTo(40, 4, 50, 6, 52, 10)
        ..cubicTo(46, 14, 38, 14, 34, 11)
        ..close(),
      fill..color = AppColors.secondary,
    );

    // 몸통과 반짝임
    canvas.drawCircle(const Offset(32, 37), 23, fill..color = AppColors.tangerine);
    canvas
      ..save()
      ..translate(24, 27)
      ..rotate(-25 * math.pi / 180)
      ..drawOval(Rect.fromCenter(center: Offset.zero, width: 12, height: 7), fill..color = const Color(0x59FFFFFF))
      ..restore();

    // 귤껍질 점
    fill.color = AppColors.tangerineDark;
    for (final o in const [Offset(45, 30), Offset(47, 44), Offset(18, 46)]) {
      canvas.drawCircle(o, 1, fill);
    }

    // 눈 · 볼 · 입
    canvas.drawCircle(const Offset(25, 37), 2.6, fill..color = _face);
    canvas.drawCircle(const Offset(39, 37), 2.6, fill);
    canvas.drawCircle(const Offset(26, 36), 0.9, fill..color = Colors.white);
    canvas.drawCircle(const Offset(40, 36), 0.9, fill);
    canvas.drawCircle(const Offset(20, 43), 3, fill..color = _cheek);
    canvas.drawCircle(const Offset(44, 43), 3, fill);
    canvas.drawPath(
      Path()
        ..moveTo(28, 43)
        ..quadraticBezierTo(32, 47, 36, 43),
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
