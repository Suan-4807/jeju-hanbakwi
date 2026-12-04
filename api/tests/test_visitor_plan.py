"""촬영지 여행 플래너(/visitor/plan) 테스트. 진짜 Gemini 대신 가짜 AI 를 끼웁니다."""

import json

import main
from repo import get_repo
from services.visitor_plan import loop_order, parse_ai_plan, rule_plan
from services.gemini import AIError
from tests.fakes import FakeRepo, make_place
from tests.test_chat import FakeAI, login, use_ai


def many_places_repo() -> FakeRepo:
    """섬을 빙 둘러 있는 촬영지 8곳 (북 · 동 · 남 · 서)"""
    repo = FakeRepo()
    spots = [("n1", 33.52, 126.52), ("ne", 33.50, 126.80), ("e1", 33.45, 126.93), ("se", 33.30, 126.80),
             ("s1", 33.24, 126.56), ("sw", 33.22, 126.30), ("w1", 33.35, 126.18), ("nw", 33.47, 126.33)]
    repo.places = []
    for sid, lat, lng in spots:
        p = make_place(sid, sid, "drama")
        p.update(lat=lat, lng=lng)
        repo.places.append(p)
    return repo


def use_repo(repo):
    main.app.dependency_overrides[get_repo] = lambda: repo


def test_loop_order_goes_clockwise_from_north():
    repo = many_places_repo()
    assert [p["source_id"] for p in loop_order(repo.places)] == ["n1", "ne", "e1", "se", "s1", "sw", "w1", "nw"]


def test_rule_plan_groups_nearby_places_and_never_repeats():
    repo = many_places_repo()
    plan = rule_plan(2, "", repo)
    assert plan["source"] == "rule"
    assert [d["day"] for d in plan["days"]] == [1, 2]
    place_ids = [i["id"] for d in plan["days"] for i in d["items"] if i["kind"] == "place"]
    assert len(place_ids) == len(set(place_ids)) == 6
    # 하루씩 자른 곳은 한 바퀴 순서로 이어집니다(첫날은 북 · 동쪽, 둘째 날은 남 · 서쪽)
    order = [p["source_id"] for p in loop_order(repo.places)]
    day1 = [i["id"] for i in plan["days"][0]["items"] if i["kind"] == "place"]
    assert [order.index(x) for x in day1] == sorted(order.index(x) for x in day1)
    # 날마다 점심 · 저녁 음식이 있고, 시간 순서대로입니다
    times = [i["time"] for i in plan["days"][0]["items"]]
    assert "lunch" in times and "dinner" in times
    assert times == sorted(times, key=["morning", "lunch", "afternoon", "dinner"].index)


def test_rule_plan_puts_wished_show_first():
    repo = many_places_repo()
    repo.places[4].update(show_ko="폭싹 속았수다", show_en="When Life Gives You Tangerines", show_kind="netflix")
    plan = rule_plan(1, "I love Netflix", repo)
    assert "s1" in [i["id"] for i in plan["days"][0]["items"]]


def test_parse_ai_plan_drops_unknown_and_repeated_places():
    text = json.dumps({"summary_ko": "요약", "summary_en": "Summary", "days": [
        {"items": [
            {"time": "afternoon", "kind": "place", "id": "gapado", "note_ko": "가", "note_en": "a"},
            {"time": "morning", "kind": "place", "id": "made-up", "note_ko": "", "note_en": ""},
            {"time": "lunch", "kind": "dish", "id": "momguk", "note_ko": "몸국", "note_en": "Momguk"},
            {"time": "teatime", "kind": "dish", "id": "momguk"},
        ]},
        {"items": [{"time": "morning", "kind": "place", "id": "gapado"},
                   {"time": "morning", "kind": "place", "id": "gimnyeong-beach"}]},
    ]})
    plan = parse_ai_plan(text, 2, {"gapado", "gimnyeong-beach"}, {"momguk"})
    assert plan["source"] == "ai"
    assert [i["id"] for i in plan["days"][0]["items"]] == ["momguk", "gapado"]  # 시간 순서로 정렬
    assert [i["id"] for i in plan["days"][1]["items"]] == ["gimnyeong-beach"]  # 겹친 가파도는 버림


def test_parse_ai_plan_rejects_day_without_place():
    text = json.dumps({"days": [{"items": [{"time": "lunch", "kind": "dish", "id": "momguk"}]}]})
    try:
        parse_ai_plan(text, 1, {"gapado"}, {"momguk"})
        raise AssertionError("AIError 가 나야 합니다")
    except AIError:
        pass


def test_plan_without_login_uses_rule_and_does_not_call_ai(client):
    ai = FakeAI("{}")
    use_ai(ai, logged_in=False)
    body = client.post("/visitor/plan", json={"days": 1}).json()
    assert body["source"] == "rule"
    assert ai.calls == []
    assert body["quota"]["logged_in"] is False


def test_plan_with_login_uses_ai_and_counts_free_use(client):
    repo = FakeRepo()
    use_repo(repo)
    ai = FakeAI(json.dumps({"summary_ko": "하루", "summary_en": "One day", "days": [
        {"items": [{"time": "morning", "kind": "place", "id": "gapado", "note_ko": "배 타고", "note_en": "By ferry"}]}]}))
    use_ai(ai)
    body = client.post("/visitor/plan", json={"days": 1, "message": "slow trip"}).json()
    assert body["source"] == "ai"
    assert body["days"][0]["items"][0]["id"] == "gapado"
    assert body["quota"]["free_left"] == 2
    assert len(repo.chat_usage) == 1  # 하루와 같은 표에 함께 셈
    assert "slow trip" in ai.calls[0]["turns"][-1]["text"]


def test_plan_falls_back_to_rule_when_ai_fails(client):
    use_ai(FakeAI(fail=True))
    body = client.post("/visitor/plan", json={"days": 2}).json()
    assert body["source"] == "rule"
    assert len(body["days"]) == 2


def test_plan_rejects_bad_days(client):
    login()
    assert client.post("/visitor/plan", json={"days": 4}).status_code == 422
