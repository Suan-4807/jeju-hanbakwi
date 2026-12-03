// 촬영지 상세 (상세 창 안).
// 공식 영상이 있으면 맨 위에서 바로 재생하고, 그 아래에 장소 이름 · 지도 버튼 · 장면 설명 · 지금 이곳 사진.
import { Globe, MapPin, Navigation } from "lucide-react";
import { Bi } from "@/components/Bi";
import { googleSearchUrl, naverWebSearchUrl } from "@/lib/map-links";
import { showOf, type ScenePlace } from "@/lib/screen-places";
import { ActionButton } from "./LinkButton";
import { MediaImage, PhotoCredit } from "./Media";
import { YouTubePlayer } from "./YouTubePlayer";

function Row({ ko, en, children }: { ko: string; en: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="inline text-night-muted">
        {ko} {en}:{" "}
      </dt>
      <dd className="inline">{children}</dd>
    </div>
  );
}

export function PlaceDetail({ place, onRoute }: { place: ScenePlace; onRoute: () => void }) {
  const show = showOf(place);

  return (
    <article>
      {show.video ? (
        // 넷플릭스 시리즈 줄의 장소는 누르자마자 예고편을 재생합니다. (브라우저가 소리를 막으면 유튜브가 소리 없이 재생해요)
        <YouTubePlayer video={show.video} autoPlay={show.kind === "netflix"} />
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
            구글 지도 Google Maps (English)
          </ActionButton>
          <ActionButton href={naverWebSearchUrl(place.ko)}>
            <MapPin size={16} aria-hidden="true" />
            네이버 지도 Naver Map (한국어 Korean)
          </ActionButton>
          <ActionButton onClick={onRoute}>
            <Navigation size={16} aria-hidden="true" />
            <Bi ko="여기로 길찾기" en="Directions" />
          </ActionButton>
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-3">
          <p className="text-sm">
            <span className="font-bold text-primary">
              {show.channel === show.channelEn ? show.channel : `${show.channel} ${show.channelEn}`}
            </span>{" "}
            <span className="text-night-muted">· {show.year}</span>
          </p>
          <p className="text-lg">
            <Bi ko={place.scene} en={place.sceneEn} stacked />
          </p>
          {show.note && show.noteEn && (
            <p className="text-sm text-night-muted">
              <Bi ko={show.note} en={show.noteEn} stacked />
            </p>
          )}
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
            {show.ko} ({show.en})
          </Row>
          <Row ko="장소" en="Place">
            {place.ko} · {place.en}
            {place.zh && ` · ${place.zh}`}
          </Row>
          <Row ko="지역" en="Area">
            {place.area} · {place.areaEn}
          </Row>
          <Row ko="출처" en="Source">
            <a href={place.source.url} target="_blank" rel="noopener noreferrer" className="underline">
              {place.source.label}
            </a>
          </Row>
          {show.netflixUrl && (
            <div>
              <a href={show.netflixUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                넷플릭스에서 작품 보기 Watch on Netflix
              </a>
            </div>
          )}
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
    </article>
  );
}
