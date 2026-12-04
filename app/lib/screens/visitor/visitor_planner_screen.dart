// AI 여행 플래너 탭 (웹 /planner 와 같음): 기간 · 바라는 것 → 서버가 촬영지 · 제주 음식으로 짠 일정.
// 촬영지 · 음식 카드는 /visitor 데이터로 그리고, 촬영지를 누르면 상세 창(예고편 바로 재생)이 열립니다.
import 'package:flutter/material.dart';

import '../../controllers/lang_controller.dart';
import '../../i18n.dart';
import '../../widgets/lang_button.dart';
import '../../app_scope.dart';
import '../../brand.dart';
import '../../controllers/visitor_controller.dart';
import '../../controllers/visitor_planner_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import '../../visitor_plan.dart';
import '../../widgets/state_views.dart';
import '../settings_screen.dart';
import 'scenes_view.dart';
import 'visitor_widgets.dart';

class VisitorPlannerScreen extends StatefulWidget {
  const VisitorPlannerScreen({super.key});

  @override
  State<VisitorPlannerScreen> createState() => _VisitorPlannerScreenState();
}

class _VisitorPlannerScreenState extends State<VisitorPlannerScreen> {
  late final VisitorController _data; // 카드를 그릴 촬영지 · 음식
  late final VisitorPlannerController _planner;
  final _message = TextEditingController();
  final _scroll = ScrollController();
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    final api = AppScope.of(context).api;
    _data = VisitorController(api: api)..load();
    _planner = VisitorPlannerController(api: api);
  }

  @override
  void dispose() {
    _data.dispose();
    _planner.dispose();
    _message.dispose();
    _scroll.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Theme(
      data: buildNightTheme(Theme.of(context)),
      child: Builder(
        builder: (context) => Scaffold(
          appBar: AppBar(
            backgroundColor: AppColors.night,
            foregroundColor: AppColors.nightText,
            title: const Text(PlannerCopy.navLabel),
            actions: [
              const LangButton(), // 오른쪽 위 언어 단추
              // 내 AI 키 · 사용량을 넣고 보는 설정 화면 (하루 무료 3번을 다 쓴 뒤 내 키로 AI 일정)
              IconButton(
                tooltip: '설정',
                icon: const Icon(Icons.settings_outlined),
                onPressed: () => SettingsScreen.open(context),
              ),
            ],
          ),
          body: SafeArea(
            child: ListenableBuilder(
              listenable: Listenable.merge([_data, _planner]),
              builder: (context, _) {
                if (_data.loading) return LoadingView(message: bi(context, '불러오는 중 ·', 'Loading…'));
                if (_data.error != null) return ErrorView(message: _data.error!, onRetry: _data.load);
                return CenteredBody(
                  maxWidth: 960,
                  child: ListView(
                    controller: _scroll,
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
                    children: [
                      const BiTitle(PlannerCopy.title),
                      const SizedBox(height: 6),
                      BiText(PlannerCopy.lead.$1, PlannerCopy.lead.$2, style: const TextStyle(fontSize: 13, color: AppColors.nightMuted)),
                      const SizedBox(height: 16),
                      _form(),
                      const SizedBox(height: 16),
                      ..._result(context),
                      _savedPlans(context),
                    ],
                  ),
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _form() {
    final p = _planner;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          BiText(PlannerCopy.days.$1, PlannerCopy.days.$2, style: const TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          Wrap(spacing: 8, children: [
            for (final d in planDays)
              NightChip(label: '${dayText(d, LangScope.langOf(context))} · $d일', selected: p.days == d, onTap: () => p.setDays(d)),
          ]),
          const SizedBox(height: 14),
          BiText(PlannerCopy.wish.$1, PlannerCopy.wish.$2, style: const TextStyle(fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          TextField(
            controller: _message,
            maxLength: planMessageLimit,
            maxLines: 2,
            onChanged: p.setMessage,
            style: const TextStyle(fontSize: 14, color: AppColors.nightText),
            decoration: InputDecoration(
              hintText: trJoined(context, PlannerCopy.wishHint),
              hintStyle: const TextStyle(fontSize: 13, color: AppColors.nightMuted),
              filled: true,
              fillColor: AppColors.night, // 어두운 화면에 맞게(기본 입력 칸은 흰색)
              border: const OutlineInputBorder(),
            ),
          ),
          Wrap(spacing: 6, runSpacing: 6, children: [
            for (final ex in planExamples)
              ActionChip(
                label: Text(bi(context, ex.$1, ex.$2), style: const TextStyle(fontSize: 12)),
                onPressed: () {
                  p.addExample(ex.$1);
                  _message.text = p.message;
                },
              ),
          ]),
          const SizedBox(height: 14),
          FilledButton.icon(
            onPressed: p.loading ? null : p.submit,
            icon: p.loading
                ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                : const Icon(Icons.auto_awesome),
            label: Text(p.loading ? trJoined(context, PlannerCopy.planning) : trJoined(context, PlannerCopy.submit)),
          ),
        ]),
      ),
    );
  }

  /// 저장한 일정 목록(이 기기에만). 누르면 위 결과 자리에 다시 펼칩니다.
  Widget _savedPlans(BuildContext context) {
    final saved = AppScope.of(context).saved;
    return ListenableBuilder(
      listenable: saved,
      builder: (context, _) {
        if (saved.plans.isEmpty) return const SizedBox.shrink();
        return Card(
          margin: const EdgeInsets.only(top: 20),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(bi(context, '내가 저장한 일정', 'My saved plans'), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
              for (final p in saved.plans)
                Row(children: [
                  Expanded(
                    child: TextButton(
                      style: TextButton.styleFrom(alignment: Alignment.centerLeft),
                      onPressed: () {
                        _planner.show(p.plan);
                        if (_scroll.hasClients) _scroll.animateTo(0, duration: const Duration(milliseconds: 250), curve: Curves.easeOut);
                      },
                      child: Text('${DateTime.fromMillisecondsSinceEpoch(p.savedAt).toString().substring(0, 10)} · ${p.days}일 · ${dayText(p.days, LangScope.langOf(context))}', overflow: TextOverflow.ellipsis),
                    ),
                  ),
                  IconButton(tooltip: bi(context, '삭제', 'Delete'), onPressed: () => saved.removePlan(p.id), icon: const Icon(Icons.delete_outline)),
                ]),
              BiText('로그인 없이 이 기기에만 저장돼요. 앱 데이터를 지우면 사라져요.', 'Stored only on this device, no login needed. Clearing app data removes them.',
                  style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
            ]),
          ),
        );
      },
    );
  }

  List<Widget> _result(BuildContext context) {
    final p = _planner;
    if (p.error != null) {
      return [Text(p.error!, style: const TextStyle(color: Colors.redAccent))];
    }
    final plan = p.plan;
    if (plan == null) {
      return [BiText(PlannerCopy.empty.$1, PlannerCopy.empty.$2, style: const TextStyle(color: AppColors.nightMuted))];
    }
    return [
      if (plan.isRule)
        Align(
          alignment: Alignment.centerLeft,
          child: Chip(label: Text(trJoined(context, PlannerCopy.rule)), backgroundColor: AppColors.secondary),
        ),
      if (plan.summaryKo.isNotEmpty || plan.summaryEn.isNotEmpty) BiText(plan.summaryKo, plan.summaryEn),
      if (plan.isRule) ...[
        const SizedBox(height: 4),
        BiText(PlannerCopy.ruleNote.$1, PlannerCopy.ruleNote.$2, style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
      ],
      for (final day in plan.days) ...[
        const SizedBox(height: 12),
        _DayCard(
          day: day,
          rows: planRows(day, _data.places, _data.data?.dishes ?? const []),
          onOpenPlace: (place) => showPlaceDetail(context, place, _data),
        ),
      ],
      // 나만의 일정: 로그인 없이 이 기기에만 저장
      const SizedBox(height: 12),
      ListenableBuilder(
        listenable: AppScope.of(context).saved,
        builder: (context, _) {
          final saved = AppScope.of(context).saved;
          final done = saved.hasPlan(plan);
          return Align(
            alignment: Alignment.centerLeft,
            child: OutlinedButton.icon(
              onPressed: done ? null : () => saved.addPlan(plan),
              icon: Icon(done ? Icons.bookmark : Icons.bookmark_border),
              label: Text(done ? bi(context, '이 기기에 저장됨', 'Saved on this device') : bi(context, '이 일정을 이 기기에 저장', 'Save this plan on this device')),
            ),
          );
        },
      ),
    ];
  }
}

class _DayCard extends StatelessWidget {
  const _DayCard({required this.day, required this.rows, required this.onOpenPlace});
  final PlanDay day;
  final List<PlanRow> rows;
  final void Function(ScenePlace place) onOpenPlace;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('${dayLabel(day.day, LangScope.langOf(context))} · ${day.day}일째', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const SizedBox(height: 8),
          for (final row in rows) _row(context, row),
        ]),
      ),
    );
  }

  Widget _row(BuildContext context, PlanRow row) {
    final time = planTimeLabels[row.item.time] ?? (row.item.time, row.item.time);
    final place = row.place;
    final dish = row.dish;
    final content = Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        SizedBox(
          width: 64,
          child: Text('${tr(context, time.$2)}\n${time.$1}', style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.primary)),
        ),
        ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: SizedBox(
            width: 72,
            child: NetPhoto(place?.imageUrl ?? dish?.imageUrl, height: 54, icon: place != null ? Icons.movie_outlined : Icons.restaurant),
          ),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(bi(context, place?.ko ?? dish?.ko ?? '', place?.en ?? dish?.en ?? ''), style: const TextStyle(fontWeight: FontWeight.w700)),
            if (place != null)
              Text('${tr(context, place.showEn)} · ${place.showKo}', style: const TextStyle(fontSize: 12, color: AppColors.primary)),
            if (row.item.noteKo.isNotEmpty || row.item.noteEn.isNotEmpty)
              BiText(row.item.noteKo, row.item.noteEn, style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
          ]),
        ),
      ]),
    );
    return place == null ? content : InkWell(onTap: () => onOpenPlace(place), child: content);
  }
}
