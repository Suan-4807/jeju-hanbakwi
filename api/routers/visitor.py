"""내 주제(외국인 여행 준비) 주소: 촬영지 · 제주 음식 · 음식별 식당 · 하루 챗봇 · 촬영지 플래너 · 리뷰.

주소 파일은 받아서 넘기고 돌려주기만 합니다. 계산은 services/visitor.py, DB 는 repo.py 가 맡습니다.
"""

from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request

from auth import get_optional_user
from repo import get_repo
from schemas import (
    ChatQuota, ChatRequest, ChatResponse, DishList, EateryList, EateryRowList, KeyCheck, PlanRequest, PlanResponse,
    Review, ReviewIn, ReviewList, ScenePlaceList,
)
from services.chat_quota import chat_with_quota, check_key, quota_of, run_with_quota
from services.gemini import get_ai, get_user_ai_factory
from services import reviews
from services.rate_limit import chat_rate_limit, client_ip
from services.visitor import eateries_for
from services.visitor_plan import make_plan

router = APIRouter(prefix="/visitor", tags=["외국인 여행 준비"])


@router.get("/places", response_model=ScenePlaceList)
def list_places(kind: Literal["netflix", "disney", "drama", "film"] | None = Query(default=None), repo=Depends(get_repo)):
    items = repo.list_scene_places(kind)
    return {"items": items, "total": len(items)}


@router.get("/dishes", response_model=DishList)
def list_dishes(repo=Depends(get_repo)):
    items = repo.list_dishes()
    return {"items": items, "total": len(items)}


@router.get("/eateries", response_model=EateryRowList)
def list_all_eateries(repo=Depends(get_repo)):
    items = repo.list_eateries()
    return {"items": items, "total": len(items)}


@router.get("/dishes/{dish_id}/eateries", response_model=EateryList)
def list_eateries(dish_id: str, repo=Depends(get_repo)):
    if repo.get_dish(dish_id) is None:
        raise HTTPException(status_code=404, detail="음식을 찾을 수 없습니다. Dish not found.")
    return {"dish_id": dish_id, "items": eateries_for(repo, dish_id)}


# 내 Gemini 키는 머리글로만 받습니다(주소 · 본문 · 기록에 남기지 않음). 서버에 저장하지 않습니다.
UserKey = Header(default=None, alias="X-Gemini-Key", max_length=200)


@router.post("/chat", response_model=ChatResponse, dependencies=[Depends(chat_rate_limit)])
def chat(
    body: ChatRequest,
    repo=Depends(get_repo),
    ai=Depends(get_ai),
    make_user_ai=Depends(get_user_ai_factory),
    user=Depends(get_optional_user),
    user_key: str | None = UserKey,
):
    """하루 챗봇. 로그인 전엔 규칙 답, 로그인하면 하루 3번 무료 AI 답, 그다음은 내 키(services/chat_quota.py)."""
    history = [h.model_dump() for h in body.history]
    return chat_with_quota(body.message, history, repo, user, user_key, ai, make_user_ai)


@router.get("/chat/quota", response_model=ChatQuota)
def chat_quota(repo=Depends(get_repo), ai=Depends(get_ai), user=Depends(get_optional_user), user_key: str | None = UserKey):
    """묻기 전에 화면이 "오늘 남은 무료 횟수"를 보여 줄 때 씁니다."""
    return quota_of(user, repo, ai is not None, own_key=bool(user_key))


@router.post("/chat/key-check", response_model=KeyCheck, dependencies=[Depends(chat_rate_limit)])
def chat_key_check(make_user_ai=Depends(get_user_ai_factory), user=Depends(get_optional_user), user_key: str | None = UserKey):
    """내 키를 저장하기 전에 진짜 쓸 수 있는 키인지 확인합니다. 로그인한 사람만."""
    if user is None:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다. · Please log in.")
    if not user_key:
        raise HTTPException(status_code=400, detail="X-Gemini-Key 머리글에 키를 넣어 주세요.")
    return {"ok": check_key(user_key, make_user_ai)}


@router.post("/plan", response_model=PlanResponse, dependencies=[Depends(chat_rate_limit)])
def plan(
    body: PlanRequest,
    repo=Depends(get_repo),
    ai=Depends(get_ai),
    make_user_ai=Depends(get_user_ai_factory),
    user=Depends(get_optional_user),
    user_key: str | None = UserKey,
):
    """촬영지 여행 플래너. AI 를 쓸 수 있는지는 하루와 같은 규칙이고, 하루 무료 횟수도 함께 셉니다."""
    return run_with_quota(lambda a: make_plan(body.days, body.message, repo, a), repo, user, user_key, ai, make_user_ai)


# ---------- 리뷰: 로그인 없이 닉네임 · 별점 · 코멘트 (도배 막기는 services/reviews.py) ----------
@router.get("/reviews", response_model=ReviewList)
def list_reviews(kind: Literal["place", "dish"], target: str = Query(min_length=1, max_length=80), repo=Depends(get_repo)):
    if not reviews.target_exists(repo, kind, target):
        raise HTTPException(status_code=404, detail="장소나 음식을 찾을 수 없어요. Not found.")
    return reviews.summary(repo, kind, target)


@router.post("/reviews", response_model=Review, status_code=201)
def add_review(body: ReviewIn, request: Request, repo=Depends(get_repo)):
    return reviews.add(repo, body, client_ip(request))
