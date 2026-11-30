import { describe, expect, it } from "vitest";
import { SHOWS } from "./screen-places";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl } from "./youtube";

describe("youtube 주소", () => {
  it("쿠키 없는 공식 퍼가기 주소로, 누르면 바로 재생", () => {
    const url = new URL(youtubeEmbedUrl("hYqE_mlPeHc"));
    expect(url.host).toBe("www.youtube-nocookie.com");
    expect(url.pathname).toBe("/embed/hYqE_mlPeHc");
    expect(url.searchParams.get("autoplay")).toBe("1");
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
