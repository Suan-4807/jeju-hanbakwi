"use client";

// AI 도우미 탭: 입력창에 부탁을 적으면 AI 가 할 일을 제안하고, 미리 보기에서 체크한 것만 저장합니다.
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { useAdminAi } from "@/hooks/useAdminAi";
import { detailLines, OP_LABEL, RESOURCE_LABEL, resultSummary } from "@/lib/admin-ai";

const EXAMPLES = [
  "무빙 촬영지 중 제주 서쪽에 있는 곳을 하나 추가해 줘",
  "고기국수 파는 식당 '올레국수 2호점'을 제주시에 추가하고 고기국수로 연결해 줘",
  "영어 이름이 비어 있거나 어색한 항목을 정리해 줘",
];

export function AdminAi({ token }: { token: string }) {
  const ai = useAdminAi(token);
  const [text, setText] = useState("");
  const checked = ai.plan ? ai.plan.proposals.filter((p, i) => ai.selected[i] && p.ok).length : 0;

  return (
    <section className="space-y-3">
      <form
        className="space-y-2 rounded-xl border border-line bg-surface p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) ai.ask(text.trim());
        }}
      >
        <label htmlFor="ai-text" className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles size={16} className="text-primary" aria-hidden="true" /> AI 에게 부탁하기 Ask the AI
        </label>
        <textarea
          id="ai-text"
          rows={3}
          maxLength={1500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="예: 새 촬영지 추가해 줘 / 이 식당 정보 고쳐 줘 / 빠진 영어 이름 정리해 줘"
          className="w-full rounded-lg border border-line bg-white px-3 py-2"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={ai.busy !== null || !text.trim()} className="flex items-center gap-1 rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50">
            {ai.busy === "plan" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
            {ai.busy === "plan" ? "생각하는 중..." : "보내기"}
          </button>
          {EXAMPLES.map((ex) => (
            <button key={ex} type="button" onClick={() => setText(ex)} className="rounded-full border border-line px-3 py-1 text-xs hover:bg-line/40">
              {ex}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted">AI 가 바로 저장하지 않아요. 아래 미리 보기에서 확인하고 체크한 것만 저장돼요. 좌표 · 주소는 AI 가 틀릴 수 있으니 꼭 확인해 주세요.</p>
      </form>

      {ai.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {ai.error}
        </p>
      )}

      {ai.results && (
        <div role="status" className="space-y-2 rounded-xl border border-line bg-surface p-4">
          <p className="font-bold">{resultSummary(ai.results)}</p>
          <ul className="space-y-1 text-sm">
            {ai.results.map((r, i) => (
              <li key={i} className={r.ok ? "text-green-700" : "text-red-700"}>
                {r.ok ? "✓" : "✗"} {r.op ? OP_LABEL[r.op] : ""} {r.id} {r.error ? `— ${r.error}` : ""}
              </li>
            ))}
          </ul>
          <button type="button" onClick={ai.discard} className="rounded-full border border-line px-4 py-1.5 text-sm font-bold hover:bg-line/40">
            닫기
          </button>
        </div>
      )}

      {ai.plan && (
        <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
          {ai.plan.reply && <p className="whitespace-pre-line text-sm">{ai.plan.reply}</p>}
          {ai.plan.proposals.length === 0 && <p className="text-sm text-muted">저장할 할 일이 없어요. 부탁을 더 자세히 적어 보세요.</p>}
          <ul className="space-y-2">
            {ai.plan.proposals.map((p, i) => (
              <li key={`${p.op}-${p.resource}-${p.id}-${i}`} className={`rounded-lg border px-3 py-2 ${p.ok ? (p.op === "delete" ? "border-red-300 bg-red-50" : "border-line") : "border-line bg-line/30 opacity-80"}`}>
                <label className="flex items-start gap-2">
                  <input type="checkbox" className="mt-1" checked={ai.selected[i] === true} disabled={!p.ok} onChange={() => ai.toggle(i)} aria-label={`${OP_LABEL[p.op]} ${p.label}`} />
                  <span className="min-w-0 flex-1">
                    <span className="font-bold">
                      <span className={`mr-2 rounded-full px-2 py-0.5 text-xs text-white ${p.op === "delete" ? "bg-red-600" : p.op === "update" ? "bg-secondary" : "bg-primary"}`}>{OP_LABEL[p.op]}</span>
                      {RESOURCE_LABEL[p.resource]} · {p.label} <span className="text-sm font-normal text-muted">({p.id})</span>
                    </span>
                    {p.error && <span className="mt-1 block text-sm text-red-700">저장할 수 없어요: {p.error}</span>}
                    {p.ok && p.op === "delete" && <span className="mt-1 block text-sm text-red-700">지우면 되돌릴 수 없어요. 정말 지우려면 직접 체크하세요.</span>}
                    {detailLines(p).map((line) => (
                      <span key={line} className="block break-words text-sm text-muted">
                        {line}
                      </span>
                    ))}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button type="button" onClick={ai.apply} disabled={checked === 0 || ai.busy !== null} className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-50">
              {ai.busy === "apply" ? "저장하는 중..." : `선택한 ${checked}개 저장`}
            </button>
            <button type="button" onClick={ai.discard} className="rounded-full border border-line px-5 py-2 text-sm font-bold hover:bg-line/40">
              버리기
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
