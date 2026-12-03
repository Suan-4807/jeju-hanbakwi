"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from pydantic import BaseModel, Field


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


# ---------- 내 주제: 외국인 여행 준비 (/visitor) ----------
# DB 표는 supabase/migrations/003_visitor_topic.sql 과 같고, 글은 한국어 · 영어(_en)를 함께 줍니다.

class ScenePlace(BaseModel):
    source_id: str
    show_ko: str
    show_en: str
    show_kind: str                        # netflix · drama · film
    title_ko: str
    title_en: str
    title_zh: str | None = None
    area: str = ""
    area_en: str = ""
    lat: float | None = None
    lng: float | None = None
    scene: str = ""
    scene_en: str = ""
    video_youtube_id: str | None = None   # 권리자 공식 유튜브 영상
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    image_caption: str | None = None
    ferry_ko: str | None = None           # 섬이면 배 타는 곳
    ferry_en: str | None = None
    ferry_lat: float | None = None
    ferry_lng: float | None = None
    source_label: str = ""
    source_url: str = ""


class ScenePlaceList(BaseModel):
    items: list[ScenePlace]
    total: int


class Dish(BaseModel):
    source_id: str
    name_ko: str
    name_en: str
    name_zh: str = ""
    wrong_translation: str | None = None
    roman: str = ""
    about: str = ""
    about_en: str = ""
    pork: bool = False
    other_meat: bool = False
    cooking_wine: bool = False
    vegan: bool = False
    spicy: int = Field(default=0, ge=0, le=2)
    allergens: list[str] = []
    tastes: list[str] = []
    official7: bool = False
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    image_note: str | None = None


class DishList(BaseModel):
    items: list[Dish]
    total: int


class Eatery(BaseModel):
    source_id: str
    name_ko: str
    name_en: str
    kind: str
    area: str = ""
    area_en: str = ""
    note: str = ""
    note_en: str = ""
    source_label: str = ""
    source_url: str = ""
    check_menu: bool = False              # True 면 "메뉴 확인 필요"


class EateryList(BaseModel):
    dish_id: str
    items: list[Eatery]


class EateryRow(BaseModel):
    """식당 전체 목록용. 화면이 음식마다 겹치지 않게 나눌 때 씁니다."""
    source_id: str
    name_ko: str
    name_en: str
    kind: str
    area: str = ""
    area_en: str = ""
    dish_ids: list[str] = []
    check_menu: list[str] = []
    note: str = ""
    note_en: str = ""
    source_label: str = ""
    source_url: str = ""


class EateryRowList(BaseModel):
    items: list[EateryRow]
    total: int
