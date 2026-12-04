import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../controllers/lang_controller.dart';
import '../theme.dart';
import 'my_trips_screen.dart';
import 'visitor/visitor_planner_screen.dart';
import 'visitor/visitor_screen.dart';

/// 탭 3개를 담는 틀. 좁은 화면은 하단 탭, 넓은 화면(웹)은 왼쪽 메뉴.
/// 내 주제(외국인 여행 준비)에 맞춰 홈 · 탐색 · 기업 주제 탭은 뺐습니다. 탭 번호는 ShellController 의 상수를 씁니다.
class HomeShell extends StatelessWidget {
  const HomeShell({super.key});

  static const _tabs = [
    (icon: Icons.movie_outlined, selected: Icons.movie, ko: VisitorCopy.navShortKo, en: VisitorCopy.navShortEn),
    (icon: Icons.auto_awesome_outlined, selected: Icons.auto_awesome, ko: PlannerCopy.navShortKo, en: PlannerCopy.navShortEn),
    (icon: Icons.luggage_outlined, selected: Icons.luggage, ko: '내 여행', en: 'My Trips'),
  ];

  // 외국인 대상이라 고른 언어만(한국어 함께 보기를 켜면 아랫줄에 한국어)(웹 아래 탭과 같은 모양).
  static String _label(BuildContext context, ({IconData icon, IconData selected, String ko, String en}) t) =>
      showKoOf(context) ? '${tr(context, t.en)}\n${t.ko}' : tr(context, t.en);

  @override
  Widget build(BuildContext context) {
    final shell = AppScope.of(context).shell;
    return ListenableBuilder(
      listenable: shell,
      builder: (context, _) {
        // IndexedStack: 탭을 바꿔도 각 화면이 상태(검색 결과, 입력 중인 글)를 유지합니다.
        final body = IndexedStack(
          index: shell.tab,
          children: const [
            VisitorScreen(),
            VisitorPlannerScreen(), // 촬영지 여행 플래너 (서버 /visitor/plan)
            MyTripsScreen(),
          ],
        );
        final wide = MediaQuery.sizeOf(context).width >= 768;
        if (wide) {
          return Scaffold(
            body: Row(
              children: [
                NavigationRail(
                  selectedIndex: shell.tab,
                  onDestinationSelected: shell.goTab,
                  labelType: NavigationRailLabelType.all,
                  backgroundColor: AppColors.surface,
                  leading: const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16),
                    child: Text(Brand.name, style: TextStyle(fontWeight: FontWeight.w800, color: AppColors.primary)),
                  ),
                  destinations: [
                    for (final t in _tabs)
                      NavigationRailDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: Text(_label(context, t), textAlign: TextAlign.center)),
                  ],
                ),
                const VerticalDivider(width: 1, color: AppColors.line),
                Expanded(child: body),
              ],
            ),
          );
        }
        return Scaffold(
          body: body,
          bottomNavigationBar: NavigationBar(
            height: 72, // 한국어 함께 보기를 켜면 두 줄
            selectedIndex: shell.tab,
            onDestinationSelected: shell.goTab,
            destinations: [
              for (final t in _tabs)
                NavigationDestination(icon: Icon(t.icon), selectedIcon: Icon(t.selected), label: _label(context, t)),
            ],
          ),
        );
      },
    );
  }
}
