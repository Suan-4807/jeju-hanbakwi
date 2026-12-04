// 리뷰: 순수 함수 · 컨트롤러 · 화면 테스트. 서버 없이 가짜 API 로 돌립니다.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/consent_store.dart';
import 'package:jeju_hanbakwi/controllers/review_controller.dart';
import 'package:jeju_hanbakwi/reviews.dart';

import 'visitor_support.dart';

/// 리뷰를 메모리에 모으는 가짜 서버. limit 개를 넘으면 429 처럼 막습니다.
class ReviewFakeApi extends VisitorFakeApi {
  ReviewFakeApi({this.limit = 3});
  final int limit;
  final List<Review> saved = [];
  final List<Map<String, Object>> posts = [];

  @override
  Future<ReviewList> getReviews(String kind, String target) async {
    final avg = saved.isEmpty ? null : saved.map((r) => r.rating).reduce((a, b) => a + b) / saved.length;
    return ReviewList(count: saved.length, average: avg, items: saved.reversed.toList());
  }

  @override
  Future<Review> postReview({
    required String kind,
    required String target,
    required String nickname,
    required int rating,
    required String comment,
    required bool agreed,
  }) async {
    if (saved.length >= limit) throw const ApiException('too many', statusCode: 429);
    posts.add({'kind': kind, 'target': target, 'nickname': nickname, 'rating': rating, 'comment': comment, 'agreed': agreed});
    final r = Review(id: saved.length + 1, nickname: nickname.isEmpty ? 'Traveler' : nickname, rating: rating, comment: comment, createdAt: '2026-12-04T01:00:00+00:00');
    saved.add(r);
    return r;
  }
}

void main() {
  test('순수 함수: 보낼 수 있는지 · 별 글자 · 날짜', () {
    expect(canSubmitReview(5, 'Great!', true), isTrue);
    expect(canSubmitReview(5, 'Great!', false), isFalse); // 동의 안 함
    expect(canSubmitReview(0, 'Great!', true), isFalse);
    expect(canSubmitReview(3, '   ', true), isFalse);
    expect(canSubmitReview(3, 'x' * 501, true), isFalse);
    expect(starText(4), '★★★★☆');
    expect(reviewDate('2026-12-04T00:55:44+00:00'), '2026-12-04');
  });

  test('컨트롤러: 쓰면 목록 · 평균이 바뀌고, 너무 많으면 안내', () async {
    final api = ReviewFakeApi(limit: 1);
    final consent = ConsentStore(MemoryKeyVault());
    final c = ReviewController(api: api, consent: consent, kind: 'place', target: 'gapado');
    await c.load();
    expect(c.status, ReviewStatus.ready);
    expect(c.list.items, isEmpty);

    c.setRating(4);
    c.setComment('Windy but great');
    expect(await c.submit(), isFalse); // 동의 전에는 안 보냄
    expect(api.posts, isEmpty);
    await consent.set(true);
    expect(await c.submit(), isTrue);
    expect(api.posts.single['agreed'], true);
    expect(c.list.count, 1);
    expect(c.list.average, 4);
    expect(c.rating, 0); // 보낸 뒤 비움
    expect(c.notice!.good, isTrue);

    c.setRating(5);
    c.setComment('again');
    expect(await c.submit(), isFalse);
    expect(c.notice!.en, contains('10 minutes'));
  });

  testWidgets('화면: 촬영지 상세 아래에서 별 4개 + 글을 남기면 목록에 보인다', (tester) async {
    final api = ReviewFakeApi();
    await pumpVisitor(tester, api);
    await tester.tap(find.text('김녕해수욕장').first);
    await tester.pumpAndSettle();

    final sheet = find.byType(Scrollable).last;
    await tester.scrollUntilVisible(find.text('No reviews yet. Be the first!'), 300, scrollable: sheet);
    await tester.ensureVisible(find.byTooltip('4 / 5'));
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('4 / 5'));
    await tester.enterText(find.byType(TextField).last, 'Lovely beach');
    await tester.pump();
    await tester.ensureVisible(find.byType(Checkbox));
    await tester.pumpAndSettle();
    await tester.tap(find.byType(Checkbox)); // 개인정보 동의
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Post review 리뷰 남기기')); // 좁은 화면에서 아래에 있어 먼저 보이게
    await tester.pumpAndSettle();
    await tester.tap(find.text('Post review 리뷰 남기기'));
    await tester.pumpAndSettle();

    expect(api.posts.single['rating'], 4);
    expect(api.posts.single['agreed'], true);
    expect(api.posts.single['target'], 'gimnyeong');
    await tester.scrollUntilVisible(find.text('Lovely beach'), 300, scrollable: sheet);
    expect(find.text('Lovely beach'), findsOneWidget);
    expect(find.text('Thanks for your review!'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
