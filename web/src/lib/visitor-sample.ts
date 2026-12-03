// 외국인 여행 준비 화면에서 공통으로 쓰는 학습용 샘플 데이터.
// 아직 서버(api)가 없는 단계라 화면 모양을 보려고 임시로 둡니다. 서버가 생기면 lib/api.ts 로 바꿉니다.

/** 화면의 세 기능. 기업 과제의 "막히는 곳" 세 가지(이름을 못 찾음 · 메뉴를 못 읽음 · 차 없이 못 감)와 하나씩 짝지었습니다. */
export type Feature = "scenes" | "map" | "menu" | "route";

export const FEATURES: { id: Feature; label: string; en: string }[] = [
  {
    id: "scenes",
    label: "드라마·영화 속 제주",
    en: "Jeju on Screen",
  },
  {
    id: "map",
    label: "K-드라마 촬영지 지도",
    en: "Filming Map",
  },
  {
    id: "menu",
    label: "메뉴 읽기",
    en: "Read the Menu",
  },
  {
    id: "route",
    label: "길찾기",
    en: "Directions",
  },
];

export type Point = { ko: string; en: string; lat: number; lng: number };

/** 길찾기 출발지. 좌표는 어림값입니다. */
export const START_POINTS: Point[] = [
  { ko: "제주국제공항", en: "Jeju International Airport", lat: 33.5066, lng: 126.4929 },
  { ko: "서귀포 시내", en: "Downtown Seogwipo", lat: 33.2463, lng: 126.5645 },
];

/** 간판에서 자주 보이는 제주어 */
export const JEJU_WORDS = [
  { ko: "혼저옵서예", meaning: "어서 오세요", en: "Welcome" },
  { ko: "맨도롱 또똣", meaning: "알맞게 따뜻한", en: "Nice and warm" },
  { ko: "폭싹 속았수다", meaning: "정말 수고 많으셨어요", en: "You've worked so hard" },
];
