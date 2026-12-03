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

/// 내 주제(외국인 여행 준비) 화면 문구. 웹 brand.ts 의 VISITOR_COPY 와 같은 글이고, 한국어 · 영어를 나란히 씁니다.
class VisitorCopy {
  static const navLabel = '여행 준비';
  static const navLabelEn = 'Plan Your Jeju Trip';
  static const badge = '기업 과제 · 학습용 샘플 · Company project · Learning sample';
  static const scenesTitle = ('드라마·영화 속 제주, 골라 보세요', 'Pick a Jeju spot from K-dramas and films');
  static const menuTitle = ('제주 메뉴, 사진으로 읽기', 'Read Jeju Menus with Photos');
  static const routeTitle = ('넷플릭스에 나온 촬영지 가보기', 'Visit Filming Locations Seen on Netflix');
  static const photoNote = (
    '영상은 넷플릭스·방송사·배급사가 공식 유튜브 채널에 올린 것을 유튜브에서 엽니다. 사진은 위키미디어 공용의 자유 이용 사진이고, 저작자를 함께 적었습니다.',
    'Videos open on the official YouTube channels of Netflix, broadcasters and distributors. Photos are freely licensed images from Wikimedia Commons, credited to their authors.',
  );
  static const noDish = ('고른 조건에 맞는 음식이 없어요. 체크를 몇 개 풀어 보세요.', 'No dishes match your choices. Try unchecking a few.');
  static const showToDriver = ('기사님께 이 화면을 보여 주세요', 'Show this screen to the driver');
  static const features = [
    ('드라마·영화 속 제주', 'Jeju on Screen'),
    ('메뉴 읽기', 'Read the Menu'),
    ('길찾기', 'Directions'),
  ];
}
