"""관리자 주소: 촬영지(places) · 음식(dishes) · 식당(eateries)을 검색 · 등록 · 수정 · 삭제.

모든 주소가 관리자 확인(require_admin: 로그인 + ADMIN_EMAILS)을 거칩니다. 일은 services/admin.py 가 합니다.
"""

from typing import Literal

from fastapi import APIRouter, Body, Depends, Query, Response

from auth import require_admin
from repo import get_repo
from schemas import User
from services import admin

router = APIRouter(prefix="/admin", tags=["관리자"], dependencies=[Depends(require_admin)])

Resource = Literal["places", "dishes", "eateries"]


@router.get("/me")
def me(user: User = Depends(require_admin)):
    """관리자 화면이 "내가 관리자인지" 확인하는 데 씁니다."""
    return {"admin": True, "email": user.email}


@router.get("/{resource}")
def list_items(
    resource: Resource,
    q: str = Query(default="", max_length=60),
    cursor: int | None = Query(default=None, ge=0),  # 앞 응답의 next_cursor. 처음에는 비움
    size: int = Query(default=20, ge=1, le=100),
    repo=Depends(get_repo),
):
    return admin.list_items(repo, resource, q, cursor, size)


@router.get("/{resource}/{source_id}")
def get_item(resource: Resource, source_id: str, repo=Depends(get_repo)):
    return admin.get_item(repo, resource, source_id)


@router.post("/{resource}", status_code=201)
def create_item(resource: Resource, body: dict = Body(...), repo=Depends(get_repo)):
    return admin.create_item(repo, resource, body)


@router.put("/{resource}/{source_id}")
def update_item(resource: Resource, source_id: str, body: dict = Body(...), repo=Depends(get_repo)):
    return admin.update_item(repo, resource, source_id, body)


@router.delete("/{resource}/{source_id}", status_code=204)
def delete_item(resource: Resource, source_id: str, repo=Depends(get_repo)):
    admin.delete_item(repo, resource, source_id)
    return Response(status_code=204)
