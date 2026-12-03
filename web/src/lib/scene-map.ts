// 촬영지 지도: OpenStreetMap 지도 조각(타일)을 이어 붙여 제주 섬 전체를 한 장으로 보여 주고, 그 위에 깃발을 꽂습니다.
//
// 왜 지도 라이브러리를 안 쓰나요?
//   제주 전체를 한눈에 보는 것이 목적이라 확대 · 이동이 필요 없습니다. 그래서 정해진 확대 단계(ZOOM)의 타일 몇 장만
//   <img> 로 깔고, 위도 · 경도를 화면 위치(%)로 바꾸는 계산만 하면 됩니다. 이 계산을 여기 순수 함수로 두고 테스트합니다.
// - 타일 주소 규칙과 좌표 계산은 "웹 메르카토르"(구글 · OSM 지도가 쓰는 방식)를 따릅니다.
// - OSM 타일을 쓸 때는 "© OpenStreetMap contributors" 표시가 꼭 필요합니다(화면 아래에 둡니다).

export const TILE_SIZE = 256;
/** 11단계: 제주 섬(가로 약 75km)이 1300px 정도. 넓은 화면에서도 흐리지 않고, 타일은 30장 남짓입니다. */
export const ZOOM = 11;

export type Bounds = { north: number; south: number; west: number; east: number };

/** 제주 본섬 + 가파도가 다 들어가는 범위(바다를 조금 남김) */
export const JEJU_BOUNDS: Bounds = { north: 33.6, south: 33.14, west: 126.13, east: 126.99 };

/** 경도 → 세계 지도 전체에서의 x 픽셀 */
export function lngToX(lng: number, zoom = ZOOM) {
  return ((lng + 180) / 360) * TILE_SIZE * 2 ** zoom;
}

/** 위도 → 세계 지도 전체에서의 y 픽셀 (북쪽이 0) */
export function latToY(lat: number, zoom = ZOOM) {
  const rad = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * TILE_SIZE * 2 ** zoom;
}

export type Tile = { x: number; y: number; url: string; left: number; top: number };
export type MapFrame = { left: number; top: number; width: number; height: number; tiles: Tile[] };

export function tileUrl(x: number, y: number, zoom = ZOOM) {
  return `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`;
}

/** 범위를 덮는 화면 틀: 크기(px)와 깔아야 할 타일 목록(틀 왼쪽 위 기준 위치) */
export function mapFrame(bounds: Bounds = JEJU_BOUNDS, zoom = ZOOM): MapFrame {
  const left = lngToX(bounds.west, zoom);
  const right = lngToX(bounds.east, zoom);
  const top = latToY(bounds.north, zoom);
  const bottom = latToY(bounds.south, zoom);
  const tiles: Tile[] = [];
  for (let y = Math.floor(top / TILE_SIZE); y <= Math.floor(bottom / TILE_SIZE); y++) {
    for (let x = Math.floor(left / TILE_SIZE); x <= Math.floor(right / TILE_SIZE); x++) {
      tiles.push({ x, y, url: tileUrl(x, y, zoom), left: x * TILE_SIZE - left, top: y * TILE_SIZE - top });
    }
  }
  return { left, top, width: right - left, height: bottom - top, tiles };
}

/** 위도 · 경도 → 틀 안의 위치(%). 틀 크기가 화면에 따라 줄어도 %라서 그대로 맞습니다. */
export function pinPosition(lat: number, lng: number, frame: MapFrame, zoom = ZOOM) {
  return {
    left: ((lngToX(lng, zoom) - frame.left) / frame.width) * 100,
    top: ((latToY(lat, zoom) - frame.top) / frame.height) * 100,
  };
}

/** px 값을 틀 크기에 대한 %로 (타일 위치 · 크기를 % 로 두면 화면 폭이 바뀌어도 함께 줄어듭니다) */
export function percent(px: number, total: number) {
  return (px / total) * 100;
}
