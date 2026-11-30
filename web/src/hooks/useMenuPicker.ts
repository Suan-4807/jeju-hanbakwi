"use client";

// 메뉴 읽기의 상태: 체크리스트(할랄·비건·맵기·알레르기·취향)와 상세 창에 연 음식.
import { useState } from "react";
import { JEJU_DISHES, type Allergen, type Taste } from "@/lib/jeju-menu";
import { EMPTY_PREFS, filterDishes, toggle, type MenuPrefs } from "@/lib/menu-filter";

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
    toggleFlag: (key: "halal" | "vegan" | "noSpicy") => setPrefs((p) => ({ ...p, [key]: !p[key] })),
    toggleAllergen: (a: Allergen) => setPrefs((p) => ({ ...p, avoid: toggle(p.avoid, a) })),
    toggleTaste: (t: Taste) => setPrefs((p) => ({ ...p, tastes: toggle(p.tastes, t) })),
    reset: () => setPrefs(EMPTY_PREFS),
  };
}
