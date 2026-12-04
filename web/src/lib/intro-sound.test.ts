import { describe, expect, it } from "vitest";
import { dudumWav } from "./intro-sound";

describe("시작 소리(두-둥) WAV", () => {
  const wav = dudumWav();
  const view = new DataView(wav.buffer);
  const text = (at: number, n: number) => String.fromCharCode(...wav.slice(at, at + n));

  it("WAV 파일 모양이다 (16비트 모노, 2초)", () => {
    expect(text(0, 4)).toBe("RIFF");
    expect(text(8, 4)).toBe("WAVE");
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(28, true)).toBe(view.getUint32(24, true) * 2); // 초당 바이트
    expect(view.getUint32(40, true) / 2 / view.getUint32(24, true)).toBe(2); // 길이 2초
    expect(wav.length).toBe(44 + view.getUint32(40, true));
  });

  it("소리가 들어 있고(무음 아님) 끝은 조용하다", () => {
    const at = (i: number) => Math.abs(view.getInt16(44 + i * 2, true));
    const n = view.getUint32(40, true) / 2;
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, at(i));
    expect(peak).toBeGreaterThan(10000);
    expect(at(n - 1)).toBeLessThan(200);
  });
});
