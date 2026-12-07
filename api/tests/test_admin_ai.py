"""관리자 AI 도우미(/admin/ai/plan · /admin/ai/apply) 테스트. 진짜 Gemini 대신 가짜 AI 를 끼웁니다."""

import json

import pytest

import auth
import main
from config import settings
from schemas import User
from services.gemini import AIError, get_ai

ADMIN = {"Authorization": "Bearer admin-token"}
USER = {"Authorization": "Bearer user-token"}


class FakeAI:
    def __init__(self, reply=None, fail=False):
        self.reply, self.fail, self.calls = reply, fail, []

    def generate_json(self, system, turns):
        self.calls.append({"system": system, "turns": turns})
        if self.fail:
            raise AIError("테스트용 실패")
        return self.reply if isinstance(self.reply, str) else json.dumps(self.reply, ensure_ascii=False)


@pytest.fixture(autouse=True)
def fake_login(monkeypatch):
    users = {"admin-token": User(id="a", email="boss@example.com"), "user-token": User(id="u", email="guest@example.com")}
    monkeypatch.setattr(auth, "verify_token", lambda token: users.get(token))
    monkeypatch.setattr(settings, "admin_emails", ["boss@example.com"])


def use_ai(ai):
    main.app.dependency_overrides[get_ai] = lambda: ai
    return ai


def plan(client, ai, text="추가해 줘"):
    use_ai(ai)
    return client.post("/admin/ai/plan", json={"instruction": text}, headers=ADMIN)


NEW_EATERY = {"op": "create", "resource": "eateries", "id": "ai-eat",
              "data": {"name_ko": "AI식당", "name_en": "AI Eatery", "kind": "restaurant", "dish_ids": ["momguk"]}}


def test_only_admin_can_use_ai(client):
    use_ai(FakeAI({"reply": "x", "actions": []}))
    assert client.post("/admin/ai/plan", json={"instruction": "hi"}).status_code == 401
    assert client.post("/admin/ai/plan", json={"instruction": "hi"}, headers=USER).status_code == 403
    assert client.post("/admin/ai/apply", json={"actions": [NEW_EATERY]}, headers=USER).status_code == 403


def test_plan_checks_but_never_writes(client, repo):
    res = plan(client, FakeAI({"reply": "식당을 추가할게요.", "actions": [NEW_EATERY]}))
    assert res.status_code == 200
    body = res.json()
    assert body["reply"] == "식당을 추가할게요."
    assert body["proposals"][0]["ok"] is True and body["proposals"][0]["label"] == "AI식당"
    assert all(e["source_id"] != "ai-eat" for e in repo.eateries)  # 아직 저장 안 됨


def test_plan_gives_the_ai_the_catalog_and_rules(client):
    ai = FakeAI({"reply": "", "actions": []})
    plan(client, ai, "몸국 정리해 줘")
    system = ai.calls[0]["system"]
    assert "momguk" in system and "gimnyeong-beach" in system  # 지금 DB 목록
    assert "dish_ids" in system and "required" in system  # 칸 설명
    assert ai.calls[0]["turns"] == [{"role": "user", "text": "몸국 정리해 줘"}]


def test_plan_flags_bad_proposals_with_reasons(client):
    actions = [
        {**NEW_EATERY, "id": "Bad Id"},  # id 모양
        {"op": "create", "resource": "eateries", "id": "e2", "data": {"name_ko": "a", "name_en": "b", "kind": "restaurant", "dish_ids": ["pizza"]}},  # 없는 음식
        {"op": "create", "resource": "places", "id": "gapado", "data": {}},  # 이미 있음(필수 칸도 비어 있음)
        {"op": "update", "resource": "places", "id": "nope", "data": {"area": "x"}},  # 없는 항목
        {"op": "update", "resource": "dishes", "id": "momguk", "data": {"name_en": "몸국"}},  # 같은 값 → 바뀌는 게 없음
        {"op": "delete", "resource": "dishes", "id": "momguk"},  # 식당이 쓰는 음식
    ]
    props = plan(client, FakeAI({"reply": "", "actions": actions})).json()["proposals"]
    assert [p["ok"] for p in props] == [False] * 6
    assert "Bad id" in props[0]["error"] or "id" in props[0]["error"]
    assert "Unknown dish id" in props[1]["error"]
    assert "Not found" in props[3]["error"]
    assert "Nothing to change" in props[4]["error"]
    assert "sinseol-oreum" in props[5]["error"]


