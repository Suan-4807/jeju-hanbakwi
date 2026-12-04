// 길찾기: 도착지(촬영지)와 출발지를 고르면 거리 · 걷는 시간을 어림하고,
// 구글 지도(영어) · 네이버 지도 · 카카오맵, 택시 안내와 기사님께 보여 줄 한글 카드로 이어 줍니다.
import 'package:flutter/material.dart';

import '../../controllers/lang_controller.dart';
import '../../i18n.dart';
import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../theme.dart';
import '../../visitor.dart';
import 'visitor_widgets.dart';

class RouteView extends StatelessWidget {
  const RouteView({super.key, required this.controller});
  final VisitorController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final goal = c.goal;
    final advice = c.advice;
    if (goal == null || advice == null) {
      return const BiText('갈 곳이 아직 없어요.', 'No places to go yet.');
    }
    final target = landTarget(goal);
    final start = c.start;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const BiTitle(VisitorCopy.routeTitle),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(bi(context, '도착지 ·', 'To'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.nightMuted)),
                DropdownButton<String>(
                  value: goal.id,
                  isExpanded: true,
                  dropdownColor: AppColors.nightRaised,
                  onChanged: (id) => id == null ? null : c.setGoal(id),
                  items: [
                    for (final p in c.places)
                      DropdownMenuItem(value: p.id, child: Text('${tr(context, p.en)} (${p.ko}) · ${p.showKo}', overflow: TextOverflow.ellipsis)),
                  ],
                ),
                const SizedBox(height: 12),
                Text(bi(context, '출발지 ·', 'From'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.nightMuted)),
                const SizedBox(height: 6),
                Wrap(spacing: 6, runSpacing: 6, children: [
                  for (var i = 0; i < startPoints.length; i++)
                    NightChip(label: '${tr(context, startPoints[i].en)} (${startPoints[i].ko})', selected: c.startIndex == i, onTap: () => c.setStart(i)),
                ]),
                const SizedBox(height: 14),
                Text('${tr(context, start.en)} (${start.ko}) → ${tr(context, target.en)} (${target.ko})'),
                Text('${bi(context, '직선', 'Straight-line distance')} ${advice.km}km', style: const TextStyle(fontWeight: FontWeight.w700)),
                const SizedBox(height: 6),
                Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Icon(advice.walkable ? Icons.directions_walk : Icons.directions_bus,
                      size: 18, color: advice.walkable ? AppColors.secondary : AppColors.primary),
                  const SizedBox(width: 6),
                  Expanded(
                    child: advice.walkable
                        ? BiText('걸어서 약 ${advice.walkMin}분 — 걸어갈 만해요', walkText(advice.walkMin, LangScope.langOf(context)))
                        : const BiText('걸어가기엔 멀어요 — 버스나 택시를 타세요', 'Too far to walk — take a bus or taxi'),
                  ),
                ]),
                if (goal.hasFerry) ...[
                  const SizedBox(height: 6),
                  Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Icon(Icons.directions_boat_outlined, size: 18),
                    const SizedBox(width: 6),
                    Expanded(
                      child: BiText(
                        '${goal.ko}는 섬이라 ${goal.ferryKo}에서 배를 타요. 배 시간은 미리 확인하세요.',
                        ferryText(tr(context, goal.en), tr(context, goal.ferryEn ?? goal.ferryKo ?? ''), LangScope.langOf(context)),
                      ),
                    ),
                  ]),
                ],
                const SizedBox(height: 6),
                const BiText(
                  '직선거리로 어림한 값이에요. 실제 길과 버스 번호는 지도에서 확인하세요.',
                  'Estimated from straight-line distance. Check the actual route and bus numbers on a map.',
                  style: TextStyle(fontSize: 12, color: AppColors.nightMuted),
                ),
                const SizedBox(height: 12),
                Wrap(spacing: 8, runSpacing: 8, children: [
                  LinkButton(url: googleTransitUrl(target, start), icon: Icons.public, label: bi(context, '구글 지도 대중교통', 'Google Maps transit'), primary: true),
                  LinkButton(url: naverSearchUrl(goal.ko), icon: Icons.place_outlined, label: bi(context, '네이버 지도', 'Naver Map (Korean)')),
                  LinkButton(url: naverAppRouteUrl(target, start), icon: Icons.smartphone, label: bi(context, '네이버 지도 앱', 'Naver Map app')),
                  LinkButton(url: kakaoWebRouteUrl(target, start), icon: Icons.place_outlined, label: bi(context, '카카오맵', 'KakaoMap (Korean)')),
                  LinkButton(url: kakaoAppRouteUrl(target, start), icon: Icons.smartphone, label: bi(context, '카카오맵 앱', 'KakaoMap app')),
                ]),
                const SizedBox(height: 14),
                const _TaxiGuide(),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        _DriverCard(
          koBig: target.ko,
          koLine: goal.hasFerry ? '(${goal.ko} 가는 배를 타려고 해요)' : '(${goal.area})',
          enLines: [
            driverText(tr(context, target.en), LangScope.langOf(context)),
            goal.hasFerry ? ferryRideText(tr(context, goal.en), LangScope.langOf(context)) : '(${goal.areaEn})',
            if (!goal.hasFerry && goal.zh != null && LangScope.langOf(context) == AppLang.en) goal.zh!,
          ],
        ),
      ],
    );
  }
}

