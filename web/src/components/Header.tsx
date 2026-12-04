"use client";

// 오른쪽 위: 언어 단추(영어 · 중국어 · 일본어). 넓은 화면: 위쪽 메뉴 / 768px 미만: 아래쪽 탭 2개(여행 준비 · AI 플래너, 짧은 이름). 메뉴 글자는 고른 언어를 앞에 두고, "한국어 함께 보기"를 켜면 한국어도 보입니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plane, Sparkles, type LucideIcon } from "lucide-react";
import { Bi } from "@/components/Bi";
import { LangSwitcher } from "@/components/LangSwitcher";
import { BRAND, NAV_ITEMS } from "@/lib/brand";

const ICONS: Record<(typeof NAV_ITEMS)[number]["icon"], LucideIcon> = {
  plane: Plane,
  sparkles: Sparkles,
};

// 지금 주소가 메뉴의 href 에 해당하는지("/" 는 정확히 같을 때만)
function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  // 앱의 웹뷰 · 새 창에 지도만 띄우는 /embed/... 화면에는 메뉴를 그리지 않습니다.
  if (pathname.startsWith("/embed")) return null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          {/* 홈을 메뉴에서 빼서, 로고는 첫 메뉴(외국인 여행 준비)로 갑니다. */}
          <Link href="/visitors" className="text-lg font-extrabold text-primary">
            <Bi ko={BRAND.name} en={BRAND.nameEn} />
          </Link>
          {/* 넓은 화면에서만 보이는 상단 메뉴 */}
          <div className="flex items-center gap-1">
          <nav aria-label="주요 메뉴 Main menu" className="hidden gap-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-pill px-4 py-2 text-sm font-semibold transition-colors ${
                    active ? "bg-primary text-white" : "text-ink hover:bg-sand"
                  }`}
                >
                  <Bi ko={item.label} en={item.en} />
                </Link>
              );
            })}
          </nav>
          <LangSwitcher />
          </div>
        </div>
      </header>

      {/* 좁은 화면에서만 보이는 하단 탭 */}
      <nav
        aria-label="하단 메뉴 Bottom menu"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 border-t border-line bg-surface md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${
                active ? "text-primary" : "text-muted"
              }`}
            >
              <Icon size={22} aria-hidden="true" />
              <Bi {...item.short} stacked className="text-center leading-tight" />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
