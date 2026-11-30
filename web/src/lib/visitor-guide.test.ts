import { describe, expect, it } from "vitest";
import { distanceKm, travelAdvice, walkMinutes, WALK_LIMIT_MIN } from "./visitor-guide";
import { START_POINTS } from "./visitor-sample";
import { landTarget, SCENE_PLACES } from "./screen-places";

const airport = START_POINTS[0];
const mokgwana = SCENE_PLACES.find((p) => p.id === "mokgwana")!;
const gimnyeong = SCENE_PLACES.find((p) => p.id === "gimnyeong-beach")!;

describe("distanceKm · walkMinutes", () => {
  it("같은 곳은 0", () => {
    expect(distanceKm(airport, airport)).toBe(0);
    expect(walkMinutes(airport, airport)).toBe(0);
  });

  it("공항에서 김녕해수욕장은 직선으로 25~30km 쯤", () => {
    const km = distanceKm(airport, gimnyeong);
    expect(km).toBeGreaterThan(25);
    expect(km).toBeLessThan(30);
  });
});

describe("landTarget — 섬은 배 타는 곳으로", () => {
  it("가파도는 운진항, 섬이 아닌 곳은 그 장소 그대로", () => {
    expect(landTarget(SCENE_PLACES.find((p) => p.id === "gapado")!).ko).toBe("운진항");
    expect(landTarget(gimnyeong).ko).toBe("김녕해수욕장");
  });
});

describe("travelAdvice — 걸을지 탈지", () => {
  it("1km 쯤 떨어진 곳은 걸어갈 만하다", () => {
    const nearby = { lat: mokgwana.lat + 0.009, lng: mokgwana.lng }; // 위도 0.009도 ≈ 1km
    const advice = travelAdvice(mokgwana, nearby);
    expect(advice.walkMin).toBeLessThanOrEqual(WALK_LIMIT_MIN);
    expect(advice.way).toBe("walk");
  });

  it("공항에서 원도심 제주목관아도 걸으면 30분이 넘는다", () => {
    expect(travelAdvice(airport, mokgwana).way).toBe("transit");
  });

  it("공항에서 김녕해수욕장은 버스·택시를 권한다", () => {
    expect(travelAdvice(airport, gimnyeong).way).toBe("transit");
  });

  it("거리는 소수 첫째 자리까지", () => {
    const { km } = travelAdvice(airport, gimnyeong);
    expect(km).toBe(Math.round(km * 10) / 10);
  });
});
