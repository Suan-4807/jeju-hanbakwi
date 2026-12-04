"use client";

// 내 주변: 버튼을 눌렀을 때만 위치를 묻고(권한 팝업), 받은 위치는 이 화면 안에서만 씁니다(저장 · 전송 없음).
import { useState } from "react";
import type { Text } from "@/lib/brand";

type Here = { status: "idle" | "loading" | "ok" | "error"; point?: { lat: number; lng: number }; message?: Text };

export function useNearby() {
  const [here, setHere] = useState<Here>({ status: "idle" });

  function locate() {
    if (!("geolocation" in navigator)) {
      setHere({ status: "error", message: { ko: "이 브라우저는 현재 위치를 지원하지 않아요.", en: "This browser doesn't support location." } });
      return;
    }
    setHere({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => setHere({ status: "ok", point: { lat: pos.coords.latitude, lng: pos.coords.longitude } }),
      () =>
        setHere({
          status: "error",
          message: { ko: "현재 위치를 받지 못했어요. 위치 권한을 확인해 주세요.", en: "Couldn't get your location. Please check location permission." },
        }),
      { timeout: 10000 },
    );
  }

  return { here, locate, clear: () => setHere({ status: "idle" }) };
}
