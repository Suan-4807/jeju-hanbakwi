// 가로로 넘기는 사진 줄 하나 (예: "K-드라마 속 제주"). 사진에 마우스를 올리면 살짝 커집니다.
import { Play } from "lucide-react";
import { Bi } from "@/components/Bi";
import type { ScenePlace } from "@/lib/screen-places";
import { showOf } from "@/lib/screen-places";
import { MediaImage } from "./Media";

type Props = { title: string; titleEn: string; places: ScenePlace[]; onOpen: (id: string) => void };

export function PlaceRow({ title, titleEn, places, onOpen }: Props) {
  return (
    <section aria-label={`${title} ${titleEn}`} className="space-y-2">
      <h2 className="text-lg font-bold md:text-xl">
        <Bi ko={title} en={titleEn} />
      </h2>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-3">
        {places.map((place) => {
          const show = showOf(place);
          return (
            <li key={place.id} className="w-60 shrink-0 md:w-72">
              <button
                type="button"
                onClick={() => onOpen(place.id)}
                className="group relative block aspect-video w-full overflow-hidden rounded-md text-left transition-transform duration-200 hover:z-10 hover:scale-105 focus-visible:scale-105"
              >
                <MediaImage photo={place.photo} alt={`${place.ko} ${place.en}`} fallbackTitle={show.ko} quiet />
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                {show.video && (
                  <span className="absolute right-2 top-2 flex items-center gap-1 rounded-sm bg-black/70 px-1.5 py-0.5 text-[10px] font-bold">
                    <Play size={10} fill="currentColor" aria-hidden="true" />
                    영상 Video
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 p-3">
                  <span className="block text-base font-bold leading-tight">{place.ko}</span>
                  <span className="block text-xs text-night-text/80">{place.en}</span>
                  <span className="block text-[11px] text-night-muted">
                    {show.ko} · {show.en}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
