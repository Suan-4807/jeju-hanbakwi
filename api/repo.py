"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size, cursor) → (목록, 다음 커서, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_scene_places(kind) → 촬영지 목록      (내 주제)
  list_dishes() → 음식 목록
  get_dish(dish_id) → 음식 하나 또는 None
  list_eateries_for(dish_id) → (확인된 곳, 메뉴 확인이 필요한 곳)
  list_eateries() → 식당 전체
  count_chat_usage(user_id, since, key_source) → 그 뒤 AI 답을 받은 횟수   (하루 챗봇)
  add_chat_usage(user_id, key_source) → 한 줄 적기
  list_reviews(kind, target) → 그 촬영지 · 음식의 리뷰 (새것부터)      (리뷰)
  count_reviews_by_ip(ip_hash, since) → 그 뒤 이 IP 가 쓴 리뷰 수
  add_review(row) → 리뷰 한 줄 적고, 적힌 줄을 돌려줌
"""

from functools import lru_cache

from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20, cursor=None):
        """관광지를 id 순서로 나눠 돌려줍니다. → (목록, 다음 커서 또는 None, 전체 개수)

        cursor(앞 응답의 next_cursor)를 주면 "그 id 다음부터"(커서 방식), 없으면 옛 방식대로 page 번째 쪽.
        """
        query = self.db.table("spots").select("*", count="exact")
        if cursor is not None:
            result = query.gt("id", cursor).order("id").limit(size + 1).execute()
        else:
            start = (page - 1) * size
            result = query.order("id").range(start, start + size).execute()  # size+1 개를 받아 더 있는지 봅니다
        items, next_cursor = _cut(result.data, size)
        return items, next_cursor, result.count or 0

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None


    # ---------- 내 주제: 촬영지 · 음식 · 식당 ----------
    def list_scene_places(self, kind: str | None = None):
        query = self.db.table("scene_places").select("*")
        if kind:
            query = query.eq("show_kind", kind)
        return query.order("id").execute().data

    def list_dishes(self):
        return self.db.table("dishes").select("*").order("id").execute().data

    def get_dish(self, dish_id: str):
        result = self.db.table("dishes").select("*").eq("source_id", dish_id).limit(1).execute()
        return result.data[0] if result.data else None

    def list_eateries(self):
        return self.db.table("eateries").select("*").order("id").execute().data

    def list_eateries_for(self, dish_id: str):
        """→ (그 음식을 판다고 확인된 곳, 메뉴 확인이 필요한 곳)"""
        sure = self.db.table("eateries").select("*").contains("dish_ids", [dish_id]).order("id").execute().data
        maybe = self.db.table("eateries").select("*").contains("check_menu", [dish_id]).order("id").execute().data
        return sure, maybe

    # ---------- 하루 챗봇 사용 기록 (항상 user_id 조건을 붙입니다) ----------
    def count_chat_usage(self, user_id: str, since: str, key_source: str = "server") -> int:
        """since(ISO 시각) 이후 이 사람이 key_source 로 AI 답을 받은 횟수"""
        result = (
            self.db.table("chat_usage").select("id", count="exact")
            .eq("user_id", user_id).eq("key_source", key_source).gte("created_at", since)
            .execute()
        )
        return result.count or 0

    def add_chat_usage(self, user_id: str, key_source: str) -> None:
        self.db.table("chat_usage").insert({"user_id": user_id, "key_source": key_source}).execute()

    # ---------- 리뷰 (로그인 없이 닉네임으로. ip_hash 는 화면에 보내지 않습니다) ----------
    def list_reviews(self, kind: str, target: str):
        return (
            self.db.table("reviews").select("id, nickname, rating, comment, created_at")
            .eq("kind", kind).eq("target", target).order("created_at", desc=True).limit(500)
            .execute().data
        )

    def count_reviews_by_ip(self, ip_hash: str, since: str) -> int:
        result = (
            self.db.table("reviews").select("id", count="exact")
            .eq("ip_hash", ip_hash).gte("created_at", since).execute()
        )
        return result.count or 0

    def add_review(self, row: dict) -> dict:
        data = self.db.table("reviews").insert(row).execute().data[0]
        return {k: data[k] for k in ("id", "nickname", "rating", "comment", "created_at")}

    # ---------- 관리자: 촬영지 · 음식 · 식당 등록 · 수정 · 삭제 · 검색 (table 이름은 services/admin.py 가 정한 것만 옴) ----------
    def admin_list(self, table: str, search_columns: list[str], q: str, cursor: int | None, size: int):
        """커서 방식 목록. q 가 있으면 search_columns 중 하나라도 글자가 들어 있는 줄만(대소문자 무시).
        cursor(앞 응답의 next_cursor)가 있으면 그 id 다음부터. → (목록, 다음 커서 또는 None, 검색에 맞는 전체 개수)"""
        # or_ 필터 문법을 깨는 글자(쉼표 · 괄호 · 점 · 퍼센트 · 별 · 따옴표 · 역슬래시)는 뺍니다.
        banned = ",().%*\\\"'"
        safe = "".join(ch for ch in q if ch not in banned)

        def matching(columns: str, **kw):
            query = self.db.table(table).select(columns, **kw)
            if safe:
                query = query.or_(",".join(f"{c}.ilike.*{safe}*" for c in search_columns))
            return query

        total = matching("id", count="exact").limit(1).execute().count or 0
        query = matching("*")
        if cursor is not None:
            query = query.gt("id", cursor)
        rows = query.order("id").limit(size + 1).execute().data  # size+1 개를 받아 더 있는지 봅니다
        items, next_cursor = _cut(rows, size)
        return items, next_cursor, total

    def admin_get(self, table: str, source_id: str):
        result = self.db.table(table).select("*").eq("source_id", source_id).limit(1).execute()
        return result.data[0] if result.data else None

    def admin_insert(self, table: str, row: dict) -> dict:
        return self.db.table(table).insert(row).execute().data[0]

    def admin_update(self, table: str, source_id: str, row: dict):
        data = self.db.table(table).update(row).eq("source_id", source_id).execute().data
        return data[0] if data else None

    def admin_delete(self, table: str, source_id: str) -> None:
        self.db.table(table).delete().eq("source_id", source_id).execute()


def _cut(rows: list, size: int):
    """size+1 개를 받은 목록을 size 개로 자르고, 더 있으면 마지막 항목의 id 를 다음 커서로 돌려줍니다."""
    if len(rows) > size:
        rows = rows[:size]
        return rows, rows[-1]["id"]
    return rows, None


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
