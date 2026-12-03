"use client";

// 드라마 속 제주 (기업 과제). 영상 서비스처럼 어두운 바탕에 사진이 돋보이게 짰습니다.
// 위: 기능 메뉴(드라마·영화 속 제주 / 메뉴 읽기 / 길찾기)
// 처음 들어오면 "두둥" 시작 화면(Intro) → 드라마·영화: 가로로 넘기는 사진 줄(넷플릭스 · K-드라마 · 영화) → 누르면 상세 창
import { Bi } from "@/components/Bi";
import { ChatBot } from "@/components/visitor/ChatBot";
import { FeatureTabs } from "@/components/visitor/FeatureTabs";
import { Intro } from "@/components/visitor/Intro";
import { MenuSection } from "@/components/visitor/MenuSection";
import { DataStatusNote } from "@/components/visitor/DataStatusNote";
import { Modal } from "@/components/visitor/Modal";
import { PlaceDetail } from "@/components/visitor/PlaceDetail";
import { PlaceRow } from "@/components/visitor/PlaceRow";
import { RouteSection } from "@/components/visitor/RouteSection";
import { useVisitorData, type VisitorData } from "@/hooks/useVisitorData";
import { useVisitorGuide } from "@/hooks/useVisitorGuide";
import { VISITOR_COPY } from "@/lib/brand";
import { placesOfKind, SHOW_ROWS } from "@/lib/screen-places";

// 글과 줄은 가운데 폭 안에, 대표 사진만 화면 끝까지
const WIDE = "mx-auto w-full max-w-6xl px-4";

export default function VisitorsPage() {
  const data = useVisitorData();

  return (
    // data-page-theme="night" 가 있으면 globals.css 가 바탕과 머리글을 어둡게 바꿉니다.
    <div data-page-theme="night" className="space-y-8">
      <Intro />
      {/* 앱과 같게: 서버(Supabase) 데이터를 다 받은 뒤에만 화면을 그리고, 아니면 받는 중 · 오류 · 빈 안내 */}
      <DataStatusNote status={data.status} onRetry={data.reload} />
      {data.status === "ready" && <VisitorGuide data={data} />}
    </div>
  );
}

function VisitorGuide({ data }: { data: VisitorData }) {
  const g = useVisitorGuide(data);

  return (
    <>
      {/* 공통 머리글(높이 h-14) 바로 아래에 붙어 따라오는 기능 메뉴 */}
      <div className="sticky top-14 z-30 bg-night/95 pt-3 backdrop-blur">
        <div className={WIDE}>
          <FeatureTabs value={g.feature} onChange={g.setFeature} />
        </div>
      </div>

      {g.feature === "scenes" && (
        <>
          <div className={`${WIDE} space-y-6`}>
            <header className="space-y-2 pt-2">
              <p className="text-xs font-semibold text-primary">
                <Bi {...VISITOR_COPY.badge} />
              </p>
              <h1 className="text-3xl font-extrabold md:text-4xl">
                <Bi {...VISITOR_COPY.scenesTitle} stacked />
              </h1>
            </header>
            {SHOW_ROWS.map((row) => (
              <PlaceRow key={row.kind} title={row.title} titleEn={row.titleEn} places={placesOfKind(row.kind, g.data.places)} onOpen={g.openPlace} />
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
            <p className="text-xs font-semibold text-primary">
              <Bi {...VISITOR_COPY.badge} />
            </p>
            <h1 className="text-3xl font-extrabold md:text-4xl">
              <Bi {...(g.feature === "menu" ? VISITOR_COPY.menuTitle : VISITOR_COPY.routeTitle)} stacked />
            </h1>
          </header>
          {g.feature === "menu" && <MenuSection dishes={g.data.dishes} eateries={g.data.eateries} />}
          {g.feature === "route" && <RouteSection route={g.route} />}
        </div>
      )}

      <Modal open={g.openedPlace !== null} onClose={g.closePlace} label={g.openedPlace ? `${g.openedPlace.ko} ${g.openedPlace.en}` : "촬영지 Filming location"}>
        {g.openedPlace && <PlaceDetail place={g.openedPlace} onRoute={() => g.routeTo(g.openedPlace!.id)} />}
      </Modal>

      <ChatBot dishes={g.data.dishes} places={g.data.places} onOpenPlace={g.openPlace} />
    </>
  );
}
