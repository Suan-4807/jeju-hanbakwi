"use client";

// 관리자 AI 도우미 상태: 부탁 보내기(plan) → 제안 미리 보기 + 체크 → 선택한 것 저장(apply). 서버 주소는 lib/api.ts 만 부릅니다.
import { useCallback, useState } from "react";
import { defaultSelected, toActions, type AiPlan, type AiResult } from "@/lib/admin-ai";
import { adminAiApply, adminAiPlan } from "@/lib/api";

export function useAdminAi(token: string) {
  const [plan, setPlan] = useState<AiPlan | null>(null);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [results, setResults] = useState<AiResult[] | null>(null);
  const [busy, setBusy] = useState<"plan" | "apply" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ask = useCallback(
    async (instruction: string) => {
      setBusy("plan");
      setError(null);
      setResults(null);
      try {
        const p = await adminAiPlan(token, instruction);
        setPlan(p);
        setSelected(defaultSelected(p.proposals));
      } catch (e) {
        setPlan(null);
        setError(e instanceof Error ? e.message : "error");
      } finally {
        setBusy(null);
      }
    },
    [token],
  );

  const toggle = useCallback((i: number) => setSelected((cur) => cur.map((v, j) => (j === i ? !v : v))), []);

  const apply = useCallback(async () => {
    if (!plan) return;
    const actions = toActions(plan.proposals, selected);
    if (actions.length === 0) return;
    setBusy("apply");
    setError(null);
    try {
      const { results: r } = await adminAiApply(token, actions);
      setResults(r);
      setPlan(null); // 저장한 제안은 닫습니다(다시 누르면 같은 것이 또 저장되지 않게)
    } catch (e) {
      setError(e instanceof Error ? e.message : "error");
    } finally {
      setBusy(null);
    }
  }, [plan, selected, token]);

  const discard = useCallback(() => {
    setPlan(null);
    setResults(null);
    setError(null);
  }, []);

  return { plan, selected, results, busy, error, ask, toggle, apply, discard };
}
