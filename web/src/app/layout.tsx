import type { Metadata, Viewport } from "next";
import "./globals.css";
import Link from "next/link";
import { Bi } from "@/components/Bi";
import { BRAND, VISITOR_COPY } from "@/lib/brand";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} ${BRAND.nameEn} - ${BRAND.tagline} ${BRAND.taglineEn}`,
    template: `%s | ${BRAND.name} ${BRAND.nameEn}`,
  },
  description: `${BRAND.description} ${BRAND.descriptionEn}`,
};

export const viewport: Viewport = { themeColor: "#F26B1D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        {/* Pretendard 글꼴. 불러오지 못하면 globals.css 의 시스템 글꼴로 대체됩니다. */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body className="min-h-screen antialiased">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
            <Link href="/" className="text-lg font-extrabold text-primary">
              <Bi ko={BRAND.name} en={BRAND.nameEn} />
            </Link>
            <Link href="/visitors" className="rounded-pill px-3 py-1.5 text-sm font-semibold hover:bg-sand">
              <Bi {...VISITOR_COPY.navLabel} />
            </Link>
          </div>
        </header>
        {/* 폭 제한(max-w-6xl)은 각 화면이 정합니다. 대표 사진처럼 화면 끝까지 넓히는 화면이 있어서입니다. */}
        <main className="w-full pb-12">{children}</main>
      </body>
    </html>
  );
}
