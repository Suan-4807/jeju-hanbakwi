// 촬영지 여행 플래너(POST /visitor/plan)의 모양과 화면 없이 테스트할 계산.
import type { ChatQuota } from "./chat";
import type { JejuDish } from "./jeju-menu";
import type { ScenePlace } from "./screen-places";

export type PlanTime = "morning" | "lunch" | "afternoon" | "dinner";
export type PlanItem = { time: PlanTime; kind: "place" | "dish"; id: string; note_ko: string; note_en: string };
export type PlanDay = { day: number; items: PlanItem[] };
export type PlanAnswer = {
  source: "ai" | "rule";
  summary_ko: string;
  summary_en: string;
  days: PlanDay[];
  quota?: ChatQuota | null;
};

export const PLAN_DAYS = [1, 2, 3] as const;
export const PLAN_MESSAGE_LIMIT = 300;

export const TIME_LABEL: Record<PlanTime, { ko: string; en: string }> = {
  morning: { ko: "오전", en: "Morning" },
  lunch: { ko: "점심", en: "Lunch" },
  afternoon: { ko: "오후", en: "Afternoon" },
  dinner: { ko: "저녁", en: "Dinner" },
};

/** 눌러서 바로 넣는 바람 (외국인이 처음부터 쓰지 않아도 되게) */
export const PLAN_EXAMPLES = [
  { ko: "넷플릭스 촬영지 위주로", en: "Mostly Netflix spots" },
  { ko: "부모님과, 많이 안 걷게", en: "With my parents, not much walking" },
  { ko: "할랄 음식으로", en: "Halal food only" },
  { ko: "비건이에요", en: "I'm vegan" },
];

/** 일정 칸 하나를 화면에 그릴 모양으로. 받은 데이터에 없는 id 는 빼고 그립니다. */
export type PlanRow =
  | { time: PlanTime; kind: "place"; place: ScenePlace; note: { ko: string; en: string } }
  | { time: PlanTime; kind: "dish"; dish: JejuDish; note: { ko: string; en: string } };

export function planRows(day: PlanDay, places: ScenePlace[], dishes: JejuDish[]): PlanRow[] {
  const rows: PlanRow[] = [];
  for (const item of day.items) {
    const note = { ko: item.note_ko, en: item.note_en };
    if (item.kind === "place") {
      const place = places.find((p) => p.id === item.id);
      if (place) rows.push({ time: item.time, kind: "place", place, note });
    } else {
      const dish = dishes.find((d) => d.id === item.id);
      if (dish) rows.push({ time: item.time, kind: "dish", dish, note });
    }
  }
  return rows;
}

/** 일정에 나온 촬영지만 (지도 · 길찾기에 쓸 때) */
export function planPlaceIds(answer: PlanAnswer): string[] {
  return answer.days.flatMap((d) => d.items.filter((i) => i.kind === "place").map((i) => i.id));
}

/** 바람 칸에 예시를 더합니다(이미 있으면 그대로). 서버 글자 수 제한을 넘지 않게 자릅니다. */
export function addExample(message: string, example: string): string {
  if (message.includes(example)) return message;
  const joined = message.trim() ? `${message.trim()}, ${example}` : example;
  return joined.slice(0, PLAN_MESSAGE_LIMIT);
}
