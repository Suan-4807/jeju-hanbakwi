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

export type ShowKind = "netflix" | "drama" | "film";

export type Show = {
  id: string;
  ko: string;
  en: string;
  year: number;
  kind: ShowKind;
  channel: string;
  channelEn: string;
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
};

export const SHOW_ROWS: { kind: ShowKind; title: string; titleEn: string }[] = [
  { kind: "netflix", title: "넷플릭스 시리즈 속 제주", titleEn: "Jeju in Netflix Series" },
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
  { id: "architecture-101", ko: "건축학개론", en: "Architecture 101", year: 2012, kind: "film", channel: "영화", channelEn: "Film" },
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
  },
];

export function showOf(place: ScenePlace) {
  return SHOWS.find((s) => s.id === place.showId)!;
}

/** 작품 종류(넷플릭스 · 드라마 · 영화)별 장소 목록. 화면의 가로 줄 하나가 됩니다. */
export function placesOfKind(kind: ShowKind) {
  return SCENE_PLACES.filter((p) => showOf(p).kind === kind);
}

/** 실제로 버스·택시로 가야 하는 곳: 섬이면 배 타는 곳, 아니면 그 장소 */
export function landTarget(place: ScenePlace) {
  return place.ferry ?? { ko: place.ko, en: place.en, lat: place.lat, lng: place.lng };
}
