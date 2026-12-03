"use client";

// 드라마 속 제주 화면 전체의 상태: 고른 기능(탭) · 상세 창에 연 촬영지 · 길찾기.
// 촬영지 상세 창의 "여기로 길찾기"가 길찾기 탭을 바꾸므로 한곳에 모았습니다.
import { useState } from "react";
import type { Feature } from "@/lib/visitor-sample";
import { useRoute } from "./useRoute";
import type { VisitorData } from "./useVisitorData";

/** data 는 서버에서 다 받은 뒤에만 넘깁니다(촬영지가 하나 이상). 받는 중 · 실패 화면은 page.tsx 가 그립니다. */
export function useVisitorGuide(data: VisitorData, initialFeature: Feature = "scenes") {
  const [feature, setFeature] = useState<Feature>(initialFeature);
  const [openedPlaceId, setOpenedPlaceId] = useState<string | null>(null);
  const route = useRoute(data.places);

  return {
    feature,
    setFeature,
    data,
    openedPlace: data.places.find((p) => p.id === openedPlaceId) ?? null,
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
