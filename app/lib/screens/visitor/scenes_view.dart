// 드라마·영화 속 제주: 넷플릭스 · K-드라마 · 영화 줄을 가로로 넘기고, 누르면 아래에서 상세가 올라옵니다.
import 'package:flutter/material.dart';

import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import '../../visitor.dart';
import 'visitor_widgets.dart';

class ScenesView extends StatelessWidget {
  const ScenesView({super.key, required this.controller});
  final VisitorController controller;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const BiTitle(VisitorCopy.scenesTitle),
        for (final row in showRows) ...[
          const SizedBox(height: 20),
          _PlaceRow(
            title: (row.ko, row.en),
            places: placesOfKind(row.kind, controller.places),
            onOpen: (p) => _openDetail(context, p),
          ),
        ],
        const SizedBox(height: 16),
        BiText(VisitorCopy.photoNote.$1, VisitorCopy.photoNote.$2,
            style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
      ],
    );
  }

  void _openDetail(BuildContext context, ScenePlace place) => showPlaceDetail(context, place, controller);
}

/// 촬영지 상세 창을 엽니다. 촬영지 줄과 귤이 챗봇의 카드가 함께 씁니다.
/// "여기로 길찾기"는 위에 떠 있는 창(챗봇 창 포함)을 모두 닫고 길찾기 기능으로 갑니다.
void showPlaceDetail(BuildContext context, ScenePlace place, VisitorController controller) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    builder: (_) => Theme(
      data: Theme.of(context),
      child: PlaceDetail(
        place: place,
        onRoute: () {
          Navigator.of(context).popUntil((route) => route is! PopupRoute);
          controller.routeTo(place.id);
        },
      ),
    ),
  );
}

class _PlaceRow extends StatelessWidget {
  const _PlaceRow({required this.title, required this.places, required this.onOpen});
  final (String, String) title;
  final List<ScenePlace> places;
  final ValueChanged<ScenePlace> onOpen;

  @override
  Widget build(BuildContext context) {
    if (places.isEmpty) return const SizedBox.shrink(); // 그 종류의 촬영지가 없으면 줄을 숨김
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        BiTitle(title, size: 17),
        const SizedBox(height: 10),
        SizedBox(
          height: 190,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: places.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (_, i) => _PlaceTile(place: places[i], onTap: () => onOpen(places[i])),
          ),
        ),
      ],
    );
  }
}

class _PlaceTile extends StatelessWidget {
  const _PlaceTile({required this.place, required this.onTap});
  final ScenePlace place;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 200,
      child: Card(
        child: InkWell(
          onTap: onTap,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              NetPhoto(place.imageUrl, height: 112, icon: Icons.movie_outlined),
              Padding(
                padding: const EdgeInsets.all(8),
                child: BiText(place.ko, place.en, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 8),
                child: Text(place.showKo, maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 11, color: AppColors.primary)),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 촬영지 상세: 사진 · 작품 · 장면 설명 · 공식 예고편 · 지도 · 길찾기.
class PlaceDetail extends StatelessWidget {
  const PlaceDetail({super.key, required this.place, required this.onRoute});
  final ScenePlace place;
  final VoidCallback onRoute;

  @override
  Widget build(BuildContext context) {
    final target = landTarget(place);
    return DraggableScrollableSheet(
      expand: false,
      initialChildSize: 0.85,
      maxChildSize: 0.95,
      builder: (_, scroll) => ListView(
        controller: scroll,
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Align(
            alignment: Alignment.topRight,
            child: IconButton(
              tooltip: '닫기 Close',
              onPressed: () => Navigator.of(context).pop(),
              icon: const Icon(Icons.close),
            ),
          ),
          ClipRRect(
            borderRadius: BorderRadius.circular(AppRadius.card),
            child: NetPhoto(place.imageUrl, height: 220, icon: Icons.movie_outlined),
          ),
          const SizedBox(height: 4),
          PhotoCredit(place.imageCredit),
          const SizedBox(height: 12),
          Text('${place.showKo} · ${place.showEn}', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          BiText(place.ko, place.en, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
          if (place.zh != null) Text(place.zh!, style: const TextStyle(color: AppColors.nightMuted)),
          const SizedBox(height: 4),
          Text('${place.area} · ${place.areaEn}', style: const TextStyle(color: AppColors.nightMuted, fontSize: 13)),
          const SizedBox(height: 12),
          BiText(place.scene, place.sceneEn),
          if (place.hasFerry) ...[
            const SizedBox(height: 8),
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Icon(Icons.directions_boat_outlined, size: 18),
              const SizedBox(width: 6),
              Expanded(
                child: BiText('섬이라 ${place.ferryKo}에서 배를 타요.', 'An island — take the ferry from ${place.ferryEn ?? place.ferryKo}.'),
              ),
            ]),
          ],
          if (place.youtubeId != null) ...[
            const SizedBox(height: 16),
            _Trailer(youtubeId: place.youtubeId!),
          ],
          const SizedBox(height: 16),
          Wrap(spacing: 8, runSpacing: 8, children: [
            FilledButton.icon(onPressed: onRoute, icon: const Icon(Icons.directions), label: const Text('여기로 길찾기 Directions')),
            LinkButton(url: googleSearchUrl('${target.en} Jeju'), icon: Icons.public, label: '구글 지도 Google Maps (English)'),
            LinkButton(url: naverSearchUrl(place.ko), icon: Icons.place_outlined, label: '네이버 지도 Naver Map (한국어)'),
          ]),
          if (place.sourceUrl.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text('촬영지 출처 Source: ${place.sourceLabel}', style: const TextStyle(fontSize: 11, color: AppColors.nightMuted)),
          ],
        ],
      ),
    );
  }
}

/// 공식 예고편 썸네일. 누르면 유튜브(앱 또는 브라우저)에서 재생합니다.
class _Trailer extends StatelessWidget {
  const _Trailer({required this.youtubeId});
  final String youtubeId;

  @override
  Widget build(BuildContext context) {
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const BiText('공식 예고편', 'Official trailer', style: TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 8),
      ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.card),
        child: Stack(alignment: Alignment.center, children: [
          NetPhoto(youtubeThumb(youtubeId), height: 190, icon: Icons.play_circle_outline),
          const Icon(Icons.play_circle_fill, size: 64, color: Colors.white),
        ]),
      ),
      const SizedBox(height: 8),
      LinkButton(url: youtubeWatchUrl(youtubeId), icon: Icons.play_arrow, label: '유튜브에서 보기 Watch on YouTube', primary: true),
    ]);
  }
}
