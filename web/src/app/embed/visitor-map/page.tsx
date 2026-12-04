"use client";

// 앱의 웹뷰(app/lib/widgets/spot_map_3d.dart)에 띄우는 지도 전용 화면. 웹의 지도와 같은 JejuMap 입니다.
import { useMemo } from "react";
import { JejuMap } from "@/components/visitor/JejuMap";
import { useVisitorData } from "@/hooks/useVisitorData";
import { buildMapPlaces } from "@/lib/map-places";

export default function EmbedVisitorMapPage() {
  const data = useVisitorData();
  const places = useMemo(() => buildMapPlaces(data.places, data.eateries), [data.places, data.eateries]);
  return <JejuMap places={places} fill />;
}
