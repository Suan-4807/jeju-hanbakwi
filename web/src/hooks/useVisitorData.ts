"use client";

// 외국인 여행 준비 화면의 데이터(촬영지 · 음식 · 식당)를 서버(api → Supabase)에서 받아 옵니다.
// 앱과 같게, 서버 데이터만 씁니다. 받는 중 · 실패(다시 시도) · 빈 데이터를 화면이 따로 보여 줍니다.
import { useCallback, useEffect, useState } from "react";
import { fetchVisitorData } from "@/lib/api";
import type { JejuDish } from "@/lib/jeju-menu";
import type { Eatery } from "@/lib/jeju-restaurants";
import type { ScenePlace } from "@/lib/screen-places";

export type DataStatus = "loading" | "ready" | "empty" | "error";
export type VisitorData = { places: ScenePlace[]; dishes: JejuDish[]; eateries: Eatery[] };

const EMPTY: VisitorData = { places: [], dishes: [], eateries: [] };

export function useVisitorData() {
  const [data, setData] = useState<VisitorData>(EMPTY);
  const [status, setStatus] = useState<DataStatus>("loading");
  const [attempt, setAttempt] = useState(0); // 늘리면 다시 받습니다(다시 시도 버튼)

  useEffect(() => {
    const controller = new AbortController();
    fetchVisitorData(controller.signal)
      .then((fresh) => {
        setData(fresh);
        // 서버가 빈 목록을 주면(DB 에 데이터를 아직 안 넣음) 빈 화면 안내. 길찾기는 촬영지가 하나 이상 있어야 합니다.
        setStatus(fresh.places.length ? "ready" : "empty");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  const reload = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  return { ...data, status, reload };
}
