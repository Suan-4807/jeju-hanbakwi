"use client";

// 맛집 지도(메뉴 읽기): 체크리스트 → 맞는 음식 사진 타일 → 누르면 화면 위에 창이 떠서 풀이 · 먹을 수 있는 곳을 바로 보여 줍니다.
import { Bi, Tr } from "@/components/Bi";
import { useMenuPicker } from "@/hooks/useMenuPicker";
import { VISITOR_COPY } from "@/lib/brand";
import type { JejuDish } from "@/lib/jeju-menu";
import type { Eatery } from "@/lib/jeju-restaurants";
import { JEJU_WORDS } from "@/lib/visitor-sample";
import { DishDetail } from "./DishDetail";
import { DishTile } from "./DishTile";
import { MenuChecklist } from "./MenuChecklist";
import { Modal } from "./Modal";

export function MenuSection({ dishes, eateries, initialOpenId = null }: { dishes: JejuDish[]; eateries: Eatery[]; initialOpenId?: string | null }) {
  const m = useMenuPicker(dishes, eateries, initialOpenId);
  const openedId = m.opened?.id;

  return (
    <div className="space-y-6">
      <MenuChecklist
        prefs={m.prefs}
        onFlag={m.toggleFlag}
        onAllergen={m.toggleAllergen}
        onTaste={m.toggleTaste}
        onReset={m.reset}
      />

      <section aria-label="음식 목록 Dishes" className="space-y-3">
        <h2 className="text-lg font-bold md:text-xl">
          <Bi ko="제주 향토 음식" en="Jeju local food" />{" "}
          <span className="text-sm font-normal text-night-muted">
            {m.dishes.length} / {m.total} · {m.total}개 중 {m.dishes.length}개 — <Bi ko="눌러서 식당 보기" en="Tap for restaurants" />
          </span>
        </h2>
        {m.dishes.length === 0 ? (
          <p className="rounded-card border border-dashed border-night-line p-6 text-center text-sm text-night-muted">
            <Bi {...VISITOR_COPY.noDish} stacked />
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
            {m.dishes.map((d) => (
              <li key={d.id}>
                <DishTile dish={d} selected={d.id === openedId} onOpen={() => m.open(d.id)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="간판에 나오는 제주어 Jeju words on signs" className="rounded-card bg-night-raised p-4">
        <h3 className="mb-2 text-sm font-bold">
          <Bi ko="간판에 자주 나오는 제주어" en="Jeju dialect often seen on signs" />
        </h3>
        <dl className="space-y-1 text-sm">
          {JEJU_WORDS.map((w) => (
            <div key={w.ko} className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">{w.ko}</dt>
              <dd className="text-night-muted">
                {w.meaning} · <Tr en={w.en} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <Modal open={m.opened !== null} onClose={m.close} label={m.opened ? `${m.opened.ko} ${m.opened.en}` : "음식 Dish"}>
        {m.opened && <DishDetail dish={m.opened} eateries={m.eateriesOf(m.opened.id)} />}
      </Modal>
    </div>
  );
}
