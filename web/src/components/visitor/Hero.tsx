// 맨 위 큰 대표 화면. 화면 폭 끝까지 사진을 깔고, 왼쪽·아래를 어둡게 덮어 글자가 잘 읽히게 합니다.
// 배경은 사진이 천천히 다가오는 효과(slow-zoom). "재생"을 누르면 상세 창에서 공식 영상을 봅니다.
import { Info, Navigation, Play } from "lucide-react";
import { Bi } from "@/components/Bi";
import { showOf, type ScenePlace } from "@/lib/screen-places";
import { ActionButton } from "./LinkButton";
import { MediaImage, PhotoCredit } from "./Media";

type Props = { place: ScenePlace; onDetail: () => void; onRoute: () => void };

export function Hero({ place, onDetail, onRoute }: Props) {
  const show = showOf(place);
  return (
    // 화면 끝까지 넓은 사진. 글자만 가운데 폭(max-w-6xl) 안에 둡니다.
    <section aria-label="오늘의 촬영지 Today's filming location" className="relative w-full">
      <div className="relative h-[70vh] min-h-[460px] overflow-hidden">
        <MediaImage photo={place.photo} alt={`${place.ko} ${place.en}`} fallbackTitle={show.ko} zoom />
        <div className="absolute inset-0 bg-gradient-to-r from-night via-night/60 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />

        <div className="absolute inset-0 mx-auto flex max-w-6xl flex-col justify-end gap-4 px-4 pb-24">
          <p className="text-sm font-bold tracking-widest text-primary">
            <Bi ko="오늘의 촬영지" en="Today's filming location" />
          </p>
          <h1 className="max-w-xl text-4xl font-extrabold leading-tight md:text-6xl">
            <Bi ko={place.ko} en={place.en} stacked />
          </h1>
          <p className="text-sm text-night-muted">
            {show.ko} · {show.en} · {show.year}
          </p>
          <p className="max-w-lg text-base md:text-lg">
            <Bi ko={place.scene} en={place.sceneEn} stacked />
          </p>
          <div className="flex flex-wrap gap-3">
            {show.video && (
              <ActionButton primary onClick={onDetail}>
                <Play size={18} fill="currentColor" aria-hidden="true" />
                <Bi ko="재생" en="Play" />
              </ActionButton>
            )}
            <ActionButton primary={!show.video} onClick={onDetail}>
              <Info size={18} aria-hidden="true" />
              <Bi ko="자세히 보기" en="Details" />
            </ActionButton>
            <ActionButton onClick={onRoute}>
              <Navigation size={18} aria-hidden="true" />
              <Bi ko="길찾기" en="Directions" />
            </ActionButton>
          </div>
          <PhotoCredit photo={place.photo} />
        </div>
      </div>
    </section>
  );
}
