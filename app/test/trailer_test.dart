import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/screens/visitor/trailer_player.dart';

void main() {
  test('예고편 HTML 은 해당 영상을 소리 없이 바로 재생한다', () {
    final html = trailerHtml('hYqE_mlPeHc');
    expect(html, contains('youtube-nocookie.com/embed/hYqE_mlPeHc?'));
    expect(html, contains('autoplay=1'));
    expect(html, contains('mute=1'));
    expect(html, contains('playsinline=1'));
  });

  test('영상 ID 의 특수 문자는 주소에서 이스케이프한다', () {
    expect(trailerHtml('a"b<c'), isNot(contains('a"b<c')));
  });
}
