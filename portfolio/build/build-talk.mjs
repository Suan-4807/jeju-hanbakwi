// 발표용 PPTX (7장, 넷플릭스 양식). 실행: node build-talk.mjs  → ../jeju_talk.pptx
// 캡처는 shots/ · app/ · pres/(지구마불 나미비아 장면) 에 있는 것을 씁니다.
import pptxgen from "pptxgenjs";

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
  if (notes) s.addNotes(notes);
  // 넷플릭스식 윗줄: 왼쪽에 빨간 로고 글자, 오른쪽에 쪽 번호
  T(s, "JEJU", 0.5, 0.28, 1.6, 0.4, { fontSize: 18, bold: true, color: C.red, charSpacing: 6 });
  T(s, `${sn} / 8`, W - 1.8, 0.28, 1.3, 0.4, { fontSize: 12, color: C.dg, align: "right" });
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
  img(s, SH + "splash_d.png", 6.6, 1.0, 6.2, 3.875);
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

// ───────── 3 시연 화면
{
  const s = slide("시연은 배포 주소로 합니다. 안 열리면 소개 영상(portfolio/jeju_intro.mp4)으로 대신합니다. 순서: ① 시작 화면에서 들어가 드라마·영화 속 제주 탭의 넷플릭스·디즈니+ 줄을 보여주고 카드마다 다른 예고편 썸네일이라는 점, ② 촬영지 3D 지도. (약 45초) 이어서 다음 쪽에서 AI 플래너와 앱을 시연합니다.");
  head(s, "03", "시연 화면", "시작 화면 → 넷플릭스 · 디즈니+ 줄 → 촬영지 지도");
  img(s, SH + "splash_d.png", 0.6, 2.2, 5.9, 3.6875);
  T(s, "① 시작 화면 → 넷플릭스 · 디즈니+ · 드라마 · 영화 줄", 0.6, 6.0, 5.9, 0.5, { fontSize: 13, color: C.gold });
  img(s, SH + "d_film.png", 6.83, 2.2, 5.9, 3.6875);
  T(s, "② 촬영지 · 맛집 3D 지도", 6.83, 6.0, 5.9, 0.5, { fontSize: 13, color: C.gold });
}

// ───────── 4 시연 화면 (이어서) — AI 여행 플래너 · 앱
{
  const s = slide("이어서 AI 여행 플래너입니다. 며칠 머무는지 고르고, 원하는 것을 적습니다. 예를 들어 '2일, 부모님과, 많이 안 걷게'. 누르면 가까운 장소끼리 묶은 일정이 하루씩 아침·점심·저녁으로 나옵니다. 일정에 들어가는 장소는 모두 DB에 있는 관광지이고, AI가 지어낸 장소는 버립니다. 로그인하면 AI가 짜 주고, 로그인하지 않으면 간단한 일정으로 나옵니다. 그리고 같은 데이터를 앱에서도 볼 수 있습니다. (약 45초)");
  head(s, "04", "시연 화면", "③ AI 여행 플래너 → ④ 같은 데이터의 앱");
  img(s, SH + "planner_d.png", 0.6, 2.2, 6.4, 3.6);
  T(s, "③ AI 여행 플래너 — 일정이 하루씩 나옵니다", 0.6, 5.9, 6.4, 0.5, { fontSize: 14, bold: true, color: C.gold });
  const step = (y, n, t) => {
    s.addShape(pres.ShapeType.ellipse, { x: 7.3, y: y + 0.05, w: 0.45, h: 0.45, fill: { color: C.red }, line: { color: C.red } });
    s.addText(n, { x: 7.3, y: y + 0.05, w: 0.45, h: 0.45, fontFace: FONT, fontSize: 14, bold: true, color: C.w, align: "center", valign: "middle", isTextBox: true, margin: 0 });
    T(s, t, 7.85, y, 2.9, 0.9, { fontSize: 14 });
  };
  step(2.2, "1", "여행 기간을 고릅니다 (1~3일)");
  step(3.1, "2", "바라는 것을 적거나 버튼으로 고릅니다 (부모님과 · 할랄 · 비건)");
  step(4.2, "3", "‘Plan my trip’ → 가까운 장소끼리 묶은 일정");
  step(5.2, "4", "장소는 DB에 있는 곳만");
  img(s, AP + "a_home.png", 11.15, 2.0, 1.55, 3.44, { phone: true });
  T(s, "④ 같은 데이터의 앱", 10.75, 5.55, 2.4, 0.5, { fontSize: 13, color: C.g, align: "center" });
}

