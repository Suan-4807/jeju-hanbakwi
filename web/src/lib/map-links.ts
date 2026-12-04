// 지도 서비스로 연결하는 주소를 만듭니다.
//
// - 네이버 지도 웹(map.naver.com): 화면이 한국어뿐입니다. (웹 코드에 한국어 글자 묶음만 들어 있는 것을 확인했고,
//   lang=en 을 붙여도 영어로 바뀌지 않았습니다.) 그래서 버튼에 "(한국어)"라고 적습니다.
//   검색은 한글 이름으로 합니다. 외국어 이름보다 한글 이름이 가장 정확히 찾아집니다.
// - 네이버 지도 앱(nmap://): 휴대폰에 앱이 있을 때만 열립니다. 앱 설정에서 언어를 English 로 바꾸면 영어로 보입니다.
//   형식은 NAVER Cloud 의 "지도 URL Scheme" 문서를 따릅니다.
// - 카카오맵: 한국 사람이 많이 쓰는 지도. 웹 링크(map.kakao.com/link)는 휴대폰에 앱이 없어도 열리고,
//   앱 주소(kakaomap://route)는 앱이 있을 때만 열립니다. 형식은 카카오맵 "URL Scheme" 문서를 따릅니다.
// - 구글 지도: 영어 화면이 필요한 여행자용. hl=en 으로 영어 화면을 요청합니다.
//   한국에서 구글 지도는 대중교통 길찾기만 되고 걷기·자동차 길찾기는 되지 않아 travelmode=transit 을 씁니다.

const APP_NAME = "jeju-hanbakwi";

type Place = { ko: string; lat: number; lng: number };

export function naverWebSearchUrl(name: string) {
  return `https://map.naver.com/p/search/${encodeURIComponent(name)}`;
}

/** 음식 이름으로 제주 식당 찾기. 네이버 지도의 리뷰·평점·정렬로 인기 있는 곳을 직접 볼 수 있습니다. */
export function naverFoodSearchUrl(dishKo: string) {
  return naverWebSearchUrl(`제주 ${dishKo}`);
}

/** 앱에서 대중교통 길찾기. 출발지를 모르면 앱이 현재 위치에서 출발합니다. */
export function naverAppRouteUrl(goal: Place, start?: Place) {
  const params = new URLSearchParams();
  if (start) {
    params.set("slat", String(start.lat));
    params.set("slng", String(start.lng));
    params.set("sname", start.ko);
  }
  params.set("dlat", String(goal.lat));
  params.set("dlng", String(goal.lng));
  params.set("dname", goal.ko);
  params.set("appname", APP_NAME);
  return `nmap://route/public?${params.toString()}`;
}

/** 구글 지도(영어 화면)에서 장소 찾기. 영어 이름으로 찾아야 목록의 가게·장소 이름도 영어로 나옵니다. */
export function googleSearchUrl(query: string) {
  const params = new URLSearchParams({ api: "1", query, hl: "en" });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

/** 구글 지도(영어 화면)에서 대중교통 길찾기. 출발지를 모르면 구글이 현재 위치에서 출발합니다. */
export function googleTransitUrl(goal: Place, start?: Place) {
  const params = new URLSearchParams({ api: "1", destination: `${goal.lat},${goal.lng}`, travelmode: "transit", hl: "en" });
  if (start) params.set("origin", `${start.lat},${start.lng}`);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

// 카카오맵 웹 링크는 "이름,위도,경도" 를 쉼표로 이어 붙이는 모양이라, 이름 안의 쉼표 · 슬래시는 뺍니다.
function kakaoPoint(p: Place) {
  return `${p.ko.replace(/[,/]/g, " ")},${p.lat},${p.lng}`;
}

/** 카카오맵 웹에서 대중교통 길찾기. 출발지를 모르면 도착지만 보여 줍니다(카카오맵이 거기서 길찾기를 이어 갑니다). */
export function kakaoWebRouteUrl(goal: Place, start?: Place) {
  if (!start) return `https://map.kakao.com/link/to/${encodeURIComponent(kakaoPoint(goal))}`;
  return `https://map.kakao.com/link/by/traffic/${encodeURIComponent(kakaoPoint(start))}/${encodeURIComponent(kakaoPoint(goal))}`;
}

/** 카카오맵 앱에서 대중교통 길찾기. 출발지를 모르면 앱이 현재 위치에서 출발합니다. */
export function kakaoAppRouteUrl(goal: Place, start?: Place) {
  const params = new URLSearchParams({ ep: `${goal.lat},${goal.lng}`, by: "PUBLICTRANSIT" });
  if (start) params.set("sp", `${start.lat},${start.lng}`);
  return `kakaomap://route?${params.toString()}`;
}
