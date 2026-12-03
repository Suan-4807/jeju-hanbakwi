// 메뉴 체크리스트: 식단(할랄·비건) · 맵기 · 알레르기 · 취향. 영상 서비스의 장르 버튼처럼 한 줄씩.
import { Bi } from "@/components/Bi";
import { chipDark } from "@/components/ui";
import { ALLERGENS, TASTES, type Allergen, type Taste } from "@/lib/jeju-menu";
import type { MenuPrefs } from "@/lib/menu-filter";

type Props = {
  prefs: MenuPrefs;
  onFlag: (key: "halal" | "vegan" | "noSpicy") => void;
  onAllergen: (a: Allergen) => void;
  onTaste: (t: Taste) => void;
  onReset: () => void;
};

function Row({ ko, en, children }: { ko: string; en: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-full text-xs font-bold text-night-muted md:w-36">
        <Bi ko={`${ko} ·`} en={en} />
      </span>
      {children}
    </div>
  );
}

export function MenuChecklist({ prefs, onFlag, onAllergen, onTaste, onReset }: Props) {
  const flag = (key: "halal" | "vegan" | "noSpicy", ko: string, en: string) => (
    <button type="button" aria-pressed={prefs[key]} className={chipDark(prefs[key])} onClick={() => onFlag(key)}>
      <Bi ko={ko} en={en} />
    </button>
  );

  return (
    <section aria-label="체크리스트 Checklist" className="space-y-3 rounded-card bg-night-raised p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-bold">
          <Bi ko="나에게 맞는 음식만 보기" en="Show only dishes that suit me" />
        </h2>
        <button type="button" onClick={onReset} className="shrink-0 text-xs text-night-muted underline hover:text-night-text">
          <Bi ko="모두 지우기" en="Clear all" />
        </button>
      </div>
      <Row ko="식단" en="Diet">
        {flag("halal", "할랄", "Halal-friendly")}
        {flag("vegan", "비건", "Vegan")}
        {flag("noSpicy", "안 매운 것만", "Not spicy")}
      </Row>
      <Row ko="빼고 싶은 재료" en="Allergies">
        {ALLERGENS.map((a) => {
          const on = prefs.avoid.includes(a.id);
          return (
            <button key={a.id} type="button" aria-pressed={on} className={chipDark(on)} onClick={() => onAllergen(a.id)}>
              {on ? "✕ " : ""}
              <Bi ko={a.label} en={a.en} />
            </button>
          );
        })}
      </Row>
      <Row ko="취향" en="I feel like">
        {TASTES.map((t) => {
          const on = prefs.tastes.includes(t.id);
          return (
            <button key={t.id} type="button" aria-pressed={on} className={chipDark(on)} onClick={() => onTaste(t.id)}>
              <Bi ko={t.label} en={t.en} />
            </button>
          );
        })}
      </Row>
      <p className="text-xs text-night-muted">
        <Bi
          stacked
          ko="흔한 조리법 기준이라 가게마다 다를 수 있어요. 할랄은 인증이 아니라 돼지고기·육류·맛술이 흔히 들어가지 않는다는 뜻이에요. 꼭 가게에 물어보세요."
          en="Based on common recipes; each restaurant may differ. 'Halal-friendly' is not a certification — it means pork, meat and cooking wine are not usually used. Please ask the restaurant."
        />
      </p>
    </section>
  );
}
