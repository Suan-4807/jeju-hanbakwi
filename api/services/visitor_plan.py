"""촬영지 여행 플래너의 "일": DB 의 촬영지 · 음식으로만 1~3일 일정을 짭니다.

1. AI 가 있으면: 촬영지 · 음식 목록(카탈로그)과 여행자의 글을 Gemini 에게 주고 JSON 일정을 받습니다.
2. 받은 일정에서 DB 에 없는 id · 겹친 촬영지 · 틀린 시간대는 버립니다. AI 가 지어낸 장소는 나가지 않습니다.
3. AI 가 없거나 실패하거나 일정이 비면: 섬을 한 바퀴 도는 순서로 규칙 일정을 짭니다(서비스는 멈추지 않음).
"""

import json
import math

from services.gemini import AIError

PLACES_PER_DAY = 3
PLACE_TIMES = ["morning", "afternoon", "afternoon"]  # 하루 촬영지 세 곳의 시간대
TIME_ORDER = {"morning": 0, "lunch": 1, "afternoon": 2, "dinner": 3}

# 섬 가운데(한라산 근처). 촬영지를 이 점을 중심으로 한 바퀴 도는 순서로 늘어놓습니다.
CENTER = (33.38, 126.55)
START = -0.5  # 라디안. 북쪽에서 서쪽으로 조금 돌린 곳부터 셉니다

SYSTEM = """You plan a short trip on Jeju Island, Korea, for a foreign traveler who loves K-dramas and films.
Use ONLY the filming locations ("places") and dishes from the CATALOG below, by their "id". Never invent anything.
Make exactly {days} day(s). Each day: 2 or 3 places that are close to each other (use lat/lng; islands with "ferry" need a ferry,
so keep them in the morning), plus one dish for "lunch" and one for "dinner". Never repeat a place.
Respect the traveler's wishes (diet: halal = pork/other_meat/cooking_wine all false, vegan = vegan true; companions; pace).
Times: "morning", "lunch", "afternoon", "dinner". Notes are one short sentence each, in Korean (note_ko) and English (note_en).
Reply ONLY with JSON:
{{"summary_ko": string, "summary_en": string,
  "days": [{{"items": [{{"time": string, "kind": "place"|"dish", "id": string, "note_ko": string, "note_en": string}}]}}]}}

CATALOG
"""


def catalog(repo) -> dict:
    """AI 에게 줄 짧은 목록(필요한 필드만, 토큰 절약)"""
    places = [
        {
            "id": p["source_id"], "ko": p["title_ko"], "en": p["title_en"], "show": p["show_en"],
            "kind": p["show_kind"], "area": p.get("area_en", ""), "lat": p["lat"], "lng": p["lng"],
            "ferry": p.get("ferry_en") or None,
        }
        for p in repo.list_scene_places()
    ]
    dishes = [
        {
            "id": d["source_id"], "ko": d["name_ko"], "en": d["name_en"],
            "pork": d.get("pork", False), "other_meat": d.get("other_meat", False),
            "cooking_wine": d.get("cooking_wine", False), "vegan": d.get("vegan", False), "spicy": d.get("spicy", 0),
        }
        for d in repo.list_dishes()
    ]
    return {"places": places, "dishes": dishes}


# ---------- AI 일정 다듬기 ----------

def _text(value) -> str:
    return value.strip()[:200] if isinstance(value, str) else ""


def parse_ai_plan(text: str, days: int, place_ids: set[str], dish_ids: set[str]) -> dict:
    """Gemini 의 JSON 을 화면에 줄 모양으로. 쓸 만한 일정이 아니면 AIError (→ 규칙 일정)."""
    try:
        data = json.loads(text)
    except ValueError as e:
        raise AIError("JSON 이 아니에요") from e
    raw_days = data.get("days") if isinstance(data, dict) else None
    if not isinstance(raw_days, list):
        raise AIError("일정이 없어요")

    used_places: set[str] = set()
    out_days = []
    for raw in raw_days[:days]:
        items = []
        for item in (raw.get("items") if isinstance(raw, dict) else None) or []:
            if not isinstance(item, dict):
                continue
            kind, item_id, time = item.get("kind"), item.get("id"), item.get("time")
            if time not in TIME_ORDER:
                continue
            if kind == "place" and item_id in place_ids and item_id not in used_places:
                used_places.add(item_id)
            elif not (kind == "dish" and item_id in dish_ids):
                continue  # DB 에 없는 id · 겹친 촬영지는 버립니다
            items.append({"time": time, "kind": kind, "id": item_id,
                          "note_ko": _text(item.get("note_ko")), "note_en": _text(item.get("note_en"))})
        if not any(i["kind"] == "place" for i in items):
            raise AIError("촬영지가 없는 날이 있어요")
        items.sort(key=lambda i: TIME_ORDER[i["time"]])
        out_days.append({"day": len(out_days) + 1, "items": items})
    if len(out_days) != days:
        raise AIError("날 수가 맞지 않아요")
    return {
        "source": "ai",
        "summary_ko": _text(data.get("summary_ko")),
        "summary_en": _text(data.get("summary_en")),
        "days": out_days,
    }


