"""관리자 주소(/admin/...) 테스트: 관리자만 되는지, 검색 · 등록 · 수정 · 삭제 · 입력 검사."""

import pytest

import auth
from config import settings
from schemas import User

ADMIN = {"Authorization": "Bearer admin-token"}
USER = {"Authorization": "Bearer user-token"}


@pytest.fixture(autouse=True)
def fake_login(monkeypatch):
    """토큰 → 사용자. 진짜 Supabase 를 부르지 않습니다."""
    users = {"admin-token": User(id="a", email="Boss@Example.com"), "user-token": User(id="u", email="guest@example.com")}
    monkeypatch.setattr(auth, "verify_token", lambda token: users.get(token))
    monkeypatch.setattr(settings, "admin_emails", ["boss@example.com"])


NEW_PLACE = {
    "source_id": "new-place", "show_ko": "새 작품", "show_en": "New Show", "show_kind": "drama",
    "title_ko": "새 장소", "title_en": "New Place", "lat": 33.5, "lng": 126.5,
}


def test_needs_login_and_admin(client):
    assert client.get("/admin/places").status_code == 401
    assert client.get("/admin/places", headers={"Authorization": "Bearer nope"}).status_code == 401
    assert client.get("/admin/places", headers=USER).status_code == 403
    assert client.post("/admin/places", json=NEW_PLACE, headers=USER).status_code == 403
    assert client.delete("/admin/places/gapado", headers=USER).status_code == 403


def test_no_admin_emails_means_nobody(client, monkeypatch):
    monkeypatch.setattr(settings, "admin_emails", [])
    assert client.get("/admin/me", headers=ADMIN).status_code == 403


def test_me(client):
    body = client.get("/admin/me", headers=ADMIN).json()
    assert body == {"admin": True, "email": "Boss@Example.com"}


def test_list_and_search(client):
    assert client.get("/admin/places", headers=ADMIN).json()["total"] == 2
    found = client.get("/admin/places", headers=ADMIN, params={"q": "가파"}).json()
    assert [p["source_id"] for p in found["items"]] == ["gapado"]
    assert client.get("/admin/dishes", headers=ADMIN, params={"q": "몸"}).json()["total"] == 1
    assert client.get("/admin/eateries", headers=ADMIN, params={"q": "zzz"}).json()["total"] == 0


def test_unknown_resource(client):
    assert client.get("/admin/spaceships", headers=ADMIN).status_code == 422


def test_create_place_then_visible_to_visitors(client):
    res = client.post("/admin/places", json=NEW_PLACE, headers=ADMIN)
    assert res.status_code == 201 and res.json()["title_ko"] == "새 장소"
    ids = [p["source_id"] for p in client.get("/visitor/places").json()["items"]]
    assert "new-place" in ids


def test_create_rejects_duplicate_bad_id_bad_kind_bad_coords(client):
    assert client.post("/admin/places", json={**NEW_PLACE, "source_id": "gapado"}, headers=ADMIN).status_code == 409
    assert client.post("/admin/places", json={**NEW_PLACE, "source_id": "Bad Id!"}, headers=ADMIN).status_code == 422
    assert client.post("/admin/places", json={**NEW_PLACE, "show_kind": "anime"}, headers=ADMIN).status_code == 422
    assert client.post("/admin/places", json={**NEW_PLACE, "lat": 133}, headers=ADMIN).status_code == 422
    missing = {k: v for k, v in NEW_PLACE.items() if k != "title_ko"}
    res = client.post("/admin/places", json=missing, headers=ADMIN)
    assert res.status_code == 422 and "title_ko" in res.json()["detail"]


def test_update_keeps_id(client):
    res = client.put("/admin/places/gapado", json={**NEW_PLACE, "source_id": "other", "title_ko": "가파도 수정"}, headers=ADMIN)
    assert res.status_code == 200 and res.json()["title_ko"] == "가파도 수정"
    got = client.get("/admin/places/gapado", headers=ADMIN).json()
    assert got["title_ko"] == "가파도 수정"
    assert client.get("/admin/places/other", headers=ADMIN).status_code == 404
    assert client.put("/admin/places/nothing", json=NEW_PLACE, headers=ADMIN).status_code == 404


def test_delete_place(client):
    assert client.delete("/admin/places/gapado", headers=ADMIN).status_code == 204
    assert client.get("/admin/places/gapado", headers=ADMIN).status_code == 404
    assert client.delete("/admin/places/gapado", headers=ADMIN).status_code == 404


NEW_EATERY = {"source_id": "new-eat", "name_ko": "새 식당", "name_en": "New Eatery", "kind": "restaurant",
              "dish_ids": ["momguk"], "check_menu": ["hoedeopbap"], "lat": 33.4, "lng": 126.5}


def test_eatery_with_coords_and_dish_checks(client):
    res = client.post("/admin/eateries", json=NEW_EATERY, headers=ADMIN)
    assert res.status_code == 201 and res.json()["lat"] == 33.4
    row = next(e for e in client.get("/visitor/eateries").json()["items"] if e["source_id"] == "new-eat")
    assert row["lat"] == 33.4 and row["lng"] == 126.5
    assert client.post("/admin/eateries", json={**NEW_EATERY, "source_id": "e2", "dish_ids": ["pizza"]}, headers=ADMIN).status_code == 422
    assert client.post("/admin/eateries", json={**NEW_EATERY, "source_id": "e3", "kind": "spaceship"}, headers=ADMIN).status_code == 422
    assert client.post("/admin/eateries", json={**NEW_EATERY, "source_id": "e4", "lng": None}, headers=ADMIN).status_code == 422


def test_dish_in_use_cannot_be_deleted(client):
    res = client.delete("/admin/dishes/momguk", headers=ADMIN)
    assert res.status_code == 409 and "sinseol-oreum" in res.json()["detail"]
    new_dish = {"source_id": "tmp-dish", "name_ko": "임시", "name_en": "Temp"}
    assert client.post("/admin/dishes", json=new_dish, headers=ADMIN).status_code == 201
    assert client.delete("/admin/dishes/tmp-dish", headers=ADMIN).status_code == 204


def test_dish_taste_check(client):
    bad = {"source_id": "d2", "name_ko": "음식", "name_en": "Dish", "tastes": ["sweet"]}
    assert client.post("/admin/dishes", json=bad, headers=ADMIN).status_code == 422
