"use client";

// 외국인 여행 준비 화면의 데이터(촬영지 · 음식 · 식당)를 서버(api)에서 받아 옵니다.
// - 받기 전에도 화면이 비지 않게, 웹에 들어 있는 같은 데이터로 먼저 그립니다.
// - 서버가 꺼져 있거나(로컬 api 를 안 켰을 때, 배포 사이트) 실패하면 그 데이터를 그대로 쓰고 알림만 띄웁니다.
import { useEffect, useState } from "react";
import { fetchVisitorData } from "@/lib/api";
import { JEJU_DISHES } from "@/lib/jeju-menu";
import { EATERIES } from "@/lib/jeju-restaurants";
import { SCENE_PLACES } from "@/lib/screen-places";

export type DataStatus = "loading" | "server" | "offline";

const BUNDLED = { places: SCENE_PLACES, dishes: JEJU_DISHES, eateries: EATERIES };

export function useVisitorData() {
  const [data, setData] = useState(BUNDLED);
  const [status, setStatus] = useState<DataStatus>("loading");

  useEffect(() => {
    const controller = new AbortController();
    fetchVisitorData(controller.signal)
      .then((fresh) => {
        // 서버가 빈 목록을 주면(데이터를 아직 안 넣음) 웹 데이터를 그대로 둡니다.
        if (fresh.places.length && fresh.dishes.length) {
          setData(fresh);
          setStatus("server");
        } else {
          setStatus("offline");
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("offline");
      });
    return () => controller.abort();
  }, []);

  return { ...data, status };
}
