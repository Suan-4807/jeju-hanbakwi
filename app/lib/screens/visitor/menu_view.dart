// 맛집 지도(메뉴 읽기): 체크리스트(할랄 · 비건 · 맵기 · 알레르기 · 취향)로 음식을 거르고, 누르면 음식 설명과 먹을 곳이 올라옵니다.
import 'package:flutter/material.dart';

import '../../controllers/lang_controller.dart';
import '../../i18n.dart';
import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import '../../visitor.dart';
import 'review_section.dart';
import 'visitor_widgets.dart';

class MenuView extends StatelessWidget {
  const MenuView({super.key, required this.controller});
  final VisitorController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final dishes = c.visibleDishes;
    final wide = MediaQuery.sizeOf(context).width >= 600;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const BiTitle(VisitorCopy.menuTitle),
        const SizedBox(height: 16),
        _Checklist(controller: c),
        const SizedBox(height: 12),
        Text('${dishes.length} / ${c.totalDishes} 가지 dishes', style: const TextStyle(color: AppColors.nightMuted)),
        const SizedBox(height: 8),
        if (dishes.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 24),
            child: BiText(VisitorCopy.noDish.$1, VisitorCopy.noDish.$2),
          )
        else
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: dishes.length,
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: wide ? 4 : 2,
              mainAxisSpacing: 10,
              crossAxisSpacing: 10,
              childAspectRatio: 0.78,
            ),
            itemBuilder: (_, i) => _DishTile(dish: dishes[i], onTap: () => _openDetail(context, dishes[i])),
          ),
      ],
    );
  }

  void _openDetail(BuildContext context, Dish dish) => showDishDetail(context, controller, dish);
}

/// 음식 상세 창(풀이 · 먹을 수 있는 곳). 맛집 지도 타일과 챗봇의 음식 카드가 함께 씁니다.
void showDishDetail(BuildContext context, VisitorController controller, Dish dish) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    builder: (_) => Theme(
      data: Theme.of(context),
      child: DishDetail(dish: dish, eateries: controller.eateriesOf(dish.id)),
    ),
  );
}

class _Checklist extends StatelessWidget {
  const _Checklist({required this.controller});
  final VisitorController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    final p = c.prefs;
    Widget group(String title, List<Widget> chips) => Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.nightMuted)),
            const SizedBox(height: 6),
            Wrap(spacing: 6, runSpacing: 6, children: chips),
            const SizedBox(height: 10),
          ],
        );
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            group(bi(context, '식사 조건 ·', 'Diet'), [
              NightChip(label: bi(context, '할랄 친화', 'Halal-friendly'), selected: p.halal, onTap: c.toggleHalal),
              NightChip(label: bi(context, '비건', 'Vegan'), selected: p.vegan, onTap: c.toggleVegan),
              NightChip(label: bi(context, '안 매운 것', 'Not spicy'), icon: Icons.local_fire_department, selected: p.noSpicy, onTap: c.toggleNoSpicy),
            ]),
            group(bi(context, '빼고 싶은 재료 ·', 'Avoid (allergy)'), [
              for (final e in allergenLabels.entries)
                NightChip(label: bi(context, e.value.ko, e.value.en), selected: p.avoid.contains(e.key), onTap: () => c.toggleAllergen(e.key)),
            ]),
            group(bi(context, '먹고 싶은 것 ·', 'I feel like'), [
              for (final e in tasteLabels.entries)
                NightChip(label: bi(context, e.value.ko, e.value.en), selected: p.tastes.contains(e.key), onTap: () => c.toggleTaste(e.key)),
            ]),
            TextButton.icon(onPressed: c.resetPrefs, icon: const Icon(Icons.refresh, size: 18), label: Text(bi(context, '모두 풀기', 'Reset'))),
          ],
        ),
      ),
    );
  }
}

class _DishTile extends StatelessWidget {
  const _DishTile({required this.dish, required this.onTap});
  final Dish dish;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(child: NetPhoto(dish.imageUrl, icon: Icons.restaurant)),
            Padding(
              padding: const EdgeInsets.all(8),
              child: BiText(dish.ko, dish.en, maxLines: 1, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
            ),
          ],
        ),
      ),
    );
  }
}

/// 음식 상세: 사진 · 읽는 법 · 설명 · 주의(돼지고기 · 맵기 · 알레르기) · 먹을 수 있는 곳.
class DishDetail extends StatelessWidget {
  const DishDetail({super.key, required this.dish, required this.eateries});
  final Dish dish;
  final List<Eatery> eateries;

