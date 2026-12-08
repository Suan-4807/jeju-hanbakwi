import { describe, expect, it } from "vitest";
import { heroPicks, nextIndex, randomHeroPicks } from "./hero";
import { SCENE_PLACES, showOf } from "./screen-places";
import { youtubeHeroUrl, youtubePreviewUrl } from "./youtube";

describe("카드 미리보기 주소", () => {
  it("소리를 끄고 자동 재생하며 조작 막대가 없다", () => {
    const url = youtubePreviewUrl("abc");
    expect(url).toContain("/embed/abc?");
    expect(url).toContain("autoplay=1");
    expect(url).toContain("mute=1");
    expect(url).toContain("controls=0");
  });
});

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

  it("무작위로 뽑아도 조건(예고편 · 작품당 한 곳 · 최대 5곳)은 같고, 값에 따라 달라진다", () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const results = Array.from({ length: 6 }, () => randomHeroPicks(SCENE_PLACES, 5, rand));
    for (const r of results) {
      expect(r.length).toBeLessThanOrEqual(5);
      expect(r.every((p) => showOf(p).video)).toBe(true);
      const shows = r.map((p) => showOf(p).id);
      expect(new Set(shows).size).toBe(shows.length);
    }
    expect(new Set(results.map((r) => r.map((p) => p.id).join())).size).toBeGreaterThan(1);
    expect(randomHeroPicks([])).toEqual([]);
    // 대장금은 배너에 나오지 않는다
    expect(results.every((r) => r.every((p) => showOf(p).id !== "dae-jang-geum"))).toBe(true);
    expect(heroPicks(SCENE_PLACES, 10).every((p) => showOf(p).id !== "dae-jang-geum")).toBe(true);
    // 한국 영화는 배너에 나오지 않는다
    expect(results.every((r) => r.every((p) => showOf(p).kind !== "film"))).toBe(true);
    // 어떤 값이 나와도 첫 장면은 넷플릭스 작품
    expect(results.every((r) => showOf(r[0]).kind === "netflix")).toBe(true);
    // 둘째 장면은 디즈니+ 작품(재혼 황후)이고, 그 작품의 촬영지가 나온다
    expect(results.every((r) => showOf(r[1]).kind === "disney" && showOf(r[1]).id === "remarried-empress")).toBe(true);
  });
});