/// 택시 타는 법(외국인용 짧은 안내). 한글 카드는 아래에 따로 있습니다.
class _TaxiGuide extends StatelessWidget {
  const _TaxiGuide();

  static const _tips = [
    ('아래 카드의 한글 문장을 운전기사에게 보여 주세요.', 'Show the Korean card below to the driver.'),
    ('공항 · 항구 · 터미널에는 택시 승강장이 있어요. 줄 서 있는 택시를 타면 됩니다.', 'Airports, ports and terminals have taxi stands. Just take the next taxi in line.'),
    ('도시 밖에서는 택시가 드물어요. 카카오 T 앱으로 부르거나 숙소에 호출을 부탁하세요.', 'Taxis are scarce outside towns. Call one with the Kakao T app, or ask your hotel to call.'),
    ('미터기로 요금이 나와요. 내릴 때 운전기사에게 직접 내면 됩니다(카드 · 현금).', 'The fare runs on the meter. Pay the driver when you get off (card or cash).'),
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: AppColors.night, borderRadius: BorderRadius.circular(8)),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          const Icon(Icons.local_taxi, size: 18),
          const SizedBox(width: 6),
          Flexible(child: Text(bi(context, '택시 타는 법', 'How to take a taxi'), style: const TextStyle(fontWeight: FontWeight.w700))),
        ]),
        const SizedBox(height: 6),
        for (final t in _tips)
          Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('•  ', style: TextStyle(color: AppColors.nightMuted)),
              Expanded(child: BiText(t.$1, t.$2, style: const TextStyle(fontSize: 13, color: AppColors.nightMuted))),
            ]),
          ),
      ]),
    );
  }
}

/// 택시 기사님께 그대로 보여 주는 큰 한글 카드. 밝은 바탕에 큰 글씨로 멀리서도 읽히게 합니다.
class _DriverCard extends StatelessWidget {
  const _DriverCard({required this.koBig, required this.koLine, required this.enLines});
  final String koBig;
  final String koLine;
  final List<String> enLines;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(bi(context, VisitorCopy.showToDriver.$1, VisitorCopy.showToDriver.$2),
              style: const TextStyle(fontSize: 12, color: AppColors.primary, fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          Text(koBig, style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w800, color: AppColors.ink)),
          Text('$koBig까지 가 주세요.', style: const TextStyle(fontSize: 20, color: AppColors.ink)),
          Text(koLine, style: const TextStyle(color: AppColors.ink)),
          const SizedBox(height: 8),
          for (final l in enLines) Text(l, style: const TextStyle(color: AppColors.muted)),
        ],
      ),
    );
  }
}
