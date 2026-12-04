/// 서비스 이름과 화면 문구. 수강생이 자기 서비스로 바꿀 때 여기만 고치면 됩니다.
class Brand {
  static const String name = '제주 한 바퀴';
  static const String greeting = '어디로 한 바퀴 돌까요?';
  static const String searchHint = '가고 싶은 곳, 하고 싶은 것을 검색해 보세요';
  static const String aiCardTitle = 'AI에게 일정 맡기기';
  static const String aiCardBody = '누구와, 며칠, 어떤 여행인지만 알려 주세요.\n하루하루 코스를 짜 드려요.';
  static const String loginNeedTitle = '로그인이 필요해요';
  static const String loginNeedBody = '찜하기와 일정 저장은 로그인 후에 쓸 수 있어요.\n"내 여행" 탭에서 구글로 로그인해 주세요.';
  static const String loginNotReady = '로그인 설정이 아직 없어요';
}

/// 하루 챗봇 문구. 웹 brand.ts 의 CHAT_COPY · chat.ts 와 같은 글입니다.
class ChatCopy {
  static const name = '하루 Haru';
  static const open = ('하루에게 묻기', 'Ask Haru');
  static const close = '닫기 Close';
  static const placeholder = '무엇이든 물어보세요 · Ask me anything';
  static const send = '보내기';
  static const thinking = '하루가 생각하는 중… Haru is thinking…';
  static const phrase = '이렇게 말해 보세요 · Try saying this';
  static const greeting =
      "안녕하세요! 저는 제주 돌하르방 '하루'예요 🗿 무엇이 궁금하세요?\nHi! I'm Haru, a Jeju dol hareubang (stone grandpa). Ask me about food, filming spots or getting around!";
  static const error = '서버에 연결할 수 없어요. 잠시 후 다시 물어봐 주세요.\nCan\'t reach the server. Please try again soon.';

  /// 눌러서 바로 묻는 질문 (한국어, 영어, 실제로 보낼 글)
  static const quickQuestions = [
    ('할랄 메뉴', 'Halal food', 'Which Jeju dishes are halal-friendly?'),
    ('안 매운 음식', 'Not spicy', 'Recommend Jeju food that is not spicy.'),
    ('넷플릭스 촬영지', 'Netflix spots', 'Where are the Netflix filming locations in Jeju?'),
    ('공항에서 가는 법', 'From the airport', 'How do I get from Jeju airport to Gapado island?'),
  ];
}

/// 내 주제(외국인 여행 준비) 화면 문구. 웹 brand.ts 의 VISITOR_COPY 와 같은 글이고, 한국어 · 영어를 나란히 씁니다.
class VisitorCopy {
  static const navLabel = '여행 준비';
  static const navLabelEn = 'Plan Your Jeju Trip';
  // 좁은 화면의 아래 탭에 쓰는 짧은 이름(웹 brand.ts 의 short 와 같음)
  static const navShortKo = '여행 준비';
  static const navShortEn = 'Plan Trip';
  static const mapTitle = ('K-드라마 촬영지 지도', 'K-Drama Filming Map');
  static const mapHint = ('깃발을 누르면 장소와 예고편이 열려요.', 'Tap a flag to see the place and its trailer.');
  static const scenesTitle = ('드라마·영화 속 제주, 골라 보세요', 'Pick a Jeju spot from K-dramas and films');
  static const menuTitle = ('제주 메뉴, 사진으로 읽기', 'Read Jeju Menus with Photos');
  static const routeTitle = ('넷플릭스에 나온 촬영지 가보기', 'Visit Filming Locations Seen on Netflix');
  static const photoNote = (
    '장소 카드의 장면과 영상은 넷플릭스·방송사·배급사가 공식 유튜브 채널에 올린 예고편(유튜브가 주는 썸네일)이고, 누르면 그 예고편을 바로 재생합니다. 상세 창의 장소 사진은 위키미디어 공용의 자유 이용 사진이고, 저작자를 함께 적었습니다.',
    'Card stills and videos come from official trailers on the YouTube channels of Netflix, broadcasters and distributors (thumbnails served by YouTube); tap a place to play it. Place photos in the detail view are freely licensed images from Wikimedia Commons, credited to their authors.',
  );
  static const noDish = ('고른 조건에 맞는 음식이 없어요. 체크를 몇 개 풀어 보세요.', 'No dishes match your choices. Try unchecking a few.');
  static const showToDriver = ('기사님께 이 화면을 보여 주세요', 'Show this screen to the driver');
  static const features = [
    ('드라마·영화 속 제주', 'Jeju on Screen'),
    ('K-드라마 촬영지 지도', 'K-Drama Map'),
    ('맛집 지도', 'Food Map'),
    ('길찾기', 'Directions'),
  ];
}

/// 촬영지 여행 플래너 탭 (웹 PLANNER_COPY 와 같은 글)
class PlannerCopy {
  static const navLabel = 'AI 여행 플래너';
  static const navLabelEn = 'AI Trip Planner';
  static const navShortKo = 'AI 플래너';
  static const navShortEn = 'AI Planner';
  static const title = ('드라마 촬영지로 짜는 제주 여행', 'Plan a Jeju trip around K-drama spots');
  static const lead = (
    '며칠 머무는지와 바라는 것을 적으면, 촬영지와 제주 음식으로 일정을 짜 드려요.',
    "Tell us how many days and what you like — we'll plan filming spots and Jeju food for you.",
  );
  static const days = ('여행 기간', 'Trip length');
  static const wish = ('바라는 것 (선택)', 'Your wishes (optional)');
  static const wishHint = '예: 부모님과, 많이 안 걷게 · e.g. with parents, easy walking';
  static const submit = '일정 짜기 · Plan my trip';
  static const planning = '일정을 짜는 중… · Planning…';
  static const rule = '간단 추천 · Simple plan';
  static const ruleNote = (
    'AI 일정은 로그인하면 하루 3번 무료(하루와 함께 셈)예요. 지금은 섬을 한 바퀴 도는 간단 일정이에요.',
    'Log in for 3 free AI plans a day (shared with Haru). This is a simple loop-the-island plan.',
  );
  static const empty = ("기간을 고르고 '일정 짜기'를 눌러 보세요.", "Pick the trip length and press 'Plan my trip'.");
}
