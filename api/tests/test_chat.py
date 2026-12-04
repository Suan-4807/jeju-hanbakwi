"""하루 챗봇(/visitor/chat) 테스트. 진짜 Gemini 대신 가짜 AI 를 끼웁니다."""

import json

import main
from auth import get_optional_user
from schemas import User
from services.chat import parse_ai_answer, rule_answer
from services.gemini import AIError, get_ai
from tests.fakes import FakeRepo


class FakeAI:
    """정해 둔 글을 돌려주고, 무엇을 받았는지 기록합니다."""

    def __init__(self, text: str | None = None, fail: bool = False):
        self.text = text
        self.fail = fail
        self.calls: list[dict] = []

    def generate_json(self, system, turns):
        self.calls.append({"system": system, "turns": turns})
        if self.fail:
            raise AIError("테스트용 실패")
        return self.text


def use_ai(ai, logged_in: bool = True):
    """서버 키 AI 를 가짜로 끼웁니다. AI 답은 로그인한 사람만 받으므로 기본으로 로그인도 시킵니다."""
    main.app.dependency_overrides[get_ai] = lambda: ai
    if logged_in:
        login()


def login(user_id: str = "11111111-1111-1111-1111-111111111111"):
    main.app.dependency_overrides[get_optional_user] = lambda: User(id=user_id, email="t@example.com")


def test_ai_answer_keeps_only_known_ids(client):
    ai = FakeAI(json.dumps({
        "reply": "Try Momguk!",
        "dish_ids": ["momguk", "made-up-dish", "momguk"],  # 지어낸 id 와 겹친 id
        "place_ids": ["gapado", "fake-place"],
        "phrase": {"ko": "돼지고기 빼 주세요", "en": "No pork, please"},
    }))
    use_ai(ai)
    body = client.post("/visitor/chat", json={"message": "what should I eat?"}).json()
    assert body["source"] == "ai"
    assert body["reply"] == "Try Momguk!"
    assert body["dish_ids"] == ["momguk"]
    assert body["place_ids"] == ["gapado"]
    assert body["phrase"] == {"ko": "돼지고기 빼 주세요", "en": "No pork, please"}


def test_ai_gets_catalog_and_history_without_leading_bot_greeting(client):
    ai = FakeAI(json.dumps({"reply": "ok", "dish_ids": [], "place_ids": [], "phrase": None}))
    use_ai(ai)
    client.post("/visitor/chat", json={
        "message": "and drama?",
        "history": [
            {"role": "bot", "text": "Hi! I'm Haru"},
            {"role": "user", "text": "netflix spots?"},
            {"role": "bot", "text": "Gimnyeong Beach!"},
        ],
    })
    call = ai.calls[0]
    assert "momguk" in call["system"] and "gapado" in call["system"]  # DB 목록을 함께 줌
    assert [t["role"] for t in call["turns"]] == ["user", "model", "user"]
    assert call["turns"][-1]["text"] == "and drama?"


def test_ai_failure_falls_back_to_rules(client):
    use_ai(FakeAI(fail=True))
    body = client.post("/visitor/chat", json={"message": "몸국 알려줘"}).json()
    assert body["source"] == "rule"
    assert body["dish_ids"] == ["momguk"]


def test_broken_json_falls_back_to_rules(client):
    use_ai(FakeAI("not json"))
    body = client.post("/visitor/chat", json={"message": "netflix"}).json()
    assert body["source"] == "rule"
    assert body["place_ids"] == ["gimnyeong-beach"]


def test_no_key_uses_rules(client):
    # conftest 가 키를 비우므로 진짜 get_ai 는 None 을 돌려줍니다.
    body = client.post("/visitor/chat", json={"message": "드라마 촬영지"}).json()
    assert body["source"] == "rule"
    assert body["place_ids"] == ["gapado"]


def test_message_is_required_and_limited(client):
    assert client.post("/visitor/chat", json={"message": ""}).status_code == 422
    assert client.post("/visitor/chat", json={"message": "a" * 501}).status_code == 422


def test_rule_answer_halal_and_unknown():
    repo = FakeRepo()
    repo.dishes[0]["pork"] = True  # 몸국은 돼지고기
    halal = rule_answer("halal food please", repo)
    assert halal["dish_ids"] == ["hoedeopbap"]
    unknown = rule_answer("hello", repo)
    assert unknown["dish_ids"] == [] and unknown["place_ids"] == []
    assert unknown["reply"].startswith("Hmm") and "비 오는 날" in unknown["reply"]  # 영어 먼저, 물어볼 예를 알려 줌


def test_rule_answer_rainy_day_in_korean():
    """'비오는 날에 제주에서 뭐할까요?' → 실내 명소 · 따뜻한 국물 카드와 설명"""
    from tests.fakes import make_dish, make_place
    repo = FakeRepo()
    repo.places.append(make_place("haenyeo-museum", "해녀박물관", "netflix"))
    repo.dishes.append(make_dish("gogi-guksu", "고기국수"))
    rainy = rule_answer("비오는 날에 제주에서 뭐할까요?", repo)
    assert "실내" in rainy["reply"]
    assert rainy["place_ids"] == ["haenyeo-museum"]  # 표의 다른 id 는 DB 에 없으니 빠짐
    assert rainy["dish_ids"] == ["gogi-guksu", "momguk"]  # 표의 순서대로


def test_rule_answer_topics_in_other_languages():
    repo = FakeRepo()
    assert "kids" in rule_answer("What to do with my kids?", repo)["reply"]
    assert "sunset" in rule_answer("夕日がきれいな場所は?", repo)["reply"]
    assert "parents" in rule_answer("和父母一起去哪里?", repo)["reply"]


def test_parse_ai_answer_rejects_empty_reply():
    try:
        parse_ai_answer(json.dumps({"reply": " "}), set(), set())
    except AIError:
        return
    raise AssertionError("빈 답은 AIError 여야 합니다")


def test_rule_answer_general_recommendation():
    """'pls recommend some places and foods for me' → 대표 장소 · 음식 카드(예전에는 '잘 몰라요')"""
    from tests.fakes import make_dish, make_place
    repo = FakeRepo()
    repo.places.append(make_place("seopjikoji", "섭지코지", "film"))
    repo.dishes.append(make_dish("gogi-guksu", "고기국수"))
    ans = rule_answer("pls recommend some places and foods for me", repo)
    assert "Gimnyeong" in ans["reply"] and "Hmm" not in ans["reply"]
    assert "seopjikoji" in ans["place_ids"] and "gogi-guksu" in ans["dish_ids"]
    assert rule_answer("뭐 먹을까요? 추천해 줘", repo)["dish_ids"]  # 한국어도


def test_specific_question_wins_over_general_recommendation():
    repo = FakeRepo()
    repo.dishes[0]["pork"] = True
    halal = rule_answer("recommend halal food", repo)
    assert halal["dish_ids"] == ["hoedeopbap"]  # 할랄 규칙이 먼저, 일반 추천이 덮어쓰지 않음
