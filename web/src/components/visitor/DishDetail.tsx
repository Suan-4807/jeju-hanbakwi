// 음식 상세 (화면 위에 뜨는 창 안): 사진 → 이름 · 풀이 · 식단 표시 → 이 음식을 먹을 수 있는 곳.
import { Globe, MapPin, Store } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { ALLERGENS, type JejuDish } from "@/lib/jeju-menu";
import { EATERY_KIND, needsMenuCheck, type Eatery } from "@/lib/jeju-restaurants";
import { googleSearchUrl, naverFoodSearchUrl, naverWebSearchUrl } from "@/lib/map-links";
import { isHalalFriendly } from "@/lib/menu-filter";
import { ActionButton } from "./LinkButton";
import { PhotoCredit } from "./Media";
import { ReviewSection } from "./ReviewSection";

const SPICY = [
  { ko: "안 매움", en: "Not spicy" },
  { ko: "조금 매움", en: "Mild" },
  { ko: "매움", en: "Spicy" },
];

function Tag({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "good" | "warn" }) {
  const color = { plain: "bg-white/10", good: "bg-secondary", warn: "bg-primary-dark" }[tone];
  return <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${color}`}>{children}</span>;
}

export function DishDetail({ dish, eateries }: { dish: JejuDish; eateries: Eatery[] }) {
  const allergenNames = ALLERGENS.filter((a) => dish.allergens.includes(a.id)).map((a) => `${a.label} ${a.en}`);

  return (
    <article>
      <div className="relative aspect-[16/8] overflow-hidden">
        <img src={dish.photo.src} alt={`${dish.ko} ${dish.en}`} className="h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night-raised to-transparent" />
      </div>

      <div className="space-y-3 p-6">
        {dish.official7 && <p className="text-xs font-bold text-primary"><Bi ko="제주 7대 향토음식" en="Jeju's 7 signature dishes" /></p>}
        <h2 className="flex flex-wrap items-baseline gap-x-3">
          <Tr en={dish.en} className="text-3xl font-extrabold" />
          <span className="text-xl font-bold">{dish.ko}</span>
          <span className="text-night-muted">
            {dish.roman} · {dish.zh}
          </span>
        </h2>
        {dish.wrong && (
          <p className="text-sm text-primary">
            번역기 Machine translation: <s>{dish.wrong}</s> ✗
          </p>
        )}
        <p>
          <Bi ko={dish.about} en={dish.aboutEn} stacked />
        </p>
        <div className="flex flex-wrap gap-1">
          <Tag tone={dish.spicy ? "warn" : "good"}><Bi {...SPICY[dish.spicy]} /></Tag>
          {dish.pork && <Tag tone="warn"><Bi ko="돼지고기" en="Pork" /></Tag>}
          {dish.otherMeat && <Tag tone="warn"><Bi ko="육류" en="Meat" /></Tag>}
          {dish.cookingWine && <Tag tone="warn"><Bi ko="맛술" en="Cooking wine" /></Tag>}
          {isHalalFriendly(dish) && <Tag tone="good"><Bi ko="할랄" en="Halal-friendly" /></Tag>}
          {dish.vegan && <Tag tone="good"><Bi ko="비건" en="Vegan" /></Tag>}
          {allergenNames.length > 0 && <Tag>⚠ {allergenNames.join(", ")}</Tag>}
        </div>
        <PhotoCredit photo={dish.photo} />
        {dish.photo.note && <p className="text-[11px] text-night-muted">{dish.photo.note}</p>}
      </div>

      <section aria-label="먹을 수 있는 곳 Where to eat" className="space-y-3 border-t border-night-line p-6">
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Store size={20} aria-hidden="true" />
          <Bi ko={`${dish.ko} 먹으러 가기`} en={`Where to eat ${dish.en}`} />
        </h3>
        <div className="space-y-3 rounded-md bg-night p-4">
          <p className="text-sm">
            <Bi
              stacked
              ko="리뷰 수·평점으로 정렬한 인기 순위는 지도 서비스에서 바로 볼 수 있어요. (네이버 지도 웹은 한국어 화면이에요)"
              en="See popular places sorted by reviews and ratings on a map service. (Naver Map web is in Korean only.)"
            />
          </p>
          <div className="flex flex-wrap gap-2">
            <ActionButton primary href={googleSearchUrl(`${dish.roman} Jeju`)}>
              <Globe size={16} aria-hidden="true" />
              <Bi ko="구글 지도" en="Google Maps (English)" />
            </ActionButton>
            <ActionButton href={naverFoodSearchUrl(dish.ko)}>
              <MapPin size={16} aria-hidden="true" />
              <Bi ko="네이버 지도" en="Naver Map (Korean)" />
            </ActionButton>
          </div>
        </div>
        {eateries.length > 0 ? (
          <>
            <p className="text-xs text-night-muted">
              <Bi
                ko="여행 안내 글에 소개된 곳 (순위가 아니에요. 가기 전에 영업 여부를 확인하세요)"
                en="Places featured in travel guides (not a ranking — check opening hours before you go)"
              />
            </p>
            <ul className="grid gap-2 md:grid-cols-2">
              {eateries.map((e) => (
                <li key={e.id} className="space-y-1 rounded-md bg-night p-3">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-bold">{e.ko}</span>
                    <span className="font-semibold">{e.en}</span>
                    {needsMenuCheck(e, dish.id) && (
                      <span className="rounded-sm bg-primary-dark px-1.5 py-0.5 text-[10px] font-bold">
                        <Bi ko="메뉴 확인 필요" en="Check the menu" />
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-night-muted">
                    {EATERY_KIND[e.kind].ko} {EATERY_KIND[e.kind].en} · {e.area} · {e.areaEn}
                  </p>
                  <p className="text-sm text-night-muted">
                    <Bi ko={e.note} en={e.noteEn} stacked />
                  </p>
                  <p className="flex flex-wrap gap-3 text-xs">
                    <a href={googleSearchUrl(`${e.en} Jeju`)} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      <Bi ko="구글 지도" en="Google Maps" />
                    </a>
                    <a href={naverWebSearchUrl(e.ko)} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                      <Bi ko="네이버 지도" en="Naver Map" />
                    </a>
                    <a href={e.source.url} target="_blank" rel="noopener noreferrer" className="text-night-muted underline">
                      출처 Source: {e.source.label}
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-night-muted">
            <Bi
              stacked
              ko="아직 출처가 있는 식당을 모으지 못했어요. 위 지도 버튼으로 찾아보세요."
              en="We haven't collected sourced restaurants for this dish yet. Use the map buttons above."
            />
          </p>
        )}
      </section>
      <ReviewSection key={dish.id} kind="dish" target={dish.id} />
    </article>
  );
}
