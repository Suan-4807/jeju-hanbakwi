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
  // 홈 · 탐색은 메뉴에서 뺐습니다(주소는 남아 있음). 촬영지 지도는 외국인 여행 준비 안의 카테고리로만 둡니다.
  // short: 좁은 화면의 아래쪽 탭에 쓰는 짧은 이름(웹 · 앱이 같은 이름을 씁니다)
  { href: "/visitors", label: "외국인 여행 준비", en: "Plan Your Jeju Trip", icon: "plane", short: { ko: "여행 준비", en: "Plan Trip" } },
  { href: "/planner", label: "AI 여행 플래너", en: "AI Trip Planner", icon: "sparkles", short: { ko: "AI 플래너", en: "AI Planner" } },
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
  scenesTitle: { ko: "드라마·영화 속 제주, 골라 보세요", en: "Pick a Jeju spot from K-dramas and films" },
  menuTitle: { ko: "제주 메뉴, 사진으로 읽기", en: "Read Jeju Menus with Photos" },
  mapTitle: { ko: "K-드라마 촬영지 지도", en: "K-Drama Filming Map" },
  mapHint: { ko: "마음대로 확대 · 이동하고, 3D 로 기울여 보세요. 점을 누르면 장소 정보가 열려요.", en: "Zoom, drag and tilt freely. Tap a dot for details, or filter by category." },
  routeTitle: { ko: "넷플릭스에 나온 촬영지 가보기", en: "Visit Filming Locations Seen on Netflix" },
  photoNote: {
    ko: "영상과 장소 카드의 장면은 넷플릭스·방송사·배급사가 공식 유튜브 채널에 올린 예고편(유튜브가 주는 썸네일)입니다. 상세 창의 장소 사진은 위키미디어 공용의 자유 이용 사진이고, 저작자를 함께 적었습니다.",
    en: "Videos and card stills come from official trailers on the YouTube channels of Netflix, broadcasters and distributors (thumbnails served by YouTube). Place photos in the detail view are freely licensed images from Wikimedia Commons, credited to their authors.",
  },
  noDish: {
    ko: "고른 조건에 맞는 음식이 없어요. 체크를 몇 개 풀어 보세요.",
    en: "No dishes match your choices. Try unchecking a few.",
  },
  showToDriver: { ko: "기사님께 이 화면을 보여 주세요", en: "Show this screen to the driver" },
} satisfies Record<string, Text>;

// 촬영지 여행 플래너(/planner)의 문구
export const PLANNER_COPY = {
  navLabel: { ko: "AI 여행 플래너", en: "AI Trip Planner" },
  title: { ko: "드라마 촬영지로 짜는 제주 여행", en: "Plan a Jeju trip around K-drama spots" },
  lead: {
    ko: "며칠 머무는지와 바라는 것을 적으면, 촬영지와 제주 음식으로 일정을 짜 드려요.",
    en: "Tell us how many days and what you like — we'll plan filming spots and Jeju food for you.",
  },
  days: { ko: "여행 기간", en: "Trip length" },
  wish: { ko: "바라는 것 (선택)", en: "Your wishes (optional)" },
  wishPlaceholder: { ko: "예: 부모님과, 많이 안 걷게, 할랄 음식", en: "e.g. with parents, easy walking, halal food" },
  submit: { ko: "일정 짜기", en: "Plan my trip" },
  planning: { ko: "일정을 짜는 중…", en: "Planning your trip…" },
  rule: { ko: "간단 추천", en: "Simple plan" },
  ruleNote: {
    ko: "AI 일정은 하루 채팅 창에서 로그인하면 하루 3번 무료(하루와 함께 셈)예요. 지금은 섬을 한 바퀴 도는 간단 일정이에요.",
    en: "Log in from the Haru chat for 3 free AI plans a day (shared with Haru). This is a simple loop-the-island plan.",
  },
  offline: { ko: "서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.", en: "Can't reach the server. Please try again soon." },
  tooMany: { ko: "너무 자주 눌렀어요. 1분 뒤에 다시 시도해 주세요.", en: "Too many requests. Please wait a minute." },
  empty: { ko: "기간을 고르고 '일정 짜기'를 눌러 보세요.", en: "Pick the trip length and press 'Plan my trip'." },
} satisfies Record<string, Text>;

// 하루 챗봇(오른쪽 아래 떠 있는 돌하르방 캐릭터)의 문구
export const CHAT_COPY = {
  name: { ko: "하루", en: "Haru" },
  open: { ko: "하루에게 묻기", en: "Ask Haru" },
  close: { ko: "닫기", en: "Close" },
  placeholder: { ko: "무엇이든 물어보세요", en: "Ask me anything" },
  send: { ko: "보내기", en: "Send" },
  thinking: { ko: "하루가 생각하는 중…", en: "Haru is thinking…" },
  phrase: { ko: "이렇게 말해 보세요", en: "Try saying this" },
  // 로그인 · 사용량 · 내 키 (lib/chat.ts 의 quotaNotice 종류와 짝)
  noLogin: { ko: "지금은 간단 답만 해요", en: "Quick answers only for now" },
  loginHint: { ko: "로그인하면 AI 답 하루 3번 무료", en: "Log in for 3 free AI answers a day" },
  login: { ko: "로그인", en: "Log in" },
  logout: { ko: "로그아웃", en: "Log out" },
  emailPlaceholder: { ko: "이메일 주소", en: "Email address" },
  sendLink: { ko: "로그인 링크 받기", en: "Send login link" },
  linkSent: { ko: "메일함에서 로그인 링크를 눌러 주세요", en: "Check your inbox and tap the login link" },
  linkFailed: { ko: "링크를 보내지 못했어요. 주소를 확인하거나 잠시 후 다시 해 주세요", en: "Couldn't send the link. Check the address or try again later" },
  freeLeft: { ko: "오늘 남은 무료 AI 답", en: "Free AI answers left today" },
  needKey: { ko: "오늘 무료를 다 썼어요. 내 Gemini 키를 넣으면 계속 AI 답을 받아요", en: "Today's free answers are used up. Add your own Gemini key to keep getting AI answers" },
  ownKey: { ko: "내 키로 답하는 중", en: "Answering with your key" },
  keyError: { ko: "내 키로 AI 를 부르지 못했어요. 키를 확인해 주세요", en: "Your key didn't work. Please check it" },
  addKey: { ko: "내 키 넣기", en: "Add my key" },
  removeKey: { ko: "키 지우기", en: "Remove key" },
  keyPlaceholder: { ko: "AI Studio 에서 받은 키 (AIza…)", en: "Key from AI Studio (AIza…)" },
  saveKey: { ko: "확인하고 저장", en: "Check & save" },
  keyNote: {
    ko: "키는 이 브라우저에만 저장되고, 물을 때만 서버로 보내요. 서버는 키를 저장하지 않아요.",
    en: "Your key stays in this browser and is only sent with your question. The server never stores it.",
  },
  keyShape: { ko: "AIza 로 시작하는 키를 붙여 넣어 주세요", en: "Paste a key that starts with AIza" },
  keyInvalid: { ko: "이 키로는 AI 를 부를 수 없어요", en: "This key doesn't work" },
  keyOffline: { ko: "서버에 연결하지 못해 확인하지 못했어요", en: "Couldn't reach the server to check" },
  getKey: { ko: "키 받는 곳", en: "Get a key" },
} satisfies Record<string, Text>;
