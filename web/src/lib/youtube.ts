// 유튜브 공식 영상을 우리 화면 안에서 재생하기 위한 주소.
//
// 왜 유튜브 "퍼가기(embed)"인가요?
//   드라마·영화 영상은 저작권이 제작사·방송사에 있습니다. 영상 파일을 복사해 올리면 안 되지만,
//   권리자가 자기 유튜브 채널에 올리고 퍼가기를 허용한 영상은 유튜브 플레이어째 우리 화면에 넣어 보여 줄 수 있습니다.
//   영상은 계속 권리자 채널에서 재생되고(조회수·광고도 그쪽), 권리자가 내리면 우리 화면에서도 사라집니다.
// - youtube-nocookie.com: 누르기 전에는 추적 쿠키를 남기지 않는 유튜브 공식 주소입니다.
// - 처음에는 썸네일만 보여 주고, 눌렀을 때 플레이어를 불러옵니다(페이지가 가볍고 빠름).

export type Video = { youtubeId: string; title: string; channel: string };

export function youtubeEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
}

export function youtubeThumbUrl(id: string) {
  return `https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`;
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
}
