"""짧은 시간에 너무 많이 부르는 것 막기 (무분별한 호출 · 자동 프로그램 대비).

같은 사람(IP)이 WINDOW 초 안에 LIMIT 번을 넘게 부르면 429 를 돌려줍니다.
서버 메모리에 세므로 서버가 여러 대(Vercel 함수 여러 개)면 대마다 따로 셉니다 — 하루 무료 횟수는 DB 로 따로 셉니다.
"""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

LIMIT = 10
WINDOW = 60.0

_hits: dict[str, deque] = defaultdict(deque)


def client_ip(request: Request) -> str:
    # Vercel 같은 중계 서버 뒤에서는 진짜 주소가 X-Forwarded-For 의 첫 값입니다.
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def allow(key: str, now: float | None = None) -> bool:
    """이번 요청을 받아도 되는지. 받으면 기록합니다."""
    now = time.monotonic() if now is None else now
    hits = _hits[key]
    while hits and now - hits[0] > WINDOW:
        hits.popleft()
    if len(hits) >= LIMIT:
        return False
    hits.append(now)
    return True


def reset() -> None:
    """테스트용: 센 것을 모두 지웁니다."""
    _hits.clear()


def chat_rate_limit(request: Request) -> None:
    """챗봇 주소에 붙이는 문지기."""
    if not allow(client_ip(request)):
        raise HTTPException(status_code=429, detail="너무 자주 물었어요. 1분 뒤에 다시 물어봐 주세요. · Too many requests.")
