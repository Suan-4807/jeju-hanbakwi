"use client";

// 메뉴 읽기의 상태: 체크리스트(할랄·비건·맵기·알레르기·취향)와 누른 음식.
import { useState } from "react";
import { JEJU_DISHES, type Allergen, type Taste } from "@/lib/jeju-menu";
import { assignEateries } from "@/lib/jeju-restaurants";
import { EMPTY_PREFS, filterDishes, toggle, type MenuPrefs } from "@/lib/menu-filter";

// 음식마다 보여 줄 식당(1~4곳)을 겹치지 않게 미리 나눠 둡니다. 데이터가 고정이라 한 번만 계산합니다.
const EATERY_PLAN = assignEateries(JEJU_DISHES.map((d) => d.id));

export function useMenuPicker() {
  const [prefs, setPrefs] = useState<MenuPrefs>(EMPTY_PREFS);
  const [openedId, setOpenedId] = useState<string | null>(null);

  return {
    prefs,
    dishes: filterDishes(JEJU_DISHES, prefs),
    total: JEJU_DISHES.length,
    opened: JEJU_DISHES.find((d) => d.id === openedId) ?? null,
    open: setOpenedId,
    close: () => setOpenedId(null),
    eateriesOf: (dishId: string) => EATERY_PLAN.get(dishId) ?? [],
    toggleFlag: (key: "halal" | "vegan" | "noSpicy") => setPrefs((p) => ({ ...p, [key]: !p[key] })),
    toggleAllergen: (a: Allergen) => setPrefs((p) => ({ ...p, avoid: toggle(p.avoid, a) })),
    toggleTaste: (t: Taste) => setPrefs((p) => ({ ...p, tastes: toggle(p.tastes, t) })),
    reset: () => setPrefs(EMPTY_PREFS),
  };
}
