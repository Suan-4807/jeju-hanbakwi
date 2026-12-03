"""내 주제(외국인 여행 준비) 주소: 촬영지 · 제주 음식 · 음식별 식당. 누구나 볼 수 있습니다.

주소 파일은 받아서 넘기고 돌려주기만 합니다. 계산은 services/visitor.py, DB 는 repo.py 가 맡습니다.
"""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from repo import get_repo
from schemas import ChatRequest, ChatResponse, DishList, EateryList, EateryRowList, ScenePlaceList
from services.chat import answer
from services.gemini import get_ai
from services.visitor import eateries_for

router = APIRouter(prefix="/visitor", tags=["외국인 여행 준비"])


@router.get("/places", response_model=ScenePlaceList)
def list_places(kind: Literal["netflix", "drama", "film"] | None = Query(default=None), repo=Depends(get_repo)):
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


@router.post("/chat", response_model=ChatResponse)
def chat(body: ChatRequest, repo=Depends(get_repo), ai=Depends(get_ai)):
    """귤이 챗봇. DB 의 음식 · 촬영지로만 답합니다(자세한 것은 services/chat.py)."""
    return answer(body.message, [h.model_dump() for h in body.history], repo, ai)
