// 하루 챗봇 창: 여행 준비 탭의 "하루에게 묻기" 버튼 → 아래에서 올라오는 큰 창.
// 답에 나온 음식 · 촬영지는 카드로, 직원에게 보여 줄 문장은 따로 크게 보여 줍니다.
// 서버(POST /visitor/chat)만 부르고, Gemini 키는 서버에만 있습니다.
import 'dart:async';

import 'package:flutter/material.dart';

import '../../controllers/lang_controller.dart';
import '../../brand.dart';
import '../../chat.dart';
import '../../controllers/chat_controller.dart';
import '../../models/visitor.dart';
import '../../theme.dart';
import 'tangerine.dart';
import 'visitor_widgets.dart';

/// 오른쪽 아래에 떠 있는 "하루에게 묻기" 버튼. 캐릭터만 보이는 버튼이고,
/// [hidden] 이면(아래로 스크롤하는 동안) 아래로 내려가며 사라집니다.
/// 가끔(6초마다) 옆으로 살짝 걷고 조금 폴짝 뜁니다. 계속 도는 애니메이션이 아니라 한 번씩만 돌아서 테스트도 멈추지 않습니다.
class AskGyuliButton extends StatefulWidget {
  const AskGyuliButton({super.key, required this.onTap, this.hidden = false});
  final VoidCallback onTap;
  final bool hidden;

  @override
  State<AskGyuliButton> createState() => _AskGyuliButtonState();
}

class _AskGyuliButtonState extends State<AskGyuliButton> with SingleTickerProviderStateMixin {
  late final AnimationController _move = AnimationController(vsync: this, duration: const Duration(milliseconds: 2800));
  Timer? _timer;

