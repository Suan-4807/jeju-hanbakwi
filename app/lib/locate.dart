// 현재 위치 한 번 받기(내 주변). 버튼을 눌렀을 때만 부르고, 받은 위치는 저장하거나 서버로 보내지 않습니다.
import 'package:geolocator/geolocator.dart';

typedef LatLngNow = ({double lat, double lng});

/// 위치를 못 받았을 때(꺼짐 · 거부 · 시간 초과). 화면은 "위치 권한을 확인해 주세요" 안내를 보여 줍니다.
class LocateException implements Exception {
  const LocateException(this.reason);
  final String reason; // off · denied · failed
}

/// 화면이 쓰는 함수 모양. 테스트에서는 가짜 위치를 돌려주는 함수로 바꿉니다.
typedef Locator = Future<LatLngNow> Function();

Future<LatLngNow> currentPosition() async {
  try {
    if (!await Geolocator.isLocationServiceEnabled()) throw const LocateException('off');
    var perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied) perm = await Geolocator.requestPermission();
    if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) throw const LocateException('denied');
    final pos = await Geolocator.getCurrentPosition(locationSettings: const LocationSettings(timeLimit: Duration(seconds: 10)));
    return (lat: pos.latitude, lng: pos.longitude);
  } on LocateException {
    rethrow;
  } catch (_) {
    throw const LocateException('failed');
  }
}
