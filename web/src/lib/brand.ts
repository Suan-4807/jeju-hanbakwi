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