  // 웹 globals.css 의 haru-wander 와 같은 동선: 왼쪽으로 걷고 폴짝, 오른쪽으로 걷고 폴짝, 제자리
  static const _xs = [0.0, -7.0, -7.0, -7.0, 0.0, 7.0, 7.0, 7.0, 0.0];
  static const _ys = [0.0, 0.0, -9.0, 0.0, 0.0, 0.0, -9.0, 0.0, 0.0];

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 6), (_) {
      if (mounted && !widget.hidden && !MediaQuery.disableAnimationsOf(context)) _move.forward(from: 0);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _move.dispose();
    super.dispose();
  }

  Offset _offset(double t) {
    final p = t * (_xs.length - 1);
    final i = p.floor().clamp(0, _xs.length - 2);
    final f = Curves.easeInOut.transform(p - i);
    return Offset(_xs[i] + (_xs[i + 1] - _xs[i]) * f, _ys[i] + (_ys[i + 1] - _ys[i]) * f);
  }

  @override
  Widget build(BuildContext context) {
    return IgnorePointer(
      ignoring: widget.hidden,
      child: AnimatedSlide(
        duration: const Duration(milliseconds: 200),
        offset: widget.hidden ? const Offset(0, 1.5) : Offset.zero,
        child: AnimatedOpacity(
          duration: const Duration(milliseconds: 200),
          opacity: widget.hidden ? 0 : 1,
          child: Semantics(
            button: true,
            label: bi(context, ChatCopy.open.$1, ChatCopy.open.$2),
            // 동그라미 바탕 없이 캐릭터만 보이고, 누르면 챗이 열립니다.
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: widget.onTap,
              child: AnimatedBuilder(
                animation: _move,
                builder: (_, child) => Transform.translate(offset: _offset(_move.value), child: child),
                child: const Padding(padding: EdgeInsets.all(2), child: Tangerine(size: 92, full: true)),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 챗봇 창을 엽니다. 대화는 [chat] 에 남아 있어 닫았다 열어도 이어집니다.
Future<void> showChatSheet(BuildContext context,
    {required ChatController chat, required ValueChanged<ScenePlace> onOpenPlace, required ValueChanged<Dish> onOpenDish}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: AppColors.nightRaised,
    clipBehavior: Clip.antiAlias,
    builder: (_) => Theme(
      data: Theme.of(context),
      child: FractionallySizedBox(heightFactor: 0.85, child: ChatPanel(chat: chat, onOpenPlace: onOpenPlace, onOpenDish: onOpenDish)),
    ),
  );
}

class ChatPanel extends StatefulWidget {
  const ChatPanel({super.key, required this.chat, required this.onOpenPlace, required this.onOpenDish});
  final ChatController chat;
  final ValueChanged<ScenePlace> onOpenPlace;

  /// 답에 나온 음식 카드를 눌렀을 때(맛집 지도의 그 음식 카드로 이동)
  final ValueChanged<Dish> onOpenDish;

  @override
  State<ChatPanel> createState() => _ChatPanelState();
}

class _ChatPanelState extends State<ChatPanel> {
  final _text = TextEditingController();

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  void _submit(String value) {
    if (!canSend(value)) return;
    widget.chat.send(value);
    _text.clear();
  }

  @override
  Widget build(BuildContext context) {
    final chat = widget.chat;
    return Padding(
      // 자판이 올라오면 입력 칸이 가려지지 않게
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: ListenableBuilder(
        listenable: chat,
        builder: (context, _) => Column(
          children: [
            _Header(onClose: () => Navigator.of(context).pop()),
            Expanded(
              // 거꾸로 쌓아 새 말풍선이 늘 맨 아래에 보이게 합니다.
              child: ListView(
                reverse: true,
                padding: const EdgeInsets.all(12),
                children: [
                  if (chat.sending)
                    const Padding(
                      padding: EdgeInsets.only(top: 8),
                      child: Row(children: [
                        Tangerine(size: 24),
                        SizedBox(width: 8),
                        Text(ChatCopy.thinking, style: TextStyle(fontSize: 13, color: AppColors.nightMuted)),
                      ]),
                    ),
                  for (final m in chat.messages.reversed)
                    Padding(
                      padding: const EdgeInsets.only(top: 12),
                      child: _Bubble(message: m, onOpenPlace: widget.onOpenPlace, onOpenDish: widget.onOpenDish),
                    ),
                ],
              ),
            ),
            _QuickQuestions(enabled: !chat.sending, onAsk: _submit),
            _InputBar(controller: _text, sending: chat.sending, onSubmit: _submit),
          ],
        ),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.onClose});
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    return Container(
      color: AppColors.primary,
      padding: const EdgeInsets.fromLTRB(12, 6, 4, 6),
      child: Row(children: [
        const Tangerine(size: 40),
        const SizedBox(width: 8),
        Expanded(
          child: Text(bi(context, '하루', 'Haru'), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: Colors.white)),
        ),
        IconButton(onPressed: onClose, tooltip: ChatCopy.close, icon: const Icon(Icons.close, color: Colors.white)),
      ]),
    );
  }
}

class _QuickQuestions extends StatelessWidget {
  const _QuickQuestions({required this.enabled, required this.onAsk});
  final bool enabled;
  final ValueChanged<String> onAsk;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 48,
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.nightLine))),
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
        children: [
          for (final q in ChatCopy.quickQuestions)
            Padding(
              padding: const EdgeInsets.only(right: 6),
              child: OutlinedButton(
                onPressed: enabled ? () => onAsk(q.$3) : null,
                style: OutlinedButton.styleFrom(
                  foregroundColor: AppColors.nightText,
                  side: const BorderSide(color: AppColors.primary),
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  shape: const StadiumBorder(),
                  textStyle: const TextStyle(fontSize: 12),
                ),
                child: Text(bi(context, q.$1, q.$2)),
              ),
            ),
        ],
      ),
    );
  }
}

