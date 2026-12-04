"use client";

// 맛집 지도(메뉴 읽기)의 상태: 체크리스트(할랄·비건·맵기·알레르기·취향)와 누른 음식.
import { useMemo, useState } from "react";
import type { Allergen, JejuDish, Taste } from "@/lib/jeju-menu";
import { assignEateries, type Eatery } from "@/lib/jeju-restaurants";
import { EMPTY_PREFS, filterDishes, toggle, type MenuPrefs } from "@/lib/menu-filter";

/** initialOpenId: 처음부터 상세 창을 열어 둘 음식(챗봇 카드에서 넘어올 때) */
export function useMenuPicker(dishes: JejuDish[], eateries: Eatery[], initialOpenId: string | null = null) {
  // 음식마다 보여 줄 식당(1~4곳)을 겹치지 않게 나눕니다. 데이터가 바뀔 때만 다시 계산합니다.
  const plan = useMemo(() => assignEateries(dishes.map((d) => d.id), eateries), [dishes, eateries]);
  const [prefs, setPrefs] = useState<MenuPrefs>(EMPTY_PREFS);
  const [openedId, setOpenedId] = useState<string | null>(initialOpenId);

  return {
    prefs,
    dishes: filterDishes(dishes, prefs),
    total: dishes.length,
    opened: dishes.find((d) => d.id === openedId) ?? null,
    open: setOpenedId,
    close: () => setOpenedId(null),
    eateriesOf: (dishId: string) => plan.get(dishId) ?? [],
    toggleFlag: (key: "halal" | "vegan" | "noSpicy") => setPrefs((p) => ({ ...p, [key]: !p[key] })),
    toggleAllergen: (a: Allergen) => setPrefs((p) => ({ ...p, avoid: toggle(p.avoid, a) })),
    toggleTaste: (t: Taste) => setPrefs((p) => ({ ...p, tastes: toggle(p.tastes, t) })),
    reset: () => setPrefs(EMPTY_PREFS),
  };
}
