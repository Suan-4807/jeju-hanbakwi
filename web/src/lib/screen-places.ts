// 드라마·영화 속 제주 장소 (학습용 샘플).
//
// 왜 장면 캡처·영상이 아니라 "장소 사진"인가요?
//   드라마·영화 장면은 제작사에 저작권이 있어 허락 없이 화면에 올릴 수 없습니다.
//   대신 그 장소를 찍은 자유 이용 사진(위키미디어 공용, CC0·CC BY·CC BY-SA)을 저작자와 함께 보여 줍니다.
//   영상은 권리자가 공식 유튜브 채널에 올린 것만 유튜브 플레이어로 넣습니다(lib/youtube.ts 참고).
//
// 장소·장면 설명은 여행 안내 글·기사(source)에 나온 내용이고, 안내 글끼리 다른 곳도 있습니다.
// 좌표는 어림값입니다. 발표 전에 출처를 열어 확인하세요.

import type { Video } from "./youtube";

export type ShowKind = "netflix" | "disney" | "drama" | "film";

export type Show = {
  id: string;
  ko: string;
  en: string;
  year?: number; // 아래 셋은 웹 샘플에만 있고 서버(DB)에는 없습니다
  kind: ShowKind;
  channel?: string;
  channelEn?: string;
  netflixUrl?: string; // 넷플릭스에 있는 것을 확인한 작품만
  note?: string;
  noteEn?: string;
  /** 권리자(넷플릭스·방송사·배급사)의 공식 유튜브 채널 영상. 채널 이름은 oEmbed 로 확인했습니다. */
  video?: Video;
};

export type Photo = { src: string; author: string; license: string; page: string; caption?: string };

export type ScenePlace = {
  id: string;
  showId: string;
  ko: string; // 네이버 지도에서 찾을 한글 이름
  en: string;
  zh?: string;
  area: string;
  areaEn: string;
  lat: number;
  lng: number;
  scene: string;
  sceneEn: string;
  source: { label: string; url: string };
  photo?: Photo;
  /** 섬처럼 차로 바로 못 가는 곳: 먼저 가야 하는 배 타는 곳 */
  ferry?: { ko: string; en: string; lat: number; lng: number };
  /** 서버에서 받은 작품 정보(화면은 이것을 먼저 씀). 웹 샘플 데이터에는 없음 */
  show?: Show;
};

export const SHOW_ROWS: { kind: ShowKind; title: string; titleEn: string }[] = [
  { kind: "netflix", title: "넷플릭스 시리즈 속 제주", titleEn: "Jeju in Netflix Series" },
  { kind: "disney", title: "디즈니+ 속 제주", titleEn: "Jeju in Disney+" },
  { kind: "drama", title: "K-드라마 속 제주", titleEn: "Jeju in K-Dramas" },
  { kind: "film", title: "한국 영화 속 제주", titleEn: "Jeju in Korean Films" },
];

