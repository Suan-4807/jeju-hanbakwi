"use client";

// 촬영지 여행 플래너의 상태: 기간 · 바라는 것 · 짜는 중 · 결과 · 오류.
// 로그인 토큰과 내 키(하루 채팅 창에서 넣은 것)를 함께 보내, 하루 무료 횟수 · 내 키 규칙을 하루와 같게 씁니다.
import { useState } from "react";
import { ApiError, requestPlan } from "@/lib/api";
import { loadKey } from "@/lib/aiKey";
import type { PlanAnswer } from "@/lib/plan";

export type PlanError = "offline" | "tooMany" | null;

export function usePlanner(token: string | null) {
  const [days, setDays] = useState(2);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState<PlanAnswer | null>(null);
  const [error, setError] = useState<PlanError>(null);

  async function submit() {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      setAnswer(await requestPlan(days, message.trim(), { token, aiKey: loadKey() }));
    } catch (e) {
      setError(e instanceof ApiError && e.status === 429 ? "tooMany" : "offline");
    } finally {
      setLoading(false);
    }
  }

  return { setAnswer, days, setDays, message, setMessage, loading, answer, error, submit };
}
