// 첫 화면 큰 배너(넷플릭스식)에 돌려 보여 줄 촬영지 고르기. 순수 함수라 화면 없이 테스트합니다.
import { showOf, type ScenePlace, type ShowKind } from "./screen-places";

export const HERO_LIMIT = 5;
const KIND_ORDER: ShowKind[] = ["netflix", "drama", "film"];

/** 예고편이 있는 장소만, 작품마다 한 곳씩, 넷플릭스 → 드라마 → 영화 순으로 최대 limit 곳. */
export function heroPicks(places: ScenePlace[], limit = HERO_LIMIT): ScenePlace[] {
  const seen = new Set<string>();
  const out: ScenePlace[] = [];
  for (const kind of KIND_ORDER) {
    for (const p of places) {
      const show = showOf(p);
      if (show.kind !== kind || !show.video || seen.has(show.id)) continue;
      seen.add(show.id);
      out.push(p);
    }
  }
  return out.slice(0, limit);
}

/** 다음 장면 번호(끝에서는 처음으로). 장면이 없으면 0. */
export function nextIndex(current: number, count: number): number {
  return count <= 0 ? 0 : (current + 1) % count;
}
