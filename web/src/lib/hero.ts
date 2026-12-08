// 첫 화면 큰 배너(넷플릭스식)에 돌려 보여 줄 촬영지 고르기. 순수 함수라 화면 없이 테스트합니다.
import { showOf, type ScenePlace, type ShowKind } from "./screen-places";

export const HERO_LIMIT = 5;
/** 배너에서 뺄 작품 id (대장금). 아래 줄에는 그대로 나옵니다. */
// 서버에서 받은 작품은 id 가 한국어 이름이라 둘 다 적습니다.
export const HERO_EXCLUDED_SHOWS = ["dae-jang-geum", "대장금"];
const KIND_ORDER: ShowKind[] = ["netflix", "disney", "drama", "film"];

/** 예고편이 있는 장소만, 작품마다 한 곳씩, 넷플릭스 → 드라마 → 영화 순으로 최대 limit 곳. */
export function heroPicks(places: ScenePlace[], limit = HERO_LIMIT): ScenePlace[] {
  const seen = new Set<string>();
  const out: ScenePlace[] = [];
  for (const kind of KIND_ORDER) {
    for (const p of places) {
      const show = showOf(p);
      if (show.kind !== kind || !show.video || seen.has(show.id) || HERO_EXCLUDED_SHOWS.includes(show.id)) continue;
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

/** 0 이상 1 미만의 수를 돌려주는 함수(기본은 Math.random, 테스트에서는 고정된 값을 넣습니다) */
export type Rand = () => number;

function shuffle<T>(items: T[], rand: Rand): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 예고편이 있는 작품 중 무작위로 limit 개(첫 장면은 넷플릭스), 작품마다 그 작품의 촬영지 한 곳을 무작위로. 부를 때마다 달라집니다. */
export function randomHeroPicks(places: ScenePlace[], limit = HERO_LIMIT, rand: Rand = Math.random): ScenePlace[] {
  const byShow = new Map<string, ScenePlace[]>();
  for (const p of places) {
    const show = showOf(p);
    if (!show.video || show.kind === "film" || HERO_EXCLUDED_SHOWS.includes(show.id)) continue; // 한국 영화 · 대장금은 배너에서 뺍니다
    byShow.set(show.id, [...(byShow.get(show.id) ?? []), p]);
  }
  const picks = [...byShow.values()].map((list) => list[Math.floor(rand() * list.length)]);
  // 첫 장면은 항상 넷플릭스 작품, 둘째는 디즈니+ 작품(각각 있으면), 나머지는 섞어서
  const netflix = shuffle(picks.filter((p) => showOf(p).kind === "netflix"), rand);
  const disney = shuffle(picks.filter((p) => showOf(p).kind === "disney"), rand);
  const rest = shuffle(
    [...netflix.slice(1), ...disney.slice(1), ...picks.filter((p) => !["netflix", "disney"].includes(showOf(p).kind))],
    rand,
  );
  return [...netflix.slice(0, 1), ...disney.slice(0, 1), ...rest].slice(0, limit);
}
