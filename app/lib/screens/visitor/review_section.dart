// 여행자 리뷰: 촬영지 · 음식 상세 창 맨 아래. 평균 별점 · 별 1~5 고르기 · 닉네임(선택) · 코멘트 · 최근 리뷰.
// 로그인 없이 씁니다. 도배 막기(링크 지움 · 10분 3개)는 서버가 합니다. 웹 ReviewSection.tsx 와 같은 화면.
import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../controllers/lang_controller.dart';
import '../../controllers/review_controller.dart';
import '../../reviews.dart';
import '../../theme.dart';
import '../../widgets/consent_check.dart';
import 'visitor_widgets.dart';

class ReviewSection extends StatefulWidget {
  const ReviewSection({super.key, required this.kind, required this.target});
  final String kind; // 'place' 또는 'dish'
  final String target;

  @override
  State<ReviewSection> createState() => _ReviewSectionState();
}

class _ReviewSectionState extends State<ReviewSection> {
  ReviewController? _c;
  final _nick = TextEditingController();
  final _comment = TextEditingController();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _c ??= ReviewController(api: AppScope.of(context).api, consent: AppScope.of(context).consent, kind: widget.kind, target: widget.target)..load();
  }

  @override
  void dispose() {
    _c?.dispose();
    _nick.dispose();
    _comment.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    if (await _c!.submit()) _comment.clear();
  }

  @override
  Widget build(BuildContext context) {
    final c = _c!;
    return ListenableBuilder(
      listenable: Listenable.merge([c, c.consent]), // 동의 체크가 바뀌면 보내기 단추도 다시 그림
      builder: (context, _) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Divider(height: 32),
          // 좁은 화면에서 제목과 평균이 한 줄에 안 들어가면 아래로 내립니다.
          Wrap(spacing: 12, crossAxisAlignment: WrapCrossAlignment.end, children: [
            const BiText('여행자 리뷰', 'Traveler reviews', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
            if (c.status == ReviewStatus.ready && c.list.average != null)
              Text('${starText(c.list.average!)} ${c.list.average!.toStringAsFixed(1)} · ${c.list.count}',
                  style: const TextStyle(color: AppColors.primary, fontSize: 13)),
          ]),
          const SizedBox(height: 12),
          // 쓰기
          Row(children: [
            for (var n = 1; n <= 5; n++)
              IconButton(
                tooltip: '$n / 5',
                onPressed: () => c.setRating(n),
                icon: Icon(n <= c.rating ? Icons.star : Icons.star_border, size: 32, color: n <= c.rating ? AppColors.primary : AppColors.nightMuted),
              ),
          ]),
          TextField(
            controller: _nick,
            maxLength: maxReviewNickname,
            onChanged: c.setNickname,
            style: _inputText,
            decoration: _deco('${tr(context, 'Nickname (optional)')} · 닉네임(선택)', counter: false),
          ),
          const SizedBox(height: 8),
          TextField(
            controller: _comment,
            maxLength: maxReviewComment,
            minLines: 3,
            maxLines: 6,
            onChanged: c.setComment,
            style: _inputText,
            decoration: _deco('${tr(context, 'Share your real experience')} · 솔직한 후기를 남겨 주세요'),
          ),
          const SizedBox(height: 8),
          const ConsentCheck(dark: true),
          Align(
            alignment: Alignment.centerRight,
            child: FilledButton(
              onPressed: c.canSend ? _send : null,
              child: Text(c.sending ? bi(context, '보내는 중…', 'Sending…') : bi(context, '리뷰 남기기', 'Post review')),
            ),
          ),
          if (c.notice != null) ...[
            const SizedBox(height: 8),
            BiText(c.notice!.ko, c.notice!.en,
                style: TextStyle(color: c.notice!.good ? AppColors.secondary : AppColors.primary, fontSize: 14)),
          ],
          const SizedBox(height: 16),
          // 목록: 받는 중 · 실패 · 빈 목록
          if (c.status == ReviewStatus.loading)
            const BiText('리뷰를 불러오는 중…', 'Loading reviews…', style: TextStyle(color: AppColors.nightMuted))
          else if (c.status == ReviewStatus.error)
            Row(children: [
              const Expanded(child: BiText('리뷰를 불러올 수 없어요.', "Couldn't load reviews.", style: TextStyle(color: AppColors.nightMuted))),
              TextButton(onPressed: c.load, child: Text(bi(context, '다시 시도', 'Retry'))),
            ])
          else if (c.list.items.isEmpty)
            const BiText('아직 리뷰가 없어요. 첫 리뷰를 남겨 주세요!', 'No reviews yet. Be the first!', style: TextStyle(color: AppColors.nightMuted))
          else
            for (final r in c.list.items) _ReviewCard(review: r),
        ],
      ),
    );
  }
}

// 어두운 상세 창에서 글자가 잘 보이게: 하루 채팅 입력 칸과 같은 어두운 칸 · 밝은 글자.
const _inputText = TextStyle(color: AppColors.nightText, fontSize: 14);

InputDecoration _deco(String hint, {bool counter = true}) => InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: AppColors.nightMuted),
      counterText: counter ? null : '',
      counterStyle: const TextStyle(color: AppColors.nightMuted),
      filled: true,
      fillColor: AppColors.night,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(AppRadius.card), borderSide: BorderSide.none),
    );

class _ReviewCard extends StatelessWidget {
  const _ReviewCard({required this.review});
  final Review review;

  @override
  Widget build(BuildContext context) => Card(
        margin: const EdgeInsets.only(bottom: 8),
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Wrap(spacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [
              Text(starText(review.rating), style: const TextStyle(color: AppColors.primary)),
              Text(review.nickname, style: const TextStyle(fontWeight: FontWeight.w700)),
              Text(reviewDate(review.createdAt), style: const TextStyle(fontSize: 12, color: AppColors.nightMuted)),
            ]),
            const SizedBox(height: 4),
            Text(review.comment), // 쓴 사람의 글 그대로(번역하지 않음)
          ]),
        ),
      );
}