// ───────── 5 구조
{
  const s = slide("구조는 한 줄입니다. 웹과 앱은 화면만 맡고, 데이터와 AI는 전부 서버(FastAPI)를 거칩니다. 서버가 Supabase 데이터베이스를 읽고, Gemini AI와 TourAPI, 날씨 API를 부릅니다. 비밀 키는 서버에만 있고, 화면은 구글 로그인에만 Supabase를 씁니다. 그래서 웹과 앱이 같은 규칙을 씁니다. (약 40초)");
  head(s, "05", "구조", "웹 · 앱은 화면만 — 데이터와 AI 는 모두 서버를 거친다");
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
  head(s, "06", "내가 한 일", "AI 가 만든 부분과, 내가 정하고 확인한 부분을 나눠서 말합니다");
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
  const s = slide("막힌 것 네 가지와 해결입니다. 첫째, 배포할 때 파일이 100MB를 넘는다고 거절됐는데, 필요 없는 폴더를 제외하는 설정으로 해결했습니다. 둘째, 웹에서 줄을 넘기는 화살표가 눌리지 않았는데, 위 줄이 덮고 있어서였고 겹침 순서를 고쳤습니다. 셋째, 비짓제주 사진은 저작권 문제로 쓸 수 없어서 자유 이용 위키미디어 사진으로 바꾸고, 다른 장소 사진이면 캡션에 밝혔습니다. 넷째, AI가 없는 장소를 지어낼 수 있어서 일정에는 DB에 있는 장소만 넣도록 했습니다. (약 50초)");
  head(s, "07", "막힌 것과 해결", "네 번 막혔고, 원인을 찾아 고쳤습니다");
  const row = (y, no, p, f) => {
    s.addShape(pres.ShapeType.roundRect, { x: 0.6, y, w: 12.1, h: 1.0, fill: { color: C.card }, line: { color: "333333", width: 1 }, rectRadius: 0.08 });
    T(s, no, 0.75, y + 0.15, 0.7, 0.7, { fontSize: 28, bold: true, color: C.red });
    T(s, p, 1.55, y + 0.1, 5.1, 0.8, { fontSize: 15, bold: true, valign: "middle" });
    T(s, "→", 6.65, y + 0.1, 0.6, 0.8, { fontSize: 24, color: C.red, valign: "middle", align: "center" });
    T(s, f, 7.3, y + 0.1, 5.3, 0.8, { fontSize: 14, color: C.g, valign: "middle" });
  };
  row(2.15, "1", "배포가 “파일 100MB 초과”로 거절됨", "필요 없는 폴더를 빼는 .vercelignore");
  row(3.3, "2", "웹 ◀ ▶ 버튼이 눌리지 않음", "윗 줄이 덮고 있었음 → 겹침 순서(z-index) 수정");
  row(4.45, "3", "비짓제주 사진은 저작권으로 사용 불가", "위키미디어 자유 이용 사진 + 캡션에 “비슷한 곳” 표시");
  row(5.6, "4", "AI 가 없는 장소를 지어낼 위험", "일정에는 DB 에 있는 장소만 넣고 나머지는 버림");
}

// ───────── 7 다음 계획 + 다음화
{
  const s = slide("다음 계획입니다. 아직 확인하지 못한 것을 ⏳로 남겼습니다. 구글 로그인으로 찜·일정 저장하는 흐름을 실제 서버로 다시 점검하고, 앱에서 로그인 뒤 돌아오는 딥링크와 한글 입력을 확인하고, AI 일정이 배포 서버의 시간 제한 안에 드는지 보겠습니다. 그리고 사진이 없는 촬영지에 자유 이용 사진을 더 찾겠습니다. 들어주셔서 감사합니다. 질문 받겠습니다. (약 30초)");
  head(s, "08", "다음 계획", "아직 확인하지 못한 것은 확인 못 함으로 남겼습니다");
  const item = (y, t, sub) => {
    s.addShape(pres.ShapeType.roundRect, { x: 0.6, y, w: 7.6, h: 0.9, fill: { color: C.card }, line: { color: "333333", width: 1 }, rectRadius: 0.08 });
    T(s, "⏳", 0.75, y + 0.1, 0.7, 0.7, { fontSize: 24, valign: "middle" });
    T(s, t, 1.5, y + 0.05, 6.6, 0.45, { fontSize: 16, bold: true });
    T(s, sub, 1.5, y + 0.47, 6.6, 0.4, { fontSize: 12, color: C.g });
  };
  item(2.2, "구글 로그인 → 찜 · 일정 저장 실측", "진짜 Supabase 로 웹 · 앱 점검");
  item(3.25, "앱: 로그인 후 돌아오기(딥링크) · 한글 입력", "에뮬레이터 말고 실제 기기 확인");
  item(4.3, "AI 일정 2~3일이 배포 서버 시간 제한 안에 드는지", "Vercel 함수 제한 확인");
  item(5.35, "사진 없는 촬영지에 자유 이용 사진 더 찾기", "찾지 못한 곳은 캡션으로 안내");
  // 다음화 카드
  s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 2.2, w: 4.1, h: 4.05, fill: { color: C.card }, line: { color: C.red, width: 2 }, rectRadius: 0.1 });
  T(s, "다음화", 8.9, 2.35, 3.7, 0.5, { fontSize: 14, color: C.red, bold: true });
  T(s, "Thank you\nfor Listening", 8.9, 2.85, 3.7, 1.5, { fontSize: 32, bold: true });
  T(s, "질문 받겠습니다", 8.9, 4.45, 3.7, 0.5, { fontSize: 18, color: C.gold, bold: true });
  T(s, "github.com/Suan-4807/jeju-hanbakwi\n(브랜치 my-jeju)", 8.9, 5.1, 3.7, 0.9, { fontSize: 12, color: C.g });
}

await pres.writeFile({ fileName: "../jeju_talk.pptx" });
console.log(warns.length ? "경고:\n" + warns.join("\n") : "글자 넘침 경고 없음");
