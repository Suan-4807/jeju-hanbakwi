"use client";

// 길찾기의 상태: 도착지(촬영지) · 출발지(공항·서귀포·현재 위치) · 현재 위치를 받는 중/실패.
import { useState } from "react";
import { landTarget, type ScenePlace } from "@/lib/screen-places";
import type { Text } from "@/lib/brand";
import { travelAdvice } from "@/lib/visitor-guide";
import { START_POINTS, type Point } from "@/lib/visitor-sample";

type Here = { status: "idle" | "loading" | "ok" | "error"; point?: Point; message?: Text };

export function useRoute(places: ScenePlace[]) {
  const [goalId, setGoalId] = useState(places[0].id);
  const [startKey, setStartKey] = useState<string>(START_POINTS[0].ko); // 출발지 이름 또는 "here"
  const [here, setHere] = useState<Here>({ status: "idle" });

  const goal = places.find((p) => p.id === goalId) ?? places[0];
  const start = startKey === "here" ? here.point : START_POINTS.find((p) => p.ko === startKey);
  // 섬(가파도)은 배 타는 곳까지가 버스·택시 길입니다.
  const target = landTarget(goal);
  const advice = start ? travelAdvice(start, target) : null;

  function locateMe() {
    setStartKey("here");
    if (!("geolocation" in navigator)) {
      setHere({ status: "error", message: { ko: "이 브라우저는 현재 위치를 지원하지 않아요.", en: "This browser doesn't support location." } });
      return;
    }
    setHere({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setHere({
          status: "ok",
          point: { ko: "현재 위치", en: "My location", lat: pos.coords.latitude, lng: pos.coords.longitude },
        }),
      () =>
        setHere({
          status: "error",
          message: {
            ko: "현재 위치를 받지 못했어요. 위치 권한을 확인하거나 출발지를 골라 주세요.",
            en: "Couldn't get your location. Check location permission or pick a starting point.",
          },
        }),
      { timeout: 10000 },
    );
  }

  return { places, goal, target, setGoalId, start, startKey, setStartKey, here, locateMe, advice };
}
