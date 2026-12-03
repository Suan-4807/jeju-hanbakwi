"""귤이 챗봇의 사용량 제한 테스트: 로그인 전 규칙 답 · 하루 무료 3번 · 내 키 · 호출 제한."""

import json
from datetime import datetime, timezone

import main
from auth import get_optional_user
from services import rate_limit
from services.chat_quota import FREE_PER_DAY, korea_day_start
from services.gemini import get_user_ai_factory
from tests.test_chat import FakeAI, login, use_ai

AI_JSON = json.dumps({"reply": "AI says hi", "dish_ids": ["momguk"], "place_ids": [], "phrase": None})
USER = "11111111-1111-1111-1111-111111111111"


def use_user_ai(ai):
    """내 키로 만드는 AI 를 가짜로. 어떤 키를 받았는지 기록합니다."""
    keys: list[str] = []

    def make(key):
        keys.append(key)
        return ai

    main.app.dependency_overrides[get_user_ai_factory] = lambda: make
    return keys


def ask(client, headers=None):
    return client.post("/visitor/chat", json={"message": "몸국?"}, headers=headers or {}).json()


def test_not_logged_in_gets_rules_only_even_with_server_key(client):
    ai = FakeAI(AI_JSON)
    use_ai(ai, logged_in=False)
    body = ask(client)
    assert body["source"] == "rule"
    assert ai.calls == []  # 서비스 키로 AI 를 부르지 않음
    assert body["quota"] == {
        "logged_in": False, "free_limit": FREE_PER_DAY, "free_left": None,
        "own_key": False, "need_key": False, "key_error": False,
    }


def test_logged_in_gets_three_free_ai_answers_a_day(client, repo):
    use_ai(FakeAI(AI_JSON))
    lefts = []
    for _ in range(FREE_PER_DAY):
        body = ask(client)
        assert body["source"] == "ai"
        lefts.append(body["quota"]["free_left"])
    assert lefts == [2, 1, 0]
    assert len(repo.chat_usage) == FREE_PER_DAY

    fourth = ask(client)
    assert fourth["source"] == "rule"
    assert fourth["quota"]["need_key"] is True
    assert len(repo.chat_usage) == FREE_PER_DAY  # 규칙 답은 세지 않음


def test_failed_ai_does_not_use_up_free(client, repo):
    use_ai(FakeAI(fail=True))
    body = ask(client)
    assert body["source"] == "rule"
    assert body["quota"]["free_left"] == FREE_PER_DAY
    assert repo.chat_usage == []


def test_own_key_works_after_free_is_gone_and_is_not_stored(client, repo):
    use_ai(FakeAI(AI_JSON))
    for _ in range(FREE_PER_DAY):
        ask(client)
    mine = FakeAI(AI_JSON)
    keys = use_user_ai(mine)
    body = ask(client, {"X-Gemini-Key": "my-test-key"})
    assert body["source"] == "ai"
    assert keys == ["my-test-key"]
    assert body["quota"]["own_key"] is True and body["quota"]["need_key"] is False
    assert repo.chat_usage[-1] == {**repo.chat_usage[-1], "key_source": "user"}
    assert "my-test-key" not in json.dumps(repo.chat_usage)  # 키는 기록하지 않음


def test_bad_own_key_says_key_error(client):
    use_ai(None)
    use_user_ai(FakeAI(fail=True))
    body = ask(client, {"X-Gemini-Key": "wrong"})
    assert body["source"] == "rule"
    assert body["quota"]["key_error"] is True


def test_own_key_is_ignored_when_not_logged_in(client):
    use_ai(None, logged_in=False)
    keys = use_user_ai(FakeAI(AI_JSON))
    body = ask(client, {"X-Gemini-Key": "my-test-key"})
    assert body["source"] == "rule" and keys == []


def test_yesterday_usage_does_not_count(client, repo):
    use_ai(FakeAI(AI_JSON))
    yesterday = "2000-01-01T00:00:00+00:00"
    repo.chat_usage += [{"user_id": USER, "key_source": "server", "created_at": yesterday}] * 5
    assert ask(client)["quota"]["free_left"] == FREE_PER_DAY - 1


def test_korea_day_starts_at_korean_midnight():
    # 한국 12월 3일 새벽 1시 = 세계 표준시 12월 2일 16시 → 오늘은 한국 12월 3일
    assert korea_day_start(datetime(2026, 12, 2, 16, 0, tzinfo=timezone.utc)) == "2026-12-03T00:00:00+09:00"


def test_quota_endpoint(client):
    use_ai(FakeAI(AI_JSON))
    assert client.get("/visitor/chat/quota").json()["free_left"] == FREE_PER_DAY
    main.app.dependency_overrides.pop(get_optional_user)  # 로그아웃
    assert client.get("/visitor/chat/quota").json()["logged_in"] is False


def test_key_check_needs_login_and_key(client):
    use_user_ai(FakeAI(AI_JSON))
    assert client.post("/visitor/chat/key-check", headers={"X-Gemini-Key": "k"}).status_code == 401
    login()
    assert client.post("/visitor/chat/key-check").status_code == 400
    assert client.post("/visitor/chat/key-check", headers={"X-Gemini-Key": "k"}).json() == {"ok": True}
    use_user_ai(FakeAI(fail=True))
    assert client.post("/visitor/chat/key-check", headers={"X-Gemini-Key": "bad"}).json() == {"ok": False}


def test_rate_limit_blocks_burst(client):
    for _ in range(rate_limit.LIMIT):
        assert client.post("/visitor/chat", json={"message": "hi"}).status_code == 200
    assert client.post("/visitor/chat", json={"message": "hi"}).status_code == 429


def test_rate_limit_window_slides():
    rate_limit.reset()
    for i in range(rate_limit.LIMIT):
        assert rate_limit.allow("ip", now=float(i))
    assert not rate_limit.allow("ip", now=10.0)
    assert rate_limit.allow("ip", now=61.5)  # 첫 요청이 1분 밖으로 나감
