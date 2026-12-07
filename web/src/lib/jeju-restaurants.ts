// 음식별로 "여행 안내 글에 소개된 곳" (학습용 샘플). 음식마다 1~4곳.
//
// 왜 순위(랭킹)가 아닌가요?
//   믿을 만한 순위는 리뷰 수·평점 같은 실시간 자료가 있어야 정할 수 있습니다. 그런 자료 없이 순위를 매기면 지어낸 것이 됩니다.
//   그래서 여기에는 출처가 있는 곳만 적고, 순위는 지도 서비스에서 직접 보도록 연결합니다.
//
// dishIds   : 출처에서 그 음식을 판다고 확인한 곳
// checkMenu : 출처에서 비슷한 메뉴(예: 보말 요리, 회)는 확인했지만 그 음식 이름은 확인하지 못한 곳 → 화면에 "메뉴 확인 필요"
// 가게는 문을 닫거나 메뉴·쉬는 날이 바뀔 수 있습니다. 가기 전에 지도에서 확인하세요.

export type EateryKind = "restaurant" | "street" | "market" | "shop" | "stall";

export const EATERY_KIND: Record<EateryKind, { ko: string; en: string }> = {
  restaurant: { ko: "식당", en: "Restaurant" },
  street: { ko: "음식 거리", en: "Food street" },
  market: { ko: "시장", en: "Market" },
  shop: { ko: "가게", en: "Shop" },
  stall: { ko: "노점", en: "Street stall" },
};

export type Eatery = {
  id: string;
  ko: string; // 네이버 지도에서 찾을 한글 이름
  en: string; // 구글 지도에서 찾을 영어 이름
  kind: EateryKind;
  area: string;
  areaEn: string;
  dishIds: string[];
  checkMenu?: string[];
  lat?: number; // 관리자가 입력한 지도 좌표(없으면 지도 좌표 표를 씁니다)
  lng?: number;
  note: string;
  noteEn: string;
  source: { label: string; url: string };
};

const agodaGuide = {
  label: "Agoda",
  url: "https://www.agoda.com/travel-guides/south-korea/jeju-island/jeju-island-food-guide-top-restaurants-markets-korean-dishes-to-try/",
};

