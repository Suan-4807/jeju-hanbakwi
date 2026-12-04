// 플래너 일정의 하루: 시간대 · 촬영지(누르면 상세 창) · 음식 카드.
import { Bi, Tr } from "@/components/Bi";
import { useT } from "@/hooks/useLang";
import type { JejuDish } from "@/lib/jeju-menu";
import { planRows, TIME_LABEL, type PlanDay, type PlanRow } from "@/lib/plan";
import { showOf, type ScenePlace } from "@/lib/screen-places";
import { MediaImage } from "./Media";

type Props = { day: PlanDay; places: ScenePlace[]; dishes: JejuDish[]; onOpenPlace: (id: string) => void };

export function PlanDayCard({ day, places, dishes, onOpenPlace }: Props) {
  const rows = planRows(day, places, dishes);
  return (
    <article className="space-y-3 rounded-xl border border-night-line bg-night-raised p-4">
      <h2 className="text-xl font-extrabold">
        {day.day}일째 <DayLabel n={day.day} />
      </h2>
      <ol className="space-y-2">
        {rows.map((row, i) => (
          <li key={i}>
            {row.kind === "place" ? (
              <button
                type="button"
                onClick={() => onOpenPlace(row.place.id)}
                className="flex w-full items-center gap-3 rounded-lg p-1 text-left hover:bg-night hover:ring-1 hover:ring-primary"
              >
                <RowBody row={row} />
              </button>
            ) : (
              <div className="flex items-center gap-3 p-1">
                <RowBody row={row} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </article>
  );
}

function RowBody({ row }: { row: PlanRow }) {
  const time = TIME_LABEL[row.time];
  const isPlace = row.kind === "place";
  const name = isPlace ? { ko: row.place.ko, en: row.place.en } : { ko: row.dish.ko, en: row.dish.en };
  const show = isPlace ? showOf(row.place) : null;
  return (
    <>
      <span className="w-14 shrink-0 text-xs font-bold text-primary">
        <Tr en={time.en} className="block" />
        <span className="block font-normal text-night-muted">{time.ko}</span>
      </span>
      <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md">
        <MediaImage photo={isPlace ? row.place.photo : row.dish.photo} alt="" fallbackTitle={show ? show.ko : name.ko} quiet />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          <Tr en={name.en} /> <span className="font-normal text-night-muted">{name.ko}</span>
        </span>
        {show && (
          <span className="block text-xs text-primary">
            <Tr en={show.en} /> · {show.ko}
          </span>
        )}
        {(row.note.ko || row.note.en) && (
          <span className="block text-xs text-night-muted">
            <Bi ko={row.note.ko} en={row.note.en} stacked />
          </span>
        )}
      </span>
    </>
  );
}

/** "Day 1" 을 고른 언어로 (第 1 天 · 1日目) */
function DayLabel({ n }: { n: number }) {
  const { lang, htmlLang } = useT();
  const text = lang === "zh" ? `第 ${n} 天` : lang === "ja" ? `${n}日目` : `Day ${n}`;
  return (
    <span lang={htmlLang} className="text-base font-normal text-night-muted">
      {text}
    </span>
  );
}
