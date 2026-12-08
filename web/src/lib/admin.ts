// 관리자 화면(/admin)의 "무엇을 어떤 칸으로 고치나" 표와 입력 ↔ 서버 값 변환. 순수 함수라 화면 없이 테스트합니다.
// 서버 규칙(id 모양 · 종류 · 좌표 범위)은 서버가 다시 검사하므로, 여기는 빠진 칸을 미리 알려 주는 정도만 합니다.

export type AdminResource = "places" | "dishes" | "eateries";

export type FieldType = "text" | "textarea" | "number" | "bool" | "select" | "list";
export type Field = {
  key: string;
  label: string; // 한국어 · 영어
  type: FieldType;
  required?: boolean;
  options?: string[]; // select 의 고를 값
  hint?: string;
};

export type AdminRow = Record<string, unknown> & { source_id: string };
export type FormValues = Record<string, string | boolean>;

const text = (key: string, label: string, required = false, hint?: string): Field => ({ key, label, type: "text", required, hint });
const area = (key: string, label: string): Field => ({ key, label, type: "textarea" });
const num = (key: string, label: string, hint?: string): Field => ({ key, label, type: "number", hint });
const bool = (key: string, label: string): Field => ({ key, label, type: "bool" });

export const ADMIN_TABS: { resource: AdminResource; label: string; searchHint: string; primary: string; secondary: string }[] = [
  { resource: "places", label: "촬영지 Filming places", searchHint: "장소 · 작품 · 지역", primary: "title_ko", secondary: "show_ko" },
  { resource: "dishes", label: "음식 Dishes", searchHint: "음식 이름", primary: "name_ko", secondary: "name_en" },
  { resource: "eateries", label: "맛집 Eateries", searchHint: "식당 이름 · 지역", primary: "name_ko", secondary: "area" },
];

const ID_FIELD = (example: string) => text("source_id", "id (영문 소문자·숫자·-, 만든 뒤 못 바꿈) id", true, `예: ${example}`);

export const ADMIN_FIELDS: Record<AdminResource, Field[]> = {
  places: [
    ID_FIELD("gimnyeong-beach"),
    text("show_ko", "작품 이름 Show (ko)", true),
    text("show_en", "작품 이름 Show (en)", true),
    { key: "show_kind", label: "작품 종류 Kind", type: "select", required: true, options: ["netflix", "disney", "drama", "film"] },
    text("title_ko", "장소 이름 Place (ko)", true),
    text("title_en", "장소 이름 Place (en)", true),
    text("title_zh", "장소 이름 중국어 Place (zh)"),
    text("area", "지역 Area (ko)"),
    text("area_en", "지역 Area (en)"),
    num("lat", "위도 Latitude", "예: 33.5586"),
    num("lng", "경도 Longitude", "예: 126.7615"),
    area("scene", "어떤 장면인지 Scene (ko)"),
    area("scene_en", "어떤 장면인지 Scene (en)"),
    text("video_youtube_id", "공식 유튜브 영상 id Official YouTube id", false, "주소의 v= 뒤 11글자"),
    text("image_url", "사진 주소 Image URL"),
    text("image_credit", "사진 저작자 · 라이선스 Credit"),
    text("image_source_url", "사진 출처 주소 Image source URL"),
    text("image_caption", "사진 설명 Caption"),
    text("ferry_ko", "배 타는 곳(섬일 때) Ferry (ko)"),
    text("ferry_en", "배 타는 곳 Ferry (en)"),
    num("ferry_lat", "배 타는 곳 위도 Ferry lat"),
    num("ferry_lng", "배 타는 곳 경도 Ferry lng"),
    text("source_label", "정보 출처 이름 Source"),
    text("source_url", "정보 출처 주소 Source URL"),
  ],
  dishes: [
    ID_FIELD("momguk"),
    text("name_ko", "이름 Name (ko)", true),
    text("name_en", "이름 Name (en)", true),
    text("name_zh", "이름 중국어 Name (zh)"),
    text("wrong_translation", "번역기가 틀리는 말 Wrong translation"),
    text("roman", "로마자 Romanization"),
    area("about", "설명 About (ko)"),
    area("about_en", "설명 About (en)"),
    bool("pork", "돼지고기 Pork"),
    bool("other_meat", "다른 육류 Other meat"),
    bool("cooking_wine", "맛술 Cooking wine"),
    bool("vegan", "비건 Vegan"),
    { key: "spicy", label: "맵기 Spicy", type: "select", options: ["0", "1", "2"], hint: "0 안 매움 · 1 조금 · 2 매움" },
    { key: "allergens", label: "알레르기 Allergens (쉼표로 구분)", type: "list" },
    { key: "tastes", label: "맛 분류 Tastes (soup, noodle, meat, seafood, snack)", type: "list" },
    bool("official7", "제주 7대 향토음식 Official 7"),
    text("image_url", "사진 주소 Image URL"),
    text("image_credit", "사진 저작자 · 라이선스 Credit"),
    text("image_source_url", "사진 출처 주소 Image source URL"),
    text("image_note", "사진 메모 Image note"),
  ],
  eateries: [
    ID_FIELD("jamae-guksu"),
    text("name_ko", "이름 Name (ko)", true),
    text("name_en", "이름 Name (en)", true),
    { key: "kind", label: "종류 Kind", type: "select", required: true, options: ["restaurant", "street", "market", "shop", "stall"] },
    text("area", "지역 Area (ko)"),
    text("area_en", "지역 Area (en)"),
    num("lat", "위도 Latitude (지도에 찍으려면 경도와 함께)", "예: 33.4996"),
    num("lng", "경도 Longitude", "예: 126.5312"),
    { key: "dish_ids", label: "판다고 확인된 음식 id Dishes (쉼표로 구분)", type: "list" },
    { key: "check_menu", label: "메뉴 확인이 필요한 음식 id Check menu (쉼표로 구분)", type: "list" },
    area("note", "메모 Note (ko)"),
    area("note_en", "메모 Note (en)"),
    text("source_label", "정보 출처 이름 Source"),
    text("source_url", "정보 출처 주소 Source URL"),
  ],
};

