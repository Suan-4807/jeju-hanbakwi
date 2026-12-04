"use client";

// 찜과 나만의 일정(이 기기에만 저장). 같은 화면의 여러 곳(상세 창 · 줄 · 플래너)이 같은 값을 보도록
// 바꿀 때마다 알림을 보냅니다. 서버 렌더링 때는 저장소가 없으므로 빈 값으로 시작합니다.
import { useSyncExternalStore } from "react";
import { addPlan, loadPlaceIds, loadPlans, removePlan, savePlaceIds, savePlans, toggleId, SAVED_PLACES_KEY, SAVED_PLANS_KEY, type SavedPlan } from "@/lib/saved";
import type { PlanAnswer } from "@/lib/plan";

const EVENT = "jeju-saved-changed";
const EMPTY: never[] = [];

function store(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // 다른 탭에서 바꿨을 때
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

// useSyncExternalStore 는 같은 값이면 같은 참조를 돌려줘야 하므로, 저장된 글자가 같으면 이전 결과를 재사용합니다.
function cached<T>(key: string, parse: (s: Storage | null) => T) {
  let lastRaw: string | null | undefined;
  let last: T;
  return () => {
    const s = store();
    let raw: string | null = null;
    try {
      raw = s?.getItem(key) ?? null;
    } catch {
      /* 못 읽으면 빈 값 */
    }
    if (raw !== lastRaw || last === undefined) {
      lastRaw = raw;
      last = parse(s);
    }
    return last;
  };
}

const getIds = cached<string[]>(SAVED_PLACES_KEY, loadPlaceIds);
const getPlans = cached<SavedPlan[]>(SAVED_PLANS_KEY, loadPlans);

export function useSavedPlaces() {
  const ids = useSyncExternalStore(subscribe, getIds, () => EMPTY as string[]);
  return {
    ids,
    isSaved: (id: string) => ids.includes(id),
    toggle(id: string) {
      savePlaceIds(store(), toggleId(getIds(), id));
      window.dispatchEvent(new Event(EVENT));
    },
  };
}

export function useSavedPlans() {
  const plans = useSyncExternalStore(subscribe, getPlans, () => EMPTY as SavedPlan[]);
  return {
    plans,
    add(answer: PlanAnswer, days: number) {
      savePlans(store(), addPlan(getPlans(), answer, days, Date.now()));
      window.dispatchEvent(new Event(EVENT));
    },
    remove(id: string) {
      savePlans(store(), removePlan(getPlans(), id));
      window.dispatchEvent(new Event(EVENT));
    },
  };
}
