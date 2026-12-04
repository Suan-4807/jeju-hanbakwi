// 촬영지 상세 (상세 창 안).
// 공식 영상이 있으면 맨 위에서 바로 재생하고, 그 아래에 장소 이름 · 지도 버튼 · 장면 설명 · 지금 이곳 사진.
import { Globe, Heart, MapPin, Navigation } from "lucide-react";
import { Bi, Tr } from "@/components/Bi";
import { useSavedPlaces } from "@/hooks/useSaved";
import { useT } from "@/hooks/useLang";
import { googleSearchUrl, naverWebSearchUrl } from "@/lib/map-links";
import { showOf, type ScenePlace } from "@/lib/screen-places";
import { ActionButton } from "./LinkButton";
import { MediaImage, PhotoCredit } from "./Media";
import { ReviewSection } from "./ReviewSection";
import { YouTubePlayer } from "./YouTubePlayer";

function Row({ ko, en, children }: { ko: string; en: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="inline text-night-muted">
        <Bi ko={ko} en={en} />:{" "}
      </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

/** onRoute 가 없으면(플래너 화면 등) '여기로 길찾기' 버튼을 빼고 그립니다. */
export function PlaceDetail({ place, onRoute }: { place: ScenePlace; onRoute?: () => void }) {
  const show = showOf(place);
  const { lang } = useT();
  const saved = useSavedPlaces();
  const isSaved = saved.isSaved(place.id);

  return (
    <article>
      {show.video ? (
        // 장소를 누른 것이 곧 '보고 싶다'는 뜻이라, 영상이 있는 장소는 모두 창이 열리자마자 예고편을 재생합니다.
        // (브라우저가 소리 있는 자동 재생을 막으면 유튜브가 소리 없이 재생해요)
        <YouTubePlayer video={show.video} autoPlay />
      ) : (
        <div className="relative aspect-video overflow-hidden">
          <MediaImage photo={place.photo} alt={`${place.ko} ${place.en}`} fallbackTitle={show.ko} />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night-raised to-transparent" />
        </div>
      )}

      <div className="space-y-3 px-6 pt-5">
        <h2 className="text-3xl font-extrabold md:text-4xl">
          <Bi ko={place.ko} en={place.en} stacked />
        </h2>
        <div className="flex flex-wrap gap-2">
          <ActionButton primary href={googleSearchUrl(`${place.en}, Jeju`)}>
            <Globe size={16} aria-hidden="true" />
            <Bi ko="구글 지도" en="Google Maps (English)" />
          </ActionButton>
          <ActionButton href={naverWebSearchUrl(place.ko)}>
            <MapPin size={16} aria-hidden="true" />
            <Bi ko="네이버 지도" en="Naver Map (Korean)" />
          </ActionButton>
          {/* 찜: 로그인 없이 이 기기에만 저장 */}
          <button
            type="button"
            aria-pressed={isSaved}
            onClick={() => saved.toggle(place.id)}
            className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-bold transition-colors ${
              isSaved ? "bg-primary text-white" : "bg-white/20 text-night-text hover:bg-white/30"
            }`}
          >
            <Heart size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
            {isSaved ? <Bi ko="찜 완료" en="Saved" /> : <Bi ko="찜하기" en="Save" />}
          </button>
          {onRoute && (
            <ActionButton onClick={onRoute}>
              <Navigation size={16} aria-hidden="true" />
              <Bi ko="여기로 길찾기" en="Directions" />
            </ActionButton>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="text-sm font-bold text-primary">
            <Tr en={show.en} /> · {show.ko}
          </p>
          <p className="text-lg">
            <Bi ko={place.scene} en={place.sceneEn} stacked />
          </p>
          {!show.video && (
            <p className="text-xs text-night-muted">
              <Bi
                ko="이 작품은 권리자의 공식 영상을 찾지 못해 장소 사진을 보여 줍니다."
                en="No official video from the rights holder was found, so we show a photo of the place."
              />
            </p>
          )}
        </div>
        <dl className="space-y-2 text-sm">
          <Row ko="작품" en="Title">
            <Tr en={show.en} /> ({show.ko})
          </Row>
          <Row ko="장소" en="Place">
            <Tr en={place.en} /> · {place.ko}
            {/* 영어를 고른 사람에게는 DB 의 중국어 이름도 함께 (중국어를 고르면 위 이름이 이미 중국어) */}
            {lang === "en" && place.zh && ` · ${place.zh}`}
          </Row>
          <Row ko="지역" en="Area">
            {place.area} · {place.areaEn}
          </Row>
          <Row ko="출처" en="Source">
            <a href={place.source.url} target="_blank" rel="noopener noreferrer" className="underline">
              {place.source.label}
            </a>
          </Row>
        </dl>
      </div>

      {/* 영상이 위에 있을 때는 "지금 이곳"의 자유 이용 사진을 아래에 따로 보여 줍니다. */}
      {show.video && place.photo && (
        <section aria-label="지금 이곳 사진 Photo of the place today" className="space-y-2 border-t border-night-line p-6">
          <h3 className="font-bold">
            <Bi ko="지금 이곳은" en="This place today" />
          </h3>
          <div className="aspect-[16/7] overflow-hidden rounded-md">
            <MediaImage photo={place.photo} alt={`${place.ko} ${place.en}`} fallbackTitle={show.ko} />
          </div>
          <PhotoCredit photo={place.photo} />
        </section>
      )}
      {!show.video && (
        <div className="px-6 pb-6">
          <PhotoCredit photo={place.photo} />
        </div>
      )}
      {/* key: 다른 장소를 열면 쓰던 별점 · 글을 비웁니다 */}
      <ReviewSection key={place.id} kind="place" target={place.id} />
    </article>
  );
}
