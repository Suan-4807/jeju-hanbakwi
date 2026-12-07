// 브라우저 탭 제목 (관리자 화면은 검색에 나오지 않게)
import type { Metadata } from "next";

export const metadata: Metadata = { title: "관리자 Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
