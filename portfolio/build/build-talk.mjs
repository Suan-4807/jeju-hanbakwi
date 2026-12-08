// 발표용 PPTX (7장, 넷플릭스 양식). 실행: node build-talk.mjs  → ../jeju_talk.pptx
// 캡처는 shots/ · app/ · pres/(지구마불 나미비아 장면) 에 있는 것을 씁니다.
import pptxgen from "pptxgenjs";
import { readFileSync } from "node:fs";
const NOTES = JSON.parse(readFileSync(new URL("./talk-notes.json", import.meta.url), "utf8")); // 3분 대본(쪽별)

const FONT = "Malgun Gothic"; // 윈도우 기본 글꼴 — 설치 걱정 없음
const C = { bg: "141414", card: "1F1F1F", red: "E50914", w: "FFFFFF", g: "B3B3B3", dg: "808080", gold: "E6B409", blue: "0972E6" };
const W = 13.333, H = 7.5;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "제주 한 바퀴 — 발표";
pres.author = "Suan Han";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

const warns = [];
function lines(text, wIn, pt) {
  let n = 0;
  for (const para of String(text).split("\n")) {
    let w = 0, l = 1;
    for (const ch of para) {
      const cw = (ch.charCodeAt(0) > 0x2e80 ? 1 : 0.55) * pt / 72;
      if (w + cw > wIn) { l++; w = cw; } else w += cw;
    }
    n += l;
  }
  return n;
}
const textOf = (t) => (Array.isArray(t) ? t.map((r) => r.text).join("") : t);
let sn = 0;
function T(s, text, x, y, w, h, o = {}) {
  const pt = o.fontSize ?? 16;
  const need = lines(textOf(text), w - 0.2, pt) * pt / 72 * 1.3 + 0.08;
  if (need > h) warns.push(`s${s.__n}: 필요 ${need.toFixed(2)}in > ${h.toFixed(2)}in — "${textOf(text).slice(0, 20)}"`);
  s.addText(text, { x, y, w, h, fontFace: FONT, fontSize: pt, color: o.color ?? C.w, isTextBox: true, margin: 0.05, valign: o.valign ?? "top", ...o });
}
function slide(notes) {
  const s = pres.addSlide();
  s.__n = ++sn;
  s.background = { color: C.bg };
  const note = NOTES[sn - 1] ?? notes;
  if (note) s.addNotes(note);
  // 넷플릭스식 윗줄: 왼쪽에 빨간 로고 글자, 오른쪽에 쪽 번호
  T(s, "JEJU", 0.5, 0.28, 1.6, 0.4, { fontSize: 18, bold: true, color: C.red, charSpacing: 6 });
  T(s, `${sn} / 9`, W - 1.8, 0.28, 1.3, 0.4, { fontSize: 12, color: C.dg, align: "right" });
  return s;
}
// 번호 · 제목 (예: "02 풀려는 문제")
function head(s, no, title, sub) {
  T(s, no, 0.5, 0.85, 0.9, 0.7, { fontSize: 30, bold: true, color: C.red });
  T(s, title, 1.35, 0.85, W - 2, 0.7, { fontSize: 30, bold: true });
  if (sub) T(s, sub, 1.35, 1.5, W - 2, 0.5, { fontSize: 16, color: C.g });
}
function img(s, path, x, y, w, h, o = {}) {
  s.addShape(pres.ShapeType.roundRect, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: "2B2B2B" }, line: { color: o.line ?? "3A3A3A", width: 1 }, rectRadius: o.phone ? 0.12 : 0.05 });
  s.addImage({ path, x, y, w, h, sizing: { type: "cover", w, h } });
}
function tag(s, text, x, y, w, color = C.red) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.36, fill: { color }, line: { color }, rectRadius: 0.06 });
  s.addText(text, { x, y, w, h: 0.36, fontFace: FONT, fontSize: 12, bold: true, color: C.w, align: "center", valign: "middle", isTextBox: true, margin: 0 });
}
function btn(s, text, x, y, w, white) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.55, fill: { color: white ? C.w : "6D6D6E" }, line: { color: white ? C.w : "6D6D6E" }, rectRadius: 0.06 });
  s.addText(text, { x, y, w, h: 0.55, fontFace: FONT, fontSize: 16, bold: true, color: white ? "000000" : C.w, align: "center", valign: "middle", isTextBox: true, margin: 0 });
}
const SH = "shots/", AP = "app/", PR = "pres/";

