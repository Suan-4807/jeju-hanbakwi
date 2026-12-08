// 촬영지 지도: 제주 지도(OpenStreetMap) 위에 촬영지를 깃발로 꽂아 한눈에 보여 줍니다(웹 /map 과 같은 내용).
// 깃발 색은 줄(넷플릭스 · K-드라마 · 영화)마다 다르고, 누르면 상세 창(예고편 바로 재생)이 열립니다.
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart' hide Path; // 그림용 Path(dart:ui)와 이름이 겹침
import 'package:url_launcher/url_launcher.dart';

import '../../config.dart';
import '../../locate.dart';
import '../../controllers/lang_controller.dart';
import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import '../../visitor.dart';
import '../../widgets/spot_map_3d.dart';
import 'scenes_view.dart';
import 'visitor_widgets.dart';

/// 줄마다 깃발 색 (theme.dart 토큰)
Color flagColorOf(String kind) => switch (kind) {
      'netflix' => AppColors.primary,
      'film' => AppColors.film,
      'disney' => AppColors.disney,
      _ => AppColors.secondary,
    };

/// 제주 본섬 + 가파도가 다 들어가는 범위 (웹 lib/scene-map.ts 의 JEJU_BOUNDS 와 같음)
final jejuBounds = LatLngBounds(const LatLng(33.14, 126.13), const LatLng(33.6, 126.99));

class SceneMapView extends StatelessWidget {
  const SceneMapView({super.key, required this.controller, this.locator = currentPosition});
  final VisitorController controller;

  /// 현재 위치를 받는 함수(테스트에서 가짜로 바꿈)
  final Locator locator;

  @override
  Widget build(BuildContext context) {
    final places = controller.places.where((p) => p.lat != null && p.lng != null).toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const BiTitle(VisitorCopy.mapTitle),
        const SizedBox(height: 4),
        BiText(VisitorCopy.mapHint.$1, VisitorCopy.mapHint.$2, style: const TextStyle(fontSize: 13, color: AppColors.nightMuted)),
        const SizedBox(height: 12),
        Wrap(spacing: 14, runSpacing: 6, children: [
          for (final row in showRows)
            Row(mainAxisSize: MainAxisSize.min, children: [
              FlagMark(color: flagColorOf(row.kind), size: 16),
              const SizedBox(width: 4),
              Text(row.ko.replaceAll(' 속 제주', ''), style: const TextStyle(fontSize: 13)),
            ]),
        ]),
        const SizedBox(height: 12),
        // 자유롭게 확대 · 기울이고 3D 지형으로 보는 지도(웹 /embed/visitor-map 을 웹뷰로). 촬영지 말고 자연 · 명소 · 문화 · 음식도 있습니다.
        FilledButton.icon(
          onPressed: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const Explore3dScreen())),
          icon: const Icon(Icons.terrain),
          label: Text(bi(context, '3D 지도로 탐험', 'Explore in 3D')),
        ),
        const SizedBox(height: 4),
        BiText('촬영지 · 자연 · 명소 · 문화 · 음식을 확대 · 기울이며 카테고리별로 볼 수 있어요.',
            'Filming spots, nature, attractions, culture and food — zoom, tilt and filter by category.',
            style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
        const SizedBox(height: 12),
        ClipRRect(
          borderRadius: BorderRadius.circular(AppRadius.card),
          child: SizedBox(
            height: 420,
            child: FlutterMap(
              options: MapOptions(
                initialCameraFit: CameraFit.bounds(bounds: jejuBounds, padding: const EdgeInsets.all(8)),
                interactionOptions: const InteractionOptions(flags: InteractiveFlag.all & ~InteractiveFlag.rotate),
              ),
              children: [
                TileLayer(
                  urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                  // OSM 타일 서버는 앱을 알아볼 수 있는 이름을 요구합니다.
                  userAgentPackageName: 'com.goldmagnet.jejuhanbakwi',
                ),
                MarkerLayer(markers: [
                  for (final p in places)
                    Marker(
                      point: LatLng(p.lat!, p.lng!),
                      width: 30,
                      height: 34,
                      // 깃대 아래 끝(왼쪽 아래)이 실제 위치에 오도록 오른쪽 위에 둡니다.
                      alignment: Alignment.topRight,
                      child: Semantics(
                        button: true,
                        label: '${p.ko} ${p.en}',
                        child: GestureDetector(
                          onTap: () => showPlaceDetail(context, p, controller),
                          child: FlagMark(color: flagColorOf(p.showKind), size: 34),
                        ),
                      ),
                    ),
                ]),
                // OSM 출처 표시(필수). 기본 위젯은 좁은 휴대폰에서 글자가 넘쳐서, 작은 글자로 직접 둡니다.
                const Align(
                  alignment: Alignment.bottomRight,
                  child: ColoredBox(
                    color: Color(0xCCFFFFFF),
                    child: Padding(
                      padding: EdgeInsets.symmetric(horizontal: 4, vertical: 1),
                      child: Text('© OpenStreetMap contributors', style: TextStyle(fontSize: 10, color: AppColors.ink)),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        // 깃발이 작아 누르기 어려울 수 있어, 같은 장소를 이름 단추로도 둡니다.
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final p in places) _PlaceChip(place: p, onTap: () => showPlaceDetail(context, p, controller)),
        ]),
        const SizedBox(height: 16),
        _NearMe(controller: controller, locator: locator),
      ],
    );
  }
}

/// 내 주변: 위치를 허락하면 가까운 촬영지 · 식당 8곳을 거리순으로 보여 줍니다.
class _NearMe extends StatefulWidget {
  const _NearMe({required this.controller, required this.locator});
  final VisitorController controller;
  final Locator locator;

  @override
  State<_NearMe> createState() => _NearMeState();
}

class _NearMeState extends State<_NearMe> {
  bool _loading = false;
  bool _failed = false;
  List<NearItem>? _items;

  Future<void> _locate() async {
    setState(() {
      _loading = true;
      _failed = false;
    });
    try {
      final here = await widget.locator();
      final d = widget.controller.data;
      final items = nearestPlaces(d?.places ?? const [], d?.eateries ?? const [], here.lat, here.lng);
      if (mounted) setState(() => _items = items);
    } catch (_) {
      if (mounted) setState(() => _failed = true);
    }
    if (mounted) setState(() => _loading = false);
  }

  @override
  Widget build(BuildContext context) {
    final items = _items;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Wrap(spacing: 10, runSpacing: 6, crossAxisAlignment: WrapCrossAlignment.center, children: [
            OutlinedButton.icon(
              onPressed: _loading ? null : (items == null ? _locate : () => setState(() => _items = null)),
              icon: const Icon(Icons.my_location),
              label: Text(items == null ? bi(context, '내 주변 보기', 'Near me') : bi(context, '내 주변 닫기', 'Hide near me')),
            ),
            if (_loading) Text(bi(context, '현재 위치를 받는 중이에요…', 'Getting your location…'), style: const TextStyle(color: AppColors.nightMuted)),
            if (_failed)
              Text(bi(context, '현재 위치를 받지 못했어요. 위치 권한을 확인해 주세요.', "Couldn't get your location. Please check location permission."),
                  style: const TextStyle(color: AppColors.primary)),
          ]),
          if (items != null) ...[
            const SizedBox(height: 8),
            for (final i in items)
              InkWell(
                onTap: () {
                  if (i.place != null) {
                    showPlaceDetail(context, i.place!, widget.controller);
                  } else {
                    launchUrl(Uri.parse(naverSearchUrl(i.ko)), mode: LaunchMode.externalApplication).catchError((_) => false);
                  }
                },
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Row(children: [
                    SizedBox(width: 64, child: Text(formatKm(i.km), style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.primary))),
                    Icon(i.isFilm ? Icons.movie_outlined : Icons.restaurant, size: 16),
                    const SizedBox(width: 6),
                    Expanded(child: Text(bi(context, i.ko, i.en), overflow: TextOverflow.ellipsis)),
                  ]),
                ),
              ),
          ],
          const SizedBox(height: 4),
          BiText('직선거리예요. 내 위치는 이 화면에서만 쓰고 저장하지 않아요.', 'Straight-line distance. Your location is used only on this screen and never stored.',
              style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
        ]),
      ),
    );
  }
}

