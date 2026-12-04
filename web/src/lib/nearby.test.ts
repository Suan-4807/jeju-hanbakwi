import { describe, expect, it } from "vitest";
import { formatKm, nearest } from "./nearby";

const here = { lat: 33.5066, lng: 126.4929 }; // 제주공항
const items = [
  { id: "far", lat: 33.2, lng: 126.3 },
  { id: "near", lat: 33.51, lng: 126.5 },
  { id: "mid", lat: 33.45, lng: 126.56 },
];

describe("nearest", () => {
  it("가까운 순으로 정렬하고 거리를 붙인다", () => {
    const r = nearest(items, here);
    expect(r.map((x) => x.item.id)).toEqual(["near", "mid", "far"]);
    expect(r[0].km).toBeLessThan(1);
    expect(r[2].km).toBeGreaterThan(30);
  });

  it("limit 개만 돌려주고, 원래 목록은 바꾸지 않는다", () => {
    expect(nearest(items, here, 2)).toHaveLength(2);
    expect(items[0].id).toBe("far");
  });

  it("빈 목록이면 빈 배열", () => {
    expect(nearest([], here)).toEqual([]);
  });
});

describe("formatKm", () => {
  it("1km 미만은 m, 이상은 km", () => {
    expect(formatKm(0.42)).toBe("420m");
    expect(formatKm(0.02)).toBe("20m");
    expect(formatKm(3.4)).toBe("3.4km");
  });
});