// ───────── 1 한 줄 소개 (넷플릭스 히어로 배너 모양)
{
  const s = slide("안녕하세요. 제가 만든 '제주 한 바퀴'를 소개합니다. 한 줄로 말하면, 드라마·영화 속 제주를 보고 제주에 오고 싶어진 외국인이, 촬영지와 맛집을 지도에서 고르고 AI 일정까지 짜는 웹·앱 서비스입니다. (약 20초)");
  img(s, SH + "splash_ko.png", 6.6, 1.0, 6.2, 3.875);
  tag(s, "시리즈 · 외국인 여행 준비", 0.6, 1.5, 2.6);
  T(s, [{ text: "제주 ", options: { color: C.w } }, { text: "한 바퀴", options: { color: C.red } }], 0.6, 2.0, 6, 1.2, { fontSize: 60, bold: true });
  T(s, "K-드라마 속 제주를 보고 온 외국인이\n촬영지 · 맛집 · AI 일정까지 한 번에 준비하는 웹 · 앱", 0.6, 3.3, 5.9, 1.2, { fontSize: 18, color: "DDDDDD" });
  btn(s, "▶  재생", 0.6, 4.7, 1.8, true);
  btn(s, "ⓘ  상세 정보", 2.55, 4.7, 2.0, false);
  T(s, "만든 사람  Suan Han    ·    웹 · 앱 · 서버 · DB · AI", 0.6, 5.7, 7, 0.4, { fontSize: 13, color: C.dg });
  s.addImage({ path: "../qr_web.png", x: 11.6, y: 5.3, w: 1.3, h: 1.3 });
  T(s, "웹 QR", 11.6, 6.62, 1.3, 0.3, { fontSize: 10, color: C.dg, align: "center" });
  T(s, "전체 관람가   ·   웹 + 앱   ·   2026", 0.6, 6.7, 7, 0.4, { fontSize: 12, color: C.g });
}

