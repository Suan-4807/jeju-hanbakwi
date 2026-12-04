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
    unknown = rule_answer("asdf qwer", repo)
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


# ---------- 오늘 날씨 · 더 많은 상황 · 솔직한 안내 ----------

def _repo_with_cards():
    from tests.fakes import make_dish, make_place
    repo = FakeRepo()
    for pid in ["haenyeo-museum", "hamdeok", "seopjikoji"]:
        repo.places.append(make_place(pid, pid, "netflix"))
    for did in ["momguk", "jari-mulhoe", "godeungeo-gui", "gogi-guksu"]:
        repo.dishes.append(make_dish(did, did))
    return repo


def test_weather_question_uses_todays_weather(monkeypatch):
    """'오늘 날씨에 어울리는 음식' → 비 오면 따뜻한 국물, 더우면 시원한 물회, 온도가 답에 들어감"""
    import services.chat as chat
    repo = _repo_with_cards()
    monkeypatch.setattr(chat, "fetch_jeju_weather", lambda: {"temp": 12, "kind": "rain"})
    rain = rule_answer("오늘 날씨에 어울리는 음식 추천해줘", repo)
    assert "12°C" in rain["reply"] and "rainy" in rain["reply"]
    assert "momguk" in rain["dish_ids"] and "jari-mulhoe" not in rain["dish_ids"]
    monkeypatch.setattr(chat, "fetch_jeju_weather", lambda: {"temp": 31, "kind": "hot"})
    hot = rule_answer("what food fits today's weather?", repo)
    assert "31°C" in hot["reply"] and "jari-mulhoe" in hot["dish_ids"]
    assert "momguk" not in hot["dish_ids"]


def test_weather_failure_is_honest_and_still_helpful(monkeypatch):
    import services.chat as chat
    repo = _repo_with_cards()
    monkeypatch.setattr(chat, "fetch_jeju_weather", lambda: None)
    ans = rule_answer("오늘 날씨에 맞는 음식 알려줘", repo)
    assert "can't check today's weather" in ans["reply"]  # 날씨를 못 봤다고 알림
    assert ans["dish_ids"] and ans["place_ids"]  # 그래도 대표 카드는 줌


def test_explicit_situation_does_not_call_weather(monkeypatch):
    """'비 오는 날' 처럼 상황을 직접 말하면 날씨 서비스를 부르지 않는다"""
    import services.chat as chat

    def boom():
        raise AssertionError("날씨 서비스를 부르면 안 됩니다")

    monkeypatch.setattr(chat, "fetch_jeju_weather", boom)
    assert "실내" in rule_answer("비오는 날 날씨 걱정돼요", _repo_with_cards())["reply"]


def test_new_situations():
    repo = _repo_with_cards()
    assert "mulhoe" in rule_answer("너무 더운 여름이에요", repo)["reply"]
    assert "hot soups" in rule_answer("겨울에 추운데 뭐 먹지", repo)["reply"]
    assert "couples" in rule_answer("커플 여행이에요", repo)["reply"]
    assert "solo" in rule_answer("traveling alone", repo)["reply"].lower()
    assert "budget" in rule_answer("cheap eats please", repo)["reply"].lower()


def test_general_recommendation_says_it_cannot_tailor():
    reply = rule_answer("pls recommend something", _repo_with_cards())["reply"]
    assert "can't tailor" in reply


def test_classify_weather():
    from services.weather import classify
    assert classify(10, 0, 61) == "rain"
    assert classify(10, 1.2, 3) == "rain"      # 비 코드가 아니어도 강수량이 있으면 비
    assert classify(-1, 0, 73) == "snow"
    assert classify(30, 0, 0) == "hot"
    assert classify(5, 0, 0) == "cold"
    assert classify(18, 0, 1) == "mild"


def test_fetch_weather_failure_returns_none(monkeypatch):
    """서비스가 안 되면 None, 되면 15분 동안 다시 부르지 않고 값을 재사용"""
    import httpx
    import services.weather as weather
    weather._cache.update(at=0.0, value=None)

    def fail(*a, **k):
        raise httpx.ConnectError("끊김")

    monkeypatch.setattr(weather.httpx, "get", fail)
    assert weather.fetch_jeju_weather() is None

    calls = []

    class Res:
        def raise_for_status(self): pass
        def json(self): return {"current": {"temperature_2m": 9.6, "precipitation": 0.0, "weather_code": 1}}

    monkeypatch.setattr(weather.httpx, "get", lambda *a, **k: calls.append(1) or Res())
    first = weather.fetch_jeju_weather()
    assert first == {"temp": 10, "kind": "mild"}
    assert weather.fetch_jeju_weather() == first and len(calls) == 1
    weather._cache.update(at=0.0, value=None)


# ---------- 식당 · 교통 · 인사 · 식단 설명 ----------

def test_where_to_eat_names_restaurants():
    """'고기국수 어디서 먹어요?' → 식당 이름을 글로 알려 주고 그 음식 카드를 맨 앞에"""
    from tests.fakes import make_dish, make_eatery
    repo = _repo_with_cards()
    next(d for d in repo.dishes if d["source_id"] == "gogi-guksu")["name_ko"] = "고기국수"  # 한글 이름으로 물을 수 있게
    repo.eateries = [make_eatery("woodong-sikdang", ["gogi-guksu"]), make_eatery("other", ["momguk"])]
    ans = rule_answer("고기국수 어디서 먹어요?", repo)
    assert "woodong-sikdang" in ans["reply"] and "other" not in ans["reply"]
    assert ans["dish_ids"][0] == "gogi-guksu"
    # 식당 자료가 없으면 예전처럼 카드만
    repo.eateries = []
    assert "이런 걸 찾았어요" in rule_answer("고기국수 어디서 먹어요?", repo)["reply"]


