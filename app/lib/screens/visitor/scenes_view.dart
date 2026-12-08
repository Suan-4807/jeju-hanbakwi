// 드라마·영화 속 제주: 넷플릭스 · K-드라마 · 영화 줄을 가로로 넘기고, 누르면 아래에서 상세가 올라옵니다.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../controllers/lang_controller.dart';
import '../../i18n.dart';
import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import '../../visitor.dart';
import 'trailer_player.dart';
import 'review_section.dart';
import 'visitor_widgets.dart';

class ScenesView extends StatelessWidget {
  const ScenesView({super.key, required this.controller});
  final VisitorController controller;

  @override
  Widget build(BuildContext context) {
    final saved = AppScope.of(context).saved;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const BiTitle(VisitorCopy.scenesTitle),
        // 찜한 곳(이 기기에 저장): 받은 데이터에 있는 것만, 찜한 순서대로
        ListenableBuilder(
          listenable: saved,
          builder: (context, _) {
            final mine = [for (final id in saved.placeIds) ...controller.places.where((p) => p.id == id)];
            if (mine.isEmpty) return const SizedBox.shrink();
            return Padding(
              padding: const EdgeInsets.only(top: 20),
              child: _PlaceRow(title: const ('내가 찜한 곳', 'My saved places'), places: mine, onOpen: (p) => _openDetail(context, p)),
            );
          },
        ),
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

/// 촬영지 상세 창을 엽니다. 촬영지 줄과 하루 챗봇의 카드가 함께 씁니다.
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
    final frames = trailerFrames(places); // 썸네일 = 공식 예고편 장면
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
            itemBuilder: (_, i) => _PlaceTile(place: places[i], thumb: frames[places[i].id], onTap: () => onOpen(places[i])),
          ),
        ),
      ],
    );
  }
}

class _PlaceTile extends StatelessWidget {
  const _PlaceTile({required this.place, required this.thumb, required this.onTap});
  final ScenePlace place;
  final String? thumb; // 예고편 장면 (없으면 장소 사진)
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
              NetPhoto(thumb ?? place.imageUrl, height: 112, icon: Icons.movie_outlined),
              Padding(
                padding: const EdgeInsets.all(8),
                child: BiText(place.ko, place.en, maxLines: 1, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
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
              tooltip: bi(context, '닫기', 'Close'),
              onPressed: () => Navigator.of(context).pop(),
              icon: const Icon(Icons.close),
            ),
          ),
          // 웹과 같게: 공식 예고편이 있으면 맨 위에서 창이 열리자마자 재생하고, 장소 사진은 그 아래에
          if (place.youtubeId != null) ...[
            TrailerPlayer(youtubeId: place.youtubeId!),
            const SizedBox(height: 16),
          ],
          ClipRRect(
            borderRadius: BorderRadius.circular(AppRadius.card),
            child: NetPhoto(place.imageUrl, height: 220, icon: Icons.movie_outlined),
          ),
          const SizedBox(height: 4),
          PhotoCredit(place.imageCredit),
          if (place.imageCaption?.trim().isNotEmpty ?? false)
            Text(place.imageCaption!, style: const TextStyle(fontSize: 11, color: AppColors.nightMuted)),
          const SizedBox(height: 12),
          Text('${tr(context, place.showEn)} · ${place.showKo}', style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          BiText(place.ko, place.en, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
          if (place.zh != null && LangScope.langOf(context) == AppLang.en) Text(place.zh!, style: const TextStyle(color: AppColors.nightMuted)),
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
                child: BiText('섬이라 ${place.ferryKo}에서 배를 타요.', ferryText(tr(context, place.en), tr(context, place.ferryEn ?? place.ferryKo ?? ''), LangScope.langOf(context))),
              ),
            ]),
          ],
          const SizedBox(height: 16),
          Wrap(spacing: 8, runSpacing: 8, children: [
            FilledButton.icon(onPressed: onRoute, icon: const Icon(Icons.directions), label: Text(bi(context, '여기로 길찾기', 'Directions'))),
            // 찜: 로그인 없이 이 기기에만 저장
            ListenableBuilder(
              listenable: AppScope.of(context).saved,
              builder: (context, _) {
                final saved = AppScope.of(context).saved;
                final on = saved.isSaved(place.id);
                return OutlinedButton.icon(
                  onPressed: () => saved.togglePlace(place.id),
                  icon: Icon(on ? Icons.favorite : Icons.favorite_border, color: AppColors.primary),
                  label: Text(on ? bi(context, '찜 완료', 'Saved') : bi(context, '찜하기', 'Save')),
                );
              },
            ),
            LinkButton(url: googleSearchUrl('${target.en} Jeju'), icon: Icons.public, label: bi(context, '구글 지도', 'Google Maps (English)')),
            LinkButton(url: naverSearchUrl(place.ko), icon: Icons.place_outlined, label: bi(context, '네이버 지도', 'Naver Map (Korean)')),
          ]),
          if (place.sourceUrl.isNotEmpty) ...[
            const SizedBox(height: 12),
            Text('${bi(context, '촬영지 출처', 'Source')}: ${place.sourceLabel}', style: const TextStyle(fontSize: 11, color: AppColors.nightMuted)),
          ],
          ReviewSection(kind: 'place', target: place.id),
        ],
      ),
    );
  }
}
