import { describe, expect, it } from "vitest";
import { CONSENT_KEY, hasConsent, saveConsent } from "./consent";
import { POLICY, POLICY_VERSION } from "./privacy";

function fakeStore() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
}

describe("동의 기억", () => {
  it("동의하면 기억하고, 해제하면 지운다", () => {
    const s = fakeStore();
    expect(hasConsent(s)).toBe(false);
    saveConsent(s, true);
    expect(hasConsent(s)).toBe(true);
    saveConsent(s, false);
    expect(hasConsent(s)).toBe(false);
  });
  it("방침 시행일이 바뀐 옛 동의는 다시 받는다", () => {
    const s = fakeStore();
    s.setItem(CONSENT_KEY, "2000-01-01");
    expect(hasConsent(s)).toBe(false);
    s.setItem(CONSENT_KEY, POLICY_VERSION);
    expect(hasConsent(s)).toBe(true);
  });
  it("저장소가 없거나 오류가 나도 죽지 않는다", () => {
    expect(hasConsent(null)).toBe(false);
    expect(() => saveConsent(null, true)).not.toThrow();
    const broken = { getItem: () => { throw new Error("x"); }, setItem: () => { throw new Error("x"); }, removeItem: () => { throw new Error("x"); } };
    expect(hasConsent(broken)).toBe(false);
    expect(() => saveConsent(broken, true)).not.toThrow();
  });
});

describe("방침 내용", () => {
  it("법에서 요구하는 항목(수집 · 위탁 · 거부 · 권리 · 문의)이 모두 있다", () => {
    expect(POLICY.length).toBeGreaterThanOrEqual(7);
    for (const s of POLICY) {
      expect(s.ko.length).toBeGreaterThan(0);
      expect(s.en.length).toBe(s.ko.length);
    }
  });
});
