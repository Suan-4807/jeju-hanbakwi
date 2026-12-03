import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { LangProvider } from "@/hooks/useLang";
import { BRAND } from "@/lib/brand";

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
        <LangProvider>
        <Header />
        {/* 폭 제한(max-w-6xl)은 각 화면이 정합니다(화면 끝까지 넓히는 화면이 있어서).
            pb-24 는 좁은 화면에서 하단 탭에 내용이 가리지 않게 하는 여백 */}
        <main className="w-full pb-24 md:pb-12">{children}</main>
        </LangProvider>
      </body>
    </html>
  );
}
