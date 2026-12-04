"""리뷰의 "일": 촬영지 · 음식에 별점 1~5 와 코멘트를 남기고 모아 보여 줍니다.

로그인 없이 닉네임으로 쓰므로 도배를 막는 장치를 여기 둡니다.
- 링크는 지웁니다(광고 · 낚시 글 막기).
- 같은 IP 는 10분에 3개까지. IP 는 그대로 적지 않고 해시값만 적습니다.
"""

import hashlib
import re
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

PER_IP = 3
WINDOW_MIN = 10
SHOW = 20  # 화면에 보내는 최근 리뷰 수 (개수 · 평균은 전체 기준)

_LINK = re.compile(r"(https?://\S+|www\.\S+)", re.IGNORECASE)
_CONTROL = re.compile(r"[\x00-\x08\x0b-\x1f\x7f]")  # 줄바꿈(\n)은 남기고 보이지 않는 글자만


def clean(text: str) -> str:
    """링크 · 보이지 않는 글자를 지우고 앞뒤 빈칸을 다듬습니다."""
    return _CONTROL.sub("", _LINK.sub("", text)).strip()


def ip_hash(ip: str) -> str:
    return hashlib.sha256(f"jeju-hanbakwi-review:{ip}".encode()).hexdigest()


def target_exists(repo, kind: str, target: str) -> bool:
    if kind == "dish":
        return repo.get_dish(target) is not None
    return any(p["source_id"] == target for p in repo.list_scene_places())


def summary(repo, kind: str, target: str) -> dict:
    rows = repo.list_reviews(kind, target)
    average = round(sum(r["rating"] for r in rows) / len(rows), 1) if rows else None
    return {"count": len(rows), "average": average, "items": [_out(r) for r in rows[:SHOW]]}


def add(repo, body, ip: str, now: datetime | None = None) -> dict:
    """리뷰 한 개를 적습니다. 틀리면 HTTPException(404 · 422 · 429)."""
    if not body.agreed:
        raise HTTPException(status_code=422, detail="개인정보 수집·이용에 동의해 주세요. Please agree to the privacy terms.")
    if not target_exists(repo, body.kind, body.target):
        raise HTTPException(status_code=404, detail="장소나 음식을 찾을 수 없어요. Not found.")
    comment = clean(body.comment)
    if not comment:
        raise HTTPException(status_code=422, detail="코멘트를 적어 주세요. Please write a comment.")
    nickname = clean(body.nickname) or "Traveler"

    hashed = ip_hash(ip)
    now = now or datetime.now(timezone.utc)
    since = (now - timedelta(minutes=WINDOW_MIN)).isoformat()
    if repo.count_reviews_by_ip(hashed, since) >= PER_IP:
        raise HTTPException(
            status_code=429,
            detail="리뷰를 너무 많이 남겼어요. 10분 뒤에 다시 남겨 주세요. · Too many reviews. Try again in 10 minutes.",
        )
    row = repo.add_review({
        "kind": body.kind, "target": body.target, "nickname": nickname,
        "rating": body.rating, "comment": comment, "ip_hash": hashed,
    })
    return _out(row)


def _out(row: dict) -> dict:
    created = row["created_at"]
    return {
        "id": row["id"], "nickname": row["nickname"], "rating": row["rating"], "comment": row["comment"],
        "created_at": created if isinstance(created, str) else created.isoformat(),
    }