def test_plan_update_shows_before_and_after(client):
    act = {"op": "update", "resource": "places", "id": "gapado", "data": {"area": "마라도 옆", "show_ko": "작품"}}
    p = plan(client, FakeAI({"reply": "", "actions": [act]})).json()["proposals"][0]
    assert p["ok"] is True
    assert p["changes"] == [{"field": "area", "before": "", "after": "마라도 옆"}]  # 같은 값(show_ko)은 빠짐


def test_plan_lets_a_new_eatery_use_a_dish_created_in_the_same_list(client):
    dish = {"op": "create", "resource": "dishes", "id": "new-dish", "data": {"name_ko": "새음식", "name_en": "New Dish"}}
    eatery = {"op": "create", "resource": "eateries", "id": "new-eat", "data": {"name_ko": "식당", "name_en": "Eat", "kind": "stall", "dish_ids": ["new-dish"]}}
    props = plan(client, FakeAI({"reply": "", "actions": [eatery, dish]})).json()["proposals"]
    assert props[0]["ok"] is False  # 음식을 만들기 전에 나오면 안 됨(순서가 중요)
    props = plan(client, FakeAI({"reply": "", "actions": [dish, eatery]})).json()["proposals"]
    assert [p["ok"] for p in props] == [True, True]


def test_plan_drops_garbage_and_unknown_fields(client):
    actions = [
        "not-an-action", {"op": "explode", "resource": "places", "id": "x"}, {"op": "create", "resource": "users", "id": "x"},
        {"op": "create", "resource": "dishes", "id": "tmp-dish", "data": {"name_ko": "a", "name_en": "b", "hack": "x", "source_id": "other"}},
    ]
    body = plan(client, FakeAI({"reply": "ok", "actions": actions})).json()
    assert len(body["proposals"]) == 1 and body["proposals"][0]["id"] == "tmp-dish"
    assert "hack" not in body["proposals"][0]["data"] and "source_id" not in body["proposals"][0]["data"]
    assert "3개" in body["reply"]


def test_plan_ai_failures_are_clear(client):
    assert plan(client, FakeAI(fail=True)).status_code == 502
    assert plan(client, FakeAI("not json at all")).status_code == 502
    assert plan(client, FakeAI("[1, 2]")).status_code == 502  # JSON 이지만 모양이 틀림
    use_ai(None)
    res = client.post("/admin/ai/plan", json={"instruction": "hi"}, headers=ADMIN)
    assert res.status_code == 503 and "GEMINI_API_KEY" in res.json()["detail"]


def test_apply_saves_only_what_is_sent_and_rechecks(client, repo):
    bad = {**NEW_EATERY, "id": "bad-eat", "data": {**NEW_EATERY["data"], "dish_ids": ["pizza"]}}
    update = {"op": "update", "resource": "places", "id": "gapado", "data": {"area": "가파도 마을"}}
    delete = {"op": "delete", "resource": "eateries", "id": "donghae-susan", "data": {}}
    res = client.post("/admin/ai/apply", json={"actions": [NEW_EATERY, bad, update, delete]}, headers=ADMIN)
    assert res.status_code == 200
    results = res.json()["results"]
    assert [r["ok"] for r in results] == [True, False, True, True]  # 하나가 실패해도 나머지는 계속
    assert "Unknown dish id" in results[1]["error"]
    ids = [e["source_id"] for e in repo.eateries]
    assert "ai-eat" in ids and "bad-eat" not in ids and "donghae-susan" not in ids
    assert next(p for p in repo.places if p["source_id"] == "gapado")["area"] == "가파도 마을"
    # 고친 줄의 다른 칸은 그대로
    assert next(p for p in repo.places if p["source_id"] == "gapado")["title_ko"] == "가파도"


def test_apply_in_order_lets_new_eatery_use_new_dish(client, repo):
    dish = {"op": "create", "resource": "dishes", "id": "new-dish", "data": {"name_ko": "새음식", "name_en": "New Dish"}}
    eatery = {"op": "create", "resource": "eateries", "id": "new-eat", "data": {"name_ko": "식당", "name_en": "Eat", "kind": "stall", "dish_ids": ["new-dish"]}}
    results = client.post("/admin/ai/apply", json={"actions": [dish, eatery]}, headers=ADMIN).json()["results"]
    assert [r["ok"] for r in results] == [True, True]
    assert any(e["source_id"] == "new-eat" for e in repo.eateries)


def test_apply_validates_request_shape(client):
    assert client.post("/admin/ai/apply", json={"actions": []}, headers=ADMIN).status_code == 422
    assert client.post("/admin/ai/apply", json={"actions": [{"op": "drop", "resource": "places", "id": "x"}]}, headers=ADMIN).status_code == 422
    assert client.post("/admin/ai/apply", json={"actions": [NEW_EATERY] * 21}, headers=ADMIN).status_code == 422