export const EATERIES: Eatery[] = [
  // ── 제주시 ──────────────────────────────────────────
  {
    id: "sinseol-oreum",
    ko: "신설오름",
    en: "Sinseol Oreum",
    kind: "restaurant",
    area: "제주시 고마로",
    areaEn: "Goma-ro, Jeju City",
    dishIds: ["momguk"],
    note: "제주 향토 음식 몸국을 내는 집으로 소개돼요.",
    noteEn: "Introduced as a restaurant serving Jeju's local dish, momguk.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/6f4a720e-6217-4f15-88b4-f499588fd09a" },
  },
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
    id: "donsadon",
    ko: "돈사돈",
    en: "Donsadon",
    kind: "restaurant",
    area: "제주시",
    areaEn: "Jeju City",
    dishIds: ["heukdwaeji"],
    note: "2006년에 문을 연 흑돼지 구이집. 연탄불에 구워 훈연 향이 나요. 줄을 서는 일이 많아요.",
    noteEn: "Black pork BBQ since 2006, grilled over briquettes for a smoky aroma. Often a queue.",
    source: { label: "Korea Trip Tips", url: "https://www.ktriptips.com/eng/food/2682061" },
  },
  {
    id: "sukseongdo",
    ko: "숙성도",
    en: "Sukseongdo",
    kind: "restaurant",
    area: "제주시 노형동",
    areaEn: "Nohyeong-dong, Jeju City",
    dishIds: ["heukdwaeji"],
    note: "숙성한 흑돼지로 유명하고 늘 줄이 길어요. 주차 자리가 적어요.",
    noteEn: "Known for aged black pork; long queues. Limited parking.",
    source: { label: "Middle Class SG", url: "https://middleclass.sg/treats/sukseongdo-jeju-review/" },
  },
  {
    id: "sunsuhan-dumbi",
    ko: "순수한둠비",
    en: "Sunsuhan Dumbi",
    kind: "restaurant",
    area: "제주시 서문로",
    areaEn: "Seomun-ro, Jeju City",
    dishIds: ["dumbi-jjigae"],
    note: "제주 콩으로 만든 손두부 '순둠비'를 내는 두부집. 찌개보다 순두부 요리가 중심이에요.",
    noteEn: "A tofu house serving handmade soft tofu 'Sundumbi' from Jeju soybeans — mainly soft-tofu dishes.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/3bd617e7-3f6b-4a6f-b66a-95ca6ebdf732" },
  },
  {
    id: "sinjeju-sambo",
    ko: "신제주삼보식당",
    en: "Sinjeju Sambo Sikdang",
    kind: "restaurant",
    area: "제주시 연동",
    areaEn: "Yeon-dong, Jeju City",
    dishIds: ["jari-mulhoe", "okdom-gui"],
    note: "자리물회 · 옥돔구이 · 전복뚝배기 세 가지가 대표 메뉴인 집.",
    noteEn: "Its three signature dishes are jari-mulhoe, okdom-gui and abalone hot pot.",
    source: { label: "Korea Trip Tips", url: "https://ktriptips.com/eng/food/3103143" },
  },
  {
    id: "dodu-haenyeo",
    ko: "도두해녀의집",
    en: "Dodu Haenyeo-ui Jip",
    kind: "restaurant",
    area: "제주시 도두동",
    areaEn: "Dodu-dong, Jeju City",
    dishIds: ["seongge-guk"],
    note: "해녀의집. 성게미역국과 물회가 소개돼요. 공항에서 가까워요.",
    noteEn: "A haenyeo (diver) restaurant featuring sea urchin seaweed soup and mulhoe. Near the airport.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/60da4c98-3dff-4ed6-9558-794a30a5ac8f" },
  },
  {
    id: "donghae-susan",
    ko: "동해수산회센타",
    en: "Donghae Susan Hoe Center",
    kind: "restaurant",
    area: "제주시 동문시장",
    areaEn: "Dongmun Market, Jeju City",
    dishIds: [],
    checkMenu: ["hoedeopbap"],
    note: "동문시장 안의 횟집. 회 메뉴가 다양해요. 회덮밥이 있는지는 가게에 물어보세요.",
    noteEn: "A sashimi restaurant inside Dongmun Market with a wide menu. Ask whether they serve hoedeopbap.",
    source: { label: "Autoreserve", url: "https://autoreserve.com/en/restaurants/g9oN5VCmLQJquWytjoqQ" },
  },
  {
    id: "jina-tteokjip",
    ko: "진아떡집",
    en: "Jina Tteokjip",
    kind: "shop",
    area: "제주시 동문시장",
    areaEn: "Dongmun Market, Jeju City",
    dishIds: ["omegi-tteok"],
    note: "오메기떡 전문 포장 가게. (이 화면의 오메기떡 사진도 이 가게에서 산 떡이에요)",
    noteEn: "A takeaway shop specializing in omegi-tteok. (The omegi-tteok photo here was bought at this shop.)",
    source: { label: "NOL", url: "https://world.nol.com/en/pois/7bfaee75-efaf-4357-91ea-6d010833b720" },
  },
  {
    id: "halmang-bingtteok",
    ko: "할망빙떡",
    en: "Halmang Bing Dduck",
    kind: "stall",
    area: "제주시 이도1동",
    areaEn: "Ido 1-dong, Jeju City",
    dishIds: ["bingtteok"],
    note: "할머니가 하는 빙떡 노점. 현금만 받고 여는 날이 들쭉날쭉해요.",
    noteEn: "A bingtteok street stall run by a grandmother. Cash only; opening days vary.",
    source: {
      label: "Trazy",
      url: "https://www.trazy.com/spot/2215/halmang-bing-dduck-%ED%95%A0%EB%A7%9D%EB%B9%99%EB%96%A1-restaurant-cafe",
    },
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
  // ── 섬 (우도) ─────────────────────────────────────────
  {
    id: "udo-haenyeo-sikdang",
    ko: "우도해녀식당",
    en: "Udo Haenyeo Sikdang",
    kind: "restaurant",
    area: "제주시 우도면",
    areaEn: "Udo Island",
    dishIds: ["bomal-kalguksu", "seongge-guk"],
    note: "우도의 해녀 식당. 보말칼국수와 성게미역국이 소개돼요.",
    noteEn: "A haenyeo restaurant on Udo, featuring sea snail noodles and sea urchin seaweed soup.",
    source: { label: "Korea Trip Tips", url: "https://www.ktriptips.com/eng/food/2685785" },
  },
  {
    id: "mulkko-haenyeo",
    ko: "물꼬해녀의집",
    en: "Mulkko Haenyeo-ui Jip",
    kind: "restaurant",
    area: "제주시 우도면",
    areaEn: "Udo Island",
    dishIds: ["bomal-kalguksu"],
    checkMenu: ["bomal-sukhoe"],
    note: "우도의 해녀의집. 보말죽 · 보말소라칼국수 · 문어숙회가 메뉴에 있어요. 보말숙회는 그날 따라 달라요.",
    noteEn: "A haenyeo restaurant on Udo with sea snail porridge, noodles and octopus. Blanched bomal depends on the day's catch.",
    source: { label: "Polle", url: "https://polle.com/place/4KGa1n/%EB%AC%BC%EA%BC%AC%20%ED%95%B4%EB%85%80%EC%9D%98%EC%A7%91" },
  },
  // ── 동쪽 (구좌 · 성산) ───────────────────────────────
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
    id: "ojo-haenyeo",
    ko: "오조해녀의집",
    en: "Ojo Haenyeo's House",
    kind: "restaurant",
    area: "서귀포시 성산읍 오조리",
    areaEn: "Ojo-ri, Seongsan-eup, Seogwipo",
    dishIds: ["jeonbok-juk"],
    note: "전복죽으로 유명한 해녀의집. 아침 7시부터 열어요.",
    noteEn: "A haenyeo restaurant famous for abalone porridge. Opens at 7 a.m.",
    source: {
      label: "Trazy",
      url: "https://www.trazy.com/spot/1148/ojo-haenyeos-house-%EC%98%A4%EC%A1%B0-%ED%95%B4%EB%85%80%EC%9D%98-%EC%A7%91-restaurant-cafe",
    },
  },
  {
    id: "gasi-abang",
    ko: "가시아방국수",
    en: "Gasi Abang Guksu",
    kind: "restaurant",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    dishIds: ["gogi-guksu", "dombe-gogi"],
    note: "제주에서 손꼽히는 고기국수 집. 삶은 돼지고기(돔베고기) 접시도 팔아요.",
    noteEn: "One of Jeju's best-known pork noodle places. Also serves sliced boiled pork (dombe-gogi).",
    source: { label: "Middle Class SG", url: "https://middleclass.sg/treats/gasi-abang-noodles-jeju/" },
  },
  {
    id: "seongsan-bomaljuk",
    ko: "성산보말죽칼국수",
    en: "Seongsan Bomaljuk Kalguksu",
    kind: "restaurant",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    dishIds: ["bomal-kalguksu"],
    note: "성산일출봉 근처. 귤을 넣은 노란 면의 보말칼국수와 보말죽이 대표 메뉴예요.",
    noteEn: "Near Seongsan Ilchulbong. Signature sea snail noodles (yellow tangerine noodles) and porridge.",
    source: { label: "Korea Trip Tips", url: "https://ktriptips.com/eng/food/2666118" },
  },
  {
    id: "samdae-haenyeo",
    ko: "삼대해녀의집",
    en: "Samdae Haenyeo-ui Jip",
    kind: "restaurant",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    dishIds: ["bomal-kalguksu"],
    checkMenu: ["bomal-sukhoe"],
    note: "해산물 노포. 자극적이지 않은 보말칼국수가 소개돼요. 보말숙회는 가게에 물어보세요.",
    noteEn: "An old seafood restaurant known for mild sea snail noodles. Ask about blanched bomal.",
    source: { label: "식신 Siksin", url: "https://www.siksinhot.com/P/406461" },
  },
  // ── 서귀포 시내 ──────────────────────────────────────
  {
    id: "negeori-sikdang",
    ko: "네거리식당",
    en: "Negeori Sikdang",
    kind: "restaurant",
    area: "서귀포시",
    areaEn: "Seogwipo",
    dishIds: ["galchi-gui", "galchi-jorim", "seongge-guk", "okdom-gui"],
    note: "갈치구이가 대표 메뉴. 갈치조림 · 성게국 · 옥돔구이도 있어요. 연중무휴.",
    noteEn: "Signature grilled hairtail; also braised hairtail, sea urchin soup and grilled tilefish. Open all year.",
    source: { label: "Korea Trip Tips", url: "https://www.ktriptips.com/eng/food/2682245" },
  },
  {
    id: "jinju-sikdang",
    ko: "진주식당",
    en: "Jinju Sikdang",
    kind: "restaurant",
    area: "서귀포시 태평로",
    areaEn: "Taepyeong-ro, Seogwipo",
    dishIds: ["obunjagi-ttukbaegi"],
    note: "오분자기 · 전복 뚝배기로 알려진 소박한 식당.",
    noteEn: "A humble eatery known for obunjagi and abalone hot pots.",
    source: { label: "Korea Trip Tips", url: "https://www.koreatriptips.com/es/dining/2681950.html" },
  },
  {
    id: "eojinine",
    ko: "어진이네횟집",
    en: "Eojin-ine Hoetjip",
    kind: "restaurant",
    area: "서귀포시 보목동",
    areaEn: "Bomok-dong, Seogwipo",
    dishIds: ["jari-mulhoe", "hanchi-mulhoe"],
    note: "바다가 보이는 물회 집. 자리 · 한치 · 전복 물회가 있어요. 예약 · 포장은 안 돼요.",
    noteEn: "A seaside mulhoe house: jari, hanchi or abalone. No reservations or takeout.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-eojin-ine-hoetjip" },
  },
  {
    id: "arang-joeul",
    ko: "아랑조을거리",
    en: "Arang Joeul Food Street",
    kind: "street",
    area: "서귀포시 천지동",
    areaEn: "Cheonji-dong, Seogwipo",
    dishIds: ["galchi-jorim", "galchi-gui", "obunjagi-ttukbaegi", "galchi-guk", "jari-mulhoe", "okdom-gui"],
    note: "해산물 향토 음식을 파는 식당 수십 곳이 모인 거리.",
    noteEn: "A street with dozens of restaurants serving local seafood dishes.",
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
  // ── 서귀포시 서쪽 (모슬포) ───────────────────────────
  {
    id: "miyeongine",
    ko: "미영이네식당",
    en: "Miyeongine Sikdang",
    kind: "restaurant",
    area: "서귀포시 대정읍 모슬포항",
    areaEn: "Moseulpo Port, Daejeong-eup, Seogwipo",
    dishIds: ["godeungeo-hoe", "godeungeo-gui"],
    note: "모슬포 바다에서 잡은 고등어회가 대표 메뉴. 고등어구이와 맑은탕도 있어요.",
    noteEn: "Signature raw mackerel caught off Moseulpo; also grilled mackerel and clear mackerel soup.",
    source: { label: "Korea Trip Tips", url: "https://ktriptips.com/eng/food/2682168" },
  },
  {
    id: "deokseung-sikdang",
    ko: "덕승식당",
    en: "Deokseung Sikdang",
    kind: "restaurant",
    area: "서귀포시 대정읍 모슬포항",
    areaEn: "Moseulpo Port, Daejeong-eup, Seogwipo",
    dishIds: ["galchi-jorim", "godeungeo-gui"],
    note: "가게 배로 잡은 생선만 쓰는 집. 간이 세지 않은 갈치조림과 고등어구이가 있어요.",
    noteEn: "Cooks only fish from its own boat — mildly seasoned braised hairtail and grilled mackerel.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-deokseung-sikdang" },
  },
  // ── 더 다양한 식당 (겹치지 않게 나누려고 추가) ───────────
  {
    id: "ujin-haejangguk",
    ko: "우진해장국",
    en: "Ujin Haejangguk",
    kind: "restaurant",
    area: "제주시 서사로",
    areaEn: "Seosa-ro, Jeju City",
    dishIds: ["momguk"],
    note: "고사리육개장으로 유명한 해장국집. 모자반을 넣은 몸국도 있어요. 줄이 길어요.",
    noteEn: "Famous for bracken stew; also serves momguk with gulfweed. Expect a line.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-ujin-haejangguk" },
  },
  {
    id: "mulhang-sikdang",
    ko: "물항식당",
    en: "Mulhang Sikdang",
    kind: "restaurant",
    area: "제주시 임항로",
    areaEn: "Imhang-ro, Jeju City",
    dishIds: ["jari-mulhoe", "hanchi-mulhoe", "seongge-guk"],
    note: "공항에서 가까운 해산물 식당. 자리물회 · 한치물회 · 성게국이 메뉴에 있어요.",
    noteEn: "A seafood restaurant near the airport with jari and squid mulhoe and sea urchin soup.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-mulhang-sikdang" },
  },
  {
    id: "budu-sikdang",
    ko: "부두식당",
    en: "Budu Sikdang",
    kind: "restaurant",
    area: "서귀포시 대정읍 하모항",
    areaEn: "Hamo Port, Daejeong-eup, Seogwipo",
    dishIds: ["hoedeopbap", "jari-mulhoe", "hanchi-mulhoe"],
    note: "44년 된 항구 식당. 회덮밥에 미니 물회를 곁들인 메뉴가 있고, 봄~초여름엔 자리물회가 인기예요.",
    noteEn: "A 44-year-old harbor restaurant with a sashimi rice bowl plus mini mulhoe; jari mulhoe in spring–early summer.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-budu-sikdang" },
  },
  {
    id: "pyoseon-eochon",
    ko: "어촌식당 표선",
    en: "Pyoseon Eochon Sikdang",
    kind: "restaurant",
    area: "서귀포시 표선면",
    areaEn: "Pyoseon-myeon, Seogwipo",
    dishIds: ["okdom-gui", "hanchi-mulhoe"],
    note: "표선해수욕장 근처 오래된 해산물집. 옥돔 요리와 한치물회를 동네 사람들이 즐겨 찾아요.",
    noteEn: "A longtime seafood spot near Pyoseon Beach, loved by locals for tilefish dishes and squid mulhoe.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-pyoseon-eochon-sikdang" },
  },
  {
    id: "manseon-sikdang",
    ko: "만선식당",
    en: "Manseon Sikdang",
    kind: "restaurant",
    area: "서귀포시 대정읍 하모항",
    areaEn: "Hamo Port, Daejeong-eup, Seogwipo",
    dishIds: ["godeungeo-hoe", "godeungeo-gui", "galchi-jorim"],
    note: "고등어를 회 · 구이 · 조림으로 내는 항구 식당. 쉬는 날이 들쭉날쭉해 전화하고 가세요.",
    noteEn: "A port restaurant serving mackerel raw, grilled or braised. Irregular days off — call ahead.",
    source: { label: "Korea Now", url: "https://korea-now.pages.dev/restaurants/jeju-manseon-sikdang" },
  },
  {
    id: "wondam",
    ko: "원담",
    en: "Wondam",
    kind: "restaurant",
    area: "제주시 동광로",
    areaEn: "Donggwang-ro, Jeju City",
    dishIds: ["godeungeo-hoe"],
    note: "특제 소스를 곁들인 고등어회 전문. 동문시장에서 차로 5분쯤.",
    noteEn: "Specializes in raw mackerel with a special sauce, about 5 minutes by car from Dongmun Market.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/1e985544-756f-47de-8078-e617e18a49e9" },
  },
  {
    id: "obok-tteokjip",
    ko: "오복떡집",
    en: "Obok Tteokjip",
    kind: "shop",
    area: "제주시 동문시장",
    areaEn: "Dongmun Market, Jeju City",
    dishIds: ["omegi-tteok"],
    note: "30년 된 오메기떡 가게.",
    noteEn: "A 30-year-old omegi-tteok shop.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/fc20d545-be25-4aae-95f6-31926557ef63" },
  },
  {
    id: "memilae",
    ko: "메밀애",
    en: "Memilae",
    kind: "restaurant",
    area: "제주시 한림읍",
    areaEn: "Hallim-eup, Jeju City",
    dishIds: ["bingtteok"],
    note: "메밀 요리 전문점. 무채를 넣은 메밀 빙떡과 메밀 칼국수가 있어요. 일요일 휴무.",
    noteEn: "A buckwheat restaurant with radish-filled bingtteok and buckwheat noodles. Closed Sundays.",
    source: { label: "HappyCow", url: "https://www.happycow.net/reviews/memilae-jeju-447843" },
  },
  {
    id: "bangju-halmeoni",
    ko: "방주할머니식당",
    en: "Bangju Halmeoni Sikdang",
    kind: "restaurant",
    area: "제주시 조천읍 선흘리",
    areaEn: "Seonheul-ri, Jocheon-eup, Jeju City",
    dishIds: [],
    checkMenu: ["dumbi-jjigae"],
    note: "바닷물 간수로 만든 손두부로 유명해요. 두부 찌개가 있는지는 가게에 물어보세요.",
    noteEn: "Known for handmade tofu set with seawater brine. Ask whether a tofu stew is on the menu.",
    source: {
      label: "Trazy",
      url: "https://www.trazy.com/spot/1147/bangju-halmeoni-sikdang-%EB%B0%A9%EC%A3%BC%ED%95%A0%EB%A8%B8%EB%8B%88-%EC%8B%9D%EB%8B%B9-restaurant-cafe",
    },
  },
  {
    id: "jeju-madang",
    ko: "제주마당",
    en: "Jeju Madang",
    kind: "restaurant",
    area: "제주시 이호일동",
    areaEn: "Iho 1-dong, Jeju City",
    dishIds: ["galchi-jorim"],
    note: "제주에서 처음으로 갈치조림을 전문으로 한 집으로 소개돼요. 2~3인 세트가 있어요.",
    noteEn: "Introduced as Jeju's first galchi-jorim specialist. Set menus for 2–3 people.",
    source: { label: "Wanderlog", url: "https://wanderlog.com/place/details/4141292/jeju-madang" },
  },
  {
    id: "jeju-ttukbaegi",
    ko: "제주뚝배기",
    en: "Jeju Ttukbaegi",
    kind: "restaurant",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    dishIds: ["jeonbok-juk", "godeungeo-gui", "galchi-jorim"],
    checkMenu: ["obunjagi-ttukbaegi"],
    note: "성산일출봉 근처. 전복해물뚝배기가 대표 메뉴이고 고등어구이 · 갈치조림 · 전복죽도 있어요. 아침 일찍 열어요.",
    noteEn: "Near Seongsan Ilchulbong. Signature abalone seafood hot pot; also grilled mackerel, braised hairtail, abalone porridge. Opens early.",
    source: { label: "Korea Trip Tips", url: "https://ktriptips.com/eng/food/2672034" },
  },
  {
    id: "hwamokwon",
    ko: "화목원",
    en: "Hwamokwon",
    kind: "restaurant",
    area: "제주시",
    areaEn: "Jeju City",
    dishIds: ["okdom-gui"],
    note: "반찬이 가득한 한상 차림에 옥돔구이가 나와요. 예약이 어려운 인기 식당.",
    noteEn: "A full-table set meal with grilled tilefish and many side dishes. Popular and hard to book.",
    source: { label: "Kimchimari", url: "https://kimchimari.com/jeju-island-visit-2023-restaurants-and-places/" },
  },
  {
    id: "dombedon",
    ko: "돔베돈",
    en: "Dombedon",
    kind: "restaurant",
    area: "제주시 흑돼지거리",
    areaEn: "Black Pork Street, Jeju City",
    dishIds: ["heukdwaeji"],
    note: "흑돼지거리 입구의 인기 흑돼지 구이집.",
    noteEn: "A popular black pork BBQ restaurant at the entrance of Black Pork Street.",
    source: { label: "Trip.com", url: "https://uk.trip.com/restaurant/south%20korea/jeju/detail/Dombedon-487925" },
  },
];

