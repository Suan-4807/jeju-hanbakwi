// 내 주변: 내 위치에서 가까운 순으로 줄 세웁니다(화면 없이 테스트하려고 계산만 따로 둠).
import { distanceKm } from "@/lib/visitor-guide";

type LatLng = { lat: number; lng: number };

/** 가까운 순으로 limit 개. 거리(km)는 소수 첫째 자리까지 어림한 직선거리입니다. */
export function nearest<T extends LatLng>(items: T[], here: LatLng, limit = 8): { item: T; km: number }[] {
  return items
    .map((item) => ({ item, km: distanceKm(here, item) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
    .map(({ item, km }) => ({ item, km: Math.round(km * 10) / 10 }));
}

/** 1km 미만은 m 단위(10m 어림)로, 그 이상은 km 로 보여 줍니다. */
export function formatKm(km: number) {
  return km < 1 ? `${Math.max(10, Math.round(km * 100) * 10)}m` : `${km}km`;
}
