// 내 주제(외국인 여행 준비)의 서버 응답 모양. docs/api.md 의 /visitor/... 와 같습니다.
// 글은 한국어와 영어(_en)를 함께 받아 화면에 나란히 보여 줍니다.

/// 사진 출처 "저작자 · 라이선스" 를 둘로 나눕니다. 저작자 이름에 · 가 있어도 마지막 · 뒤를 라이선스로 봅니다.
({String author, String license}) splitCredit(String? credit) {
  if (credit == null || credit.isEmpty) return (author: '', license: '');
  final i = credit.lastIndexOf(' · ');
  return i < 0 ? (author: credit, license: '') : (author: credit.substring(0, i), license: credit.substring(i + 3));
}

List<String> _strings(Object? v) => (v as List? ?? const []).map((e) => e as String).toList();
double? _num(Object? v) => (v as num?)?.toDouble();

/// 드라마 · 영화 촬영지 한 곳 (`GET /visitor/places`).
class ScenePlace {
  final String id;
  final String showKo;
  final String showEn;
  final String showKind; // netflix · disney · drama · film
  final String ko; // 네이버 지도에서 찾을 한글 이름
  final String en;
  final String? zh;
  final String area;
  final String areaEn;
  final double? lat;
  final double? lng;
  final String scene;
  final String sceneEn;
  final String? youtubeId; // 권리자 공식 예고편
  final String? imageUrl;
  final String? imageCredit;
  final String? imageSourceUrl;
  final String? imageCaption; // 사진이 그 장소가 아니면 밝히는 설명(예: 같은 하천의 다른 곳)
  final String? ferryKo; // 섬이면 배 타는 곳
  final String? ferryEn;
  final double? ferryLat;
  final double? ferryLng;
  final String sourceLabel;
  final String sourceUrl;

  const ScenePlace({
    required this.id,
    required this.showKo,
    required this.showEn,
    required this.showKind,
    required this.ko,
    required this.en,
    this.zh,
    this.area = '',
    this.areaEn = '',
    this.lat,
    this.lng,
    this.scene = '',
    this.sceneEn = '',
    this.youtubeId,
    this.imageUrl,
    this.imageCredit,
    this.imageSourceUrl,
    this.imageCaption,
    this.ferryKo,
    this.ferryEn,
    this.ferryLat,
    this.ferryLng,
    this.sourceLabel = '',
    this.sourceUrl = '',
  });

  /// 배 타는 곳 좌표까지 있어야 "섬"으로 봅니다.
  bool get hasFerry => ferryKo != null && ferryLat != null && ferryLng != null;

  factory ScenePlace.fromJson(Map<String, dynamic> j) => ScenePlace(
        id: j['source_id'] as String,
        showKo: j['show_ko'] as String,
        showEn: j['show_en'] as String,
        showKind: j['show_kind'] as String,
        ko: j['title_ko'] as String,
        en: j['title_en'] as String,
        zh: j['title_zh'] as String?,
        area: (j['area'] ?? '') as String,
        areaEn: (j['area_en'] ?? '') as String,
        lat: _num(j['lat']),
        lng: _num(j['lng']),
        scene: (j['scene'] ?? '') as String,
        sceneEn: (j['scene_en'] ?? '') as String,
        youtubeId: j['video_youtube_id'] as String?,
        imageUrl: j['image_url'] as String?,
        imageCredit: j['image_credit'] as String?,
        imageSourceUrl: j['image_source_url'] as String?,
        imageCaption: j['image_caption'] as String?,
        ferryKo: j['ferry_ko'] as String?,
        ferryEn: j['ferry_en'] as String?,
        ferryLat: _num(j['ferry_lat']),
        ferryLng: _num(j['ferry_lng']),
        sourceLabel: (j['source_label'] ?? '') as String,
        sourceUrl: (j['source_url'] ?? '') as String,
      );
}

