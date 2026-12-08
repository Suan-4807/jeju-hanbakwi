// 서버 응답 → 화면 모양 변환. 웹에 들어 있는 데이터를 서버 모양으로 바꿨다가 다시 돌려 같은지 봅니다.
import { describe, expect, it } from "vitest";
import { JEJU_DISHES } from "./jeju-menu";
import { EATERIES } from "./jeju-restaurants";
import { SCENE_PLACES, showOf } from "./screen-places";
import { splitCredit, toDish, toEatery, toScenePlace, type ApiScenePlace } from "./visitor-api";

const credit = (p?: { author: string; license: string }) => (p ? `${p.author} · ${p.license}` : null);

function placeAsApi(p: (typeof SCENE_PLACES)[number]): ApiScenePlace {
  const s = showOf(p);
  return {
    source_id: p.id, show_ko: s.ko, show_en: s.en, show_kind: s.kind, title_ko: p.ko, title_en: p.en,
    title_zh: p.zh ?? null, area: p.area, area_en: p.areaEn, lat: p.lat, lng: p.lng, scene: p.scene,
    scene_en: p.sceneEn, video_youtube_id: s.video?.youtubeId ?? null, image_url: p.photo?.src ?? null,
    image_credit: credit(p.photo), image_source_url: p.photo?.page ?? null, image_caption: p.photo?.caption ?? null,
    ferry_ko: p.ferry?.ko ?? null, ferry_en: p.ferry?.en ?? null, ferry_lat: p.ferry?.lat ?? null,
    ferry_lng: p.ferry?.lng ?? null, source_label: p.source.label, source_url: p.source.url,
  };
}

describe("splitCredit", () => {
  it("마지막 · 뒤를 라이선스로 본다", () => {
    expect(splitCredit("Korea.net / 해외문화홍보원 · CC BY-SA 2.0")).toEqual({
      author: "Korea.net / 해외문화홍보원",
      license: "CC BY-SA 2.0",
    });
    expect(splitCredit(null)).toEqual({ author: "", license: "" });
  });
});

describe("toScenePlace", () => {
  it("서버 모양으로 바꿨다가 돌리면 원래 촬영지와 같다(작품 정보 빼고)", () => {
    for (const p of SCENE_PLACES) {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { show, showId, ...rest } = toScenePlace(placeAsApi(p));
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { showId: _id, show: _s, ...orig } = p;
      expect(rest).toEqual(orig);
    }
  });

  it("작품 정보는 서버 값만 쓴다(앱과 같게) — 웹 샘플의 연도 · 방송사 · 넷플릭스 링크는 쓰지 않음", () => {
    const p = SCENE_PLACES[0];
    const s = showOf(toScenePlace(placeAsApi(p)));
    expect(s).toEqual({
      id: showOf(p).ko, ko: showOf(p).ko, en: showOf(p).en, kind: showOf(p).kind,
      video: showOf(p).video ? { youtubeId: showOf(p).video!.youtubeId, title: showOf(p).ko, channel: "" } : undefined,
    });
    expect(s.year).toBeUndefined();
    expect(s.netflixUrl).toBeUndefined();
  });

  it("처음 보는 작품도 서버 값으로 줄(종류)을 정한다", () => {
    const row = { ...placeAsApi(SCENE_PLACES[0]), show_ko: "새 작품", show_en: "New Show", show_kind: "film" as const };
    expect(showOf(toScenePlace(row))).toMatchObject({ ko: "새 작품", en: "New Show", kind: "film" });
  });
});

describe("toDish · toEatery", () => {
  it("음식이 원래와 같다", () => {
    for (const d of JEJU_DISHES) {
      const api = {
        source_id: d.id, name_ko: d.ko, name_en: d.en, name_zh: d.zh, wrong_translation: d.wrong ?? null,
        roman: d.roman, about: d.about, about_en: d.aboutEn, pork: d.pork, other_meat: d.otherMeat,
        cooking_wine: d.cookingWine, vegan: d.vegan, spicy: d.spicy, allergens: d.allergens, tastes: d.tastes,
        official7: !!d.official7, image_url: d.photo.src, image_credit: credit(d.photo),
        image_source_url: d.photo.page, image_note: d.photo.note ?? null,
      };
      expect(toDish(api)).toEqual({ ...d, official7: !!d.official7 });
    }
  });

  it("식당이 원래와 같다", () => {
    for (const e of EATERIES) {
      const api = {
        source_id: e.id, name_ko: e.ko, name_en: e.en, kind: e.kind, area: e.area, area_en: e.areaEn,
        dish_ids: e.dishIds, check_menu: e.checkMenu ?? [], note: e.note, note_en: e.noteEn,
        source_label: e.source.label, source_url: e.source.url,
      };
      expect(toEatery(api)).toEqual({ ...e, checkMenu: e.checkMenu ?? [] });
    }
  });

  it("식당 좌표는 둘 다 숫자일 때만 받는다(null 이면 빠짐)", () => {
    const e = EATERIES[0];
    const api = {
      source_id: e.id, name_ko: e.ko, name_en: e.en, kind: e.kind, area: e.area, area_en: e.areaEn,
      dish_ids: e.dishIds, check_menu: [], note: e.note, note_en: e.noteEn, source_label: "", source_url: "",
    };
    expect(toEatery({ ...api, lat: 33.4, lng: 126.5 })).toMatchObject({ lat: 33.4, lng: 126.5 });
    expect(toEatery({ ...api, lat: null, lng: null })).not.toHaveProperty("lat");
    expect(toEatery({ ...api, lat: 33.4, lng: null })).not.toHaveProperty("lat");
  });
});
