// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
// 외국인 여행자도 읽을 수 있게 모든 화면 문구를 한국어(ko)와 영어(en)로 함께 둡니다.
export type Text = { ko: string; en: string };

export const BRAND = {
  name: "제주 한 바퀴",
  nameEn: "Jeju Hanbakwi",
  tagline: "나만의 제주 여행 길잡이",
  taglineEn: "Your own Jeju travel guide",
  description: "취향에 맞는 제주 관광지를 찾아볼 수 있어요.",
  descriptionEn: "Find Jeju places that match your taste.",
  greeting: "어디로 한 바퀴 돌까요?",
  greetingEn: "Where shall we go around Jeju?",
};

// 상단 메뉴·하단 탭에서 함께 쓰는 메뉴 목록
export const NAV_ITEMS = [
  { href: "/", label: "홈", en: "Home", icon: "home" },
  { href: "/explore", label: "탐색", en: "Explore", icon: "compass" },
  { href: "/visitors", label: "외국인 여행 준비", en: "Plan Your Jeju Trip", icon: "plane" },
] as const;

// 테마 칩의 영어 이름 (테마 목록 자체는 lib/spots.ts · 서버 constants.py 와 같습니다)
export const THEME_EN: Record<string, string> = {
  바다: "Sea",
  오름: "Oreum",
  숲: "Forest",
  폭포: "Waterfall",
  박물관: "Museum",
  체험: "Activity",
  카페: "Café",
  시장: "Market",
  역사: "History",
  아이와: "With kids",
  사진: "Photo spot",
  드라이브: "Drive",
};

// 기업 과제 "외국인이 제주를 더 쉽게 알게 하려면?" 화면(/visitors)의 문구
export const VISITOR_COPY = {
  navLabel: { ko: "외국인 여행 준비", en: "Plan Your Jeju Trip" },
  badge: { ko: "기업 과제 · 학습용 샘플", en: "Company project · Learning sample" },
  scenesTitle: { ko: "드라마·영화 속 제주, 골라 보세요", en: "Pick a Jeju spot from K-dramas and films" },
  menuTitle: { ko: "제주 메뉴, 사진으로 읽기", en: "Read Jeju Menus with Photos" },
  routeTitle: { ko: "넷플릭스에 나온 촬영지 가보기", en: "Visit Filming Locations Seen on Netflix" },
  photoNote: {
    ko: "영상은 넷플릭스·방송사·배급사가 공식 유튜브 채널에 올린 것을 유튜브 플레이어로 재생합니다. 사진은 위키미디어 공용의 자유 이용 사진이고, 저작자를 함께 적었습니다.",
    en: "Videos are played from the official YouTube channels of Netflix, broadcasters and distributors. Photos are freely licensed images from Wikimedia Commons, credited to their authors.",
  },
  noDish: {
    ko: "고른 조건에 맞는 음식이 없어요. 체크를 몇 개 풀어 보세요.",
    en: "No dishes match your choices. Try unchecking a few.",
  },
  showToDriver: { ko: "기사님께 이 화면을 보여 주세요", en: "Show this screen to the driver" },
} satisfies Record<string, Text>;

// 귤이 챗봇(오른쪽 아래 떠 있는 귤 캐릭터)의 문구
export const CHAT_COPY = {
  name: { ko: "귤이", en: "Gyul-i" },
  open: { ko: "귤이에게 묻기", en: "Ask Gyul-i" },
  close: { ko: "닫기", en: "Close" },
  placeholder: { ko: "무엇이든 물어보세요", en: "Ask me anything" },
  send: { ko: "보내기", en: "Send" },
  thinking: { ko: "귤이가 생각하는 중…", en: "Gyul-i is thinking…" },
  phrase: { ko: "이렇게 말해 보세요", en: "Try saying this" },
} satisfies Record<string, Text>;
