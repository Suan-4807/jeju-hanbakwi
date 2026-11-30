// 길찾기 계산 — 화면 없이 테스트할 수 있게 순수 함수로 모았습니다.

type LatLng = { lat: number; lng: number };

/** 차 없이 걸어가기 좋은 한계(분). 이보다 길면 버스·택시를 권합니다. */
export const WALK_LIMIT_MIN = 30;

/** 두 지점 사이 직선거리(km). 지구를 공으로 보는 하버사인 공식. */
export function distanceKm(a: LatLng, b: LatLng) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/**
 * 걸어서 걸리는 시간(분)의 어림값.
 * 길은 직선보다 돌아가므로 1.3배, 짐을 든 여행자 걸음으로 시속 4km 로 잡았습니다.
 */
export function walkMinutes(a: LatLng, b: LatLng) {
  return Math.round(((distanceKm(a, b) * 1.3) / 4) * 60);
}

export type TravelAdvice = { km: number; walkMin: number; way: "walk" | "transit" };

/** 걸어갈 만하면 걷기, 아니면 버스·택시를 권합니다. */
export function travelAdvice(from: LatLng, to: LatLng): TravelAdvice {
  const walkMin = walkMinutes(from, to);
  return {
    km: Math.round(distanceKm(from, to) * 10) / 10,
    walkMin,
    way: walkMin <= WALK_LIMIT_MIN ? "walk" : "transit",
  };
}
