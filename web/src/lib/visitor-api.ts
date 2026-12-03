// 서버 응답(docs/api.md 의 /visitor/...)을 화면이 쓰는 모양(ScenePlace · JejuDish · Eatery)으로 바꿉니다.
// 순수 함수라 화면 없이 테스트합니다(visitor-api.test.ts).
import type { Allergen, JejuDish, Taste } from "./jeju-menu";
import type { Eatery, EateryKind } from "./jeju-restaurants";
import { SHOWS, type ScenePlace, type ShowKind } from "./screen-places";

export type ApiScenePlace = {
  source_id: string;
  show_ko: string;
  show_en: string;
  show_kind: ShowKind;
  title_ko: string;
  title_en: string;
  title_zh: string | null;
  area: string;
  area_en: string;
  lat: number | null;
  lng: number | null;
  scene: string;
  scene_en: string;
  video_youtube_id: string | null;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  image_caption: string | null;
  ferry_ko: string | null;
  ferry_en: string | null;
  ferry_lat: number | null;
  ferry_lng: number | null;
  source_label: string;
  source_url: string;
};

export type ApiDish = {
  source_id: string;
  name_ko: string;
  name_en: string;
  name_zh: string;
  wrong_translation: string | null;
  roman: string;
  about: string;
  about_en: string;
  pork: boolean;
  other_meat: boolean;
  cooking_wine: boolean;
  vegan: boolean;
  spicy: number;
  allergens: string[];
  tastes: string[];
  official7: boolean;
  image_url: string | null;
  image_credit: string | null;
  image_source_url: string | null;
  image_note: string | null;
};

export type ApiEateryRow = {
  source_id: string;
  name_ko: string;
  name_en: string;
  kind: string;
  area: string;
  area_en: string;
  dish_ids: string[];
  check_menu: string[];
  note: string;
  note_en: string;
  source_label: string;
  source_url: string;
};

/** "저작자 · 라이선스" 를 둘로 나눕니다. 저작자 이름에 · 가 있어도 마지막 · 뒤를 라이선스로 봅니다. */
export function splitCredit(credit: string | null) {
  if (!credit) return { author: "", license: "" };
  const i = credit.lastIndexOf(" · ");
  return i < 0 ? { author: credit, license: "" } : { author: credit.slice(0, i), license: credit.slice(i + 3) };
}

export function toScenePlace(a: ApiScenePlace): ScenePlace {
  const known = SHOWS.find((s) => s.ko === a.show_ko);
  return {
    id: a.source_id,
    showId: known?.id ?? a.show_ko,
    // 처음 보는 작품이면 서버가 준 정보로 작품을 만듭니다(채널 · 연도는 서버에 없어 비워 둠).
    show: known
      ? undefined
      : {
          id: a.show_ko,
          ko: a.show_ko,
          en: a.show_en,
          year: 0,
          kind: a.show_kind,
          channel: "",
          channelEn: "",
          video: a.video_youtube_id ? { youtubeId: a.video_youtube_id, title: a.show_ko, channel: "" } : undefined,
        },
    ko: a.title_ko,
    en: a.title_en,
    zh: a.title_zh ?? undefined,
    area: a.area,
    areaEn: a.area_en,
    lat: a.lat ?? 0,
    lng: a.lng ?? 0,
    scene: a.scene,
    sceneEn: a.scene_en,
    source: { label: a.source_label, url: a.source_url },
    photo: a.image_url
      ? { src: a.image_url, ...splitCredit(a.image_credit), page: a.image_source_url ?? "", caption: a.image_caption ?? undefined }
      : undefined,
    ferry:
      a.ferry_ko && a.ferry_lat !== null && a.ferry_lng !== null
        ? { ko: a.ferry_ko, en: a.ferry_en ?? a.ferry_ko, lat: a.ferry_lat, lng: a.ferry_lng }
        : undefined,
  };
}

export function toDish(a: ApiDish): JejuDish {
  return {
    id: a.source_id,
    ko: a.name_ko,
    roman: a.roman,
    en: a.name_en,
    zh: a.name_zh,
    wrong: a.wrong_translation ?? undefined,
    about: a.about,
    aboutEn: a.about_en,
    pork: a.pork,
    otherMeat: a.other_meat,
    cookingWine: a.cooking_wine,
    vegan: a.vegan,
    spicy: Math.min(2, Math.max(0, a.spicy)) as 0 | 1 | 2,
    allergens: a.allergens as Allergen[],
    tastes: a.tastes as Taste[],
    official7: a.official7,
    photo: {
      src: a.image_url ?? "",
      ...splitCredit(a.image_credit),
      page: a.image_source_url ?? "",
      note: a.image_note ?? undefined,
    },
  };
}

export function toEatery(a: ApiEateryRow): Eatery {
  return {
    id: a.source_id,
    ko: a.name_ko,
    en: a.name_en,
    kind: a.kind as EateryKind,
    area: a.area,
    areaEn: a.area_en,
    dishIds: a.dish_ids,
    checkMenu: a.check_menu,
    note: a.note,
    noteEn: a.note_en,
    source: { label: a.source_label, url: a.source_url },
  };
}