// ───────── 2 풀려는 문제 (소프트파워 → 제주 관광)
{
  const s = slide(
    "풀려는 문제를 말씀드리기 전에, 최근 방영한 '지구마불 세계여행 4' 장면을 보여드리겠습니다. 곽튜브와 배우 박성웅 씨가 아프리카 나미비아로 여행을 갔는데, 공항 직원이 박성웅 씨를 알아보고 '영화에 나오는 사람이죠?'라고 묻습니다. 한국에서 멀리 떨어진 나라 사람이 한국 배우를 아는 이유는, 넷플릭스 같은 스트리밍으로 한국 드라마·영화를 보기 때문입니다. 넷플릭스는 전 세계 가입자의 80% 이상이 한국 콘텐츠를 봤다고 밝혔습니다(넷플릭스 발표, 2024년 11월). 이게 소프트파워입니다. 그런데 제주를 보면 2025년 외국인 방문객은 약 224만 명으로, 2016년 최고치 360만 명을 아직 못 넘었고 열 명 중 일곱이 중국인입니다. 반면 '폭싹 속았수다' 방영 뒤 대만 등에서 제주 방문이 크게 늘었다는 보도가 있었습니다. 즉 콘텐츠가 관심을 만들면 관광이 따라옵니다. 그런데 그 관심을 받아 '그 장면이 제주 어디지? 어떻게 가지?'를 풀어주는 곳이 마땅치 않습니다. 제 서비스가 그 빈칸을 채웁니다. (약 60~70초)"
  );
  head(s, "02", "풀려는 문제", "K-드라마가 만든 관심을, 제주 여행으로 이어 줄 길이 없다");
  img(s, PR + "namibia2.jpg", 0.6, 2.2, 4.1, 2.29);
  img(s, PR + "namibia1.jpg", 0.6, 4.65, 4.1, 2.27);
  T(s, "지구마불 세계여행 4\n나미비아 공항 장면", 4.85, 2.2, 3.7, 1.0, { fontSize: 17, bold: true, color: C.w });
  T(s, "“영화에 나오는 사람이죠?”", 4.85, 3.35, 3.7, 0.9, { fontSize: 20, bold: true, color: C.gold });
  T(s, "박성웅을 알아본 이유: 넷플릭스", 4.85, 4.75, 3.7, 0.6, { fontSize: 16, bold: true, color: C.w });
  T(s, [{ text: "한국 배우의 얼굴이 아프리카 공항에서도 통한다 = ", options: { color: C.gold } }, { text: "K-콘텐츠 소프트파워", options: { color: C.red } }], 4.85, 5.5, 3.6, 1.4, { fontSize: 15, bold: true });
  // 오른쪽: 근거 숫자 3개
  const stat = (y, big, small, color) => {
    s.addShape(pres.ShapeType.roundRect, { x: 8.7, y, w: 4.1, h: 1.45, fill: { color: C.card }, line: { color: "333333", width: 1 }, rectRadius: 0.08 });
    T(s, big, 8.85, y + 0.08, 3.8, 0.7, { fontSize: 30, bold: true, color });
    T(s, small, 8.85, y + 0.78, 3.8, 0.62, { fontSize: 12, color: C.g });
  };
  stat(2.2, "80%+", "넷플릭스 가입자 중 한국 콘텐츠를 본 비율\n(넷플릭스 발표, 2024.11)", C.red);
  stat(3.8, "224만 명", "2025 제주 외국인 방문객, 2016년(360만) 미회복·약 70%가 중국인 (제주도관광협회)", C.gold);
  stat(5.4, "폭싹 속았수다", "방영 뒤 대만 등 외국인의 제주 방문 증가 보도 → 콘텐츠가 관광을 부른다", C.blue);
}

// ───────── 3 시연 화면 (사진 3장을 한 줄로)
{
  const s = slide("시작 화면에서 들어가면 홈 화면 맨 위에 큰 배너가 대표 촬영지를 예고편 장면으로 보여 주고, 그 아래로 넷플릭스, 디즈니플러스, 드라마 줄이 이어집니다. 카드마다 서로 다른 예고편 장면을 썸네일로 씁니다. (약 15초)");
  head(s, "03", "시연 화면", "① 시작 화면 → ② 큰 배너 → ③ 작품 줄");
  const G = 0.3, X0 = 0.4, W3 = (W - 2 * X0 - 2 * G) / 3, H3 = W3 / 1.6;
  const shots = [["splash_ko.png", "① 시작 화면"], ["home_banner_ko.png", "② 홈 화면 — 큰 배너"], ["home_ko.png", "③ 홈 화면 — 작품 줄"]];
  shots.forEach(([f, cap], i) => {
    const x = X0 + i * (W3 + G);
    img(s, SH + f, x, 2.6, W3, H3);
    T(s, cap, x, 2.6 + H3 + 0.2, W3, 0.5, { fontSize: 15, color: C.gold, align: "center" });
    if (i < 2) T(s, "→", x + W3 - 0.05, 2.6 + H3 / 2 - 0.25, G + 0.1, 0.5, { fontSize: 22, bold: true, color: C.red, align: "center", valign: "middle", margin: 0 });
  });
}

// ───────── 4 시연 화면 (촬영지 지도 · AI 여행 플래너)
{
  const s = slide("이어서 촬영지·맛집 3D 지도입니다. 작품 종류별로 색이 다른 핀이 꽂히고 2D·3D로 볼 수 있습니다. 그리고 AI 여행 플래너입니다. 며칠 머무는지 고르고 원하는 것을 적으면, 가까운 장소끼리 묶은 일정이 하루씩 나옵니다. 일정에 들어가는 장소는 모두 DB에 있는 관광지이고, AI가 지어낸 장소는 버립니다. (약 45초)");
  head(s, "04", "시연 화면", "④ 촬영지 · 맛집 3D 지도 → ⑤ AI 여행 플래너");
  img(s, SH + "film_ko.png", 0.6, 2.2, 5.9, 3.6875);
  T(s, "④ 촬영지 · 맛집 3D 지도", 0.6, 6.0, 5.9, 0.5, { fontSize: 13, color: C.gold });
  img(s, SH + "planner_ko.png", 6.83, 2.2, 5.9, 3.6875);
  T(s, "⑤ AI 여행 플래너", 6.83, 6.0, 5.9, 0.5, { fontSize: 13, color: C.gold });
}

