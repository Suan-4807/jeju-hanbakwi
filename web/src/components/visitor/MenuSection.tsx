"use client";

// 메뉴 읽기: 체크리스트 → 맞는 음식 사진 타일 → 누르면 목록 바로 아래에 풀이 · 먹을 수 있는 곳이 펼쳐집니다.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Bi } from "@/components/Bi";
import { useMenuPicker } from "@/hooks/useMenuPicker";
import { VISITOR_COPY } from "@/lib/brand";
import { JEJU_WORDS } from "@/lib/visitor-sample";
import { DishDetail } from "./DishDetail";
import { DishTile } from "./DishTile";
import { MenuChecklist } from "./MenuChecklist";

export function MenuSection() {
  const m = useMenuPicker();
  const detailRef = useRef<HTMLElement>(null);
  const openedId = m.opened?.id;

  // 음식을 누르면 펼쳐진 설명으로 화면을 내려 줍니다.
  useEffect(() => {
    if (openedId) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [openedId]);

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
            {m.total}개 중 {m.dishes.length}개 · {m.dishes.length} of {m.total} — 눌러서 식당 보기 · Tap for restaurants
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

      {m.opened && (
        <section
          ref={detailRef}
          aria-label={`${m.opened.ko} ${m.opened.en}`}
          className="relative scroll-mt-20 overflow-hidden rounded-card bg-night-raised"
        >
          <button
            type="button"
            onClick={m.close}
            aria-label="닫기 Close"
            className="absolute right-3 top-3 z-10 rounded-pill bg-night p-2 text-night-text hover:bg-night-line"
          >
            <X size={20} aria-hidden="true" />
          </button>
          <DishDetail dish={m.opened} eateries={m.eateriesOf(m.opened.id)} />
        </section>
      )}

      <section aria-label="간판에 나오는 제주어 Jeju words on signs" className="rounded-card bg-night-raised p-4">
        <h3 className="mb-2 text-sm font-bold">
          <Bi ko="간판에 자주 나오는 제주어" en="Jeju dialect often seen on signs" />
        </h3>
        <dl className="space-y-1 text-sm">
          {JEJU_WORDS.map((w) => (
            <div key={w.ko} className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">{w.ko}</dt>
              <dd className="text-night-muted">
                {w.meaning} · {w.en}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
