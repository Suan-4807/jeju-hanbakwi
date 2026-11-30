// 음식별로 "여행 안내 글에 소개된 곳" (학습용 샘플).
//
// 왜 순위(랭킹)가 아닌가요?
//   믿을 만한 순위는 리뷰 수·평점 같은 실시간 자료가 있어야 정할 수 있습니다. 그런 자료 없이 순위를 매기면 지어낸 것이 됩니다.
//   그래서 여기에는 출처가 있는 곳만 적고, 순위는 지도 서비스에서 직접 보도록 연결합니다.
//   (나중에 서버(api)가 네이버 지역 검색 API 로 "리뷰 많은 순"을 받아 오면 진짜 순위를 보여 줄 수 있습니다.)
// 가게는 문을 닫거나 쉬는 날이 바뀔 수 있습니다. 가기 전에 지도에서 확인하세요.

export type EateryKind = "restaurant" | "street" | "market";

export const EATERY_KIND: Record<EateryKind, { ko: string; en: string }> = {
  restaurant: { ko: "식당", en: "Restaurant" },
  street: { ko: "음식 거리", en: "Food street" },
  market: { ko: "시장", en: "Market" },
};

export type Eatery = {
  id: string;
  ko: string; // 네이버 지도에서 찾을 한글 이름
  en: string; // 구글 지도에서 찾을 영어 이름
  kind: EateryKind;
  area: string;
  areaEn: string;
  dishIds: string[];
  note: string;
  noteEn: string;
  source: { label: string; url: string };
};

const agodaGuide = {
  label: "Agoda",
  url: "https://www.agoda.com/travel-guides/south-korea/jeju-island/jeju-island-food-guide-top-restaurants-markets-korean-dishes-to-try/",
};

export const EATERIES: Eatery[] = [
  {
    id: "jamae-guksu",
    ko: "자매국수",
    en: "Jamae Guksu",
    kind: "restaurant",
    area: "제주시 국수문화거리",
    areaEn: "Noodle Street, Jeju City",
    dishIds: ["gogi-guksu"],
    note: "고기국수로 가장 많이 소개되는 집 중 하나. 줄이 길 수 있어요.",
    noteEn: "One of the most featured gogi-guksu places. Expect a line.",
    source: {
      label: "Trazy",
      url: "https://www.trazy.com/spot/1109/jamae-noodle-%EC%9E%90%EB%A7%A4%EA%B5%AD%EC%88%98-restaurant-cafe",
    },
  },
  {
    id: "ollae-guksu",
    ko: "올래국수",
    en: "Ollae Guksu",
    kind: "restaurant",
    area: "제주시",
    areaEn: "Jeju City",
    dishIds: ["gogi-guksu"],
    note: "TV 맛집 프로그램에 나온 뒤 유명해진 고기국수 집.",
    noteEn: "A gogi-guksu place that became famous after a TV food show.",
    source: { label: "Korea Trip Tips", url: "https://koreatriptips.com/en/dining/2681963.html" },
  },
  {
    id: "noodle-street",
    ko: "제주 국수문화거리",
    en: "Jeju Noodle Culture Street",
    kind: "street",
    area: "제주시 일도이동",
    areaEn: "Ildo 2-dong, Jeju City",
    dishIds: ["gogi-guksu", "dombe-gogi"],
    note: "고기국수 집이 모여 있는 거리. 돔베고기를 함께 파는 집도 있어요.",
    noteEn: "A street of gogi-guksu shops. Some also serve dombe-gogi.",
    source: {
      label: "Meniscus",
      url: "https://www.meniscuszine.com/articles/2019090946396/jeju-noodle-culture-street-%EA%B5%AD%EC%88%98%EA%B1%B0%EB%A6%AC-gogi-guksu-south-korea",
    },
  },
  {
    id: "black-pork-street",
    ko: "흑돼지거리",
    en: "Black Pork Street",
    kind: "street",
    area: "제주시 건입동",
    areaEn: "Geonip-dong, Jeju City",
    dishIds: ["heukdwaeji"],
    note: "흑돼지 구이집이 양쪽으로 늘어선 짧은 거리.",
    noteEn: "A short street lined with black pork BBQ restaurants.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/18b072c5-9f61-457f-9aec-98ffd429d27e" },
  },
  {
    id: "myeongjin-jeonbok",
    ko: "명진전복",
    en: "Myeongjin Jeonbok",
    kind: "restaurant",
    area: "제주시 구좌읍",
    areaEn: "Gujwa-eup, Jeju City",
    dishIds: ["jeonbok-juk"],
    note: "전복 요리 네 가지만 파는 집. 예약을 받지 않아 기다릴 수 있어요.",
    noteEn: "Serves only four abalone dishes. No reservations, so you may wait.",
    source: { label: "Korea Trip Tips", url: "https://www.ktriptips.com/eng/food/2682210" },
  },
  {
    id: "arang-joeul",
    ko: "아랑조을거리",
    en: "Arang Joeul Food Street",
    kind: "street",
    area: "서귀포시 천지동",
    areaEn: "Cheonji-dong, Seogwipo",
    dishIds: ["galchi-jorim", "obunjagi-ttukbaegi", "galchi-guk", "jari-mulhoe", "okdom-gui"],
    note: "해산물 향토 음식을 파는 식당 수십 곳이 모인 거리.",
    noteEn: "A street with dozens of restaurants serving local seafood dishes.",
    source: agodaGuide,
  },
  {
    id: "dongmun-market",
    ko: "동문재래시장",
    en: "Dongmun Traditional Market",
    kind: "market",
    area: "제주시",
    areaEn: "Jeju City",
    dishIds: ["omegi-tteok", "bingtteok", "gamgyul"],
    note: "제주에서 오래된 시장. 떡집과 먹거리 가게가 많아요.",
    noteEn: "One of Jeju's oldest markets, full of rice-cake shops and food stalls.",
    source: agodaGuide,
  },
  {
    id: "olle-market",
    ko: "서귀포매일올레시장",
    en: "Seogwipo Maeil Olle Market",
    kind: "market",
    area: "서귀포시",
    areaEn: "Seogwipo",
    dishIds: ["omegi-tteok", "bingtteok", "gamgyul"],
    note: "지붕이 덮인 시장. 제주 특산품과 길거리 음식을 맛보기 좋아요.",
    noteEn: "A covered market, great for Jeju specialties and street food.",
    source: agodaGuide,
  },
];

/** 이 음식을 먹을 수 있다고 소개된 곳 */
export function eateriesFor(dishId: string) {
  return EATERIES.filter((e) => e.dishIds.includes(dishId));
}