class _InputBar extends StatelessWidget {
  const _InputBar({required this.controller, required this.sending, required this.onSubmit});
  final TextEditingController controller;
  final bool sending;
  final ValueChanged<String> onSubmit;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(8, 8, 8, 12),
      decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.nightLine))),
      child: Row(children: [
        Expanded(
          child: TextField(
            controller: controller,
            maxLength: chatMessageLimit,
            textInputAction: TextInputAction.send,
            onSubmitted: sending ? null : onSubmit,
            style: const TextStyle(color: AppColors.nightText, fontSize: 14),
            decoration: InputDecoration(
              hintText: trJoined(context, ChatCopy.placeholder),
              hintStyle: const TextStyle(color: AppColors.nightMuted),
              counterText: '',
              isDense: true,
              filled: true,
              fillColor: AppColors.night,
              contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(AppRadius.pill), borderSide: BorderSide.none),
            ),
          ),
        ),
        const SizedBox(width: 8),
        ListenableBuilder(
          listenable: controller,
          builder: (context, _) => FilledButton(
            onPressed: sending || !canSend(controller.text) ? null : () => onSubmit(controller.text),
            style: FilledButton.styleFrom(backgroundColor: AppColors.primary, shape: const StadiumBorder()),
            child: const Text(ChatCopy.send),
          ),
        ),
      ]),
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.message, required this.onOpenPlace, required this.onOpenDish});
  final ChatMessage message;
  final ValueChanged<ScenePlace> onOpenPlace;
  final ValueChanged<Dish> onOpenDish;

  @override
  Widget build(BuildContext context) {
    final m = message;
    if (m.fromUser) {
      return Align(
        alignment: Alignment.centerRight,
        child: Container(
          constraints: const BoxConstraints(maxWidth: 300),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: const BoxDecoration(
            color: AppColors.primary,
            borderRadius: BorderRadius.only(
              topLeft: Radius.circular(16),
              topRight: Radius.circular(16),
              bottomLeft: Radius.circular(16),
              bottomRight: Radius.circular(4),
            ),
          ),
          child: Text(m.text, style: const TextStyle(color: Colors.white, fontSize: 14)),
        ),
      );
    }
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Tangerine(size: 30),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: m.error ? const Color(0x66991B1B) : AppColors.night,
                  borderRadius: const BorderRadius.only(
                    topLeft: Radius.circular(4),
                    topRight: Radius.circular(16),
                    bottomLeft: Radius.circular(16),
                    bottomRight: Radius.circular(16),
                  ),
                ),
                child: Text(m.text, style: const TextStyle(color: AppColors.nightText, fontSize: 14)),
              ),
              if (m.dishes.isNotEmpty) ...[const SizedBox(height: 8), _DishCards(dishes: m.dishes, onOpen: onOpenDish)],
              for (final p in m.places) _PlaceCard(place: p, onTap: () => onOpenPlace(p)),
              if (m.phrase != null) _PhraseCard(phrase: m.phrase!),
            ],
          ),
        ),
      ],
    );
  }
}

class _DishCards extends StatelessWidget {
  const _DishCards({required this.dishes, required this.onOpen});
  final List<Dish> dishes;
  final ValueChanged<Dish> onOpen;

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, box) {
      final w = (box.maxWidth - 8) / 2;
      return Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          for (final d in dishes)
            SizedBox(
              width: w,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: ColoredBox(
                  color: AppColors.night,
                  child: InkWell(
                    onTap: () => onOpen(d),
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    NetPhoto(d.imageUrl, height: w * 0.75, icon: Icons.restaurant),
                    Padding(
                      padding: const EdgeInsets.fromLTRB(8, 4, 8, 6),
                      child: BiText(d.ko, d.en,
                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.nightText)),
                    ),
                  ]),
                  ),
                ),
              ),
            ),
        ],
      );
    });
  }
}

class _PlaceCard extends StatelessWidget {
  const _PlaceCard({required this.place, required this.onTap});
  final ScenePlace place;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 6),
      child: Material(
        color: AppColors.night,
        borderRadius: BorderRadius.circular(8),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Row(children: [
            SizedBox(width: 64, height: 44, child: NetPhoto(place.imageUrl, height: 44, icon: Icons.movie_outlined)),
            const SizedBox(width: 8),
            Expanded(
              child: BiText(place.ko, place.en,
                  style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: AppColors.nightText)),
            ),
            const Icon(Icons.chevron_right, color: AppColors.nightMuted),
          ]),
        ),
      ),
    );
  }
}

class _PhraseCard extends StatelessWidget {
  const _PhraseCard({required this.phrase});
  final ChatPhrase phrase;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.secondary),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(trJoined(context, ChatCopy.phrase), style: const TextStyle(fontSize: 11, color: AppColors.nightMuted)),
        const SizedBox(height: 4),
        Text(phrase.ko, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: AppColors.nightText)),
        Text(tr(context, phrase.en), style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
      ]),
    );
  }
}