// ───────── 5 별점 · 리뷰 + 챗봇 하루
{
  const s = slide("제가 특별하다고 생각하는 포인트입니다. 장소를 누르면 외국인이 실제로 다녀와서 별점과 코멘트를 남길 수 있습니다. 성산일출봉 아래에 제가 예시로 남긴 별점 다섯 개 리뷰가 있습니다. 그리고 제가 만든 챗봇 '하루'에게 물어볼 수 있습니다. 예를 들어 '폭싹 속았수다 촬영지 추천해 줘'라고 물으면 답변과 함께 김녕해수욕장, 성산일출봉 같은 장소 카드가 나오고, 카드를 누르면 장소 상세로 이동하며 하트로 찜할 수 있습니다. 로그인하면 AI 답변을 하루 3번 무료로 받습니다. (약 50초)");
  head(s, "05", "시연 화면", "⑥ 외국인이 직접 남기는 별점과 코멘트 → ⑦ 질문하면 장소를 추천해주는 챗봇");
  img(s, SH + "review_ko_crop.png", 0.6, 2.2, 5.9, 3.64);
  T(s, "⑥ 장소를 누르면 아래에서 별점과 리뷰를 남기고 볼 수 있음", 0.6, 5.95, 5.9, 0.8, { fontSize: 13, color: C.gold });
  img(s, SH + "chat_ko.png", 6.83, 2.2, 2.35, 3.74);
  T(s, "⑦ 질문하면 장소를 추천해주는 챗봇", 6.83, 6.1, 5.9, 0.5, { fontSize: 13, color: C.gold });
  const pt = (y, n, t) => {
    s.addShape(pres.ShapeType.ellipse, { x: 9.5, y: y + 0.05, w: 0.4, h: 0.4, fill: { color: C.red }, line: { color: C.red } });
    s.addText(n, { x: 9.5, y: y + 0.05, w: 0.4, h: 0.4, fontFace: FONT, fontSize: 13, bold: true, color: C.w, align: "center", valign: "middle", isTextBox: true, margin: 0 });
    T(s, t, 10.0, y, 2.75, 0.9, { fontSize: 14 });
  };
  pt(2.3, "1", "돌하르방 ‘하루’에게 질문 (예: 폭싹 속았수다 촬영지 추천)");
  pt(3.4, "2", "답변과 함께 장소 카드로 추천");
  pt(4.5, "3", "카드를 누르면 장소 상세,\n하트 누르면 찜하기");
}

