// 리뷰의 자료 모양과 계산 — 화면 없이 테스트할 수 있게 순수 함수로 둡니다(test/reviews_test.dart).
// 서버 모양은 docs/api.md 의 /visitor/reviews 와 같고, 웹 lib/reviews.ts 와 같은 일을 합니다.

const maxReviewComment = 500;
const maxReviewNickname = 20;

class Review {
  const Review({required this.id, required this.nickname, required this.rating, required this.comment, required this.createdAt});
  final int id;
  final String nickname;
  final int rating;
  final String comment;
  final String createdAt;

  factory Review.fromJson(Map<String, dynamic> j) => Review(
        id: j['id'] as int,
        nickname: j['nickname'] as String,
        rating: j['rating'] as int,
        comment: j['comment'] as String,
        createdAt: j['created_at'] as String,
      );
}

class ReviewList {
  const ReviewList({required this.count, required this.average, required this.items});
  final int count;
  final double? average; // 리뷰가 없으면 null
  final List<Review> items;

  static const empty = ReviewList(count: 0, average: null, items: []);

  factory ReviewList.fromJson(Map<String, dynamic> j) => ReviewList(
        count: j['count'] as int,
        average: (j['average'] as num?)?.toDouble(),
        items: (j['items'] as List).map((e) => Review.fromJson(e as Map<String, dynamic>)).toList(),
      );
}

/// 별점(1~5)을 고르고 코멘트를 적고 개인정보 동의를 했을 때만 보낼 수 있습니다.
bool canSubmitReview(int rating, String comment, bool agreed) =>
    agreed && rating >= 1 && rating <= 5 && comment.trim().isNotEmpty && comment.length <= maxReviewComment;

/// 4 → "★★★★☆"
String starText(num rating) {
  final r = rating.round().clamp(0, 5);
  return '${'★' * r}${'☆' * (5 - r)}';
}

/// 서버 시각(ISO) → "2026-12-04"
String reviewDate(String iso) => iso.length >= 10 ? iso.substring(0, 10) : iso;
