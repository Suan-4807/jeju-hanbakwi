"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Literal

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
    next_cursor: int | None = None   # 다음 묶음을 받을 때 cursor 로 그대로 보냅니다. null 이면 끝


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
    show_kind: str                        # netflix · disney · drama · film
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
    lat: float | None = None              # 지도 좌표(관리자가 입력, 없으면 null)
    lng: float | None = None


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
    lat: float | None = None              # 지도 좌표(관리자가 입력, 없으면 null)
    lng: float | None = None


class EateryRowList(BaseModel):
    items: list[EateryRow]
    total: int


# ---------- 하루 챗봇 (/visitor/chat) ----------

class ChatTurn(BaseModel):
    role: Literal["user", "bot"]
    text: str = Field(max_length=1000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    history: list[ChatTurn] = Field(default=[], max_length=10)  # 최근 대화 몇 개만 (토큰 절약)


class Phrase(BaseModel):
    ko: str
    en: str = ""


class User(BaseModel):
    """Supabase 가 확인해 준 로그인 사용자"""
    id: str
    email: str | None = None


class ChatQuota(BaseModel):
    """하루의 AI 답을 얼마나 더 받을 수 있는지. 화면은 이걸 보고 로그인 · 내 키 안내를 띄웁니다."""
    logged_in: bool
    free_limit: int               # 하루 무료 횟수 (한국 시간 자정에 다시 채워짐)
    free_left: int | None = None  # 오늘 남은 무료 횟수 (로그인 전에는 null)
    own_key: bool = False         # 이번 요청에 내 키를 보냈는지
    need_key: bool = False        # 무료를 다 써서 AI 답을 받으려면 내 키가 필요함
    key_error: bool = False       # 보낸 내 키로 AI 를 부르지 못함(키가 틀렸거나 한도 초과)


class ChatResponse(BaseModel):
    reply: str
    dish_ids: list[str] = []      # 화면이 카드로 보여 줄 음식 id (DB 에 있는 것만)
    place_ids: list[str] = []     # 화면이 카드로 보여 줄 촬영지 id (DB 에 있는 것만)
    phrase: Phrase | None = None  # 가게 · 기사님께 보여 줄 한국어 문장
    source: Literal["ai", "rule"]  # ai: Gemini 답 · rule: 로그인 전 · 무료 끝 · AI 실패 때 규칙 답
    quota: ChatQuota | None = None


class KeyCheck(BaseModel):
    ok: bool


# ---------- 촬영지 여행 플래너 (POST /visitor/plan) ----------

class PlanRequest(BaseModel):
    days: int = Field(default=2, ge=1, le=3)
    message: str = Field(default="", max_length=300)  # 바라는 것 (선택): 같이 가는 사람 · 음식 · 보고 싶은 작품


class PlanItem(BaseModel):
    time: Literal["morning", "lunch", "afternoon", "dinner"]
    kind: Literal["place", "dish"]
    id: str           # 촬영지 · 음식의 source_id (DB 에 있는 것만)
    note_ko: str = ""
    note_en: str = ""


class PlanDay(BaseModel):
    day: int
    items: list[PlanItem]


class PlanResponse(BaseModel):
    source: Literal["ai", "rule"]  # ai: Gemini 일정 · rule: 로그인 전 · 무료 끝 · AI 실패 때 규칙 일정
    summary_ko: str = ""
    summary_en: str = ""
    days: list[PlanDay]
    quota: ChatQuota | None = None


# ---------- 리뷰 (/visitor/reviews) ----------
class ReviewIn(BaseModel):
    kind: Literal["place", "dish"]
    target: str = Field(min_length=1, max_length=80)
    nickname: str = Field(default="", max_length=20)
    rating: int = Field(ge=1, le=5)
    comment: str = Field(min_length=1, max_length=500)
    agreed: bool = False  # 개인정보 수집 · 이용 동의. true 가 아니면 서비스가 422 로 막음


class Review(BaseModel):
    id: int
    nickname: str
    rating: int
    comment: str
    created_at: str


class ReviewList(BaseModel):
    count: int
    average: float | None  # 리뷰가 없으면 null
    items: list[Review]


# ---------- 관리자 AI 도우미 (POST /admin/ai/plan · /admin/ai/apply) ----------

class AiPlanRequest(BaseModel):
    instruction: str = Field(min_length=1, max_length=1500)


class AiAction(BaseModel):
    op: Literal["create", "update", "delete"]
    resource: Literal["places", "dishes", "eateries"]
    id: str = Field(min_length=1, max_length=80)
    data: dict = {}


class AiApplyRequest(BaseModel):
    actions: list[AiAction] = Field(min_length=1, max_length=20)
