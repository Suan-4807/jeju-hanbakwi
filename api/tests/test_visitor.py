"""내 주제 주소(/visitor/...) 테스트. 가짜 DB(tests/fakes.py)로 확인합니다."""


def test_places_all_and_by_kind(client):
    body = client.get("/visitor/places").json()
    assert body["total"] == 2
    netflix = client.get("/visitor/places", params={"kind": "netflix"}).json()
    assert [p["source_id"] for p in netflix["items"]] == ["gimnyeong-beach"]


def test_places_rejects_unknown_kind(client):
    assert client.get("/visitor/places", params={"kind": "anime"}).status_code == 422


def test_dishes(client):
    body = client.get("/visitor/dishes").json()
    assert body["total"] == 2
    assert body["items"][0]["name_ko"] == "몸국"


def test_eateries_sure_only(client):
    body = client.get("/visitor/dishes/momguk/eateries").json()
    assert [(e["source_id"], e["check_menu"]) for e in body["items"]] == [
        ("sinseol-oreum", False),
        ("ujin-haejangguk", False),
    ]


def test_eateries_menu_check_goes_last(client):
    body = client.get("/visitor/dishes/hoedeopbap/eateries").json()
    assert [(e["source_id"], e["check_menu"]) for e in body["items"]] == [
        ("ujin-haejangguk", True),
        ("donghae-susan", True),
    ]


def test_eateries_unknown_dish_404(client):
    assert client.get("/visitor/dishes/pizza/eateries").status_code == 404


def test_all_eateries(client):
    body = client.get("/visitor/eateries").json()
    assert body["total"] == 3
    assert body["items"][1]["check_menu"] == ["hoedeopbap"]
