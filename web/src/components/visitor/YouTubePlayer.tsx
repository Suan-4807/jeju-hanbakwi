"use client";

// 공식 유튜브 영상을 화면 안에서 재생합니다. 보통은 썸네일만 두었다가 누르면 플레이어를 불러오고,
// autoPlay 면 창이 열리자마자 바로 재생합니다(장소를 누른 것이 곧 '보고 싶다'는 뜻일 때).
// 왜 이렇게 하는지는 lib/youtube.ts 맨 위 설명을 보세요.
import { Bi } from "@/components/Bi";
import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeEmbedUrl, youtubeThumbUrl, youtubeWatchUrl, type Video } from "@/lib/youtube";

export function YouTubePlayer({ video, autoPlay = false }: { video: Video; autoPlay?: boolean }) {
  const [playing, setPlaying] = useState(autoPlay);

  return (
    <figure className="space-y-1">
      <div className="relative aspect-video overflow-hidden bg-black">
        {playing ? (
          <iframe
            src={youtubeEmbedUrl(video.youtubeId)}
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
      <figcaption className="px-6 text-[11px] text-night-muted">
        {video.channel ? `영상 Video: ${video.channel} 공식 채널 official channel` : <Bi ko="공식 예고편" en="Official trailer" />} ·{" "}
        <a href={youtubeWatchUrl(video.youtubeId)} target="_blank" rel="noopener noreferrer" className="underline">
          <Bi ko="유튜브에서 보기" en="Watch on YouTube" />
        </a>
      </figcaption>
    </figure>
  );
}
