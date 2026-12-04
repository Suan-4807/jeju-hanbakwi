// 여행 준비 탭 (기업 과제 · 내 주제). 웹 /visitors 화면을 앱으로 옮긴 것입니다.
// 위: 기능 칩(드라마·영화 속 제주 / 촬영지 지도 / 맛집 지도 / 길찾기) → 아래: 고른 기능의 화면.
// 데이터는 서버(api)의 /visitor/... 에서 받고, 꺼져 있으면 오류 안내와 다시 시도 버튼을 보여 줍니다.
import 'package:flutter/material.dart';

import '../../controllers/lang_controller.dart';
import '../../widgets/lang_button.dart';
import '../../app_scope.dart';
import '../../brand.dart';
import '../../controllers/chat_controller.dart';
import '../../controllers/visitor_controller.dart';
import '../../scroll_hide.dart';
import '../../theme.dart';
import '../../widgets/state_views.dart';
import 'chat_sheet.dart';
import 'menu_view.dart';
import 'route_view.dart';
import 'scene_map_view.dart';
import 'scenes_view.dart';
import 'visitor_widgets.dart';

class VisitorScreen extends StatefulWidget {
  const VisitorScreen({super.key, this.initialFeature = VisitorFeature.scenes});

  /// 처음 보여 줄 카테고리 (기본: 드라마·영화 속 제주)
  final VisitorFeature initialFeature;

  @override
  State<VisitorScreen> createState() => _VisitorScreenState();
}

class _VisitorScreenState extends State<VisitorScreen> {
  late final VisitorController _controller;
  ChatController? _chat; // 하루 챗봇. 처음 열 때 만들고, 닫았다 열어도 대화가 이어집니다.
  final _scroll = ScrollController();
  final _fabHidden = ValueNotifier<bool>(false); // 아래로 스크롤하는 동안 하루 버튼 숨김
  ScrollHideState _hide = const ScrollHideState();
  bool _started = false;

  @override
  void initState() {
    super.initState();
    _scroll.addListener(_onScroll);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로, 처음 한 번만 여기서 불러옵니다.
    if (_started) return;
    _started = true;
    _controller = VisitorController(api: AppScope.of(context).api, feature: widget.initialFeature)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    _chat?.dispose();
    _scroll.removeListener(_onScroll);
    _scroll.dispose();
    _fabHidden.dispose();
    super.dispose();
  }

  void _onScroll() {
    if (!_scroll.hasClients) return;
    _hide = nextScroll(_hide, _scroll.offset);
    if (_fabHidden.value != _hide.hidden) _fabHidden.value = _hide.hidden;
  }

  void _openChat(BuildContext context) {
    _chat ??= ChatController(
      api: AppScope.of(context).api,
      dishes: () => _controller.data?.dishes ?? const [],
      places: () => _controller.data?.places ?? const [],
    );
    showChatSheet(
      context,
      chat: _chat!,
      onOpenPlace: (p) => showPlaceDetail(context, p, _controller),
      // 음식 카드: 챗봇 창을 닫고 맛집 지도 탭으로 옮긴 뒤 그 음식의 상세를 엽니다.
      onOpenDish: (d) {
        Navigator.of(context).pop();
        _controller.setFeature(VisitorFeature.menu);
        showDishDetail(context, _controller, d);
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Theme(
      data: buildNightTheme(Theme.of(context)),
      child: Builder(
        builder: (context) => Scaffold(
          // 데이터를 받은 뒤에만 하루 버튼을 띄웁니다(카드로 바꿀 음식 · 촬영지가 있어야 하므로).
          floatingActionButton: ListenableBuilder(
            listenable: _controller,
            builder: (context, _) =>
                _controller.data == null ? const SizedBox.shrink() : ValueListenableBuilder<bool>(
                    valueListenable: _fabHidden,
                    builder: (context, hidden, _) => AskGyuliButton(hidden: hidden, onTap: () => _openChat(context)),
                  ),
          ),
          body: SafeArea(
            child: ListenableBuilder(
              listenable: _controller,
              builder: (context, _) {
                final c = _controller;
                if (c.loading) return LoadingView(message: bi(context, '불러오는 중 ·', 'Loading…'));
                if (c.error != null) return ErrorView(message: c.error!, onRetry: c.load);
                if (c.places.isEmpty && c.totalDishes == 0) {
                  return EmptyView(message: bi(context, '아직 준비된 여행 정보가 없어요. ·', 'No travel info yet.'), icon: Icons.luggage_outlined);
                }
                return RefreshIndicator(
                  onRefresh: c.load,
                  child: CenteredBody(
                    maxWidth: 960,
                    child: ListView(
                      controller: _scroll,
                      padding: const EdgeInsets.fromLTRB(16, 16, 16, 112), // 아래 하루 버튼에 가리지 않게
                      children: [
                        // 맨 위 줄: 과제 표시와 오른쪽 위 언어 단추
                        Row(children: [
                          const Spacer(),
                          const LangButton(color: AppColors.nightText),
                        ]),
                        const SizedBox(height: 4),
                        _FeatureChips(value: c.feature, onChanged: (f) {
                          c.setFeature(f);
                          if (_scroll.hasClients) _scroll.jumpTo(0);
                        }),
                        const SizedBox(height: 20),
                        switch (c.feature) {
                          VisitorFeature.scenes => ScenesView(controller: c),
                          VisitorFeature.map => SceneMapView(controller: c),
                          VisitorFeature.menu => MenuView(controller: c),
                          VisitorFeature.route => RouteView(controller: c),
                        },
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}

class _FeatureChips extends StatelessWidget {
  const _FeatureChips({required this.value, required this.onChanged});
  final VisitorFeature value;
  final ValueChanged<VisitorFeature> onChanged;

  static const _icons = [Icons.movie_outlined, Icons.flag_outlined, Icons.restaurant_menu, Icons.directions];

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final f in VisitorFeature.values)
          NightChip(
            icon: _icons[f.index],
            label: bi(context, VisitorCopy.features[f.index].$1, VisitorCopy.features[f.index].$2),
            selected: value == f,
            onTap: () => onChanged(f),
          ),
      ],
    );
  }
}
