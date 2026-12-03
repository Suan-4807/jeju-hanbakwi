// 사진 한 장(없으면 대체 그림)과 사진 출처 한 줄.
// 자유 이용 사진도 저작자·라이선스를 밝혀야 하므로 사진이 있는 곳에는 항상 출처를 함께 둡니다.
import { Bi } from "@/components/Bi";
import { Clapperboard } from "lucide-react";
import type { Photo } from "@/lib/screen-places";

type Props = {
  photo?: Photo;
  alt: string;
  fallbackTitle: string;
  className?: string;
  quiet?: boolean; // 작은 타일: 위에 이름이 따로 얹히므로 대체 그림에는 아이콘만
};

export function MediaImage({ photo, alt, fallbackTitle, className = "", quiet = false }: Props) {
  if (photo) {
    return (
      <img
        src={photo.src}
        alt={alt}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  // 사진이 없을 때: 바다 틸 → 감귤 오렌지 그라데이션 위에 작품 이름
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary to-primary-dark p-4 text-center text-white ${className}`}
    >
      <Clapperboard size={28} aria-hidden="true" />
      {!quiet && (
        <>
          <span className="text-lg font-extrabold">{fallbackTitle}</span>
          <span className="text-xs opacity-80"><Bi ko="자유 이용 사진을 아직 찾지 못했어요 ·" en="No free photo found yet" /></span>
        </>
      )}
    </div>
  );
}

export function PhotoCredit({ photo }: { photo?: Photo }) {
  if (!photo) return null;
  return (
    <p className="text-[11px] text-night-muted">
      <Bi ko="사진" en="Photo" />:{" "}
      <a href={photo.page} target="_blank" rel="noopener noreferrer" className="underline hover:text-night-text">
        {photo.author} · {photo.license}
      </a>
      {photo.caption && ` — ${photo.caption}`}
    </p>
  );
}
