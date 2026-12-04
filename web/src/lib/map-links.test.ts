import { describe, expect, it } from "vitest";
import { kakaoAppRouteUrl, kakaoWebRouteUrl, googleSearchUrl, googleTransitUrl, naverAppRouteUrl, naverFoodSearchUrl, naverWebSearchUrl } from "./map-links";

const goal = { ko: "가파도", lat: 33.17, lng: 126.272 };
const airport = { ko: "제주국제공항", lat: 33.5066, lng: 126.4929 };

describe("naverWebSearchUrl", () => {
  it("한글 이름을 주소에 맞게 바꿔 네이버 지도에서 찾는다", () => {
    const url = naverWebSearchUrl("김녕해수욕장");
    expect(url.startsWith("https://map.naver.com/p/search/")).toBe(true);
    expect(decodeURIComponent(url)).toContain("김녕해수욕장");
  });

  it("음식은 '제주 + 음식 이름'으로 찾는다", () => {
    expect(decodeURIComponent(naverFoodSearchUrl("몸국"))).toContain("제주 몸국");
  });
});

describe("naverAppRouteUrl", () => {
  it("도착지만 주면 출발지 값이 없다 (앱이 현재 위치에서 출발)", () => {
    const url = new URL(naverAppRouteUrl(goal));
    expect(url.protocol).toBe("nmap:");
    expect(url.searchParams.get("dname")).toBe("가파도");
    expect(url.searchParams.has("slat")).toBe(false);
    expect(url.searchParams.get("appname")).toBeTruthy();
  });

  it("출발지를 주면 함께 넣는다", () => {
    const url = new URL(naverAppRouteUrl(goal, airport));
    expect(url.searchParams.get("sname")).toBe("제주국제공항");
    expect(url.searchParams.get("slat")).toBe("33.5066");
  });
});

describe("구글 지도 (영어 화면)", () => {
  it("검색은 영어 화면(hl=en)으로 연다", () => {
    const url = new URL(googleSearchUrl("김녕해수욕장"));
    expect(url.host).toBe("www.google.com");
    expect(url.searchParams.get("hl")).toBe("en");
    expect(url.searchParams.get("query")).toBe("김녕해수욕장");
  });

  it("길찾기는 대중교통, 출발지가 있으면 좌표로 넣는다", () => {
    const url = new URL(googleTransitUrl(goal, airport));
    expect(url.searchParams.get("travelmode")).toBe("transit");
    expect(url.searchParams.get("destination")).toBe("33.17,126.272");
    expect(url.searchParams.get("origin")).toBe("33.5066,126.4929");
  });

  it("출발지가 없으면 origin 을 비워 현재 위치에서 출발", () => {
    expect(new URL(googleTransitUrl(goal)).searchParams.has("origin")).toBe(false);
  });
});

describe("카카오맵 링크", () => {
  it("웹: 출발지가 없으면 도착지 링크, 있으면 대중교통 길찾기 링크", () => {
    expect(decodeURIComponent(kakaoWebRouteUrl(goal))).toBe("https://map.kakao.com/link/to/가파도,33.17,126.272");
    const by = decodeURIComponent(kakaoWebRouteUrl(goal, airport));
    expect(by).toContain("/link/by/traffic/제주국제공항,33.5066,126.4929/가파도,33.17,126.272");
  });

  it("이름 안의 쉼표 · 슬래시는 링크를 깨지 않게 뺀다", () => {
    expect(decodeURIComponent(kakaoWebRouteUrl({ ko: "A,B/C", lat: 1, lng: 2 }))).toBe("https://map.kakao.com/link/to/A B C,1,2");
  });

  it("앱: kakaomap://route 에 도착지(ep)와 대중교통(by)을 담는다", () => {
    const url = new URL(kakaoAppRouteUrl(goal, airport));
    expect(url.protocol).toBe("kakaomap:");
    expect(url.searchParams.get("ep")).toBe("33.17,126.272");
    expect(url.searchParams.get("sp")).toBe("33.5066,126.4929");
    expect(url.searchParams.get("by")).toBe("PUBLICTRANSIT");
    expect(new URL(kakaoAppRouteUrl(goal)).searchParams.has("sp")).toBe(false);
  });
});
