import { describe, expect, it } from "vitest";
import { JEJU_BOUNDS, latToY, lngToX, mapFrame, pinPosition, TILE_SIZE, tileUrl } from "./scene-map";

describe("촬영지 지도 계산", () => {
  it("경도 0 · 위도 0 은 세계 지도의 한가운데", () => {
    const half = (TILE_SIZE * 2 ** 3) / 2;
    expect(lngToX(0, 3)).toBeCloseTo(half);
    expect(latToY(0, 3)).toBeCloseTo(half);
  });

  it("북쪽일수록 y 가 작고, 동쪽일수록 x 가 크다", () => {
    expect(latToY(33.5)).toBeLessThan(latToY(33.2));
    expect(lngToX(126.9)).toBeGreaterThan(lngToX(126.2));
  });

  it("틀은 제주 범위를 빈틈없이 타일로 덮는다", () => {
    const frame = mapFrame();
    expect(frame.width).toBeGreaterThan(frame.height); // 제주는 동서로 긴 섬
    const minLeft = Math.min(...frame.tiles.map((t) => t.left));
    const minTop = Math.min(...frame.tiles.map((t) => t.top));
    const maxRight = Math.max(...frame.tiles.map((t) => t.left + TILE_SIZE));
    const maxBottom = Math.max(...frame.tiles.map((t) => t.top + TILE_SIZE));
    expect(minLeft).toBeLessThanOrEqual(0);
    expect(minTop).toBeLessThanOrEqual(0);
    expect(maxRight).toBeGreaterThanOrEqual(frame.width);
    expect(maxBottom).toBeGreaterThanOrEqual(frame.height);
    expect(frame.tiles[0].url).toBe(tileUrl(frame.tiles[0].x, frame.tiles[0].y));
  });

  it("범위의 네 귀퉁이는 0% · 100% 에, 제주 공항은 안쪽 위쪽에", () => {
    const frame = mapFrame();
    const nw = pinPosition(JEJU_BOUNDS.north, JEJU_BOUNDS.west, frame);
    const se = pinPosition(JEJU_BOUNDS.south, JEJU_BOUNDS.east, frame);
    expect(nw.left).toBeCloseTo(0);
    expect(nw.top).toBeCloseTo(0);
    expect(se.left).toBeCloseTo(100);
    expect(se.top).toBeCloseTo(100);
    const airport = pinPosition(33.5066, 126.4929, frame);
    expect(airport.left).toBeGreaterThan(30);
    expect(airport.left).toBeLessThan(50);
    expect(airport.top).toBeLessThan(30);
  });
});
