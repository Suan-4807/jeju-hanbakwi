// 여행 준비 화면의 계산 — 화면 없이 테스트할 수 있게 순수 함수로 모았습니다.
// 웹의 lib/menu-filter.ts · jeju-restaurants.ts · visitor-guide.ts · map-links.ts 와 같은 규칙입니다.
import 'dart:math' as math;

import 'models/visitor.dart';

/// 한국어 · 영어 한 쌍.
typedef Bi = ({String ko, String en});

// ---------- 고르는 값의 이름표 ----------

/// 촬영지 가로 줄 네 개(넷플릭스 · 디즈니+ · K-드라마 · 영화).
const List<({String kind, String ko, String en})> showRows = [
  (kind: 'netflix', ko: '넷플릭스 시리즈 속 제주', en: 'Jeju in Netflix Series'),
  (kind: 'disney', ko: '디즈니+ 속 제주', en: 'Jeju in Disney+'),
  (kind: 'drama', ko: 'K-드라마 속 제주', en: 'Jeju in K-Dramas'),
  (kind: 'film', ko: '한국 영화 속 제주', en: 'Jeju in Korean Films'),
];

const Map<String, Bi> allergenLabels = {
  'wheat': (ko: '밀', en: 'Wheat'),
  'buckwheat': (ko: '메밀', en: 'Buckwheat'),
  'shellfish': (ko: '조개·오징어·새우·게', en: 'Shellfish'),
  'fish': (ko: '생선', en: 'Fish'),
  'soy': (ko: '콩', en: 'Soy'),
  'sesame': (ko: '참깨', en: 'Sesame'),
};

const Map<String, Bi> tasteLabels = {
  'soup': (ko: '국물', en: 'Soup'),
  'noodle': (ko: '면', en: 'Noodles'),
  'meat': (ko: '고기', en: 'Meat'),
  'seafood': (ko: '해산물', en: 'Seafood'),
  'snack': (ko: '간식', en: 'Snack'),
};

const Map<String, Bi> eateryKindLabels = {
  'restaurant': (ko: '식당', en: 'Restaurant'),
  'street': (ko: '음식 거리', en: 'Food street'),
  'market': (ko: '시장', en: 'Market'),
  'shop': (ko: '가게', en: 'Shop'),
  'stall': (ko: '노점', en: 'Street stall'),
};

/// 길찾기 출발지. 좌표는 어림값입니다.
typedef Point = ({String ko, String en, double lat, double lng});

const List<Point> startPoints = [
  (ko: '제주국제공항', en: 'Jeju International Airport', lat: 33.5066, lng: 126.4929),
  (ko: '서귀포 시내', en: 'Downtown Seogwipo', lat: 33.2463, lng: 126.5645),
];

// ---------- 촬영지 ----------

List<ScenePlace> placesOfKind(String kind, List<ScenePlace> places) =>
    places.where((p) => p.showKind == kind).toList();

/// 버스 · 택시로 가는 곳. 섬(가파도 등)은 배 타는 곳까지가 땅 위의 길입니다.
Point landTarget(ScenePlace p) => p.hasFerry
    ? (ko: p.ferryKo!, en: p.ferryEn ?? p.ferryKo!, lat: p.ferryLat!, lng: p.ferryLng!)
    : (ko: p.ko, en: p.en, lat: p.lat ?? 0, lng: p.lng ?? 0);

/// 공식 예고편의 썸네일. 앱 안에서 재생하지 않고 눌러서 유튜브로 엽니다.
String youtubeThumb(String id) => 'https://i.ytimg.com/vi/$id/hqdefault.jpg';
String youtubeWatchUrl(String id) => 'https://www.youtube.com/watch?v=$id';

/// 촬영지 카드 썸네일 = 공식 예고편의 장면 (웹 lib/youtube.ts 와 같음).
/// 장면을 캡처해 다시 올리지 않고, 유튜브가 그 영상에 붙여 주는 이미지 주소를 그대로 씁니다.
/// (hqdefault: 대표 썸네일, hq1 · hq2 · hq3: 유튜브가 영상에서 자동으로 뽑은 장면)
const trailerFrameNames = ['hqdefault', 'hq1', 'hq2', 'hq3'];

