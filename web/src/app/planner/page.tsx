"use client";

// 촬영지 여행 플래너: 기간 · 바라는 것 → 서버(POST /visitor/plan)가 촬영지 · 제주 음식으로 짠 일정.
// 촬영지 · 음식 카드는 이미 받은 /visitor 데이터로 그리고, 촬영지를 누르면 상세 창(예고편 바로 재생)이 열립니다.
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Bi } from "@/components/Bi";
import { DataStatusNote } from "@/components/visitor/DataStatusNote";
import { Modal } from "@/components/visitor/Modal";
import { PlaceDetail } from "@/components/visitor/PlaceDetail";
import { PlanDayCard } from "@/components/visitor/PlanDayCard";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/hooks/useLang";
import { dayText } from "@/lib/i18n";
import { usePlanner } from "@/hooks/usePlanner";
import { useVisitorData } from "@/hooks/useVisitorData";
import { PLANNER_COPY, VISITOR_COPY } from "@/lib/brand";
import { addExample, PLAN_DAYS, PLAN_EXAMPLES, PLAN_MESSAGE_LIMIT } from "@/lib/plan";

export default function PlannerPage() {
  const data = useVisitorData();
  const auth = useAuth();
  const planner = usePlanner(auth.token);
  const { t, lang } = useT();
  const [openedId, setOpenedId] = useState<string | null>(null);
  const opened = data.places.find((p) => p.id === openedId) ?? null;
  const answer = planner.answer;

  return (
    <div data-page-theme="night" className="mx-auto w-full max-w-4xl space-y-6 px-4 pb-10 pt-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold text-primary">
          <Bi {...VISITOR_COPY.badge} />
        </p>
        <h1 className="text-3xl font-extrabold md:text-4xl">
          <Bi {...PLANNER_COPY.title} stacked />
        </h1>
        <p className="text-night-muted">
          <Bi {...PLANNER_COPY.lead} stacked />
        </p>
      </header>

      <form
        className="space-y-4 rounded-xl border border-night-line bg-night-raised p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void planner.submit();
        }}
      >
        <fieldset className="space-y-2">
          <legend className="text-sm font-bold">
            <Bi {...PLANNER_COPY.days} />
          </legend>
          <div className="flex gap-2">
            {PLAN_DAYS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={planner.days === d}
                onClick={() => planner.setDays(d)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                  planner.days === d ? "bg-primary text-white" : "border border-night-line text-night-text hover:border-primary"
                }`}
              >
                {d}일 · {dayText(d, lang)}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block space-y-2">
          <span className="text-sm font-bold">
            <Bi {...PLANNER_COPY.wish} />
          </span>
          <textarea
            value={planner.message}
            onChange={(e) => planner.setMessage(e.target.value)}
            maxLength={PLAN_MESSAGE_LIMIT}
            rows={2}
            placeholder={`${t(PLANNER_COPY.wishPlaceholder.en)} · ${PLANNER_COPY.wishPlaceholder.ko}`}
            className="w-full rounded-lg bg-night px-3 py-2 text-sm outline-none ring-1 ring-night-line focus:ring-primary"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {PLAN_EXAMPLES.map((ex) => (
            <button
              key={ex.en}
              type="button"
              onClick={() => planner.setMessage(addExample(planner.message, ex.ko))}
              className="rounded-full border border-primary px-3 py-1 text-xs hover:bg-primary/20"
            >
              <Bi ko={ex.ko} en={ex.en} />
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={planner.loading || data.status !== "ready"}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-bold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {planner.loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}
          {planner.loading ? <Bi {...PLANNER_COPY.planning} /> : <Bi {...PLANNER_COPY.submit} />}
        </button>
      </form>

      {/* 카드를 그릴 촬영지 · 음식 데이터를 받는 중 · 실패 */}
      <DataStatusNote status={data.status} onRetry={data.reload} />

      {planner.error && (
        <p role="alert" className="rounded-lg bg-red-900/40 p-3 text-sm">
          <Bi {...PLANNER_COPY[planner.error]} stacked />
        </p>
      )}

      {data.status === "ready" && !answer && !planner.error && !planner.loading && (
        <p className="text-sm text-night-muted">
          <Bi {...PLANNER_COPY.empty} stacked />
        </p>
      )}

      {data.status === "ready" && answer && (
        <section aria-label="여행 일정 Trip plan" className="space-y-4">
          <div className="space-y-1">
            {answer.source === "rule" && (
              <span className="inline-block rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-white">
                <Bi {...PLANNER_COPY.rule} />
              </span>
            )}
            {(answer.summary_ko || answer.summary_en) && <Bi ko={answer.summary_ko} en={answer.summary_en} stacked />}
            {answer.source === "rule" && (
              <p className="text-xs text-night-muted">
                <Bi {...PLANNER_COPY.ruleNote} stacked />
              </p>
            )}
          </div>
          {answer.days.map((day) => (
            <PlanDayCard key={day.day} day={day} places={data.places} dishes={data.dishes} onOpenPlace={setOpenedId} />
          ))}
        </section>
      )}

      <Modal open={opened !== null} onClose={() => setOpenedId(null)} label={opened ? `${opened.ko} ${opened.en}` : "촬영지 Filming location"}>
        {opened && <PlaceDetail place={opened} />}
      </Modal>
    </div>
  );
}
