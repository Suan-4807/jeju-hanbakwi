import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../auth/consent_store.dart';
import '../reviews.dart';
import 'safe_notifier.dart';

enum ReviewStatus { loading, ready, error }

/// 리뷰의 상태: 목록(받는 중 · 실패 · 빈 목록) · 쓰는 중인 별점 · 닉네임 · 코멘트 · 보내는 중 · 안내.
/// 웹 hooks/useReviews.ts 와 같은 일을 합니다. kind 는 'place' 또는 'dish'.
class ReviewController extends ChangeNotifier with SafeNotifier {
  ReviewController({required this.api, required this.consent, required this.kind, required this.target});
  final ApiClient api;
  final ConsentStore consent; // 동의해야 보낼 수 있음
  final String kind;
  final String target;

  ReviewList list = ReviewList.empty;
  ReviewStatus status = ReviewStatus.loading;

  int rating = 0;
  String nickname = '';
  String comment = '';
  bool sending = false;
  ({bool good, String ko, String en})? notice;

  bool get canSend => canSubmitReview(rating, comment, consent.agreed) && !sending;

  Future<void> load() async {
    status = ReviewStatus.loading;
    notifyListeners();
    try {
      final fresh = await api.getReviews(kind, target);
      if (isDisposed) return;
      list = fresh;
      status = ReviewStatus.ready;
    } on ApiException {
      if (isDisposed) return;
      status = ReviewStatus.error; // 서버가 꺼져 있어도 앱은 멈추지 않고 안내만
    }
    notifyListeners();
  }

  void setRating(int value) {
    rating = value;
    notifyListeners();
  }

  void setNickname(String value) => nickname = value;

  void setComment(String value) {
    comment = value;
    notifyListeners(); // 글자 수 · 보내기 단추 상태
  }

  /// 보내고 나면 true(입력 칸을 비우라는 뜻).
  Future<bool> submit() async {
    if (!canSend) return false;
    sending = true;
    notice = null;
    notifyListeners();
    var ok = false;
    try {
      await api.postReview(kind: kind, target: target, nickname: nickname.trim(), rating: rating, comment: comment, agreed: consent.agreed);
      if (isDisposed) return false;
      ok = true;
      rating = 0;
      comment = '';
      notice = (good: true, ko: '리뷰를 남겼어요. 고마워요!', en: 'Thanks for your review!');
    } on ApiException catch (e) {
      if (isDisposed) return false;
      notice = switch (e.statusCode) {
        429 => (good: false, ko: '리뷰를 너무 많이 남겼어요. 10분 뒤에 다시 남겨 주세요.', en: 'Too many reviews. Please try again in 10 minutes.'),
        422 => (good: false, ko: '코멘트를 적어 주세요. (링크는 지워져요)', en: 'Please write a comment. (Links are removed.)'),
        _ => (good: false, ko: '서버에 연결할 수 없어요. 잠시 후 다시 해 주세요.', en: "Can't reach the server. Please try again soon."),
      };
    }
    sending = false;
    notifyListeners();
    if (ok) await load();
    return ok;
  }
}
