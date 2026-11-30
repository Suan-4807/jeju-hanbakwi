// 첫 화면: 인사 + 한 줄 소개 + 검색바 → 테마 칩
import { SearchBar } from "@/components/SearchBar";
import { ThemeChips } from "@/components/ThemeChips";
import { Bi } from "@/components/Bi";
import { BRAND } from "@/lib/brand";

const THEMES = [
  { ko: "바다", en: "Sea" },
  { ko: "오름", en: "Oreum" },
  { ko: "숲", en: "Forest" },
  { ko: "폭포", en: "Waterfall" },
  { ko: "카페", en: "Café" },
  { ko: "드라이브", en: "Drive" },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 pt-6">
      <section className="space-y-4 pt-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">
          <Bi ko={BRAND.greeting} en={BRAND.greetingEn} stacked />
        </h1>
        <p className="text-muted">
          <Bi ko={BRAND.description} en={BRAND.descriptionEn} />
        </p>
        <SearchBar />
      </section>

      <section aria-label="테마 Themes" className="space-y-3">
        <h2 className="text-lg font-bold">
          <Bi ko="테마로 찾기" en="Browse by theme" />
        </h2>
        <ThemeChips themes={THEMES} />
      </section>
    </div>
  );
}