// ───────── 5 구조
{
  const s = slide("구조는 한 줄입니다. 웹과 앱은 화면만 맡고, 데이터와 AI는 전부 서버(FastAPI)를 거칩니다. 서버가 Supabase 데이터베이스를 읽고, Gemini AI와 TourAPI, 날씨 API를 부릅니다. 비밀 키는 서버에만 있고, 화면은 구글 로그인에만 Supabase를 씁니다. 그래서 웹과 앱이 같은 규칙을 씁니다. (약 40초)");
  head(s, "06", "구조", "웹 · 앱은 화면만 — 데이터와 AI 는 모두 서버를 거친다");
  const box = (x, y, w, h, t, sub, col) => {
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h, fill: { color: C.card }, line: { color: col, width: 2 }, rectRadius: 0.1 });
    T(s, t, x + 0.05, y + 0.12, w - 0.1, 0.5, { fontSize: 20, bold: true, align: "center", color: col });
    T(s, sub, x + 0.1, y + 0.65, w - 0.2, h - 0.7, { fontSize: 13, color: C.g, align: "center" });
  };
  box(0.7, 2.3, 3.0, 1.55, "웹", "Next.js · React\n(Vercel 배포)", C.blue);
  box(0.7, 4.3, 3.0, 1.55, "앱", "Flutter\n(안드로이드)", C.blue);
  box(5.2, 3.3, 3.0, 1.95, "서버", "FastAPI\n주소 → 서비스 → DB 층", C.red);
  box(9.7, 2.1, 3.0, 1.3, "DB", "Supabase (Postgres)", C.gold);
  box(9.7, 3.75, 3.0, 1.3, "AI", "Gemini — 일정 · 챗봇", C.gold);
  box(9.7, 5.4, 3.0, 1.3, "외부 API", "TourAPI · Open-Meteo", C.gold);
  for (const [x, y] of [[3.85, 2.75], [3.85, 4.75], [8.4, 3.4], [8.4, 4.1], [8.4, 4.8]]) T(s, "→", x, y, 1.1, 0.6, { fontSize: 28, bold: true, color: C.red, align: "center" });
  T(s, "비밀 키는 서버에만 · 화면은 구글 로그인에만 Supabase 사용", 0.7, 6.4, 8, 0.5, { fontSize: 14, color: C.g });
}

// ───────── 5 내가 한 일
{
  const s = slide("제가 한 일을 'AI가 만든 부분'과 '제가 정하고 확인한 부분'으로 나눠 말씀드립니다. 코드 작성은 AI 코딩 도구(Claude Code)가 많이 도왔습니다. 하지만 무엇을 만들지, 어떤 규칙을 지킬지(화면은 서버만 부른다, 일정엔 DB 장소만 넣는다), 그리고 실제로 돌려 보고 맞는지 확인하는 것은 제가 했습니다. 이번에 디즈니+ 줄과 재혼 황후 장소 8곳, 작품별 다른 예고편 썸네일을 직접 정해 넣었고, 테스트가 모두 통과하는지 확인했습니다. (약 50초)");
  head(s, "07", "내가 한 일", "AI가 만든 부분과 내가 정하고 확인한 부분");
  const col = (x, title, color, items) => {
    s.addShape(pres.ShapeType.roundRect, { x, y: 2.2, w: 5.9, h: 4.4, fill: { color: C.card }, line: { color, width: 2 }, rectRadius: 0.1 });
    T(s, title, x + 0.25, 2.35, 5.4, 0.5, { fontSize: 20, bold: true, color });
    T(s, items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 8 } })), x + 0.25, 3.0, 5.4, 3.5, { fontSize: 16 });
  };
  col(0.6, "AI 가 만든 부분", C.blue, ["웹 · 앱 · 서버 코드 초안", "테스트 코드 작성", "화면 문구 · 문서 초안", "반복 수정 (같은 모양 바꾸기)"]);
  col(6.85, "내가 정하고 확인한 부분", C.red, ["주제 · 기능 목록 · 규칙 (AGENTS.md)", "넷플릭스 · 디즈니+ 포함 K-드라마 · 영화 속 제주 장소로 구성", "AI 여행 플래너: 일정에는 DB에 있는 장소만 넣도록 정하고 결과 확인", "실행해서 화면 확인 → 테스트 통과해야 커밋", "배포 · 클라우드 DB 반영"]);
}