String youtubeFrameUrl(String id, int frame) =>
    'https://i.ytimg.com/vi/$id/${trailerFrameNames[frame % trailerFrameNames.length]}.jpg';

/// 같은 예고편을 쓰는 장소끼리는 서로 다른 장면이 되게, 장소 id → 썸네일 주소. 예고편이 없는 장소는 빠집니다.
Map<String, String> trailerFrames(List<ScenePlace> places) {
  final used = <String, int>{};
  final frames = <String, String>{};
  for (final p in places) {
    final id = p.youtubeId;
    if (id == null || id.isEmpty) continue;
    final n = used[id] ?? 0;
    used[id] = n + 1;
    frames[p.id] = youtubeFrameUrl(id, n);
  }
  return frames;
}

// ---------- 메뉴 체크리스트 ----------

class MenuPrefs {
  final bool halal; // 돼지고기 · 다른 고기 · 맛술이 흔히 들어가지 않는 것만
  final bool vegan;
  final bool noSpicy;
  final Set<String> avoid; // 빼고 싶은 알레르기 재료
  final Set<String> tastes; // 고른 취향 중 하나라도 맞으면 보여 줌(비어 있으면 전부)

  const MenuPrefs({this.halal = false, this.vegan = false, this.noSpicy = false, this.avoid = const {}, this.tastes = const {}});

  MenuPrefs copyWith({bool? halal, bool? vegan, bool? noSpicy, Set<String>? avoid, Set<String>? tastes}) => MenuPrefs(
        halal: halal ?? this.halal,
        vegan: vegan ?? this.vegan,
        noSpicy: noSpicy ?? this.noSpicy,
        avoid: avoid ?? this.avoid,
        tastes: tastes ?? this.tastes,
      );
}

bool isHalalFriendly(Dish d) => !d.pork && !d.otherMeat && !d.cookingWine;

List<Dish> filterDishes(List<Dish> dishes, MenuPrefs p) => dishes.where((d) {
      if (p.halal && !isHalalFriendly(d)) return false;
      if (p.vegan && !d.vegan) return false;
      if (p.noSpicy && d.spicy > 0) return false;
      if (d.allergens.any(p.avoid.contains)) return false;
      if (p.tastes.isNotEmpty && !d.tastes.any(p.tastes.contains)) return false;
      return true;
    }).toList();

/// 집합에 있으면 빼고 없으면 넣습니다. (체크 칩을 누를 때)
Set<String> toggled(Set<String> set, String item) => set.contains(item) ? ({...set}..remove(item)) : {...set, item};

// ---------- 음식마다 식당 나누기 ----------

/// 메뉴를 가게에 확인해야 하는 곳인지
bool needsMenuCheck(Eatery e, String dishId) => !e.dishIds.contains(dishId) && e.checkMenu.contains(dishId);

// 음식 거리 · 시장보다 한 곳을 콕 집은 식당 · 가게를 먼저 보여 줍니다.
const _kindOrder = {'restaurant': 0, 'shop': 1, 'stall': 2, 'street': 3, 'market': 4};