class _PlaceChip extends StatelessWidget {
  const _PlaceChip({required this.place, required this.onTap});
  final ScenePlace place;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => ActionChip(
        avatar: FlagMark(color: flagColorOf(place.showKind), size: 14),
        label: Text(bi(context, place.ko, place.en), style: const TextStyle(fontSize: 12)),
        onPressed: onTap,
      );
}

/// 깃발 모양. 깃대가 왼쪽 끝에 있고, 아래 끝이 위치를 가리킵니다.
class FlagMark extends StatelessWidget {
  const FlagMark({super.key, required this.color, required this.size});
  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) =>
      CustomPaint(size: Size(size * 24 / 28, size), painter: _FlagPainter(color));
}

class _FlagPainter extends CustomPainter {
  _FlagPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    // 웹 SceneMap.tsx 의 SVG(24 × 28)와 같은 모양
    canvas.scale(size.width / 24, size.height / 28);
    final pole = Paint()
      ..color = Colors.white
      ..strokeWidth = 2.5
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(const Offset(3, 1), const Offset(3, 28), pole);
    final flag = Path()
      ..moveTo(4, 2)
      ..lineTo(22, 2)
      ..lineTo(17, 8)
      ..lineTo(22, 14)
      ..lineTo(4, 14)
      ..close();
    canvas.drawPath(flag, Paint()..color = color);
    canvas.drawPath(
      flag,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_FlagPainter old) => old.color != color;
}

/// 3D 탐험 지도 전체 화면: 웹의 /embed/visitor-map 을 웹뷰로 띄웁니다(웹이 켜져 있어야 보임).
class Explore3dScreen extends StatelessWidget {
  const Explore3dScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(bi(context, '3D 탐험 지도', '3D Explorer'))),
        body: SafeArea(child: SpotMap3d(url: '${Config.webUrl}/embed/visitor-map')),
      );
}