// 비워 두면 서버의 "없음"(null)으로 보내는 글 칸. 나머지 글 칸은 빈 글("")이 서버 기본값입니다.
const OPTIONAL_NULL = new Set(["video_youtube_id", "image_url", "image_credit", "image_source_url", "image_caption", "ferry_ko", "ferry_en", "title_zh", "wrong_translation", "image_note"]);

/** 서버가 준 줄 → 폼 칸 값(모두 글자 · 체크는 true/false). 새로 만들 때는 row 를 비워 둡니다. */
export function toForm(resource: AdminResource, row?: Partial<AdminRow>): FormValues {
  const values: FormValues = {};
  for (const f of ADMIN_FIELDS[resource]) {
    const v = row?.[f.key];
    if (f.type === "bool") values[f.key] = v === true;
    else if (f.type === "list") values[f.key] = Array.isArray(v) ? v.join(", ") : "";
    else if (f.type === "select") values[f.key] = v === null || v === undefined ? (f.options?.[0] ?? "") : String(v);
    else values[f.key] = v === null || v === undefined ? "" : String(v);
  }
  return values;
}

/** 폼 칸 값 → 서버에 보낼 줄. 비운 숫자는 null, 목록은 쉼표로 나눠 빈 것을 뺍니다. */
export function fromForm(resource: AdminResource, values: FormValues): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const f of ADMIN_FIELDS[resource]) {
    const v = values[f.key];
    if (f.type === "bool") body[f.key] = v === true;
    else if (f.type === "list") body[f.key] = String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    else if (f.type === "number") body[f.key] = String(v ?? "").trim() === "" ? null : Number(v);
    else if (f.key === "spicy") body[f.key] = Number(v);
    else {
      const s = String(v ?? "").trim();
      body[f.key] = s === "" && OPTIONAL_NULL.has(f.key) ? null : s;
    }
  }
  return body;
}

/** 저장 전에 빠진 필수 칸의 이름들. 비어 있으면 통과. 숫자 칸에 숫자가 아닌 글이 있으면 그 칸도 포함. */
export function missingFields(resource: AdminResource, values: FormValues): string[] {
  const bad: string[] = [];
  for (const f of ADMIN_FIELDS[resource]) {
    const v = values[f.key];
    if (f.required && String(v ?? "").trim() === "") bad.push(f.label);
    if (f.type === "number" && String(v ?? "").trim() !== "" && Number.isNaN(Number(v))) bad.push(f.label);
  }
  return bad;
}
