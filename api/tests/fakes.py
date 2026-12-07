"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


# 내 주제(촬영지 · 음식 · 식당) 가짜 데이터 — 필드는 003_visitor_topic.sql 과 같습니다.
def make_place(source_id: str, title_ko: str, kind: str) -> dict:
    return {
        "source_id": source_id, "show_ko": "작품", "show_en": "Show", "show_kind": kind,
        "title_ko": title_ko, "title_en": title_ko, "area": "", "area_en": "", "lat": 33.4, "lng": 126.5,
        "scene": "장면", "scene_en": "Scene", "video_youtube_id": None, "image_url": None, "image_credit": None,
        "image_source_url": None, "source_label": "출처", "source_url": "https://example.com",
    }


def make_dish(source_id: str, name_ko: str) -> dict:
    return {
        "source_id": source_id, "name_ko": name_ko, "name_en": name_ko, "roman": "", "about": "", "about_en": "",
        "pork": False, "vegan": False, "spicy": 0, "allergens": [], "official7": False,
        "image_url": None, "image_credit": None, "image_source_url": None,
    }


def make_eatery(source_id: str, dish_ids: list[str], check_menu: list[str] | None = None) -> dict:
    return {
        "source_id": source_id, "name_ko": source_id, "name_en": source_id, "kind": "restaurant",
        "area": "", "area_en": "", "dish_ids": dish_ids, "check_menu": check_menu or [],
        "note": "", "note_en": "", "source_label": "출처", "source_url": "https://example.com",
    }


PLACES = [make_place("gimnyeong-beach", "김녕해수욕장", "netflix"), make_place("gapado", "가파도", "drama")]
DISHES = [make_dish("momguk", "몸국"), make_dish("hoedeopbap", "회덮밥")]
EATERIES = [
    make_eatery("sinseol-oreum", ["momguk"]),
    make_eatery("ujin-haejangguk", ["momguk"], ["hoedeopbap"]),
    make_eatery("donghae-susan", [], ["hoedeopbap"]),
]


def _fake_cut(rows, size):
    """repo._cut 와 같은 규칙: size+1 개 중 size 개만, 더 있으면 마지막 id 가 다음 커서."""
    if len(rows) > size:
        rows = rows[:size]
        return rows, rows[-1]["id"]
    return rows, None


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        # DB 처럼 줄마다 id(1, 2, 3 …)가 붙습니다. 커서 방식 목록이 이 id 를 씁니다.
        self.places = [{**p, "id": i} for i, p in enumerate(PLACES, 1)]
        self.dishes = [{**d, "id": i} for i, d in enumerate(DISHES, 1)]
        self.eateries = [{**e, "id": i} for i, e in enumerate(EATERIES, 1)]
        self.chat_usage: list[dict] = []  # {"user_id", "key_source", "created_at"}
        self.reviews: list[dict] = []  # DB 의 reviews 줄과 같은 모양

    # 관리자용: table 이름('scene_places' · 'dishes' · 'eateries') → 이 가짜 DB 의 목록
    def _table(self, table):
        return {"scene_places": self.places, "dishes": self.dishes, "eateries": self.eateries}[table]

    def admin_list(self, table, search_columns, q, cursor, size):
        rows = [r for r in self._table(table) if not q or any(q.lower() in str(r.get(c, "")).lower() for c in search_columns)]
        rows = sorted(rows, key=lambda r: r["id"])
        after = [r for r in rows if cursor is None or r["id"] > cursor]
        items, next_cursor = _fake_cut(after[: size + 1], size)
        return items, next_cursor, len(rows)

    def admin_get(self, table, source_id):
        return next((r for r in self._table(table) if r["source_id"] == source_id), None)

    def admin_insert(self, table, row):
        rows = self._table(table)
        saved = {**row, "id": max((r["id"] for r in rows), default=0) + 1}
        rows.append(saved)
        return dict(saved)

    def admin_update(self, table, source_id, row):
        found = self.admin_get(table, source_id)
        if found is None:
            return None
        found.update(row)
        return found

    def admin_delete(self, table, source_id):
        rows = self._table(table)
        rows[:] = [r for r in rows if r["source_id"] != source_id]

    def list_scene_places(self, kind=None):
        return [p for p in self.places if kind is None or p["show_kind"] == kind]

    def list_dishes(self):
        return self.dishes

    def get_dish(self, dish_id):
        return next((d for d in self.dishes if d["source_id"] == dish_id), None)

    def list_eateries(self):
        return self.eateries

    def list_eateries_for(self, dish_id):
        sure = [e for e in self.eateries if dish_id in e["dish_ids"]]
        maybe = [e for e in self.eateries if dish_id in e["check_menu"]]
        return sure, maybe

    def list_spots(self, page=1, size=20, cursor=None):
        rows = sorted(self.spots, key=lambda s: s["id"])
        if cursor is not None:
            rows = [s for s in rows if s["id"] > cursor]
        else:
            rows = rows[(page - 1) * size :]
        items, next_cursor = _fake_cut(rows[: size + 1], size)
        return items, next_cursor, len(self.spots)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    def count_chat_usage(self, user_id, since, key_source="server"):
        from datetime import datetime

        start = datetime.fromisoformat(since)  # 시간대가 달라도 시각으로 비교 (DB 와 같게)
        return sum(
            1 for u in self.chat_usage
            if u["user_id"] == user_id and u["key_source"] == key_source
            and datetime.fromisoformat(u["created_at"]) >= start
        )

    def add_chat_usage(self, user_id, key_source):
        from datetime import datetime, timezone

        self.chat_usage.append(
            {"user_id": user_id, "key_source": key_source, "created_at": datetime.now(timezone.utc).isoformat()}
        )

    def list_reviews(self, kind, target):
        rows = [r for r in self.reviews if r["kind"] == kind and r["target"] == target]
        return sorted(rows, key=lambda r: r["created_at"], reverse=True)

    def count_reviews_by_ip(self, ip_hash, since):
        from datetime import datetime

        start = datetime.fromisoformat(since)
        return sum(1 for r in self.reviews if r["ip_hash"] == ip_hash and datetime.fromisoformat(r["created_at"]) >= start)

    def add_review(self, row):
        from datetime import datetime, timezone

        saved = {**row, "id": len(self.reviews) + 1, "created_at": datetime.now(timezone.utc).isoformat()}
        self.reviews.append(saved)
        return {k: saved[k] for k in ("id", "nickname", "rating", "comment", "created_at")}