/** 이 음식을 먹을 수 있다고 소개된 곳 (확인된 곳 먼저, 메뉴 확인이 필요한 곳은 뒤에) */
export function eateriesFor(dishId: string) {
  const sure = EATERIES.filter((e) => e.dishIds.includes(dishId));
  const maybe = EATERIES.filter((e) => e.checkMenu?.includes(dishId) && !e.dishIds.includes(dishId));
  return [...sure, ...maybe];
}

/** 메뉴를 가게에 확인해야 하는 곳인지 */
export function needsMenuCheck(eatery: Eatery, dishId: string) {
  return !eatery.dishIds.includes(dishId) && (eatery.checkMenu?.includes(dishId) ?? false);
}

// 음식 거리 · 시장보다 한 곳을 콕 집은 식당 · 가게를 먼저 보여 줍니다.
const KIND_ORDER: Record<EateryKind, number> = { restaurant: 0, shop: 1, stall: 2, street: 3, market: 4 };

/**
 * 음식마다 보여 줄 곳을 나눕니다. 같은 식당이 여러 음식에 겹쳐 나오지 않게 하려는 것입니다.
 *
 * 1. 후보가 적은 음식부터 고릅니다(고를 곳이 적은 음식이 먼저 차지하게).
 * 2. 아직 다른 음식에 쓰이지 않은 곳을 최대 max 곳까지 고릅니다.
 * 3. 그래도 min 곳이 안 되면, 이미 쓰인 곳 중 덜 쓰인 곳을 빌려 옵니다.
 * 확인된 곳(dishIds)이 메뉴 확인이 필요한 곳(checkMenu)보다 먼저, 식당이 거리 · 시장보다 먼저입니다.
 */
export function assignEateries(dishIds: string[], eateries: Eatery[] = EATERIES, max = 4, min = 2) {
  const used = new Map<string, number>();
  const candidates = (dishId: string) => {
    const rank = (e: Eatery) => (e.dishIds.includes(dishId) ? 0 : 10) + KIND_ORDER[e.kind];
    return eateries
      .filter((e) => e.dishIds.includes(dishId) || e.checkMenu?.includes(dishId))
      .map((e, i) => ({ e, i }))
      .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
      .map(({ e }) => e);
  };

  const order = [...dishIds].sort((a, b) => candidates(a).length - candidates(b).length);
  const plan = new Map<string, Eatery[]>();
  for (const dishId of order) {
    const list = candidates(dishId);
    const picked = list.filter((e) => !used.get(e.id)).slice(0, max);
    if (picked.length < min) {
      const reuse = list
        .filter((e) => !picked.includes(e))
        .sort((a, b) => (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0));
      picked.push(...reuse.slice(0, min - picked.length));
    }
    for (const e of picked) used.set(e.id, (used.get(e.id) ?? 0) + 1);
    plan.set(dishId, picked);
  }
  return plan;
}
