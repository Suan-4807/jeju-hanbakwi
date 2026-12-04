"use client";

// 드라마 속 제주 (기업 과제). 영상 서비스처럼 어두운 바탕에 사진이 돋보이게 짰습니다.
// 위: 기능 메뉴(드라마·영화 속 제주 / 맛집 지도 / 길찾기)
// 처음 들어오면 "두둥" 시작 화면(Intro) → 드라마·영화: 가로로 넘기는 사진 줄(넷플릭스 · K-드라마 · 영화) → 누르면 상세 창
import { Bi } from "@/components/Bi";
import { ChatBot } from "@/components/visitor/ChatBot";
import { FeatureTabs } from "@/components/visitor/FeatureTabs";
import { HeroBillboard } from "@/components/visitor/HeroBillboard";
import { Intro } from "@/components/visitor/Intro";
import { MenuSection } from "@/components/visitor/MenuSection";
import { DataStatusNote } from "@/components/visitor/DataStatusNote";
import { Modal } from "@/components/visitor/Modal";
import { Reveal } from "@/components/visitor/Reveal";
import { PlaceDetail } from "@/components/visitor/PlaceDetail";
import { PlaceRow } from "@/components/visitor/PlaceRow";
import { RouteSection } from "@/components/visitor/RouteSection";
import { SceneMap } from "@/components/visitor/SceneMap";
import { Heart } from "lucide-react";
import { useSavedPlaces } from "@/hooks/useSaved";
import { useScrolled } from "@/hooks/useScrolled";
import { useVisitorData, type VisitorData } from "@/hooks/useVisitorData";
import { useVisitorGuide } from "@/hooks/useVisitorGuide";
import { VISITOR_COPY } from "@/lib/brand";
import { placesOfKind, SHOW_ROWS } from "@/lib/screen-places";
import type { Feature } from "@/lib/visitor-sample";

// 글과 줄은 가운데 폭 안에, 대표 사진만 화면 끝까지
const WIDE = "mx-auto w-full max-w-6xl px-4";

const FEATURE_TITLE = {
  scenes: VISITOR_COPY.scenesTitle,
  map: VISITOR_COPY.mapTitle,
  menu: VISITOR_COPY.menuTitle,
  route: VISITOR_COPY.routeTitle,
} satisfies Record<Feature, unknown>;

/** 외국인 여행 준비 화면 전체. initialFeature 를 주면 그 카테고리로 시작합니다(scenes 가 아니면 시작 화면 없이). */
export function VisitorsScreen({ initialFeature = "scenes" }: { initialFeature?: Feature }) {
  const data = useVisitorData();

  return (
    // data-page-theme="night" 가 있으면 globals.css 가 바탕과 머리글을 어둡게 바꿉니다.
    <div data-page-theme="night" className="space-y-8">
      {initialFeature === "scenes" && <Intro />}
      {/* 앱과 같게: 서버(Supabase) 데이터를 다 받은 뒤에만 화면을 그리고, 아니면 받는 중 · 오류 · 빈 안내 */}
      <DataStatusNote status={data.status} onRetry={data.reload} />
      {data.status === "ready" && <VisitorGuide data={data} initialFeature={initialFeature} />}
    </div>
  );
}

function VisitorGuide({ data, initialFeature }: { data: VisitorData; initialFeature: Feature }) {
  const g = useVisitorGuide(data, initialFeature);
  const saved = useSavedPlaces();
  const scrolled = useScrolled(); // 내리면 위 메뉴 바탕이 어두워짐
  // 찜한 곳(이 기기에 저장): 받은 데이터에 있는 것만, 찜한 순서대로
  const savedPlaces = saved.ids.map((id) => g.data.places.find((p) => p.id === id)).filter((p) => p !== undefined);

  return (
    <>
      {/* 공통 머리글(높이 h-14) 바로 아래에 붙어 따라오는 기능 메뉴 */}
      <div className={`sticky top-14 z-30 pt-3 transition-colors duration-300 ${scrolled ? "border-b border-night-line bg-night/95 backdrop-blur" : "border-b border-transparent bg-transparent"}`}>
        <div className={`${WIDE} flex items-start justify-between gap-3`}>
          <FeatureTabs value={g.feature} onChange={g.setFeature} />
          {/* 찜한 곳이 있으면 개수를 보여 주고, 누르면 첫 화면의 "내가 찜한 곳" 줄로 이동 */}
          {savedPlaces.length > 0 && (
            <button
              type="button"
              onClick={() => {
                g.setFeature("scenes");
                window.setTimeout(() => document.getElementById("saved-places")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
              }}
              aria-label={`내가 찜한 곳 ${savedPlaces.length}곳 My saved places`}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-sm font-bold text-white hover:bg-primary-dark"
            >
              <Heart size={14} fill="currentColor" aria-hidden="true" />
              {savedPlaces.length}
            </button>
          )}
        </div>
      </div>

      {g.feature === "scenes" && (
        <>
          {/* 맨 위 큰 배너: 바로 아래 줄들과 이어짐 */}
          <HeroBillboard places={g.data.places} onOpen={g.openPlace} onRoute={g.routeTo} />
          <div className={`${WIDE} space-y-6`}>
            <header className="space-y-2 pt-2">
              <h1 className="text-3xl font-extrabold md:text-4xl">
                <Bi {...VISITOR_COPY.scenesTitle} stacked />
              </h1>
            </header>
            {savedPlaces.length > 0 && (
              <div id="saved-places" className="scroll-mt-32">
                <Reveal>
                  <PlaceRow title="내가 찜한 곳" titleEn="My saved places" places={savedPlaces} onOpen={g.openPlace} onRoute={g.routeTo} />
                </Reveal>
              </div>
            )}
            {SHOW_ROWS.map((row) => (
              <Reveal key={row.kind}>
                <PlaceRow title={row.title} titleEn={row.titleEn} places={placesOfKind(row.kind, g.data.places)} onOpen={g.openPlace} onRoute={g.routeTo} />
              </Reveal>
            ))}
            <p className="text-xs text-night-muted">
              <Bi {...VISITOR_COPY.photoNote} stacked />
            </p>
          </div>
        </>
      )}

      {g.feature !== "scenes" && (
        <div className={`${WIDE} space-y-6`}>
          <header className="space-y-2">
            <h1 className="text-3xl font-extrabold md:text-4xl">
              <Bi {...FEATURE_TITLE[g.feature]} stacked />
            </h1>
            {g.feature === "map" && (
              <p className="text-sm text-night-muted">
                <Bi {...VISITOR_COPY.mapHint} />
              </p>
            )}
          </header>
          {g.feature === "map" && <SceneMap places={g.data.places} eateries={g.data.eateries} onOpen={g.openPlace} />}
          {g.feature === "menu" && <MenuSection key={g.dishRequest?.n ?? 0} dishes={g.data.dishes} eateries={g.data.eateries} initialOpenId={g.dishRequest?.id ?? null} />}
          {g.feature === "route" && <RouteSection route={g.route} />}
        </div>
      )}

      <Modal open={g.openedPlace !== null} onClose={g.closePlace} label={g.openedPlace ? `${g.openedPlace.ko} ${g.openedPlace.en}` : "촬영지 Filming location"}>
        {g.openedPlace && <PlaceDetail place={g.openedPlace} onRoute={() => g.routeTo(g.openedPlace!.id)} />}
      </Modal>

      <ChatBot dishes={g.data.dishes} places={g.data.places} onOpenPlace={g.openPlace} onOpenDish={g.openDish} />
    </>
  );
}
