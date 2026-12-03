// 브라우저 탭 제목
import type { Metadata } from "next";
import { VISITOR_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: `${VISITOR_COPY.mapTitle.ko} ${VISITOR_COPY.mapTitle.en}` };

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