/// 음식마다 보여 줄 곳(min~max 곳)을 나눕니다. 같은 식당이 여러 음식에 겹쳐 나오지 않게 하려는 것입니다.
/// 1. 후보가 적은 음식부터 고릅니다. 2. 아직 안 쓰인 곳을 max 곳까지.
/// 3. 그래도 min 곳이 안 되면 이미 쓰인 곳 중 덜 쓰인 곳을 빌려 옵니다.
Map<String, List<Eatery>> assignEateries(List<String> dishIds, List<Eatery> eateries, {int max = 4, int min = 2}) {
  List<Eatery> candidates(String dishId) {
    int rank(Eatery e) => (e.dishIds.contains(dishId) ? 0 : 10) + (_kindOrder[e.kind] ?? 9);
    final list = [
      for (var i = 0; i < eateries.length; i++)
        if (eateries[i].dishIds.contains(dishId) || eateries[i].checkMenu.contains(dishId)) (e: eateries[i], i: i),
    ];
    list.sort((a, b) {
      final r = rank(a.e) - rank(b.e);
      return r != 0 ? r : a.i - b.i; // 같은 순위면 원래 순서
    });
    return list.map((x) => x.e).toList();
  }

  final used = <String, int>{};
  final order = [...dishIds]..sort((a, b) => candidates(a).length - candidates(b).length);
  final plan = <String, List<Eatery>>{};
  for (final dishId in order) {
    final list = candidates(dishId);
    final picked = list.where((e) => (used[e.id] ?? 0) == 0).take(max).toList();
    if (picked.length < min) {
      final reuse = list.where((e) => !picked.contains(e)).toList()
        ..sort((a, b) => (used[a.id] ?? 0) - (used[b.id] ?? 0));
      picked.addAll(reuse.take(min - picked.length));
    }
    for (final e in picked) {
      used[e.id] = (used[e.id] ?? 0) + 1;
    }
    plan[dishId] = picked;
  }
  return plan;
}

// ---------- 길찾기 ----------

/// 차 없이 걸어가기 좋은 한계(분). 이보다 길면 버스 · 택시를 권합니다.
const walkLimitMin = 30;

/// 두 지점 사이 직선거리(km). 지구를 공으로 보는 하버사인 공식.
double distanceKm(double lat1, double lng1, double lat2, double lng2) {
  double rad(double d) => d * math.pi / 180;
  final dLat = rad(lat2 - lat1);
  final dLng = rad(lng2 - lng1);
  final h = math.pow(math.sin(dLat / 2), 2) + math.cos(rad(lat1)) * math.cos(rad(lat2)) * math.pow(math.sin(dLng / 2), 2);
  return 2 * 6371 * math.asin(math.sqrt(h));
}

// ---------- 내 주변 ----------

/// 식당 좌표(웹 lib/eatery-coords.generated.json 과 같은 값: OpenStreetMap 에서 찾은 위치).
const Map<String, (double, double)> eateryCoords = {
  'sinseol-oreum': (33.50544, 126.54143),
  'ollae-guksu': (33.49155, 126.49719),
  'gasi-abang': (33.43866, 126.91778),
  'samdae-haenyeo': (33.40663, 126.90671),
  'negeori-sikdang': (33.24762, 126.55952),
  'jinju-sikdang': (33.24665, 126.55905),
  'eojinine': (33.2409, 126.61069),
  'olle-market': (33.25016, 126.56356),
  'deokseung-sikdang': (33.21925, 126.25134),
  'ujin-haejangguk': (33.51151, 126.52004),
  'mulhang-sikdang': (33.51691, 126.5291),
  'budu-sikdang': (33.21882, 126.25103),
  'manseon-sikdang': (33.21785, 126.24993),
  'wondam': (33.24023, 126.5627),
  'memilae': (33.23633, 126.49743),
  'jeju-madang': (33.48592, 126.48463),
  'jeju-ttukbaegi': (33.46114, 126.93308),
  'dombedon': (33.51556, 126.52669),
};

/// "내 주변" 한 줄: 촬영지 또는 식당과 내 위치로부터의 거리.
class NearItem {
  const NearItem({required this.id, required this.ko, required this.en, required this.km, this.place});
  final String id;
  final String ko;
  final String en;
  final double km;
  final ScenePlace? place; // 촬영지면 값이 있음(누르면 상세), 식당이면 null(누르면 지도)
  bool get isFilm => place != null;
}