  @override
  Widget build(BuildContext context) {
    final cautions = <String>[
      if (dish.pork) bi(context, '돼지고기', 'Pork'),
      if (dish.otherMeat) bi(context, '고기', 'Meat'),
      if (dish.cookingWine) bi(context, '맛술', 'Cooking wine'),
      if (dish.spicy == 1) bi(context, '조금 매움', 'Mild'),
      if (dish.spicy == 2) bi(context, '매움', 'Spicy'),
      for (final a in dish.allergens) bi(context, allergenLabels[a]?.ko ?? a, allergenLabels[a]?.en ?? ''),
    ];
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
            child: IconButton(tooltip: bi(context, '닫기', 'Close'), onPressed: () => Navigator.of(context).pop(), icon: const Icon(Icons.close)),
          ),
          ClipRRect(
            borderRadius: BorderRadius.circular(AppRadius.card),
            child: NetPhoto(dish.imageUrl, height: 220, icon: Icons.restaurant),
          ),
          const SizedBox(height: 4),
          PhotoCredit(dish.imageCredit),
          const SizedBox(height: 12),
          Text(tr(context, dish.en), style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800)),
          // 영어를 고른 사람에게는 DB 의 중국어 이름도 함께 (중국어 · 일본어를 고르면 그 언어 이름만)
          Text('${dish.ko} · ${dish.roman}${dish.zh.isEmpty || LangScope.langOf(context) != AppLang.en ? '' : ' · ${dish.zh}'}', style: const TextStyle(color: AppColors.nightMuted)),
          if (dish.wrong != null)
            Text('메뉴판에 "${dish.wrong}" 로 적혀 있기도 해요 · Sometimes mistranslated as "${dish.wrong}"',
                style: const TextStyle(fontSize: 12, color: AppColors.primary)),
          const SizedBox(height: 12),
          BiText(dish.about, dish.aboutEn),
          const SizedBox(height: 12),
          Wrap(spacing: 6, runSpacing: 6, children: [
            if (dish.vegan) Chip(label: Text(bi(context, '비건', 'Vegan'))),
            if (isHalalFriendly(dish)) Chip(label: Text(bi(context, '할랄 친화', 'Halal-friendly'))),
            for (final c in cautions) Chip(label: Text(c), avatar: const Icon(Icons.warning_amber, size: 16, color: AppColors.primary)),
          ]),
          const SizedBox(height: 20),
          const BiText('먹을 수 있는 곳', 'Where to eat', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          if (eateries.isEmpty)
            const BiText('소개된 곳이 아직 없어요. 지도에서 찾아보세요.', 'No places listed yet. Search on the map.')
          else
            for (final e in eateries) _EateryCard(eatery: e, dishId: dish.id),
          const SizedBox(height: 8),
          Wrap(spacing: 8, runSpacing: 8, children: [
            LinkButton(url: googleSearchUrl('${dish.en} Jeju'), icon: Icons.public, label: bi(context, '구글 지도', 'Google Maps (English)')),
            LinkButton(url: naverSearchUrl('제주 ${dish.ko}'), icon: Icons.place_outlined, label: bi(context, '네이버 지도', 'Naver Map (Korean)')),
          ]),
          ReviewSection(kind: 'dish', target: dish.id),
        ],
      ),
    );
  }
}

class _EateryCard extends StatelessWidget {
  const _EateryCard({required this.eatery, required this.dishId});
  final Eatery eatery;
  final String dishId;

  @override
  Widget build(BuildContext context) {
    final kind = eateryKindLabels[eatery.kind];
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            BiText(eatery.ko, eatery.en, style: const TextStyle(fontWeight: FontWeight.w700)),
            Text('${tr(context, kind?.en ?? '')} ${kind?.ko ?? eatery.kind} · ${eatery.areaEn} ${eatery.area}',
                style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
            if (needsMenuCheck(eatery, dishId))
              Text(bi(context, '메뉴 확인 필요 ·', 'Check the menu first'), style: TextStyle(fontSize: 12, color: AppColors.primary)),
            if (eatery.note.isNotEmpty) ...[
              const SizedBox(height: 6),
              BiText(eatery.note, eatery.noteEn, style: const TextStyle(fontSize: 13)),
            ],
            const SizedBox(height: 8),
            Wrap(spacing: 8, runSpacing: 8, children: [
              LinkButton(url: googleSearchUrl('${eatery.en} Jeju'), icon: Icons.public, label: tr(context, 'Google Maps')),
              LinkButton(url: naverSearchUrl(eatery.ko), icon: Icons.place_outlined, label: '네이버 지도'),
            ]),
          ],
        ),
      ),
    );
  }
}
