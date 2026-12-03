// 브라우저 탭 제목
import type { Metadata } from "next";
import { PLANNER_COPY } from "@/lib/brand";

export const metadata: Metadata = { title: `${PLANNER_COPY.navLabel.ko} ${PLANNER_COPY.navLabel.en}` };

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