// 위키미디어 공용 썸네일 주소 (960px). path 는 "1/12/파일이름" 처럼 공용 저장소 경로입니다.
const thumb = (path: string) => {
  const file = path.split("/")[2];
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/960px-${file}`;
};
const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const SHOWS: Show[] = [
  {
    id: "tangerines",
    ko: "폭싹 속았수다",
    en: "When Life Gives You Tangerines",
    year: 2025,
    kind: "netflix",
    channel: "넷플릭스 오리지널",
    channelEn: "Netflix Original",
    netflixUrl: "https://www.netflix.com/title/81681535",
    video: { youtubeId: "hYqE_mlPeHc", title: "폭싹 속았수다 | 공식 예고편", channel: "Netflix Korea 넷플릭스 코리아" },
    note: "제목은 제주어로 '정말 수고 많으셨어요'. 마을 세트는 다른 지역에 지었고, 제주에서는 일부 바깥 장면을 찍었어요.",
    noteEn: "The title means 'You've worked so hard' in Jeju dialect. The village set was built elsewhere; some outdoor scenes were shot in Jeju.",
  },
  {
    id: "remarried-empress",
    ko: "재혼 황후",
    en: "The Remarried Empress",
    year: 2026,
    kind: "disney",
    channel: "디즈니+ 오리지널",
    channelEn: "Disney+ Original",
    video: { youtubeId: "ePBZ8oF-0WI", title: "재혼 황후 | 메인 예고편 | 디즈니+", channel: "Disney Plus Korea 디즈니 플러스 코리아" },
    note: "판타지 드라마라 대부분 해외 촬영지와 CG 장면이고, 제주에서는 계곡 · 동굴 · 숲 · 목장 장면을 찍었어요.",
    noteEn: "A fantasy drama mostly shot abroad with CG, but its valley, cave, forest and pasture scenes were filmed in Jeju.",
  },
  {
    id: "our-blues",
    ko: "우리들의 블루스",
    en: "Our Blues",
    year: 2022,
    kind: "drama",
    channel: "tvN",
    channelEn: "tvN",
    netflixUrl: "https://www.netflix.com/title/81568842",
    video: { youtubeId: "u5ozbvjP5WM", title: "[티저] 따뜻한 제주에서 펼쳐질 각양각색 인생 이야기", channel: "tvN DRAMA" },
  },
  {
    id: "samdal-ri",
    ko: "웰컴투 삼달리",
    en: "Welcome to Samdal-ri",
    year: 2023,
    kind: "drama",
    channel: "JTBC",
    channelEn: "JTBC",
    netflixUrl: "https://www.netflix.com/title/81697983",
    video: { youtubeId: "NTCbkrhpnlI", title: "[1차 티저] 웰컴투 삼달리", channel: "JTBC Drama" },
  },
  {
    id: "all-in",
    ko: "올인",
    en: "All In",
    year: 2003,
    kind: "drama",
    channel: "SBS",
    channelEn: "SBS",
    video: { youtubeId: "iXzqr9nU8CU", title: "올인 21회 장면", channel: "SBS 스브스 Drama" },
  },
  {
    id: "dae-jang-geum",
    ko: "대장금",
    en: "Dae Jang Geum",
    year: 2003,
    kind: "drama",
    channel: "MBC",
    channelEn: "MBC",
    video: { youtubeId: "4FygjcWwFks", title: "명품사극 대장금 장면", channel: "옛드 (MBC 옛날 드라마)" },
  },
  {
    id: "secret-garden",
    ko: "시크릿 가든",
    en: "Secret Garden",
    year: 2010,
    kind: "drama",
    channel: "SBS",
    channelEn: "SBS",
    video: { youtubeId: "XpL0vMv32-w", title: "현빈, 하지원 주연 '시크릿가든' 다시보기", channel: "SBS Catch" },
  },
  {
    id: "architecture-101",
    ko: "건축학개론",
    en: "Architecture 101",
    year: 2012,
    kind: "film",
    channel: "영화",
    channelEn: "Film",
    video: { youtubeId: "D1D9YCP6ucY", title: "Architecture 101 | Official Main Trailer", channel: "Lotte Entertainment (International)" },
  },
  {
    id: "werewolf-boy",
    ko: "늑대소년",
    en: "A Werewolf Boy",
    year: 2012,
    kind: "film",
    channel: "영화",
    channelEn: "Film",
    video: { youtubeId: "66S2bjlapjM", title: "늑대소년 메인 예고편", channel: "CJ ENM Movie" },
  },
];

const telltrip = { label: "Telltrip", url: "https://www.telltrip.com/domestic-travel/jeju-drama-filming-location/" };

// 재혼 황후: 장면별 영상은 디즈니+ 코리아 공식 채널에 없어서, 같은 공식 채널의 서로 다른 영상(예고편 · 하이라이트)을 장소마다 하나씩 붙였습니다.
// 장면 설명은 방문제주(제주관광공사) 안내 글에 나온 내용입니다. 좌표는 어림값입니다.
const visitjejuEmpress = {
  label: "Visit Jeju (제주관광공사)",
  url: "https://www.visitjeju.net/kr/themtour/view?contentsid=CNTS_300000000015343&menuId=DOM_000002000000000221",
};
function empressShow(youtubeId: string, title: string): Show {
  const base = SHOWS.find((s) => s.id === "remarried-empress")!;
  return { ...base, video: { youtubeId, title, channel: "Disney Plus Korea 디즈니 플러스 코리아" } };
}

export const SCENE_PLACES: ScenePlace[] = [
  {
    id: "gimnyeong-beach",
    showId: "tangerines",
    ko: "김녕해수욕장",
    en: "Gimnyeong Beach",
    zh: "金寧海水浴場",
    area: "제주시 구좌읍",
    areaEn: "Gujwa-eup, Jeju City",
    lat: 33.5574,
    lng: 126.7595,
    scene: "어린 애순이 해녀인 엄마가 물에서 나오기를 기다리던 바닷가로 소개돼요.",
    sceneEn: "Introduced as the beach where young Ae-sun waits for her haenyeo (diver) mother to come out of the sea.",
    source: {
      label: "Klook",
      url: "https://www.klook.com/en-MY/blog/when-life-gives-you-tangerines-kdrama-filming-locations",
    },
    photo: {
      src: thumb("5/5e/Jejuolle_Route_20.jpg"),
      author: "Jeju Olle Foundation",
      license: "CC BY-SA 4.0",
      page: commonsPage("Jejuolle_Route_20.jpg"),
      caption: "김녕 바닷가를 지나는 올레 20코스 · Olle Trail 20 along Gimnyeong coast",
    },
  },
  {
    id: "seongsan",
    showId: "tangerines",
    ko: "성산일출봉",
    en: "Seongsan Ilchulbong",
    zh: "城山日出峰",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    lat: 33.4581,
    lng: 126.9425,
    scene: "바다에서 솟은 분화구 봉우리. 작품 촬영지 여행 코스에 꼭 들어가는 곳이에요.",
    sceneEn: "A crater peak rising from the sea — a must on every filming-location tour of the show.",
    source: telltrip,
    photo: {
      src: thumb("6/61/Seongsan_Ilchulbong_from_the_air.jpg"),
      author: "Korea.net / 해외문화홍보원",
      license: "CC BY-SA 2.0",
      page: commonsPage("Seongsan_Ilchulbong_from_the_air.jpg"),
    },
  },
  {
    id: "mokgwana",
    showId: "tangerines",
    ko: "제주목관아",
    en: "Jeju Mokgwana",
    zh: "濟州牧官衙",
    area: "제주시 원도심",
    areaEn: "Old downtown, Jeju City",
    lat: 33.5134,
    lng: 126.5221,
    scene: "조선 시대 제주의 관청 터. 작품 촬영지로 소개돼 방문객이 늘었다고 해요.",
    sceneEn: "Site of Jeju's Joseon-era government office. Visitors grew after it was introduced as a filming location.",
    source: {
      label: "Korea JoongAng Daily",
      url: "https://www.koreajoongangdaily.com/lifestyle/visit-jeju-heritage-year-2025-kicks-off/10713406",
    },
    photo: {
      src: thumb("a/a8/Jeju-mok_Government_Office_02.jpg"),
      author: "Grapesurgeon",
      license: "CC BY-SA 4.0",
      page: commonsPage("Jeju-mok_Government_Office_02.jpg"),
    },
  },
  {
    id: "gapado",
    showId: "our-blues",
    ko: "가파도",
    en: "Gapado Island",
    zh: "加波島",
    area: "서귀포시 대정읍 (배로 들어가는 섬)",
    areaEn: "Daejeong-eup, Seogwipo (island, by ferry)",
    lat: 33.17,
    lng: 126.272,
    scene: "작품의 대표 촬영지로 꼽히는 납작한 섬. 봄 청보리밭으로 유명해요.",
    sceneEn: "A flat island known as a key filming location of the show. Famous for green barley fields in spring.",
    source: { label: "Gogo Hanguk", url: "https://gogohanguk.com/en/blog/k-dramas-in-jeju-island/" },
    photo: {
      src: thumb("6/61/Barley_field_at_Gapa_Island.jpg"),
      author: "Jjw",
      license: "CC BY-SA 4.0",
      page: commonsPage("Barley_field_at_Gapa_Island.jpg"),
      caption: "가파도 보리밭 · Barley field on Gapado",
    },
    ferry: { ko: "운진항", en: "Unjin Port (ferry to Gapado)", lat: 33.2148, lng: 126.2507 },
  },
  {
    id: "woljeongri",
    showId: "our-blues",
    ko: "월정리해수욕장",
    en: "Woljeongri Beach",
    zh: "月汀里海水浴場",
    area: "제주시 구좌읍",
    areaEn: "Gujwa-eup, Jeju City",
    lat: 33.5563,
    lng: 126.7958,
    scene: "에메랄드빛 바다와 카페 거리. 이 작품과 '폭싹 속았수다' 촬영지 여행에 함께 소개돼요.",
    sceneEn: "Emerald sea and a café street, featured on tours for this show and 'When Life Gives You Tangerines'.",
    source: {
      label: "Pelago",
      url: "https://www.pelago.com/en/activity/p6gf33hxj-special-discount-popular-k-drama-filming-locations-9-hours-tour-in-jeju-island-korea-jeju/",
    },
    photo: {
      src: thumb("d/d1/Jeju_woljeongri_beach_1.jpg"),
      author: "Sgroey",
      license: "CC BY-SA 4.0",
      page: commonsPage("Jeju_woljeongri_beach_1.jpg"),
    },
  },
  {
    id: "hamdeok",
    showId: "samdal-ri",
    ko: "함덕해수욕장",
    en: "Hamdeok Beach",
    zh: "咸德海水浴場",
    area: "제주시 조천읍",
    areaEn: "Jocheon-eup, Jeju City",
    lat: 33.5433,
    lng: 126.6697,
    scene: "하얀 모래와 얕은 바다. 작품 촬영지 투어에 들어가는 해변이에요.",
    sceneEn: "White sand and shallow water — a beach on the show's filming-location tours.",
    source: { label: "KKday", url: "https://www.kkday.com/en/product/164626" },
    photo: {
      src: thumb("0/0e/Hamdeok_Beach.jpg"),
      author: "Hong Da Hyeon",
      license: "CC0",
      page: commonsPage("Hamdeok_Beach.jpg"),
    },
  },
  {
    id: "secret-forest",
    showId: "samdal-ri",
    ko: "비밀의숲",
    en: "Secret Forest (Jeju)",
    area: "제주시 구좌읍 송당리",
    areaEn: "Songdang-ri, Gujwa-eup, Jeju City",
    lat: 33.4365,
    lng: 126.794,
    scene: "곧게 뻗은 삼나무 숲길이 작품 장면에 나온 뒤 많이 알려졌어요.",
    sceneEn: "A straight cedar forest path that became famous after appearing in the show.",
    source: { label: "JoongAng Ilbo (Daum)", url: "https://v.daum.net/v/20240126132800965" },
    photo: {
      src: thumb("a/aa/%EC%A0%9C%EC%A3%BC_%EB%B9%84%EC%9E%90%EB%A6%BC_Jeju_Bijarim-cropped.jpg"),
      author: "TKostolany",
      license: "CC BY-SA 4.0",
      page: commonsPage("제주_비자림_Jeju_Bijarim-cropped.jpg"),
      caption: "같은 구좌읍의 비자림 숲 (비밀의숲 사진 아님) · Bijarim forest nearby in Gujwa (not the Secret Forest)",
    },
  },
  {
    id: "seopjikoji",
    showId: "all-in",
    ko: "섭지코지",
    en: "Seopjikoji",
    zh: "涉地可支",
    area: "서귀포시 성산읍",
    areaEn: "Seongsan-eup, Seogwipo",
    lat: 33.4241,
    lng: 126.9306,
    scene: "바다로 튀어나온 언덕과 등대. 드라마 '올인' 촬영 뒤 유명해졌고, 근처에 촬영용으로 지은 '올인하우스'가 있어요.",
    sceneEn: "A hill and lighthouse jutting into the sea. Famous since 'All In'; the 'All In House' built for filming is nearby.",
    source: { label: "Korea Trip Tips", url: "https://www.ktriptips.com/kor/tourspot/127813" },
    photo: {
      src: thumb("4/4b/Seopjikoji-ro%2C_Seongsan-eup%2C_Seogwipo-si%2C_Jeju-do%2C_South_Korea_-_panoramio_-_song_songroov.jpg"),
      author: "song songroov",
      license: "CC BY 3.0",
      page: commonsPage("Seopjikoji-ro,_Seongsan-eup,_Seogwipo-si,_Jeju-do,_South_Korea_-_panoramio_-_song_songroov.jpg"),
      caption: "섭지코지로 가는 길에서 본 바다 · Sea view on the way to Seopjikoji",
    },
  },
  {
    id: "folk-village",
    showId: "dae-jang-geum",
    ko: "제주민속촌",
    en: "Jeju Folk Village",
    zh: "濟州民俗村",
    area: "서귀포시 표선면",
    areaEn: "Pyoseon-myeon, Seogwipo",
    lat: 33.3222,
    lng: 126.8425,
    scene: "초가집과 돌담이 남은 옛 마을. 드라마 '대장금' 촬영지로 알려져 있어요.",
    sceneEn: "An old village of thatched houses and stone walls, known as a filming location of 'Dae Jang Geum'.",
    source: { label: "Hotels.com", url: "https://th.hotels.com/go/south-korea/kr-famous-movie-locations-on-jeju-island" },
    photo: {
      src: thumb("9/98/Korea-Jeju-Folk_village-02.jpg"),
      author: "karendotcom127",
      license: "CC BY 2.0",
      page: commonsPage("Korea-Jeju-Folk_village-02.jpg"),
      caption: "제주민속촌에서 미역을 말리는 모습 · Seaweed drying at Jeju Folk Village",
    },
  },
  {
    id: "haenyeo-museum",
    showId: "tangerines",
    ko: "해녀박물관",
    en: "Haenyeo Museum",
    zh: "海女博物館",
    area: "제주시 구좌읍 하도리",
    areaEn: "Hado-ri, Gujwa-eup, Jeju City",
    lat: 33.5236,
    lng: 126.8616,
    scene: "제주 해녀의 삶과 물질 도구를 보여 주는 박물관. 작품 촬영지로 소개돼요.",
    sceneEn: "A museum on the lives and tools of Jeju's women divers, introduced as a filming location of the show.",
    source: {
      label: "Klook",
      url: "https://www.klook.com/en-MY/blog/when-life-gives-you-tangerines-kdrama-filming-locations",
    },
    photo: {
      src: thumb("f/f2/Haenyeo_Museum.jpg"),
      author: "Vanbasten 23",
      license: "CC BY-SA 3.0",
      page: commonsPage("Haenyeo_Museum.jpg"),
    },
  },
  {
    id: "stone-park",
    showId: "tangerines",
    ko: "제주돌문화공원",
    en: "Jeju Stone Park",
    zh: "濟州石文化公園",
    area: "제주시 조천읍",
    areaEn: "Jocheon-eup, Jeju City",
    lat: 33.4466,
    lng: 126.6605,
    scene: "초가집이 남은 공원 안 전통 마을에서 촬영했다고 소개돼요.",
    sceneEn: "Introduced as filmed in the park's traditional village of thatched-roof houses.",
    source: {
      label: "Manila Bulletin",
      url: "https://mb.com.ph/2025/4/14/jeju-s-when-life-gives-you-tangerines-filming-sites-and-cherry-blossom-attract-tourists",
    },
    photo: {
      src: thumb("c/c2/Jeju_Stone_Park_02.jpg"),
      author: "Bernard Gagnon",
      license: "CC0",
      page: commonsPage("Jeju_Stone_Park_02.jpg"),
    },
  },
  {
    id: "dodubong",
    showId: "samdal-ri",
    ko: "도두봉",
    en: "Dodubong Peak",
    zh: "道頭峰",
    area: "제주시 도두동 (공항 옆)",
    areaEn: "Dodu-dong, Jeju City (next to the airport)",
    lat: 33.5068,
    lng: 126.4666,
    scene: "1회에서 삼달이가 제주를 떠나겠다고 다짐한 오름. 공항 바로 옆이라 걸어서 20분이면 꼭대기예요.",
    sceneEn: "The volcanic cone where Sam-dal vows to leave Jeju in episode 1. Right next to the airport; about 20 minutes to the top.",
    source: { label: "Asia News Network (Korea Herald)", url: "https://asianews.network/explore-jeju-island-as-shown-in-rom-com-series-welcome-to-samdal-ri/" },
    photo: {
      src: thumb("3/3b/Dodubong_01.jpg"),
      author: "Grapesurgeon",
      license: "CC BY-SA 4.0",
      page: commonsPage("Dodubong_01.jpg"),
    },
  },
  {
    id: "sinchang-windmill",
    showId: "samdal-ri",
    ko: "신창풍차해안도로",
    en: "Sinchang Windmill Coastal Road",
    zh: "新昌風車海岸道路",
    area: "제주시 한경면 신창리",
    areaEn: "Sinchang-ri, Hangyeong-myeon, Jeju City",
    lat: 33.3456,
    lng: 126.1745,
    scene: "사진작가 삼달이 사진을 찍던 해안 도로. 흰 풍차가 바다를 따라 줄지어 서 있어요.",
    sceneEn: "The coastal road where photographer Sam-dal takes pictures, lined with white wind turbines.",
    source: { label: "Asia News Network (Korea Herald)", url: "https://asianews.network/explore-jeju-island-as-shown-in-rom-com-series-welcome-to-samdal-ri/" },
    photo: {
      src: thumb("1/10/Sinchang_Windmill_Coastal_Road_02.jpg"),
      author: "Grapesurgeon",
      license: "CC BY-SA 4.0",
      page: commonsPage("Sinchang_Windmill_Coastal_Road_02.jpg"),
    },
  },
  {
    id: "seaes-bench",
    showId: "secret-garden",
    ko: "더시에스호텔",
    en: "The Seaes Hotel & Resort (Secret Garden bench)",
    area: "서귀포시 중문관광단지",
    areaEn: "Jungmun Tourist Complex, Seogwipo",
    lat: 33.2429,
    lng: 126.4204,
    scene: "주원과 라임이 처음 입을 맞춘 '키스 벤치'가 호텔 잔디밭에 그대로 있어요.",
    sceneEn: "The 'kissing bench' where Joo-won and Ra-im first kissed still stands on the hotel lawn.",
    source: { label: "NOL", url: "https://world.nol.com/en/content/pois/7915b533-4d5c-47a8-a7d4-cfd478528f82" },
    photo: {
      src: thumb("8/88/Jungmun_Saekdal_Beach%2C_South_Korea.jpg"),
      author: "Giuseppe Milo",
      license: "CC BY 2.0",
      page: commonsPage("Jungmun_Saekdal_Beach,_South_Korea.jpg"),
      caption: "근처 중문 색달해변 (호텔 사진 아님) · Jungmun Saekdal Beach nearby (not the hotel)",
    },
  },
  {
    id: "songaksan",
    showId: "dae-jang-geum",
    ko: "송악산",
    en: "Songaksan Mountain",
    zh: "松岳山",
    area: "서귀포시 대정읍",
    areaEn: "Daejeong-eup, Seogwipo",
    lat: 33.2003,
    lng: 126.289,
    scene: "마지막 회에서 장금이 임신부와 아기를 구하는 장면을 찍은 곳으로 소개돼요.",
    sceneEn: "Introduced as where the final scene was shot — Jang-geum saving a pregnant woman and her baby.",
    source: {
      label: "Pelago",
      url: "https://www.pelago.com/en/activity/pqrms95zv-jeju-island-sightseeing-tour-visit-to-the-filming-locations-of-three-major-dramas-dae-jang-geum-iris-and-all-in-mt-songak-seopjikoji-jeju-folk-village-japanese-guide-hotel-pick-up-and-drop-off-in-jeju-city-and-lunch-included-jeju",
    },
    photo: {
      src: thumb("f/fe/Songaksan.jpg"),
      author: "Lcarrion88",
      license: "CC BY-SA 4.0",
      page: commonsPage("Songaksan.jpg"),
    },
  },
  {
    id: "seoyeon-house",
    showId: "architecture-101",
    ko: "카페 서연의집",
    en: "Cafe Seoyeon's House",
    area: "서귀포시 남원읍 위미리",
    areaEn: "Wimi-ri, Namwon-eup, Seogwipo",
    lat: 33.2716,
    lng: 126.6652,
    scene: "영화에서 서연의 집으로 지은 세트를 촬영 뒤 카페로 바꿨어요. 올레 5코스 가까이에 있어요.",
    sceneEn: "The set built as Seo-yeon's house was turned into a café after filming. Near Olle Trail 5.",
    source: { label: "Trvlogue", url: "https://www.trvlogue.com/en/jeju-seoyeons-house-cafe" },
    photo: {
      src: thumb("a/a9/%EC%82%B0163_Wimi-ri%2C_Namwon-eup%2C_Seogwipo%2C_Jeju-do%2C_South_Korea_-_panoramio.jpg"),
      author: "Maksim Safiullin",
      license: "CC BY 3.0",
      page: commonsPage("산163_Wimi-ri,_Namwon-eup,_Seogwipo,_Jeju-do,_South_Korea_-_panoramio.jpg"),
      caption: "위미리 바닷가 풍경 (카페 사진 아님) · Wimi-ri coast (not the cafe)",
    },
  },
  {
    id: "muryeongari",
    showId: "werewolf-boy",
    ko: "물영아리오름",
    en: "Muryeongari Oreum",
    area: "서귀포시 남원읍",
    areaEn: "Namwon-eup, Seogwipo",
    lat: 33.3712,
    lng: 126.6935,
    scene: "꼭대기에 습지가 있는 오름. 영화 '늑대소년' 촬영지로 소개돼요.",
    sceneEn: "A volcanic cone with a wetland on top, introduced as a filming location of 'A Werewolf Boy'.",
    source: {
      label: "Pelago",
      url: "https://www.pelago.com/en/activity/p6gf33hxj-special-discount-popular-k-drama-filming-locations-9-hours-tour-in-jeju-island-korea-jeju/",
    },
    photo: {
      src: thumb("6/67/%EB%AC%BC%EC%98%81%EC%95%84%EB%A6%AC%EC%98%A4%EB%A6%84_%EC%8A%B5%EC%A7%80.jpg"),
      author: "GROOT in jeju",
      license: "CC BY-SA 4.0",
      page: commonsPage("물영아리오름_습지.jpg"),
      caption: "물영아리오름 습지 · Wetland on Muryeongari Oreum",
    },
  },
  {
    id: "ssangyong-cave",
    showId: "remarried-empress",
    show: empressShow("ePBZ8oF-0WI", "재혼 황후 | 메인 예고편 | 디즈니+"),
    ko: "쌍용동굴",
    en: "Ssangyong Cave",
    zh: "雙龍洞窟",
    area: "제주시 한림읍 (한림공원 안)",
    areaEn: "Hallim-eup, Jeju City (inside Hallim Park)",
    lat: 33.3921,
    lng: 126.2391,
    scene: "감옥에 갇혔던 하인리와 나비에가 서왕국으로 탈출하는 비밀통로 장면에 나와요.",
    sceneEn: "The secret passage where the imprisoned Heinrey and Navier escape toward the Western Kingdom.",
    source: visitjejuEmpress,
    photo: {
      src: thumb("d/d7/Hallim_Park_12.jpg"),
      author: "Grapesurgeon",
      license: "CC BY-SA 4.0",
      page: commonsPage("Hallim_Park_12.jpg"),
      caption: "한림공원 안 용암동굴 내부 (쌍용동굴 · 협재굴 중 어느 쪽인지 불분명) · Lava cave inside Hallim Park (Ssangyong or Hyeopjae; not confirmed)",
    },
  },
  {
    id: "stone-park-seolmundae",
    showId: "remarried-empress",
    show: empressShow("CDhtpYWNEuk", "재혼 황후 | 티저 예고편 | 디즈니+"),
    ko: "제주돌문화공원 설문대할망전시관",
    en: "Jeju Stone Park (Seolmundae Halmang Hall)",
    zh: "濟州石文化公園",
    area: "제주시 조천읍",
    areaEn: "Jocheon-eup, Jeju City",
    lat: 33.4466,
    lng: 126.6605,
    scene: "즉위식 전날 밤, 나비에가 하인리에게 속마음을 고백하는 장면의 물장오리 야외공연장이에요.",
    sceneEn: "The Mul-jangori outdoor stage where Navier confesses her feelings to Heinrey the night before the coronation.",
    source: visitjejuEmpress,
    photo: {
      src: thumb("c/c2/Jeju_Stone_Park_02.jpg"),
      author: "Bernard Gagnon",
      license: "CC0",
      page: commonsPage("Jeju_Stone_Park_02.jpg"),
      caption: "제주돌문화공원 · Jeju Stone Park",
    },
  },
  {
    id: "mulgorangso",
    showId: "remarried-empress",
    show: empressShow("cle5dSjQkkM", "재혼 황후 | 로맨스 케미 영상 | 디즈니+"),
    ko: "물고랑소",
    en: "Mulgorangso Pool",
    area: "서귀포시 남원읍 하례리",
    areaEn: "Hare-ri, Namwon-eup, Seogwipo",
    lat: 33.3055,
    lng: 126.6195,
    scene: "어린 시절 나비에와 소비에슈가 별궁에 가던 날을 떠올리는 회상 장면의 계곡이에요. 출입이 제한될 수 있어요.",
    sceneEn: "The valley in the flashback of young Navier and Sovieshu on the day they went to the detached palace. Access may be restricted.",
    source: visitjejuEmpress,
    photo: {
      src: thumb("2/25/%EC%A0%9C%EC%A3%BC_%ED%9A%A8%EB%8F%88%EC%B2%9C_%EC%9D%B4%EB%81%BC%EA%B3%84%EA%B3%A1.jpg"),
      author: "SEUNGMIN WOO",
      license: "CC BY-SA 3.0",
      page: commonsPage("제주_효돈천_이끼계곡.jpg"),
      caption: "같은 효돈천의 이끼계곡 (물고랑소 사진 아님) · Moss valley on the same Hyodoncheon stream (not Mulgorangso)",
    },
  },
  {
    id: "cheonmicheon",
    showId: "remarried-empress",
    show: empressShow("UCT-YDi2_24", "재혼 황후 | 웹툰 X 시리즈 스페셜 예고 | 디즈니+"),
    ko: "송당리 천미천",
    en: "Cheonmicheon Stream (Songdang-ri)",
    area: "제주시 구좌읍 송당리",
    areaEn: "Songdang-ri, Gujwa-eup, Jeju City",
    lat: 33.44,
    lng: 126.8,
    scene: "하인리와 나비에가 함께 보물찾기를 하는 장면의 건천이에요. 출입이 제한될 수 있어요.",
    sceneEn: "The dry stream where Heinrey and Navier hunt for treasure together. Access may be restricted.",
    source: visitjejuEmpress,
  },
  {
    id: "muryeongari-empress",
    showId: "remarried-empress",
    show: empressShow("EcDN7__lyTw", "황후 나비에의 새로운 시작 | [재혼 황후] 9-10회 예고편 | 디즈니+"),
    ko: "물영아리오름",
    en: "Muryeongari Oreum",
    area: "서귀포시 남원읍 수망리",
    areaEn: "Suman-ri, Namwon-eup, Seogwipo",
    lat: 33.3712,
    lng: 126.6935,
    scene: "동대제국 황실 사냥터로 나오는 곳. 하늘로 뻗은 삼나무 숲이 사냥 장면의 배경이에요.",
    sceneEn: "Shown as the imperial hunting ground; tall cedar trees form the backdrop of the hunt.",
    source: visitjejuEmpress,
    photo: {
      src: thumb("6/67/%EB%AC%BC%EC%98%81%EC%95%84%EB%A6%AC%EC%98%A4%EB%A6%84_%EC%8A%B5%EC%A7%80.jpg"),
      author: "GROOT in jeju",
      license: "CC BY-SA 4.0",
      page: commonsPage("물영아리오름_습지.jpg"),
      caption: "물영아리오름 습지 · Wetland on Muryeongari Oreum",
    },
  },
  {
    id: "sanghyowon",
    showId: "remarried-empress",
    show: empressShow("gjAqnREd-6g", "영원한 건 절대 없어 | [재혼 황후] 7-8회 예고편 | 디즈니+"),
    ko: "상효원",
    en: "Sanghyowon Arboretum",
    area: "서귀포시 산록남로",
    areaEn: "Sanrok-namno, Seogwipo",
    lat: 33.314,
    lng: 126.5815,
    scene: "주인공이 쫓기는 긴박한 장면의 울창한 숲으로 나와요. 실제로는 유럽풍 정원이 있는 수목원이에요.",
    sceneEn: "Its dense woods appear in a tense chase scene. In real life it is an arboretum with European-style gardens.",
    source: visitjejuEmpress,
  },
  {
    id: "yusuam-ranch",
    showId: "remarried-empress",
    show: empressShow("rXQ6RCHbBfo", "참는 것도 세 번이면 끝이야 | [재혼 황후] 5-6회 예고편 | 디즈니+"),
    ko: "유수암리공동목장",
    en: "Yusuam-ri Community Pasture",
    area: "제주시 애월읍 유수암리",
    areaEn: "Yusuam-ri, Aewol-eup, Jeju City",
    lat: 33.43,
    lng: 126.355,
    scene: "물영아리오름과 함께 황실 사냥터로 나오는 초원이에요. 사유지라 허가 없이 들어갈 수 없어요.",
    sceneEn: "A grassland shown as the imperial hunting ground alongside Muryeongari Oreum. Private land — no entry without permission.",
    source: visitjejuEmpress,
  },
  {
    id: "krra-jeju-ranch",
    showId: "remarried-empress",
    show: empressShow("LBaBl0ZHKzk", "나 잠시 (황후 보러) 갔다 올게~ | [재혼 황후] 선공개 클립 | 디즈니+"),
    ko: "한국마사회 제주목장",
    en: "KRA Jeju Ranch",
    area: "제주시 조천읍 교래리",
    areaEn: "Gyorae-ri, Jocheon-eup, Jeju City",
    lat: 33.435,
    lng: 126.69,
    scene: "초원 위에 우뚝 솟은 커다란 나무를 바라보며 주인공들이 이야기를 나누는 장면에 나와요.",
    sceneEn: "The scene where the leads talk while looking at a huge tree standing alone on the grassland.",
    source: visitjejuEmpress,
  },
];

export function showOf(place: ScenePlace): Show {
  return place.show ?? SHOWS.find((s) => s.id === place.showId)!;
}

/** 작품 종류(넷플릭스 · 드라마 · 영화)별 장소 목록. 화면의 가로 줄 하나가 됩니다. */
export function placesOfKind(kind: ShowKind, places: ScenePlace[] = SCENE_PLACES) {
  return places.filter((p) => showOf(p).kind === kind);
}

/** 실제로 버스·택시로 가야 하는 곳: 섬이면 배 타는 곳, 아니면 그 장소 */
export function landTarget(place: ScenePlace) {
  return place.ferry ?? { ko: place.ko, en: place.en, lat: place.lat, lng: place.lng };
}
