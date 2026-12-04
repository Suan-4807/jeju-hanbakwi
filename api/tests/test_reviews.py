"""리뷰(/visitor/reviews) 테스트. 가짜 DB(tests/fakes.py)로 돌립니다."""

from services.reviews import clean


def post(client, **over):
    body = {"kind": "place", "target": "gapado", "nickname": "Mina", "rating": 5, "comment": "Beautiful island!", "agreed": True}
    body.update(over)
    return client.post("/visitor/reviews", json=body)


def test_empty_place_has_no_average(client):
    res = client.get("/visitor/reviews", params={"kind": "place", "target": "gapado"})
    assert res.status_code == 200
    assert res.json() == {"count": 0, "average": None, "items": []}


def test_add_then_list_newest_first_with_average(client):
    assert post(client, rating=5).status_code == 201
    second = post(client, rating=4, comment="Windy but great", nickname="")
    assert second.status_code == 201
    assert second.json()["nickname"] == "Traveler"  # 닉네임을 비우면 기본 이름

    data = client.get("/visitor/reviews", params={"kind": "place", "target": "gapado"}).json()
    assert data["count"] == 2 and data["average"] == 4.5
    assert data["items"][0]["comment"] == "Windy but great"


def test_ip_hash_is_never_returned(client, repo):
    post(client)
    item = client.get("/visitor/reviews", params={"kind": "place", "target": "gapado"}).json()["items"][0]
    assert "ip_hash" not in item
    assert repo.reviews[0]["ip_hash"] and repo.reviews[0]["ip_hash"] != "testclient"  # 원래 IP 가 아니라 해시


def test_dish_reviews_are_separate(client):
    post(client, kind="dish", target="momguk", comment="Tasty")
    assert client.get("/visitor/reviews", params={"kind": "dish", "target": "momguk"}).json()["count"] == 1
    assert client.get("/visitor/reviews", params={"kind": "place", "target": "gapado"}).json()["count"] == 0


def test_unknown_target_is_404(client):
    assert post(client, target="made-up-place").status_code == 404
    assert client.get("/visitor/reviews", params={"kind": "dish", "target": "nope"}).status_code == 404


def test_rating_and_comment_are_checked(client):
    assert post(client, rating=0).status_code == 422
    assert post(client, rating=6).status_code == 422
    assert post(client, comment="").status_code == 422
    assert post(client, comment="x" * 501).status_code == 422
    assert post(client, comment="https://spam.example").status_code == 422  # 링크만 있으면 지운 뒤 비어서


def test_links_are_removed():
    assert clean("  Great food! visit www.spam.com and http://x.y/z now ") == "Great food! visit  and  now"


def test_three_reviews_per_ten_minutes_per_ip(client):
    for i in range(3):
        assert post(client, comment=f"review {i}").status_code == 201
    assert post(client, comment="one more").status_code == 429


def test_without_consent_is_rejected_and_nothing_saved(client):
    assert post(client, agreed=False).status_code == 422
    body = {"kind": "place", "target": "gapado", "rating": 5, "comment": "no agreed field"}
    assert client.post("/visitor/reviews", json=body).status_code == 422
    assert client.get("/visitor/reviews", params={"kind": "place", "target": "gapado"}).json()["count"] == 0
