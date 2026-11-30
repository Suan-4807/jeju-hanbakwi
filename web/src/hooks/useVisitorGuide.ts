"use client";

// 드라마 속 제주 화면 전체의 상태: 고른 기능(탭) · 상세 창에 연 촬영지 · 길찾기.
// 촬영지 상세 창의 "여기로 길찾기"가 길찾기 탭을 바꾸므로 한곳에 모았습니다.
import { useState } from "react";
import { SCENE_PLACES } from "@/lib/screen-places";
import type { Feature } from "@/lib/visitor-sample";
import { useRoute } from "./useRoute";

// 맨 위 대표 화면에 걸 촬영지: 사진이 있는 넷플릭스 작품 장소 중 하나
const FEATURED = SCENE_PLACES.find((p) => p.id === "seongsan") ?? SCENE_PLACES[0];

export function useVisitorGuide() {
  const [feature, setFeature] = useState<Feature>("scenes");
  const [openedPlaceId, setOpenedPlaceId] = useState<string | null>(null);
  const route = useRoute();

  return {
    feature,
    setFeature,
    featured: FEATURED,
    openedPlace: SCENE_PLACES.find((p) => p.id === openedPlaceId) ?? null,
    openPlace: setOpenedPlaceId,
    closePlace: () => setOpenedPlaceId(null),
    route,
    /** 촬영지에서 바로 길찾기 탭으로 */
    routeTo: (placeId: string) => {
      route.setGoalId(placeId);
      setOpenedPlaceId(null);
      setFeature("route");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
  };
}
