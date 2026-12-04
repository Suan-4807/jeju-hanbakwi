"""하루 챗봇 · 촬영지 플래너의 "누가 AI 답을 받을 수 있나" 정하기.

- 로그인 전: AI 를 부르지 않고 규칙 답만 줍니다(서비스 키를 아무나 쓰지 못하게).
- 로그인한 사람: 하루(한국 시간) FREE_PER_DAY 번까지 서버 키로 AI 답.
- 무료를 다 쓰면: 화면에서 넣은 "내 키"(X-Gemini-Key 머리글)로만 AI 답. 내 키는 서버에 저장하지 않습니다.

DB 는 repo 의 count_chat_usage · add_chat_usage 로만 다룹니다.
"""

from datetime import datetime, time, timedelta, timezone

from schemas import User
from services.chat import answer
from services.gemini import AIError

FREE_PER_DAY = 3
KOREA = timezone(timedelta(hours=9))


def korea_day_start(now: datetime | None = None) -> str:
    """오늘(한국 시간) 자정을 ISO 글자로. DB 에 "오늘 몇 번"을 물을 때 씁니다."""
    now = now or datetime.now(timezone.utc)
    today = now.astimezone(KOREA).date()
    return datetime.combine(today, time.min, tzinfo=KOREA).isoformat()


def free_used(repo, user_id: str, now: datetime | None = None) -> int:
    """오늘 무료로 쓴 횟수. DB 를 읽지 못하면 다 쓴 것으로 봅니다(확인 못 하면 서비스 키를 쓰지 않음)."""
    try:
        return repo.count_chat_usage(user_id, korea_day_start(now), "server")
    except Exception:
        return FREE_PER_DAY


def quota_of(user: User | None, repo, server_ai_ready: bool, own_key: bool = False) -> dict:
    """지금 상태를 화면에 알려 줄 모양으로 (질문 없이 남은 횟수만 볼 때)"""
    if user is None:
        return {"logged_in": False, "free_limit": FREE_PER_DAY}
    left = max(0, FREE_PER_DAY - free_used(repo, user.id)) if server_ai_ready else 0
    return {
        "logged_in": True,
        "free_limit": FREE_PER_DAY,
        "free_left": left,
        "own_key": own_key,
        "need_key": left == 0 and not own_key,
    }


def _record(repo, user_id: str, key_source: str) -> None:
    try:
        repo.add_chat_usage(user_id, key_source)
    except Exception:
        pass  # 기록을 못 해도 이미 받은 답은 돌려줍니다


def run_with_quota(run, repo, user: User | None, user_key: str | None, server_ai, make_user_ai) -> dict:
    """AI 를 쓰는 일 하나(run)를 "누가 AI 를 쓸 수 있나" 규칙대로 실행하고 quota 를 붙여 돌려줍니다.

    run(ai) 는 ai 가 None 이면 규칙 답을, 아니면 AI 답을 만들고 결과의 "source" 에 "ai"|"rule" 을 적습니다.
    하루(채팅)와 플래너가 함께 써서, 하루 무료 횟수도 함께 셉니다.
    server_ai: 서버 키로 만든 AI (키가 없으면 None) / make_user_ai: 내 키 → AI 를 만드는 함수
    """
    if user is None:
        return {**run(None), "quota": quota_of(None, repo, server_ai is not None)}

    if user_key:
        result = run(make_user_ai(user_key))
        if result["source"] == "ai":
            _record(repo, user.id, "user")
        quota = quota_of(user, repo, server_ai is not None, own_key=True)
        quota["key_error"] = result["source"] != "ai"  # 내 키로 AI 를 부르지 못함
        return {**result, "quota": quota}

    used = free_used(repo, user.id)
    if server_ai is not None and used < FREE_PER_DAY:
        result = run(server_ai)
        if result["source"] == "ai":
            _record(repo, user.id, "server")
            used += 1
    else:
        result = run(None)
    left = max(0, FREE_PER_DAY - used) if server_ai is not None else 0
    quota = {"logged_in": True, "free_limit": FREE_PER_DAY, "free_left": left, "need_key": left == 0}
    return {**result, "quota": quota}


def chat_with_quota(message: str, history: list[dict], repo, user: User | None, user_key: str | None,
                    server_ai, make_user_ai) -> dict:
    """하루 질문 하나에 답하고, 남은 무료 횟수(quota)를 붙여 돌려줍니다."""
    return run_with_quota(lambda ai: answer(message, history, repo, ai), repo, user, user_key, server_ai, make_user_ai)


def check_key(user_key: str, make_user_ai) -> bool:
    """내 키로 Gemini 를 아주 짧게 불러 봅니다. 키를 저장할 때 화면이 확인용으로 씁니다."""
    try:
        make_user_ai(user_key).generate_json('Reply only {"ok": true}', [{"role": "user", "text": "ping"}])
        return True
    except AIError:
        return False