def test_transport_questions_point_to_directions_tab():
    repo = _repo_with_cards()
    for q in ["택시 어떻게 타요", "공항에서 숙소까지 가는 법", "How do I get from the airport?"]:
        reply = rule_answer(q, repo)["reply"]
        assert "Directions" in reply and "Hmm" not in reply, q


def test_greeting_explains_what_to_ask():
    repo = _repo_with_cards()
    for q in ["hello", "안녕하세요", "Hi!"]:
        ans = rule_answer(q, repo)
        assert "Haru" in ans["reply"] and ans["dish_ids"] == [], q
    # 'hi' 로 시작하는 다른 낱말은 인사가 아니다
    assert "Haru" not in rule_answer("history of Jeju", repo)["reply"]


def test_diet_answers_explain_the_choice():
    from tests.fakes import make_dish
    repo = _repo_with_cards()
    repo.dishes.append({**make_dish("vegan-dish", "채식"), "vegan": True})
    assert "pork" in rule_answer("halal food please", repo)["reply"]
    assert "vegan" in rule_answer("vegan options?", repo)["reply"].lower()


def test_where_to_eat_uses_correct_korean_particle():
    from tests.fakes import make_dish, make_eatery
    repo = _repo_with_cards()
    repo.dishes += [make_dish("a", "고기국수"), make_dish("b", "갈치국")]
    repo.eateries = [make_eatery("x", ["a", "b"])]
    assert "고기국수는 x" in rule_answer("고기국수 어디서 먹어요", repo)["reply"]  # 받침 없음
    assert "갈치국은 x" in rule_answer("갈치국 어디서 먹어요", repo)["reply"]          # 받침 있음


# ---------- 이전 대화 기억 (규칙 답) ----------

def _memory_repo():
    from tests.fakes import make_dish, make_eatery, make_place
    repo = FakeRepo()
    repo.places = [make_place(f"p{i}", f"장소{i}", "netflix") for i in range(10)]
    repo.dishes = [make_dish(f"d{i}", f"음식{i}") for i in range(10)]
    repo.eateries = [make_eatery("sikdang", ["d0"])]
    return repo


def _turn(user, bot="답"):
    return [{"role": "user", "text": user}, {"role": "bot", "text": bot}]


def test_more_gives_next_batch_without_repeating():
    """'음식0 알려줘' → '더 보여 줘' → '또 더 보여 줘': 보여 준 카드를 빼고 새 묶음, 계속 겹치지 않는다"""
    repo = _memory_repo()
    first = rule_answer("음식0 알려줘", repo)
    assert first["dish_ids"] == ["d0"]
    h1 = _turn("음식0 알려줘")
    second = rule_answer("더 보여 줘", repo, h1)
    assert second["dish_ids"] == ["d1", "d2", "d3", "d4"] and "more" in second["reply"]
    h2 = h1 + _turn("더 보여 줘")
    third = rule_answer("another one please", repo, h2)
    assert third["dish_ids"] == ["d5", "d6", "d7", "d8"]  # 같은 묶음이 되풀이되지 않음
    h3 = h2 + _turn("another one please")
    fourth = rule_answer("more", repo, h3)
    assert fourth["dish_ids"] == ["d9"]
    fifth = rule_answer("더 보여 줘", repo, h3 + _turn("more"))
    assert fifth["dish_ids"] == [] and "That's all" in fifth["reply"]  # 다 보여 줬으면 솔직히 알림


def test_more_with_no_previous_cards_is_not_special():
    repo = _memory_repo()
    ans = rule_answer("더 보여 줘", repo, _turn("hello"))  # 앞 답에 카드가 없으면 후속 질문이 아님
    assert ans["dish_ids"] == [] and ans["place_ids"] == []


def test_where_to_eat_follow_up_uses_previous_dish():
    """'음식0 알려줘' → '그 식당은 어디?': 앞에 나온 음식의 식당 이름"""
    repo = _memory_repo()
    first = rule_answer("음식0 알려줘", repo)
    assert first["dish_ids"] == ["d0"]
    ans = rule_answer("그 식당은 어디야?", repo, _turn("음식0 알려줘"))
    assert "sikdang" in ans["reply"] and ans["dish_ids"] == ["d0"]


def test_transport_follow_up_attaches_previous_place():
    """'장소3 보여줘' → '거기 어떻게 가요?': 길찾기 안내 + 그 장소 카드"""
    repo = _memory_repo()
    ans = rule_answer("거기 어떻게 가요?", repo, _turn("장소3 보여줘"))
    assert "Directions" in ans["reply"] and ans["place_ids"] == ["p3"]


def test_new_topic_wins_over_memory_and_long_text_is_new_question():
    repo = _memory_repo()
    h = _turn("장소3 보여줘")
    assert "실내" in rule_answer("비오는 날은?", repo, h)["reply"]  # 새 상황이 있으면 그대로
    long_msg = "더 보여 줘 " + "아주 긴 새 질문입니다 " * 5
    assert "다른 추천" not in rule_answer(long_msg, repo, h)["reply"]


def test_there_refers_to_the_latest_shown_cards():
    """'장소0 알려줘' → '더 보여 줘' → '거기 어떻게 가요?': 처음 카드가 아니라 방금 본 묶음의 첫 장소"""
    repo = _memory_repo()
    h = _turn("장소0 알려줘") + _turn("더 보여 줘")
    ans = rule_answer("거기 어떻게 가요?", repo, h)
    assert "Directions" in ans["reply"] and ans["place_ids"] == ["p1"]  # 첫 묶음(p1~p4)의 첫 장소