/// 가까운 순으로 [limit] 곳. 좌표가 없는 식당은 뺍니다. 거리는 소수 첫째 자리까지 어림한 직선거리.
List<NearItem> nearestPlaces(List<ScenePlace> places, List<Eatery> eateries, double lat, double lng, {int limit = 8}) {
  final items = <NearItem>[
    for (final p in places)
      if (p.lat != null && p.lng != null)
        NearItem(id: p.id, ko: p.ko, en: p.en, km: distanceKm(lat, lng, p.lat!, p.lng!), place: p),
    for (final e in eateries)
      if (eateryCoords[e.id] != null)
        NearItem(id: e.id, ko: e.ko, en: e.en, km: distanceKm(lat, lng, eateryCoords[e.id]!.$1, eateryCoords[e.id]!.$2)),
  ]..sort((a, b) => a.km.compareTo(b.km));
  return [
    for (final i in items.take(limit)) NearItem(id: i.id, ko: i.ko, en: i.en, km: (i.km * 10).round() / 10, place: i.place),
  ];
}

/// 1km 미만은 m(10m 어림), 그 이상은 km.
String formatKm(double km) => km < 1 ? '${math.max(10, (km * 100).round() * 10)}m' : '${km}km';

typedef TravelAdvice = ({double km, int walkMin, bool walkable});

/// 길은 직선보다 돌아가므로 1.3배, 짐을 든 여행자 걸음으로 시속 4km 로 잡았습니다.
TravelAdvice travelAdvice(Point from, Point to) {
  final km = distanceKm(from.lat, from.lng, to.lat, to.lng);
  final walkMin = (km * 1.3 / 4 * 60).round();
  return (km: (km * 10).round() / 10, walkMin: walkMin, walkable: walkMin <= walkLimitMin);
}

// ---------- 지도 주소 ----------
// 네이버 지도 웹은 한국어 화면뿐이라 한글 이름으로 찾고, 영어 화면은 구글 지도(hl=en)로 엽니다.
// 한국에서 구글 지도는 대중교통 길찾기만 되므로 travelmode=transit 을 씁니다.

String naverSearchUrl(String name) => 'https://map.naver.com/p/search/${Uri.encodeComponent(name)}';

/// 휴대폰에 네이버 지도 앱이 있을 때만 열립니다(앱 언어를 English 로 바꾸면 영어).
String naverAppRouteUrl(Point goal, Point? start) => Uri(scheme: 'nmap', host: 'route', path: '/public', queryParameters: {
      if (start != null) ...{'slat': '${start.lat}', 'slng': '${start.lng}', 'sname': start.ko},
      'dlat': '${goal.lat}',
      'dlng': '${goal.lng}',
      'dname': goal.ko,
      'appname': 'jeju-hanbakwi',
    }).toString();

// 카카오맵: 웹 링크는 앱이 없어도 열리고, kakaomap:// 은 앱이 있을 때만 열립니다.
// 웹 링크는 "이름,위도,경도" 를 쉼표로 이어 붙이므로 이름 안의 쉼표 · 슬래시는 뺍니다.
String _kakaoPoint(Point p) => '${p.ko.replaceAll(RegExp(r'[,/]'), ' ')},${p.lat},${p.lng}';

String kakaoWebRouteUrl(Point goal, Point? start) => start == null
    ? 'https://map.kakao.com/link/to/${Uri.encodeComponent(_kakaoPoint(goal))}'
    : 'https://map.kakao.com/link/by/traffic/${Uri.encodeComponent(_kakaoPoint(start))}/${Uri.encodeComponent(_kakaoPoint(goal))}';

String kakaoAppRouteUrl(Point goal, Point? start) => Uri(scheme: 'kakaomap', host: 'route', queryParameters: {
      'ep': '${goal.lat},${goal.lng}',
      'by': 'PUBLICTRANSIT',
      if (start != null) 'sp': '${start.lat},${start.lng}',
    }).toString();

String googleSearchUrl(String query) =>
    Uri.https('www.google.com', '/maps/search/', {'api': '1', 'query': query, 'hl': 'en'}).toString();

String googleTransitUrl(Point goal, Point? start) => Uri.https('www.google.com', '/maps/dir/', {
      'api': '1',
      'destination': '${goal.lat},${goal.lng}',
      'travelmode': 'transit',
      'hl': 'en',
      if (start != null) 'origin': '${start.lat},${start.lng}',
    }).toString();
