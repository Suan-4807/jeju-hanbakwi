// 찜과 나만의 일정: 로그인 없이 이 기기(브라우저)에만 저장합니다. 서버로 보내지 않습니다.
// 화면 없이 테스트할 수 있게 저장소를 인자로 받는 순수 함수로 둡니다.
import type { PlanAnswer } from "./plan";

export const SAVED_PLACES_KEY = "jeju-saved-places";
export const SAVED_PLANS_KEY = "jeju-saved-plans";
export const MAX_SAVED_PLANS = 10;

type Store = Pick<Storage, "getItem" | "setItem">;

export type SavedPlan = { id: string; savedAt: number; days: number; answer: PlanAnswer };

function readJson<T>(store: Store | null, key: string): T | null {
  try {
    const raw = store?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // 저장소를 못 쓰거나 값이 깨졌으면 비어 있는 것으로 봅니다
  }
}

function write(store: Store | null, key: string, value: unknown) {
  try {
    store?.setItem(key, JSON.stringify(value));
  } catch {
    /* 못 적어도 이번 화면에서는 동작합니다 */
  }
}

export function loadPlaceIds(store: Store | null): string[] {
  const v = readJson<unknown>(store, SAVED_PLACES_KEY);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

/** 찜 켜고 끄기: 새로 찜한 것은 맨 앞에 둡니다. */
export function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
}

export function savePlaceIds(store: Store | null, ids: string[]) {
  write(store, SAVED_PLACES_KEY, ids);
}

export function loadPlans(store: Store | null): SavedPlan[] {
  const v = readJson<unknown>(store, SAVED_PLANS_KEY);
  if (!Array.isArray(v)) return [];
  return v.filter((p): p is SavedPlan => !!p && typeof p.id === "string" && typeof p.savedAt === "number" && Array.isArray(p.answer?.days));
}

/** 새 일정을 맨 앞에 더합니다. 최대 MAX_SAVED_PLANS 개, 넘으면 오래된 것부터 지웁니다. 쿼터 같은 서버 값은 저장하지 않습니다. */
export function addPlan(plans: SavedPlan[], answer: PlanAnswer, days: number, now: number): SavedPlan[] {
  const { quota: _quota, ...rest } = answer;
  void _quota;
  return [{ id: `p${now}`, savedAt: now, days, answer: rest }, ...plans].slice(0, MAX_SAVED_PLANS);
}

export function removePlan(plans: SavedPlan[], id: string): SavedPlan[] {
  return plans.filter((p) => p.id !== id);
}

export function savePlans(store: Store | null, plans: SavedPlan[]) {
  write(store, SAVED_PLANS_KEY, plans);
}
