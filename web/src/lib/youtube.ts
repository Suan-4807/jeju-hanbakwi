// 유튜브 공식 영상을 우리 화면 안에서 재생하기 위한 주소.
//
// 왜 유튜브 "퍼가기(embed)"인가요?
//   드라마·영화 영상은 저작권이 제작사·방송사에 있습니다. 영상 파일을 복사해 올리면 안 되지만,
//   권리자가 자기 유튜브 채널에 올리고 퍼가기를 허용한 영상은 유튜브 플레이어째 우리 화면에 넣어 보여 줄 수 있습니다.
//   영상은 계속 권리자 채널에서 재생되고(조회수·광고도 그쪽), 권리자가 내리면 우리 화면에서도 사라집니다.
// - youtube-nocookie.com: 누르기 전에는 추적 쿠키를 남기지 않는 유튜브 공식 주소입니다.
// - 처음에는 썸네일만 보여 주고, 눌렀을 때 플레이어를 불러옵니다(페이지가 가볍고 빠름).

export type Video = { youtubeId: string; title: string; channel: string };

// muted: 사파리(아이폰 · 맥)는 소리 있는 자동재생을 막고 "소리 끈 자동재생"만 허용하므로, 그때는 소리를 끈 채 시작합니다.
export function youtubeEmbedUrl(id: string, muted = false) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1${muted ? "&mute=1" : ""}`;
}

/** 카드에 마우스를 올렸을 때 사진 위에서 소리 없이 짧게 돌리는 미리보기 주소(조작 막대 · 관련 영상 없음) */
export function youtubePreviewUrl(id: string) {
  const v = encodeURIComponent(id);
  return `https://www.youtube-nocookie.com/embed/${v}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&modestbranding=1&disablekb=1&loop=1&playlist=${v}`;
}

/** 사파리(아이폰 · 아이패드 · 맥)인지. 크롬 · 파이어폭스 · 엣지는 아이폰에서도 사파리 엔진이라 따로 구분하지 않습니다. */
export function isSafariLike(ua: string) {
  const iOS = /iPhone|iPad|iPod/.test(ua);
  const macSafari = /Safari/.test(ua) && !/Chrome|Chromium|Android|Edg|OPR/.test(ua);
  return iOS || macSafari;
}

export function youtubeThumbUrl(id: string) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
}

// 촬영지 카드 썸네일 = 공식 예고편의 장면.
// 장면을 캡처해 다시 올리지 않고, 유튜브가 그 영상에 붙여 주는 이미지 주소를 그대로 씁니다.
// (hqdefault: 대표 썸네일, hq1 · hq2 · hq3: 유튜브가 영상의 앞 · 가운데 · 뒤에서 자동으로 뽑은 장면)
// 카드를 누르면 바로 그 예고편이 재생되므로, 썸네일은 그 영상의 미리보기로만 쓰입니다.
export const TRAILER_FRAMES = ["hqdefault", "hq1", "hq2", "hq3"] as const;

export function youtubeFrameUrl(id: string, frame: number) {
  const name = TRAILER_FRAMES[frame % TRAILER_FRAMES.length];
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${name}.jpg`;
}

/** 같은 예고편을 쓰는 장소끼리는 서로 다른 장면이 되게, 장소 id → 썸네일 주소. 예고편이 없는 장소는 빠집니다. */
export function trailerFrames(items: { id: string; youtubeId?: string }[]) {
  const used = new Map<string, number>(); // 예고편마다 지금까지 쓴 장면 수
  const frames = new Map<string, string>();
  for (const { id, youtubeId } of items) {
    if (!youtubeId) continue;
    const n = used.get(youtubeId) ?? 0;
    used.set(youtubeId, n + 1);
    frames.set(id, youtubeFrameUrl(youtubeId, n));
  }
  return frames;
}

/** 큰 배너용 고해상도 장면(1280x720). 없는 영상도 있으니 화면에서는 실패하면 작은 사진으로 바꿉니다. */
export function youtubeHeroUrl(id: string) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/maxresdefault.jpg`;
}
