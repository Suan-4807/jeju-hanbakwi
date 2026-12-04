import { describe, expect, it } from "vitest";
import { heroPicks, nextIndex } from "./hero";
import { SCENE_PLACES, showOf } from "./screen-places";
import { youtubeHeroUrl } from "./youtube";

describe("배너에 보여 줄 촬영지", () => {
  const picks = heroPicks(SCENE_PLACES);

  it("예고편이 있는 곳만, 작품마다 한 곳씩, 최대 5곳", () => {
    expect(picks.length).toBeGreaterThan(0);
    expect(picks.length).toBeLessThanOrEqual(5);
    expect(picks.every((p) => showOf(p).video)).toBe(true);
    const shows = picks.map((p) => showOf(p).id);
    expect(new Set(shows).size).toBe(shows.length);
  });

  it("넷플릭스가 앞에 온다", () => {
    expect(showOf(picks[0]).kind).toBe("netflix");
  });

  it("장소가 없으면 빈 목록, 개수 제한을 지킨다", () => {
    expect(heroPicks([])).toEqual([]);
    expect(heroPicks(SCENE_PLACES, 2)).toHaveLength(2);
  });

  it("다음 장면은 끝에서 처음으로 돌아가고, 없으면 0", () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(2, 3)).toBe(0);
    expect(nextIndex(0, 0)).toBe(0);
  });

  it("배너 사진 주소는 고해상도 장면", () => {
    expect(youtubeHeroUrl("abc")).toBe("https://i.ytimg.com/vi/abc/maxresdefault.jpg");
  });
});
