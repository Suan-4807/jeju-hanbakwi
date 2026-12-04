import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../../controllers/lang_controller.dart';
import '../../theme.dart';
import '../../visitor.dart';
import 'visitor_widgets.dart';

/// 공식 예고편을 상세 창 안에서 바로 재생합니다(웹과 같게, 장소를 누르면 곧바로 재생).
/// 유튜브 "퍼가기(embed)" 플레이어를 WebView 로 띄웁니다. 영상은 계속 권리자 채널에서 재생됩니다.
/// WebView 를 쓸 수 없는 곳(위젯 테스트 등)에서는 썸네일 + '유튜브에서 보기' 로 대신합니다.
class TrailerPlayer extends StatefulWidget {
  const TrailerPlayer({super.key, required this.youtubeId});
  final String youtubeId;

  @override
  State<TrailerPlayer> createState() => _TrailerPlayerState();
}

class _TrailerPlayerState extends State<TrailerPlayer> {
  WebViewController? _controller;

  @override
  void initState() {
    super.initState();
    if (WebViewPlatform.instance == null) return; // 테스트 환경
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.black)
      // 유튜브는 어느 사이트에서 퍼갔는지(Referer)가 없으면 재생을 막아서, 기준 주소를 정해 HTML 로 띄웁니다.
      ..loadHtmlString(trailerHtml(widget.youtubeId), baseUrl: 'https://jeju-hanbakwi.app');
  }

  @override
  Widget build(BuildContext context) {
    final controller = _controller;
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      const BiText('공식 예고편', 'Official trailer', style: TextStyle(fontWeight: FontWeight.w700)),
      const SizedBox(height: 8),
      ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.card),
        child: AspectRatio(
          aspectRatio: 16 / 9,
          child: controller != null
              ? WebViewWidget(controller: controller)
              : Stack(fit: StackFit.expand, alignment: Alignment.center, children: [
                  NetPhoto(youtubeThumb(widget.youtubeId), height: 190, icon: Icons.play_circle_outline),
                  const Icon(Icons.play_circle_fill, size: 64, color: Colors.white),
                ]),
        ),
      ),
      const SizedBox(height: 8),
      LinkButton(url: youtubeWatchUrl(widget.youtubeId), icon: Icons.open_in_new, label: bi(context, '유튜브에서 보기', 'Watch on YouTube')),
    ]);
  }
}

/// 자동 재생 예고편 HTML. 소리 있는 자동 재생은 막힐 수 있어 처음엔 소리 없이(mute=1) 재생합니다.
String trailerHtml(String youtubeId) {
  final id = Uri.encodeComponent(youtubeId);
  return '''<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style></head>
<body><iframe src="https://www.youtube-nocookie.com/embed/$id?autoplay=1&mute=1&playsinline=1&rel=0"
allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen
referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>''';
}