// ───────── 6 막힌 것과 해결
{
  const s = slide("만들면서 공들인 네 가지입니다. 첫째, 실제 넷플릭스처럼 보이도록 검은 바탕에 큰 배너, 가로로 넘기는 작품 줄, 카드 썸네일로 디자인했습니다. 둘째, 장소 카드에 커서를 올려 두면 예고편이 자동으로 재생됩니다. 셋째, 장소 아래에서 외국인이 직접 별점과 리뷰를 남기고 볼 수 있습니다. 넷째, AI 일정은 AI가 제안한 장소 중 DB에 등록된 관광지만 골라 담습니다. (약 50초)");
  head(s, "08", "막힌 것과 해결", "공들여 만든 부분과 막혀서 고친 부분");
  const row = (y, no, p, f) => {
    s.addShape(pres.ShapeType.roundRect, { x: 0.6, y, w: 12.1, h: 1.0, fill: { color: C.card }, line: { color: "333333", width: 1 }, rectRadius: 0.08 });
    T(s, no, 0.75, y + 0.15, 0.7, 0.7, { fontSize: 28, bold: true, color: C.red });
    T(s, p, 1.55, y + 0.1, 5.1, 0.8, { fontSize: 15, bold: true, valign: "middle" });
    T(s, "→", 6.65, y + 0.1, 0.6, 0.8, { fontSize: 24, color: C.red, valign: "middle", align: "center" });
    T(s, f, 7.3, y + 0.1, 5.3, 0.8, { fontSize: 14, color: C.g, valign: "middle" });
  };
  row(2.15, "1", "실제 넷플릭스와 비슷하게 보이도록 디자인", "검은 바탕 · 큰 배너 · 가로로 넘기는 작품 줄 · 카드 썸네일");
  row(3.3, "2", "장소 카드에 커서를 올리면 영상이 바로 나오게", "커서를 올려 두면 예고편이 자동 재생되는 미리보기");
  row(4.45, "3", "외국인이 직접 후기를 남길 수 있게", "장소 아래에서 별점과 리뷰를 남기고 볼 수 있음");
  row(5.6, "4", "AI 일정에 없는 장소가 섞이지 않게", "AI 제안 중 DB 에 등록된 관광지만 골라 일정에 담음");
}

// ───────── 7 다음 계획 + 다음화
{
  const s = slide("다음 계획입니다. 첫째, 앱에서 로그인하면 나만의 장소 같은 기능을 더 업데이트하고 싶습니다. 둘째, 드라마와 영화에 나온 제주 장소를 더 많이 추가하겠습니다. 셋째, 외국인이 남기는 별점과 댓글을 바탕으로 앞으로 외국인 대상 커뮤니티로 발전시키면 좋겠습니다. 넷째, 사진이 없는 촬영지는 직접 촬영하거나 자유 이용 사진을 추가하겠습니다. 들어주셔서 감사합니다, 고맙수다. (약 30초)");
  head(s, "09", "다음 계획");
  let ino = 0;
  const item = (y, t, sub) => {
    ino++;
    s.addShape(pres.ShapeType.roundRect, { x: 0.6, y, w: 7.6, h: 0.9, fill: { color: C.card }, line: { color: "333333", width: 1 }, rectRadius: 0.08 });
    T(s, String(ino), 0.75, y + 0.1, 0.7, 0.7, { fontSize: 26, bold: true, color: C.red, valign: "middle", align: "center" });
    T(s, t, 1.5, y + 0.05, 6.6, 0.45, { fontSize: 16, bold: true });
    T(s, sub, 1.5, y + 0.47, 6.6, 0.4, { fontSize: 12, color: C.g });
  };
  item(2.2, "앱 로그인 후 나만의 장소 등 기능 업데이트", "로그인하면 내 장소를 모으는 기능을 더 추가");
  item(3.25, "더 많은 드라마 · 영화 속 제주 장소 추가", "넷플릭스 · 디즈니+ 등에 나온 촬영지를 계속 늘리기");
  item(4.3, "외국인 대상 커뮤니티로 발전", "별점과 댓글을 바탕으로 외국인끼리 정보를 나누는 공간");
  item(5.35, "사진 없는 촬영지는 직접 촬영 · 자유 이용 사진 추가", "직접 찍은 사진과 자유 이용 사진으로 보완");
  // 다음화 카드
  s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 2.2, w: 4.1, h: 4.05, fill: { color: C.card }, line: { color: C.red, width: 2 }, rectRadius: 0.1 });
  T(s, "Thank you\nfor Listening", 8.9, 3.0, 3.7, 1.5, { fontSize: 32, bold: true });
  T(s, "고맙수다", 8.9, 4.6, 3.7, 0.8, { fontSize: 28, color: C.gold, bold: true });
}

await pres.writeFile({ fileName: "../jeju_talk.pptx" });
console.log(warns.length ? "경고:\n" + warns.join("\n") : "글자 넘침 경고 없음");
