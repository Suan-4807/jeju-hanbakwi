"""관리자 일: 촬영지 · 음식 · 식당을 검색 · 등록 · 수정 · 삭제합니다. (주소 파일과 DB 사이)

세 가지를 같은 방식으로 다루려고 RESOURCES 표 한 곳에 "표 이름 · 검색할 칸 · 입력 모양"을 적었습니다.
새로 다룰 것이 생기면 이 표에 한 줄 더합니다. 규칙 검사(id 모양 · 종류 · 좌표 범위 · 없는 음식 id)는 여기서 합니다.
"""

import re

from fastapi import HTTPException
from pydantic import ValidationError

from schemas import Dish, EateryRow, ScenePlace

RESOURCES = {
    "places": {
        "table": "scene_places",
        "model": ScenePlace,
        "search": ["source_id", "title_ko", "title_en", "show_ko", "show_en", "area"],
    },
    "dishes": {
        "table": "dishes",
        "model": Dish,
        "search": ["source_id", "name_ko", "name_en", "roman", "name_zh"],
    },
    "eateries": {
        "table": "eateries",
        "model": EateryRow,
        "search": ["source_id", "name_ko", "name_en", "area", "area_en"],
    },
}

SHOW_KINDS = {"netflix", "disney", "drama", "film"}
EATERY_KINDS = {"restaurant", "street", "market", "shop", "stall"}
ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,59}$")
MAX_PAGE_SIZE = 100


def _bad(detail: str):
    return HTTPException(status_code=422, detail=detail)


def _resource(name: str) -> dict:
    if name not in RESOURCES:
        raise HTTPException(status_code=404, detail="알 수 없는 종류예요. Unknown resource.")
    return RESOURCES[name]


def _check_range(row: dict, key: str, low: float, high: float) -> None:
    value = row.get(key)
    if value is not None and not low <= value <= high:
        raise _bad(f"{key} 값이 범위를 벗어났어요. {key} is out of range.")


def _validate(name: str, row: dict, repo, extra_dishes: frozenset[str] = frozenset()) -> None:
    """저장하기 전 검사. 문제가 있으면 422 와 한국어 · 영어 안내. extra_dishes: 같은 묶음에서 곧 만들 음식 id."""
    if name == "places":
        if row["show_kind"] not in SHOW_KINDS:
            raise _bad("작품 종류는 netflix · disney · drama · film 중 하나예요. show_kind must be netflix, disney, drama or film.")
        for key in ("lat", "ferry_lat"):
            _check_range(row, key, -90, 90)
        for key in ("lng", "ferry_lng"):
            _check_range(row, key, -180, 180)
    elif name == "dishes":
        known = {t for t in ("soup", "noodle", "meat", "seafood", "snack")}
        if any(t not in known for t in row["tastes"]):
            raise _bad("맛 분류는 soup · noodle · meat · seafood · snack 만 쓸 수 있어요. Unknown taste.")
    elif name == "eateries":
        if row["kind"] not in EATERY_KINDS:
            raise _bad("식당 종류는 restaurant · street · market · shop · stall 중 하나예요. Unknown kind.")
        _check_range(row, "lat", -90, 90)
        _check_range(row, "lng", -180, 180)
        if (row.get("lat") is None) != (row.get("lng") is None):
            raise _bad("위도와 경도는 함께 넣거나 함께 비워 주세요. Give both lat and lng, or neither.")
        known_dishes = {d["source_id"] for d in repo.list_dishes()} | extra_dishes
        missing = [d for d in row["dish_ids"] + row["check_menu"] if d not in known_dishes]
        if missing:
            raise _bad(f"DB 에 없는 음식 id 예요: {', '.join(missing)}. Unknown dish id.")


def _parse(res: dict, body: dict) -> dict:
    """본문을 모양대로 읽습니다. 칸이 빠졌거나 자료형이 틀리면 어느 칸인지 알려 주며 422."""
    try:
        return res["model"](**body).model_dump()
    except ValidationError as e:
        fields = ", ".join(str(err["loc"][0]) for err in e.errors() if err["loc"])
        raise _bad(f"입력을 확인해 주세요: {fields}. Please check these fields.") from None


def list_items(repo, name: str, q: str, cursor: int | None, size: int) -> dict:
    res = _resource(name)
    size = min(max(size, 1), MAX_PAGE_SIZE)
    items, next_cursor, total = repo.admin_list(res["table"], res["search"], q.strip(), cursor, size)
    return {"items": items, "next_cursor": next_cursor, "total": total}


def get_item(repo, name: str, source_id: str) -> dict:
    row = repo.admin_get(_resource(name)["table"], source_id)
    if row is None:
        raise HTTPException(status_code=404, detail="찾을 수 없어요. Not found.")
    return row


def prepare_create(repo, name: str, body: dict, extra_dishes: frozenset[str] = frozenset()) -> dict:
    """새로 만들 줄을 검사하고 저장할 모양으로 돌려줍니다(쓰지는 않음). AI 미리 보기와 실제 저장이 같은 검사를 씁니다."""
    res = _resource(name)
    row = _parse(res, body)
    if not ID_RE.match(row["source_id"]):
        raise _bad("id 는 영문 소문자 · 숫자 · 하이픈(-) 2~60자예요. 예: gimnyeong-beach. Bad id.")
    _validate(name, row, repo, extra_dishes)
    if repo.admin_get(res["table"], row["source_id"]) is not None:
        raise HTTPException(status_code=409, detail="이미 있는 id 예요. That id already exists.")
    return row


def prepare_update(repo, name: str, source_id: str, body: dict, extra_dishes: frozenset[str] = frozenset()) -> dict:
    """고칠 줄을 검사하고 저장할 모양(id 빼고)으로 돌려줍니다(쓰지는 않음)."""
    res = _resource(name)
    if repo.admin_get(res["table"], source_id) is None:
        raise HTTPException(status_code=404, detail="찾을 수 없어요. Not found.")
    # id 는 주소의 것을 씁니다(다른 곳에서 id 로 연결하므로 고치지 못하게)
    row = _parse(res, {**body, "source_id": source_id})
    _validate(name, row, repo, extra_dishes)
    row.pop("source_id")
    return row


def check_delete(repo, name: str, source_id: str) -> None:
    """지워도 되는지 검사(쓰지는 않음)."""
    res = _resource(name)
    if repo.admin_get(res["table"], source_id) is None:
        raise HTTPException(status_code=404, detail="찾을 수 없어요. Not found.")
    if name == "dishes":
        used = [e["source_id"] for e in repo.list_eateries() if source_id in e["dish_ids"] or source_id in e["check_menu"]]
        if used:
            raise HTTPException(
                status_code=409,
                detail=f"이 음식을 쓰는 식당이 있어 지울 수 없어요: {', '.join(used[:5])}. Remove it from those eateries first.",
            )


def create_item(repo, name: str, body: dict) -> dict:
    row = prepare_create(repo, name, body)
    return repo.admin_insert(_resource(name)["table"], row)


def update_item(repo, name: str, source_id: str, body: dict) -> dict:
    row = prepare_update(repo, name, source_id, body)
    return repo.admin_update(_resource(name)["table"], source_id, row)


def delete_item(repo, name: str, source_id: str) -> None:
    check_delete(repo, name, source_id)
    repo.admin_delete(_resource(name)["table"], source_id)