/// 제주 음식 하나 (`GET /visitor/dishes`).
class Dish {
  final String id;
  final String ko;
  final String en;
  final String zh;
  final String? wrong; // 흔히 틀리게 옮긴 영어 이름
  final String roman;
  final String about;
  final String aboutEn;
  final bool pork;
  final bool otherMeat;
  final bool cookingWine;
  final bool vegan;
  final int spicy; // 0 안 매움 · 1 조금 · 2 매움
  final List<String> allergens;
  final List<String> tastes;
  final bool official7; // 제주 공식 대표 음식 7가지
  final String? imageUrl;
  final String? imageCredit;

  const Dish({
    required this.id,
    required this.ko,
    required this.en,
    this.zh = '',
    this.wrong,
    this.roman = '',
    this.about = '',
    this.aboutEn = '',
    this.pork = false,
    this.otherMeat = false,
    this.cookingWine = false,
    this.vegan = false,
    this.spicy = 0,
    this.allergens = const [],
    this.tastes = const [],
    this.official7 = false,
    this.imageUrl,
    this.imageCredit,
  });

  factory Dish.fromJson(Map<String, dynamic> j) => Dish(
        id: j['source_id'] as String,
        ko: j['name_ko'] as String,
        en: j['name_en'] as String,
        zh: (j['name_zh'] ?? '') as String,
        wrong: j['wrong_translation'] as String?,
        roman: (j['roman'] ?? '') as String,
        about: (j['about'] ?? '') as String,
        aboutEn: (j['about_en'] ?? '') as String,
        pork: j['pork'] == true,
        otherMeat: j['other_meat'] == true,
        cookingWine: j['cooking_wine'] == true,
        vegan: j['vegan'] == true,
        spicy: ((j['spicy'] ?? 0) as int).clamp(0, 2),
        allergens: _strings(j['allergens']),
        tastes: _strings(j['tastes']),
        official7: j['official7'] == true,
        imageUrl: j['image_url'] as String?,
        imageCredit: j['image_credit'] as String?,
      );
}

/// 식당 · 시장 · 음식 거리 한 곳 (`GET /visitor/eateries`).
class Eatery {
  final String id;
  final String ko; // 네이버 지도에서 찾을 한글 이름
  final String en; // 구글 지도에서 찾을 영어 이름
  final String kind; // restaurant · street · market · shop · stall
  final String area;
  final String areaEn;
  final List<String> dishIds; // 이 음식을 판다고 확인된 곳
  final List<String> checkMenu; // 팔 수도 있어 가게에 확인이 필요한 음식
  final String note;
  final String noteEn;
  final String sourceLabel;
  final String sourceUrl;

  const Eatery({
    required this.id,
    required this.ko,
    required this.en,
    required this.kind,
    this.area = '',
    this.areaEn = '',
    this.dishIds = const [],
    this.checkMenu = const [],
    this.note = '',
    this.noteEn = '',
    this.sourceLabel = '',
    this.sourceUrl = '',
  });

  factory Eatery.fromJson(Map<String, dynamic> j) => Eatery(
        id: j['source_id'] as String,
        ko: j['name_ko'] as String,
        en: j['name_en'] as String,
        kind: j['kind'] as String,
        area: (j['area'] ?? '') as String,
        areaEn: (j['area_en'] ?? '') as String,
        dishIds: _strings(j['dish_ids']),
        checkMenu: _strings(j['check_menu']),
        note: (j['note'] ?? '') as String,
        noteEn: (j['note_en'] ?? '') as String,
        sourceLabel: (j['source_label'] ?? '') as String,
        sourceUrl: (j['source_url'] ?? '') as String,
      );
}

/// 여행 준비 화면이 한 번에 받는 세 목록.
class VisitorData {
  final List<ScenePlace> places;
  final List<Dish> dishes;
  final List<Eatery> eateries;
  const VisitorData({required this.places, required this.dishes, required this.eateries});
}
