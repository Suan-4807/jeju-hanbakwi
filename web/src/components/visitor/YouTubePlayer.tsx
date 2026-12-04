"use client";

// 공식 유튜브 영상을 화면 안에서 재생합니다. 보통은 썸네일만 두었다가 누르면 플레이어를 불러오고,
// autoPlay 면 창이 열리자마자 바로 재생합니다(장소를 누른 것이 곧 '보고 싶다'는 뜻일 때).
// 왜 이렇게 하는지는 lib/youtube.ts 맨 위 설명을 보세요.
import { Bi } from "@/components/Bi";
import { useState } from "react";
import { Play } from "lucide-react";
import { isSafariLike, youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl, type Video } from "@/lib/youtube";

export function YouTubePlayer({ video, autoPlay = false }: { video: Video; autoPlay?: boolean }) {
  const [playing, setPlaying] = useState(autoPlay);
  // 영상은 누른 뒤에 그려지므로(서버에서 미리 그리지 않음) 브라우저 정보를 바로 읽어도 됩니다.
  const [muted] = useState(() => typeof navigator !== "undefined" && isSafariLike(navigator.userAgent));

  return (
    <figure className="space-y-1">
      <div className="relative aspect-video overflow-hidden bg-black">
        {playing ? (
          <iframe
            src={youtubeEmbedUrl(video.youtubeId, muted)}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0"
            aria-label={`${video.title} 재생 Play`}
          >
            <img src={youtubeThumbUrl(video.youtubeId)} alt="" className="h-full w-full object-cover opacity-80" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex items-center gap-2 rounded-md bg-night-text px-5 py-3 text-base font-bold text-night transition-transform group-hover:scale-105">
                <Play size={22} fill="currentColor" aria-hidden="true" />
                재생 <span className="font-normal">Play</span>
              </span>
            </span>
          </button>
        )}
      </div>
      {playing && muted && (
        <p className="px-6 text-[11px] text-night-muted">
          <Bi ko="사파리는 소리를 끈 채 시작해요 — 영상의 스피커 단추를 누르면 소리가 나요" en="Safari starts muted — tap the speaker on the video for sound" />
        </p>
      )}
      <figcaption className="px-6 text-[11px] text-night-muted">
        {video.channel ? `영상 Video: ${video.channel} 공식 채널 official channel` : <Bi ko="공식 예고편" en="Official trailer" />} ·{" "}
        <a href={youtubeWatchUrl(video.youtubeId)} target="_blank" rel="noopener noreferrer" className="underline">
          <Bi ko="유튜브에서 보기" en="Watch on YouTube" />
        </a>
      </figcaption>
    </figure>
  );
}
