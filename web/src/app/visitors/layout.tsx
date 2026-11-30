// page.tsx 가 화면 쪽("use client") 파일이라, 브라우저 탭 제목은 이 파일에서 정합니다.
import type { Metadata } from "next";
import { VISITOR_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: `${VISITOR_COPY.navLabel.ko} ${VISITOR_COPY.navLabel.en}` };

export default function VisitorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
