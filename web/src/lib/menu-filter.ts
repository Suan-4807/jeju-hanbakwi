// 메뉴 체크리스트 계산 — 화면 없이 테스트할 수 있게 순수 함수로 둡니다.
import type { Allergen, JejuDish, Taste } from "./jeju-menu";

export type MenuPrefs = {
  halal: boolean; // 돼지고기·육류·맛술이 흔히 들어가지 않는 것만
  vegan: boolean;
  noSpicy: boolean;
  avoid: Allergen[]; // 빼고 싶은 알레르기 재료
  tastes: Taste[]; // 고른 취향 중 하나라도 맞으면 보여 줌 (비어 있으면 전부)
};

export const EMPTY_PREFS: MenuPrefs = { halal: false, vegan: false, noSpicy: false, avoid: [], tastes: [] };

export function isHalalFriendly(dish: JejuDish) {
  return !dish.pork && !dish.otherMeat && !dish.cookingWine;
}

/** 체크리스트에 맞는 음식만 남깁니다. */
export function filterDishes(dishes: JejuDish[], prefs: MenuPrefs) {
  return dishes.filter((dish) => {
    if (prefs.halal && !isHalalFriendly(dish)) return false;
    if (prefs.vegan && !dish.vegan) return false;
    if (prefs.noSpicy && dish.spicy > 0) return false;
    if (dish.allergens.some((a) => prefs.avoid.includes(a))) return false;
    if (prefs.tastes.length > 0 && !dish.tastes.some((t) => prefs.tastes.includes(t))) return false;
    return true;
  });
}

/** 배열에 있으면 빼고 없으면 넣습니다. (체크박스 누를 때) */
export function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
