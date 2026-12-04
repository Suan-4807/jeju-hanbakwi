import { describe, expect, it } from "vitest";
import { nextScroll, START_STATE, type ScrollState } from "./scroll-hide";

const run = (ys: number[], from: ScrollState = START_STATE) => ys.reduce(nextScroll, from);

describe("스크롤하면 숨는 단추", () => {
  it("맨 위에서는 늘 보인다", () => {
    expect(run([10]).hidden).toBe(false);
    expect(nextScroll({ hidden: true, anchor: 500 }, 10).hidden).toBe(false);
  });

  it("아래로 내리면 숨고, 위로 올리면 다시 보인다", () => {
    const down = run([100, 200, 300]);
    expect(down.hidden).toBe(true);
    expect(nextScroll(down, 150).hidden).toBe(false);
  });

  it("부드러운 스크롤처럼 몇 픽셀씩 쪼개져 와도 방향을 알아본다", () => {
    const steps = (from: number, to: number, step: number) => {
      const out: number[] = [];
      for (let y = from; y !== to; y += Math.sign(to - from) * step) out.push(y);
      out.push(to);
      return out;
    };
    const hiddenAfterDown = run(steps(100, 500, 4));
    expect(hiddenAfterDown.hidden).toBe(true);
    expect(run(steps(500, 300, 4), hiddenAfterDown).hidden).toBe(false);
  });

  it("조금 떨린 것은 무시한다", () => {
    expect(run([300, 296, 304, 298], { hidden: true, anchor: 300 }).hidden).toBe(true);
    expect(run([300, 304, 296], { hidden: false, anchor: 300 }).hidden).toBe(false);
  });
});
