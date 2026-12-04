import { describe, expect, it } from "vitest";
import { SHOWS } from "./screen-places";
import { isSafariLike, trailerFrames, youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "./youtube";

describe("youtube 주소", () => {
  it("쿠키 없는 공식 퍼가기 주소로, 누르면 바로 재생", () => {
    const url = new URL(youtubeEmbedUrl("hYqE_mlPeHc"));
    expect(url.host).toBe("www.youtube-nocookie.com");
    expect(url.pathname).toBe("/embed/hYqE_mlPeHc");
    expect(url.searchParams.get("autoplay")).toBe("1");
  });

  it("사파리일 때만 소리를 끈 채 자동재생한다", () => {
    expect(new URL(youtubeEmbedUrl("abc")).searchParams.get("mute")).toBeNull();
    expect(new URL(youtubeEmbedUrl("abc", true)).searchParams.get("mute")).toBe("1");
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
    const iphoneChrome = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1";
    const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
    const chrome = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
    const androidChrome = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
    expect([iphone, iphoneChrome, mac].every(isSafariLike)).toBe(true);
    expect([chrome, androidChrome].some(isSafariLike)).toBe(false);
  });

  it("썸네일 · 유튜브에서 보기 주소", () => {
    expect(youtubeThumbUrl("abc")).toBe("https://i.ytimg.com/vi/abc/hqdefault.jpg");
    expect(youtubeWatchUrl("abc")).toBe("https://www.youtube.com/watch?v=abc");
  });
});

describe("작품 영상 데이터", () => {
  it("영상 ID 는 유튜브 형식(11자)이고 채널 이름이 있다", () => {
    for (const s of SHOWS.filter((x) => x.video)) {
      expect(s.video!.youtubeId).toMatch(/^[\w-]{11}$/);
      expect(s.video!.channel).toBeTruthy();
    }
  });
});

describe("예고편 장면 썸네일", () => {
  it("같은 예고편이면 대표 → hq1 → hq2 → hq3 → 다시 대표 순서로 다른 장면", () => {
    const frames = trailerFrames([
      { id: "a", youtubeId: "v" },
      { id: "b", youtubeId: "v" },
      { id: "c", youtubeId: "w" },
      { id: "d", youtubeId: "v" },
      { id: "e", youtubeId: "v" },
      { id: "f", youtubeId: "v" },
      { id: "g" },
    ]);
    expect(frames.get("a")).toBe("https://i.ytimg.com/vi/v/hqdefault.jpg");
    expect(frames.get("b")).toBe("https://i.ytimg.com/vi/v/hq1.jpg");
    expect(frames.get("c")).toBe("https://i.ytimg.com/vi/w/hqdefault.jpg");
    expect(frames.get("d")).toBe("https://i.ytimg.com/vi/v/hq2.jpg");
    expect(frames.get("e")).toBe("https://i.ytimg.com/vi/v/hq3.jpg");
    expect(frames.get("f")).toBe("https://i.ytimg.com/vi/v/hqdefault.jpg");
    expect(frames.has("g")).toBe(false); // 예고편이 없으면 원래 사진
  });
});