# ---------- 규칙 일정 (키가 없거나 AI 가 실패했을 때) ----------

def loop_order(places: list[dict]) -> list[dict]:
    """섬 가운데를 중심으로 북쪽(제주시)에서 시작해 시계 방향으로 한 바퀴 도는 순서.
    제주시 · 공항이 가운데보다 조금 서쪽이라, 시작선을 북북서(START)로 잡습니다."""
    def angle(p):
        a = math.atan2(p["lng"] - CENTER[1], p["lat"] - CENTER[0])  # 북쪽 0, 동쪽 +
        return (a - START + 2 * math.pi) % (2 * math.pi)
    return sorted(places, key=angle)


def _wanted(message: str, place: dict) -> bool:
    """글에 작품 이름 · 장소 이름 · 줄(넷플릭스 · 드라마 · 영화)이 나오면 먼저 넣습니다."""
    text = message.lower()
    kind_words = {"netflix": ["netflix", "넷플릭스"], "disney": ["disney", "디즈니"], "drama": ["drama", "드라마"], "film": ["film", "movie", "영화"]}
    return (
        place["title_ko"] in message or place["title_en"].lower() in text
        or place["show_ko"] in message or place["show_en"].lower() in text
        or any(w in text for w in kind_words.get(place["show_kind"], []))
    )


def _spread(items: list, count: int) -> list:
    """목록에서 고르게 count 개(한 바퀴 순서를 유지)"""
    if count >= len(items):
        return list(items)
    step = len(items) / count
    return [items[int(i * step)] for i in range(count)]


def _dish_ok(message: str, dish: dict) -> bool:
    text = message.lower()
    if any(w in text for w in ["halal", "할랄"]) and (dish.get("pork") or dish.get("other_meat") or dish.get("cooking_wine")):
        return False
    if any(w in text for w in ["vegan", "비건", "채식"]) and not dish.get("vegan"):
        return False
    return True


def rule_plan(days: int, message: str, repo) -> dict:
    places = repo.list_scene_places()
    want = [p for p in places if _wanted(message, p)]
    rest = [p for p in places if p not in want]
    total = min(len(places), days * PLACES_PER_DAY)
    chosen = want[:total]
    chosen += _spread(loop_order(rest), total - len(chosen))
    chosen = loop_order(chosen)  # 고른 곳을 다시 한 바퀴 순서로 → 하루씩 자르면 가까운 곳끼리

    dishes = [d for d in repo.list_dishes() if _dish_ok(message, d)] or repo.list_dishes()
    dishes = sorted(dishes, key=lambda d: not d.get("official7", False))  # 7대 향토음식 먼저

    out_days = []
    per_day = math.ceil(len(chosen) / days) if chosen else 0
    for day in range(days):
        today = chosen[day * per_day:(day + 1) * per_day]
        items = [
            {"time": PLACE_TIMES[min(i, len(PLACE_TIMES) - 1)], "kind": "place", "id": p["source_id"],
             "note_ko": f"{p['show_ko']} 촬영지", "note_en": f"Filming spot of {p['show_en']}"}
            for i, p in enumerate(today)
        ]
        for slot, meal_ko, meal_en in [(0, "점심", "Lunch"), (1, "저녁", "Dinner")]:
            if dishes:
                d = dishes[(day * 2 + slot) % len(dishes)]
                items.append({"time": "lunch" if slot == 0 else "dinner", "kind": "dish", "id": d["source_id"],
                              "note_ko": f"{meal_ko}: 제주 음식 {d['name_ko']}", "note_en": f"{meal_en}: try {d['name_en']}"})
        items.sort(key=lambda i: TIME_ORDER[i["time"]])
        out_days.append({"day": day + 1, "items": items})

    return {
        "source": "rule",
        "summary_ko": "섬을 한 바퀴 도는 순서로 가까운 촬영지끼리 묶은 간단 일정이에요.",
        "summary_en": "A simple plan that groups nearby filming spots in a loop around the island.",
        "days": out_days,
    }


# ---------- 바깥에서 부르는 함수 ----------

def make_plan(days: int, message: str, repo, ai) -> dict:
    """ai 가 None 이면 규칙 일정. AI 가 실패하거나 일정이 쓸 만하지 않으면 규칙 일정으로 바꿉니다."""
    if ai is None:
        return rule_plan(days, message, repo)
    cat = catalog(repo)
    ask = message.strip() or "Plan a balanced trip."
    try:
        text = ai.generate_json(SYSTEM.format(days=days) + json.dumps(cat, ensure_ascii=False),
                                [{"role": "user", "text": ask}])
        return parse_ai_plan(text, days, {p["id"] for p in cat["places"]}, {d["id"] for d in cat["dishes"]})
    except AIError:
        return rule_plan(days, message, repo)
